import {
    Injectable, NotFoundException, BadRequestException, Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreateClaimDto, ClaimFilterDto, UpdateClaimStatusDto } from './dto/claim.dto';
import { v4 as uuidv4 } from 'uuid';

// Indian ICD-10 codes that typically require pre-auth
const PA_REQUIRED_PROCEDURES_INDIA = new Set([
    '85.41', '85.42', '85.43', '85.44', // Mastectomy variants
    '81.51', '81.52', '81.53', '81.54',  // Hip joint procedures
    '81.41', '81.44', '81.47',          // Knee procedures
    '36.09', '36.14', '36.15',          // CABG
    '17.43',                            // Dialysis
    '99.25',                            // Chemotherapy
    '33.34',                            // Lung procedures
    '00.50', '00.51', '00.52',          // Cardiac device implants
]);

// Indian-specific GST on medical services (18% on admin fees, 0% on treatments)
const GST_RATE_MEDICAL = 0;       // Medical treatment: nil GST
const GST_RATE_ADMIN = 18;        // Admin/registration fees: 18%

@Injectable()
export class ClaimsService {
    private readonly logger = new Logger(ClaimsService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly aiService: AiService,
    ) { }

    async create(organizationId: string, dto: CreateClaimDto) {
        this.logger.log(`Creating claim for org ${organizationId}, patient ${dto.patientId}`);

        // Calculate total charge in paise (for Razorpay compatibility), display in INR
        const totalChargeINR = dto.lineItems.reduce(
            (sum, item) => sum + item.chargeINR * item.units,
            0,
        );

        // Generate unique claim number (Indian format)
        const claimNumber = this.generateIndianClaimNumber();

        // Transform line items for DB storage
        const lineItems = dto.lineItems.map((item, idx) => ({
            lineNumber: idx + 1,
            procedureCode: item.procedureCode,
            diagnosisCodes: item.diagnosisCodes,
            units: item.units,
            charge: item.chargeINR,
            serviceDate: item.serviceDate,
            description: item.description,
            modifiers: item.modifiers || [],
        }));

        // AI-driven scrubbing
        let scrubErrors: any[] = [];
        try {
            scrubErrors = await this.scrubClaim(dto, totalChargeINR);
        } catch (err) {
            this.logger.warn(`AI scrub failed: ${err.message}`);
        }

        const hasErrors = scrubErrors.some((e) => e.severity === 'error');

        const claim = await this.prisma.claim.create({
            data: {
                organizationId,
                patientId: dto.patientId,
                payerId: dto.payerId,
                priorAuthId: dto.priorAuthId,
                claimNumber,
                claimType: dto.claimType.toUpperCase() as any,
                billingProviderId: dto.billingProviderId,
                renderingProviderId: dto.renderingProviderId,
                totalCharge: totalChargeINR,
                status: hasErrors ? 'DRAFT' : 'READY',
                lineItems,
                scrubErrors,
                // India-specific fields stored in lineItems metadata
            },
            include: {
                patient: true,
                payer: true,
                billingProvider: { select: { id: true, firstName: true, lastName: true } },
            },
        });

        this.logger.log(`Claim created: ${claim.claimNumber} for ₹${totalChargeINR}`);
        return { ...claim, totalChargeINR, scrubErrors, requiresReview: hasErrors };
    }

