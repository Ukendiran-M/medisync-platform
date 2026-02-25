import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PatientsService {
    constructor(private prisma: PrismaService) { }

    async findAll(organizationId: string, search?: string) {
        return this.prisma.patient.findMany({
            where: {
                organizationId,
                ...(search && {
                    OR: [
                        { firstName: { contains: search, mode: 'insensitive' } },
                        { lastName: { contains: search, mode: 'insensitive' } },
                        { phone: { contains: search } },
                    ],
                }),
            },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }

    async findOne(id: string, organizationId: string) {
        return this.prisma.patient.findFirst({
            where: { id, organizationId },
            include: {
                priorAuthorizations: { orderBy: { createdAt: 'desc' }, take: 5 },
                claims: { orderBy: { createdAt: 'desc' }, take: 5 },
            },
        });
    }

    async create(organizationId: string, data: any) {
        return this.prisma.patient.create({
            data: { ...data, organizationId },
        });
    }

    async update(id: string, organizationId: string, data: any) {
        return this.prisma.patient.update({
            where: { id },
            data,
        });
    }
}
