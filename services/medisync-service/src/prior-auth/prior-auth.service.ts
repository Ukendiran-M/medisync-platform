import {
    Injectable,
    NotFoundException,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { Prisma, PAStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreatePriorAuthDto, UpdatePriorAuthDto, AppealPriorAuthDto, PriorAuthFilterDto } from './dto/prior-auth.dto';

@Injectable()
export class PriorAuthService {
    private readonly logger = new Logger(PriorAuthService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly aiService: AiService,
    ) { }

    async create(organizationId: string, dto: CreatePriorAuthDto) {
        this.logger.log(`Creating PA for org ${organizationId}, patient ${dto.patientId}`);

        // Check if payer requires PA for these codes
        const payerRule = await this.prisma.payerRule.findFirst({
            where: {
                payerId: dto.payerId,
                procedureCode: { in: dto.procedureCodes },
            },
        });

        // AI analysis if clinical notes provided
        let extractedData: any = null;
        let denialRiskScore: number | null = null;
        let aiConfidenceScore: number | null = null;

        if (dto.clinicalNotes) {
            try {
                const aiResult = await this.aiService.analyzeClinicalNotes({
                    notes: dto.clinicalNotes,
                    procedureCodes: dto.procedureCodes,
                    diagnosisCodes: dto.diagnosisCodes,
                    payerId: dto.payerId,
                });
                extractedData = aiResult.extractedData;
                denialRiskScore = aiResult.denialRiskScore;
                aiConfidenceScore = aiResult.confidenceScore;
            } catch (err) {
                this.logger.warn(`AI analysis failed: ${err.message}`);
            }
        }

        const pa = await this.prisma.priorAuthorization.create({
            data: {
                organizationId,
                patientId: dto.patientId,
                providerId: dto.providerId,
                payerId: dto.payerId,
                procedureCodes: dto.procedureCodes,
                diagnosisCodes: dto.diagnosisCodes,
                serviceDate: dto.serviceDate ? new Date(dto.serviceDate) : undefined,
                serviceDateEnd: dto.serviceDateEnd ? new Date(dto.serviceDateEnd) : undefined,
                urgency: (dto.urgency?.toUpperCase() as any) || 'ROUTINE',
                status: 'DRAFT',
                notes: dto.notes,
                extractedData,
                denialRiskScore: denialRiskScore ? new Prisma.Decimal(denialRiskScore) : undefined,
                aiConfidenceScore: aiConfidenceScore ? new Prisma.Decimal(aiConfidenceScore) : undefined,
            },
            include: {
                patient: true,
                provider: { select: { id: true, firstName: true, lastName: true, email: true } },
                payer: true,
            },
        });

        // Log timeline event
        await this.addTimelineEvent(pa.id, 'pa_created', 'Prior Authorization created', 'system');

        return pa;
    }

    async findAll(organizationId: string, filters: PriorAuthFilterDto) {
        const { status, patientId, payerId, startDate, endDate, page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;

        const where: Prisma.PriorAuthorizationWhereInput = {
            organizationId,
            deletedAt: null,
            ...(status && { status: status.toUpperCase() as PAStatus }),
            ...(patientId && { patientId }),
            ...(payerId && { payerId }),
            ...(startDate || endDate
                ? {
                    createdAt: {
                        ...(startDate && { gte: new Date(startDate) }),
                        ...(endDate && { lte: new Date(endDate) }),
                    },
                }
                : {}),
        };

        const [data, total] = await Promise.all([
            this.prisma.priorAuthorization.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    patient: { select: { id: true, firstName: true, lastName: true, dateOfBirth: true } },
                    provider: { select: { id: true, firstName: true, lastName: true } },
                    payer: { select: { id: true, name: true, payerId: true } },
                },
            }),
            this.prisma.priorAuthorization.count({ where }),
        ]);

        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }

    async findOne(organizationId: string, id: string) {
        const pa = await this.prisma.priorAuthorization.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                patient: true,
                provider: { select: { id: true, firstName: true, lastName: true, email: true } },
                payer: true,
                timeline: { orderBy: { createdAt: 'asc' } },
            },
        });

        if (!pa) throw new NotFoundException(`Prior Authorization ${id} not found`);
        return pa;
    }

    async update(organizationId: string, id: string, dto: UpdatePriorAuthDto) {
        await this.findOne(organizationId, id);

        const updated = await this.prisma.priorAuthorization.update({
            where: { id },
            data: {
                ...(dto.procedureCodes && { procedureCodes: dto.procedureCodes }),
                ...(dto.diagnosisCodes && { diagnosisCodes: dto.diagnosisCodes }),
                ...(dto.serviceDate && { serviceDate: new Date(dto.serviceDate) }),
                ...(dto.urgency && { urgency: dto.urgency.toUpperCase() as any }),
                ...(dto.notes !== undefined && { notes: dto.notes }),
            },
            include: {
                patient: true,
                payer: true,
            },
        });

        await this.addTimelineEvent(id, 'pa_updated', 'Prior Authorization updated');
        return updated;
    }

    async submit(organizationId: string, id: string) {
        const pa = await this.findOne(organizationId, id);

        if (!['DRAFT', 'PENDING_REVIEW'].includes(pa.status)) {
            throw new BadRequestException(`Cannot submit PA in status: ${pa.status}`);
        }

        // Generate PA number
        const paNumber = `PA-${Date.now()}-${uuidv4().slice(0, 8).toUpperCase()}`;

        const updated = await this.prisma.priorAuthorization.update({
            where: { id },
            data: {
                status: 'SUBMITTED',
                paNumber,
                submissionDate: new Date(),
            },
        });

        await this.addTimelineEvent(id, 'pa_submitted', `Prior Authorization submitted to payer. PA #: ${paNumber}`);

        // TODO: Trigger async payer submission via message queue
        this.logger.log(`PA ${id} submitted with number ${paNumber}`);

        return updated;
    }

    async appeal(organizationId: string, id: string, dto: AppealPriorAuthDto) {
        const pa = await this.findOne(organizationId, id);

        if (pa.status !== 'DENIED') {
            throw new BadRequestException('Can only appeal denied prior authorizations');
        }

        // Generate appeal letter with AI
        let appealLetter: string | undefined;
        try {
            appealLetter = await this.aiService.generateAppealLetter({
                denialReason: pa.denialReason || '',
                procedureCodes: pa.procedureCodes,
                diagnosisCodes: pa.diagnosisCodes,
                appealReason: dto.appealReason,
                additionalInfo: dto.additionalInfo,
            });
        } catch (err) {
            this.logger.warn(`Appeal letter generation failed: ${err.message}`);
        }

        const updated = await this.prisma.priorAuthorization.update({
            where: { id },
            data: { status: 'APPEALED' },
        });

        await this.addTimelineEvent(
            id,
            'pa_appealed',
            `Appeal submitted: ${dto.appealReason}`,
        );

        return { ...updated, appealLetter };
    }

    async remove(organizationId: string, id: string) {
        await this.findOne(organizationId, id);
        await this.prisma.priorAuthorization.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
        return { deleted: true };
    }

    private async addTimelineEvent(
        paId: string,
        eventType: string,
        description: string,
        actor = 'user',
    ) {
        await this.prisma.pATimeline.create({
            data: { paId, eventType, description, actor },
        });
    }
}
