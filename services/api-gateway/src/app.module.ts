import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TerminusModule } from '@nestjs/terminus';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';

import { AuthModule } from './auth/auth.module';
import { ProxyModule } from './proxy/proxy.module';
import { HealthModule } from './health/health.module';
import { RedisModule } from './redis/redis.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

@Module({
    imports: [
        // Config
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: ['.env.local', '.env'],
        }),

        // Rate limiting
        ThrottlerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => [
                {
                    name: 'short',
                    ttl: 1000,
                    limit: config.get('RATE_LIMIT_SHORT', 20),
                },
                {
                    name: 'medium',
                    ttl: 10000,
                    limit: config.get('RATE_LIMIT_MEDIUM', 100),
                },
                {
                    name: 'long',
                    ttl: 60000,
                    limit: config.get('RATE_LIMIT_LONG', 500),
                },
            ],
        }),

        // Core modules
        RedisModule,
        AuthModule,
        ProxyModule,
        HealthModule,
        TerminusModule,
    ],
    providers: [
        // Global rate limiting
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        // Global JWT auth (routes can opt-out with @Public())
        { provide: APP_GUARD, useClass: JwtAuthGuard },
    ],
})
export class AppModule { }
