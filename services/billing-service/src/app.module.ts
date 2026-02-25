import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RazorpayModule } from './razorpay/razorpay.module';
import { SubscriptionModule } from './subscription/subscription.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        RazorpayModule,
        SubscriptionModule,
    ],
})
export class BillingAppModule { }
