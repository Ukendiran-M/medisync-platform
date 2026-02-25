import { Module } from '@nestjs/common';
import { ClaimsController } from './claims.controller';
import { ClaimsService } from './claims.service';
import { ClaimsAutomationService } from './claims-automation.service';
import { AiModule } from '../ai/ai.module';
@Module({
    imports: [AiModule],
    controllers: [ClaimsController],
    providers: [ClaimsService, ClaimsAutomationService],
    exports: [ClaimsService],
})
export class ClaimsModule { }
