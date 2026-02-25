import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClaimsAutomationService {
    private readonly logger = new Logger(ClaimsAutomationService.name);

    constructor(private prisma: PrismaService) { }

    /**
     * Runs every 5 minutes to find claims that are READY and submit them.
     */
    @Cron(CronExpression.EVERY_5_MINUTES)
    async handleClaimSubmissions() {
        this.logger.log('Running automated claim submissions...');

        const readyClaims = await this.prisma.claim.findMany({
            where: { status: 'READY' },
            take: 50,
        });

        if (readyClaims.length === 0) {
            this.logger.log('No claims ready for submission.');
            return;
        }

        for (const claim of readyClaims) {
            try {
                // Simulate submitting to clearinghouse/payer
                this.logger.log(`Submitting claim ${claim.id} to Payer...`);

                await this.prisma.claim.update({
                    where: { id: claim.id },
                    data: {
                        status: 'SUBMITTED',
                        submissionDate: new Date(),
                    },
                });

                this.logger.log(`Claim ${claim.id} successfully submitted.`);
            } catch (error) {
                this.logger.error(`Failed to submit claim ${claim.id}`, error);
            }
        }
    }

    /**
     * Runs every 10 minutes to process responses for submitted claims.
     * In a real system, this would fetch ERAs (Electronic Remittance Advices) via API.
     */
    @Cron(CronExpression.EVERY_10_MINUTES)
    async handleRemittanceAdvices() {
        this.logger.log('Processing Electronic Remittance Advices (ERAs)...');

        const submittedClaims = await this.prisma.claim.findMany({
            where: { status: 'SUBMITTED' },
            take: 50,
        });

        for (const claim of submittedClaims) {
            // randomly decide to approve, deny, or leave pending
            const rand = Math.random();

            try {
                if (rand > 0.8) {
                    // Leave pending
                    continue;
                } else if (rand > 0.2) {
                    // 60% chance Paid
                    const paidAmt = Math.floor(claim.totalCharge * (0.6 + Math.random() * 0.4));
                    const adjustedAmt = claim.totalCharge - paidAmt;

                    await this.prisma.claim.update({
                        where: { id: claim.id },
                        data: {
                            status: 'PAID',
                            paymentDate: new Date(),
                            paidAmount: paidAmt,
                            adjustmentAmount: adjustedAmt,
                            allowedAmount: claim.totalCharge - (adjustedAmt / 2),
                            eraNumber: `ERA-${Math.random().toString(36).substring(7).toUpperCase()}`,
                        },
                    });
                    this.logger.log(`Claim ${claim.id} PAID.`);
                } else {
                    // 20% chance Denied
                    await this.prisma.claim.update({
                        where: { id: claim.id },
                        data: {
                            status: 'DENIED',
                            denialCode: 'CO-16',
                            denialReason: 'Claim lacks information which is necessary for adjudication.',
                        },
                    });
                    this.logger.log(`Claim ${claim.id} DENIED.`);
                }
            } catch (error) {
                this.logger.error(`Failed to process ERA for claim ${claim.id}`, error);
            }
        }
    }
}