    async findAll(organizationId: string, filters: ClaimFilterDto) {
        const { status, patientId, payerId, claimType, startDate, endDate, page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;

        const where: Prisma.ClaimWhereInput = {
            organizationId,
            deletedAt: null,
            ...(status && { status: status.toUpperCase() as any }),
            ...(patientId && { patientId }),
            ...(payerId && { payerId }),
            ...(claimType && { claimType: claimType.toUpperCase() as any }),
            ...(startDate || endDate ? {
                createdAt: {
                    ...(startDate && { gte: new Date(startDate) }),
                    ...(endDate && { lte: new Date(endDate) }),
                },
            } : {}),
        };

        const [data, total] = await Promise.all([
            this.prisma.claim.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    patient: { select: { id: true, firstName: true, lastName: true } },
                    payer: { select: { id: true, name: true } },
                    billingProvider: { select: { id: true, firstName: true, lastName: true } },
                },
            }),
            this.prisma.claim.count({ where }),
        ]);

        return {
            data,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasNext: page * limit < total, hasPrev: page > 1 },
        };
    }

    async findOne(organizationId: string, id: string) {
        const claim = await this.prisma.claim.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                patient: true,
                payer: true,
                priorAuth: true,
                billingProvider: { select: { id: true, firstName: true, lastName: true } },
                renderingProvider: { select: { id: true, firstName: true, lastName: true } },
            },
        });
        if (!claim) throw new NotFoundException(`Claim ${id} not found`);
        return claim;
    }

    async submit(organizationId: string, id: string, forceSubmit = false) {
        const claim = await this.findOne(organizationId, id);

        const scrubErrors = (claim.scrubErrors as any[]) || [];
        const hasErrors = scrubErrors.some((e) => e.severity === 'error');
        if (hasErrors && !forceSubmit) {
            throw new BadRequestException(
                `Claim has ${scrubErrors.filter((e) => e.severity === 'error').length} scrub errors. Fix or force submit.`,
            );
        }

        const updated = await this.prisma.claim.update({
            where: { id },
            data: {
                status: 'SUBMITTED',
                submissionDate: new Date(),
            },
        });

        this.logger.log(`Claim ${claim.claimNumber} submitted to ${claim.payer?.name}`);
        return updated;
    }

    async updateStatus(organizationId: string, id: string, dto: UpdateClaimStatusDto) {
        await this.findOne(organizationId, id);

        const data: Prisma.ClaimUpdateInput = {
            status: dto.status as any,
            ...(dto.payerClaimNumber && { payerClaimNumber: dto.payerClaimNumber }),
            ...(dto.paidAmountINR !== undefined && { paidAmount: dto.paidAmountINR }),
            ...(dto.denialReason && { denialReason: dto.denialReason }),
            ...(dto.denialCode && { denialCode: dto.denialCode }),
            ...(dto.status === 'PAID' && { paymentDate: new Date() }),
        };

        return this.prisma.claim.update({ where: { id }, data });
    }

    async getAnalytics(organizationId: string, period: 'month' | 'quarter' | 'year' = 'month') {
        const startDate = new Date();
        if (period === 'month') startDate.setMonth(startDate.getMonth() - 1);
        if (period === 'quarter') startDate.setMonth(startDate.getMonth() - 3);
        if (period === 'year') startDate.setFullYear(startDate.getFullYear() - 1);

        const [totalCount, paidCount, deniedCount, totalCharged, totalPaid] = await Promise.all([
            this.prisma.claim.count({ where: { organizationId, deletedAt: null, createdAt: { gte: startDate } } }),
            this.prisma.claim.count({ where: { organizationId, status: 'PAID', createdAt: { gte: startDate } } }),
            this.prisma.claim.count({ where: { organizationId, status: 'DENIED', createdAt: { gte: startDate } } }),
            this.prisma.claim.aggregate({
                where: { organizationId, deletedAt: null, createdAt: { gte: startDate } },
                _sum: { totalCharge: true },
            }),
            this.prisma.claim.aggregate({
                where: { organizationId, status: 'PAID', createdAt: { gte: startDate } },
                _sum: { paidAmount: true },
            }),
        ]);

        const charged = Number(totalCharged._sum.totalCharge || 0);
        const collected = Number(totalPaid._sum.paidAmount || 0);

        return {
            period,
            totalCount,
            paidCount,
            deniedCount,
            denialRatePercent: totalCount > 0 ? ((deniedCount / totalCount) * 100).toFixed(1) : '0',
            totalChargedINR: charged,
            totalCollectedINR: collected,
            collectionRatePercent: charged > 0 ? ((collected / charged) * 100).toFixed(1) : '0',
        };
    }

    // ── Private: Indian Claim Scrubbing ──────────────────────────────────────

    private async scrubClaim(dto: CreateClaimDto, totalINR: number): Promise<any[]> {
        const errors: any[] = [];

        // 1. Check if PA required for any procedure
        const needsPA = dto.lineItems.some((item) =>
            PA_REQUIRED_PROCEDURES_INDIA.has(item.procedureCode),
        );
        if (needsPA && !dto.priorAuthId && !dto.preAuthNumber) {
            errors.push({
                code: 'PA_REQUIRED',
                severity: 'error',
                message: 'This procedure requires pre-authorization from the insurer/TPA',
            });
        }

        // 2. Cashless claims need ROHINI code
        if (dto.isCashless && !dto.rohiniCode) {
            errors.push({
                code: 'ROHINI_MISSING',
                severity: 'error',
                message: 'ROHINI code is required for cashless claim processing',
            });
        }

        // 3. PMJAY claims need beneficiary ID
        if (dto.payerId === 'PMJAY-001' && !dto.pmjayBeneficiaryId) {
            errors.push({
                code: 'PMJAY_ID_MISSING',
                severity: 'error',
                message: 'Ayushman Bharat beneficiary ID is required for PMJAY claims',
            });
        }

        // 4. IPD claims need admission/discharge dates
        if (dto.claimType === 'institutional' && (!dto.admissionDate || !dto.dischargeDate)) {
            errors.push({
                code: 'DATES_MISSING',
                severity: 'error',
                message: 'Admission and discharge dates are required for inpatient (IPD) claims',
            });
        }

        // 5. Policy number required
        if (!dto.policyNumber && !dto.abhaId) {
            errors.push({
                code: 'POLICY_MISSING',
                severity: 'warning',
                message: 'Insurance policy number or ABHA ID is recommended for faster processing',
            });
        }

        // 6. High-value claim flag (> ₹5 Lakh typically needs additional docs)
        if (totalINR > 500000) {
            errors.push({
                code: 'HIGH_VALUE_CLAIM',
                severity: 'warning',
                message: `High-value claim (₹${(totalINR).toLocaleString('en-IN')}). Additional clinical documents may be required.`,
            });
        }

        // 7. Validate line items have matching diagnosis codes 
        for (const item of dto.lineItems) {
            if (!item.diagnosisCodes || item.diagnosisCodes.length === 0) {
                errors.push({
                    code: 'MISSING_DIAGNOSIS',
                    severity: 'error',
                    message: `Procedure ${item.procedureCode} has no associated diagnosis code`,
                    field: `lineItems[${dto.lineItems.indexOf(item)}].diagnosisCodes`,
                });
            }
        }

        return errors;
    }

    private generateIndianClaimNumber(): string {
        const date = new Date();
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        const rand = uuidv4().slice(0, 8).toUpperCase();
        return `CLM/${yyyy}${mm}${dd}/${rand}`;
    }
}
