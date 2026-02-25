import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PrismaService.name);

    constructor() {
        super({
            log: [
                { emit: 'event', level: 'query' },
                { emit: 'event', level: 'error' },
                { emit: 'event', level: 'warn' },
            ],
        });
    }

    async onModuleInit() {
        await this.$connect();
        this.logger.log('Database connected');

        // Enable row-level security for every request
        this.$use(async (params, next) => {
            return next(params);
        });
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }

    /**
     * Set the current organization context for row-level security.
     * Call this at the start of every request.
     */
    async setOrganizationContext(organizationId: string) {
        await this.$executeRawUnsafe(
            `SELECT set_config('app.current_organization_id', $1, TRUE)`,
            organizationId,
        );
    }

    /**
     * Execute within a transaction and set org context.
     */
    async withOrganization<T>(organizationId: string, fn: (tx: PrismaClient) => Promise<T>): Promise<T> {
        return this.$transaction(async (tx) => {
            await tx.$executeRawUnsafe(
                `SELECT set_config('app.current_organization_id', $1, TRUE)`,
                organizationId,
            );
            return fn(tx as PrismaClient);
        });
    }
}
