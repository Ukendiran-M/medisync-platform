import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PayersService {
    constructor(private prisma: PrismaService) { }

    async findAll() {
        return this.prisma.payer.findMany({
            orderBy: { name: 'asc' },
        });
    }

    async findOne(id: string) {
        return this.prisma.payer.findUnique({
            where: { id },
            include: { payerRules: true },
        });
    }

    async findRulesForProcedure(payerId: string, procedureCode: string) {
        return this.prisma.payerRule.findFirst({
            where: {
                payerId,
                procedureCode,
            },
        });
    }
}
