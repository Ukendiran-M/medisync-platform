import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { PriorAuthModule } from './prior-auth/prior-auth.module';
import { ClaimsModule } from './claims/claims.module';
import { PatientsModule } from './patients/patients.module';
import { PayersModule } from './payers/payers.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiModule } from './ai/ai.module';
import { HealthModule } from './health/health.module';
import { NotificationsModule } from './notifications/notifications.module';
import { EhrModule } from './ehr/ehr.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env'] }),
        ScheduleModule.forRoot(),
        PrismaModule,
        PatientsModule,
        PayersModule,
        PriorAuthModule,
        ClaimsModule,
        AnalyticsModule,
        AiModule,
        HealthModule,
        NotificationsModule,
        EhrModule,
    ],
})
export class MedisyncAppModule { }
