import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
    constructor(private prisma: PrismaService) { }

    async getRevenueDashboard(organizationId: string) {
        const [
            totalSubmittedClaims,
            paidClaims,
            deniedClaims,
            pendingClaims,
            priorAuthStats,
        ] = await Promise.all([
            this.prisma.claim.count({ where: { organizationId } }),
            this.prisma.claim.aggregate({
                where: { organizationId, status: 'PAID' },
                _sum: { paidAmount: true },
                _count: true,
            }),
            this.prisma.claim.count({ where: { organizationId, status: 'DENIED' } }),
            this.prisma.claim.count({
                where: {
                    organizationId,
                    status: { in: ['SUBMITTED', 'READY'] },
                },
            }),
            this.prisma.priorAuthorization.groupBy({
                by: ['status'],
                where: { organizationId },
                _count: { status: true },
            }),
        ]);

        const approvalRate =
            totalSubmittedClaims > 0
                ? Math.round(((paidClaims._count || 0) / totalSubmittedClaims) * 100)
                : 0;

        return {
            revenue: {
                totalCollected: paidClaims._sum.paidAmount ?? 0,
                approvalRate,
                totalClaims: totalSubmittedClaims,
                deniedClaims,
                pendingClaims,
            },
            priorAuthorizations: priorAuthStats.map((s) => ({
                status: s.status,
                count: s._count.status,
            })),
        };
    }

    async getApprovalTrends(organizationId: string, days: number = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const claims = await this.prisma.claim.findMany({
            where: {
                organizationId,
                createdAt: { gte: startDate },
            },
            select: {
                createdAt: true,
                status: true,
                totalCharge: true,
                paidAmount: true,
            },
            orderBy: { createdAt: 'asc' },
        });

        // Group by day
        const byDay: Record<string, { approved: number; denied: number; revenue: number }> = {};
        for (const claim of claims) {
            const day = claim.createdAt.toISOString().split('T')[0];
            if (!byDay[day]) byDay[day] = { approved: 0, denied: 0, revenue: 0 };
            if (claim.status === 'PAID') {
                byDay[day].approved++;
                byDay[day].revenue += claim.paidAmount ?? 0;
            } else if (claim.status === 'DENIED') {
                byDay[day].denied++;
            }
        }

        return Object.entries(byDay).map(([date, data]) => ({ date, ...data }));
    }

    async getDenialReasons(organizationId: string) {
        const denied = await this.prisma.claim.groupBy({
            by: ['denialReason'],
            where: {
                organizationId,
                status: 'DENIED',
                denialReason: { not: null },
            },
            _count: { denialReason: true },
            orderBy: { _count: { denialReason: 'desc' } },
            take: 10,
        });

        return denied.map((d) => ({
            reason: d.denialReason,
            count: d._count.denialReason,
        }));
    }
}
