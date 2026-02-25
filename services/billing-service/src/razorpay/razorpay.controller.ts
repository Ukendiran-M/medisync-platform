import {
    Controller, Post, Get, Body, Param, Headers, RawBodyRequest, Req,
    HttpCode, HttpStatus, BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { Request } from 'express';
import { RazorpayService, INDIA_PLANS } from './razorpay.service';

class CreateSubscriptionDto {
    planKey: keyof typeof INDIA_PLANS;
    name: string;
    email: string;
    contact: string; // +91XXXXXXXXXX
    gstin?: string;
    billingCycles?: number;
}

class VerifyPaymentDto {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

@ApiTags('Billing — Razorpay')
@ApiBearerAuth('JWT')
@Controller('v1/billing')
export class RazorpayController {
    constructor(private readonly razorpay: RazorpayService) { }

    @Get('plans')
    @ApiOperation({ summary: 'List all available MediSync India plans' })
    getPlans() {
        return Object.entries(INDIA_PLANS).map(([key, plan]) => ({
            key,
            planName: plan.planName,
            amountINR: plan.amount / 100, // Convert paise to rupees for display
            interval: plan.interval,
            currency: 'INR',
            ...plan.features,
        }));
    }

    @Post('subscription/create')
    @ApiOperation({ summary: 'Create a Razorpay subscription for an organization' })
    async createSubscription(@Body() dto: CreateSubscriptionDto) {
        return this.razorpay.createSubscription(dto.planKey, {
            name: dto.name,
            email: dto.email,
            contact: dto.contact,
            gstin: dto.gstin,
        }, dto.billingCycles);
    }

    @Get('subscription/:id')
    @ApiOperation({ summary: 'Fetch subscription details' })
    async getSubscription(@Param('id') id: string) {
        return this.razorpay.fetchSubscription(id);
    }

    @Post('subscription/:id/cancel')
    @ApiOperation({ summary: 'Cancel a subscription' })
    @HttpCode(HttpStatus.OK)
    async cancelSubscription(
        @Param('id') id: string,
        @Body('cancelAtCycleEnd') cancelAtCycleEnd = true,
    ) {
        return this.razorpay.cancelSubscription(id, cancelAtCycleEnd);
    }

    @Post('order/create')
    @ApiOperation({ summary: 'Create a one-time payment order' })
    async createOrder(
        @Body() body: { amount: number; receipt: string; notes?: Record<string, string> },
    ) {
        return this.razorpay.createOrder(body);
    }

    @Post('payment/verify')
    @ApiOperation({ summary: 'Verify Razorpay payment signature after checkout' })
    @HttpCode(HttpStatus.OK)
    async verifyPayment(@Body() dto: VerifyPaymentDto) {
        const isValid = this.razorpay.verifyPaymentSignature(
            dto.razorpay_order_id,
            dto.razorpay_payment_id,
            dto.razorpay_signature,
        );
        if (!isValid) throw new BadRequestException('Invalid payment signature');
        return { verified: true, paymentId: dto.razorpay_payment_id };
    }

    @Post('webhook')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Razorpay webhook handler' })
    async handleWebhook(
        @Req() req: RawBodyRequest<Request>,
        @Headers('x-razorpay-signature') signature: string,
    ) {
        const rawBody = (req as any).rawBody?.toString() || JSON.stringify(req.body);
        const isValid = this.razorpay.verifyWebhookSignature(rawBody, signature);
        if (!isValid) throw new BadRequestException('Invalid webhook signature');

        const event = req.body as any;
        const eventType = event.event;

        switch (eventType) {
            case 'subscription.activated':
                await this.handleSubscriptionActivated(event.payload.subscription.entity);
                break;
            case 'subscription.charged':
                await this.handleSubscriptionCharged(event.payload.payment.entity);
                break;
            case 'subscription.cancelled':
                await this.handleSubscriptionCancelled(event.payload.subscription.entity);
                break;
            case 'payment.failed':
                await this.handlePaymentFailed(event.payload.payment.entity);
                break;
            default:
                break;
        }

        return { received: true };
    }

    private async handleSubscriptionActivated(subscription: any) {
        // TODO: Update org subscription status to ACTIVE in DB
    }

    private async handleSubscriptionCharged(payment: any) {
        // TODO: Record payment, generate GST invoice, notify org
    }

    private async handleSubscriptionCancelled(subscription: any) {
        // TODO: Update org subscription status to CANCELLED
    }

    private async handlePaymentFailed(payment: any) {
        // TODO: Notify org of failed payment, suspend access if grace period exceeded
    }
}
