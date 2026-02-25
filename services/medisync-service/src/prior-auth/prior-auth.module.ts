import { Module } from '@nestjs/common';
import { PriorAuthController } from './prior-auth.controller';
import { PriorAuthService } from './prior-auth.service';
import { AiModule } from '../ai/ai.module';

@Module({
    imports: [AiModule],
    controllers: [PriorAuthController],
    providers: [PriorAuthService],
    exports: [PriorAuthService],
})
export class PriorAuthModule { }
