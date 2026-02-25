import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';

export interface CreateOrderDto {
    amount: number; // in rupees
    currency?: string;
    receipt: string;
    notes?: Record<string, string>;
}

export interface SubscriptionPlan {
    planId: string;
    planName: string;
    amount: number; // in paise (1 INR = 100 paise)
    interval: 'monthly' | 'yearly';
}

// MediSync India Subscription Plans (INR pricing)
export const INDIA_PLANS = {
    STARTER_MONTHLY: {
        planId: 'medisync_starter_monthly',
        planName: 'Starter Monthly',
        amount: 2499900, // ₹24,999/month
        interval: 'monthly' as const,
        features: {
            maxProviders: 1,
            maxPAsPerMonth: 200,
            maxNotesPerMonth: 500,
            description: 'Ideal for solo practitioners and small clinics',
        },
    },
    PROFESSIONAL_MONTHLY: {
        planId: 'medisync_professional_monthly',
        planName: 'Professional Monthly',
        amount: 7499900, // ₹74,999/month
        interval: 'monthly' as const,
        features: {
            maxProviders: 5,
            maxPAsPerMonth: 1000,
            maxNotesPerMonth: 3000,
            description: 'For multi-specialty clinics and small hospitals',
        },
    },
    ENTERPRISE_MONTHLY: {
        planId: 'medisync_enterprise_monthly',
        planName: 'Enterprise Monthly',
        amount: 0, // Custom pricing
        interval: 'monthly' as const,
        features: {
            maxProviders: -1, // Unlimited
            maxPAsPerMonth: -1,
            maxNotesPerMonth: -1,
            description: 'For large hospitals and healthcare networks',
        },
    },
    STARTER_YEARLY: {
        planId: 'medisync_starter_yearly',
        planName: 'Starter Yearly',
        amount: 24999000 * 10, // ₹2,49,990/year (2 months free)
        interval: 'yearly' as const,
        features: {
            maxProviders: 1,
            maxPAsPerMonth: 200,
            maxNotesPerMonth: 500,
            description: '2 months free with annual plan',
        },
    },
    PROFESSIONAL_YEARLY: {
        planId: 'medisync_professional_yearly',
        planName: 'Professional Yearly',
        amount: 74999000 * 10, // ₹7,49,990/year (2 months free)
        interval: 'yearly' as const,
        features: {
            maxProviders: 5,
            maxPAsPerMonth: 1000,
            maxNotesPerMonth: 3000,
            description: '2 months free with annual plan',
        },
    },
};

@Injectable()
export class RazorpayService {
    private readonly logger = new Logger(RazorpayService.name);
    private readonly razorpay: Razorpay;

    constructor(private readonly config: ConfigService) {
        this.razorpay = new Razorpay({
            key_id: config.getOrThrow('RAZORPAY_KEY_ID'),
            key_secret: config.getOrThrow('RAZORPAY_KEY_SECRET'),
        });
        this.logger.log('Razorpay initialized');
    }

    // ── Orders ─────────────────────────────────────────────────

    async createOrder(dto: CreateOrderDto) {
        try {
            const order = await this.razorpay.orders.create({
                amount: dto.amount * 100, // Convert to paise
                currency: dto.currency || 'INR',
                receipt: dto.receipt,
                notes: dto.notes || {},
            });
            this.logger.log(`Created Razorpay order: ${order.id} for ₹${dto.amount}`);
            return order;
        } catch (err) {
            this.logger.error(`Failed to create Razorpay order: ${err.message}`);
            throw new BadRequestException('Payment order creation failed');
        }
    }

    // ── Subscriptions ──────────────────────────────────────────

    async createSubscription(
        planKey: keyof typeof INDIA_PLANS,
        customerDetails: {
            name: string;
            email: string;
            contact: string; // Indian phone (+91XXXXXXXXXX)
            gstin?: string;
        },
        totalBillingCycles: number = 12,
    ) {
        const plan = INDIA_PLANS[planKey];
        if (!plan) throw new BadRequestException(`Invalid plan: ${planKey}`);

        // Create Razorpay Plan if not exists
        const razorpayPlan = await this.createOrFetchPlan(plan);

        // Create customer
        const customer = await this.razorpay.customers.create({
            name: customerDetails.name,
            email: customerDetails.email,
            contact: customerDetails.contact,
            gstin: customerDetails.gstin,
        });

        // Create subscription
        const subscription = await this.razorpay.subscriptions.create({
            plan_id: razorpayPlan.id,
            customer_notify: 1,
            total_count: totalBillingCycles,
            notes: {
                medisync_plan: planKey,
                gstin: customerDetails.gstin || '',
            },
        });

        this.logger.log(`Created subscription ${subscription.id} for customer ${customer.id}`);

        return {
            subscription,
            customer,
            plan: razorpayPlan,
            planDetails: plan.features,
        };
    }

    async fetchSubscription(subscriptionId: string) {
        return this.razorpay.subscriptions.fetch(subscriptionId);
    }

    async cancelSubscription(subscriptionId: string, cancelAtCycleEnd = true) {
        return this.razorpay.subscriptions.cancel(subscriptionId, cancelAtCycleEnd);
    }

    // ── Payments ───────────────────────────────────────────────

    async fetchPayment(paymentId: string) {
        return this.razorpay.payments.fetch(paymentId);
    }

    async capturePayment(paymentId: string, amount: number) {
        return this.razorpay.payments.capture(paymentId, amount * 100, 'INR');
    }

    async refundPayment(paymentId: string, amount?: number) {
        return this.razorpay.payments.refund(paymentId, {
            amount: amount ? amount * 100 : undefined,
        });
    }

    // ── Invoices ───────────────────────────────────────────────

    async createInvoice(invoiceData: {
        type: 'invoice';
        customerId: string;
        description: string;
        lineItems: Array<{
            name: string;
            amount: number; // in rupees
            quantity: number;
            hsn?: string; // HSN code for GST
        }>;
        gstPercentage?: number; // 18% GST on software services
        expiryAt?: number;
    }) {
        const lineItems = invoiceData.lineItems.map((item) => ({
            name: item.name,
            amount: item.amount * 100,
            quantity: item.quantity,
            hsn_code: item.hsn || '998314', // Software services HSN code
        }));

        const subtotal = invoiceData.lineItems.reduce(
            (sum, i) => sum + i.amount * i.quantity,
            0,
        );
        const gst = invoiceData.gstPercentage
            ? subtotal * (invoiceData.gstPercentage / 100)
            : 0;

        const invoice = await this.razorpay.invoices.create({
            type: 'invoice',
            customer_id: invoiceData.customerId,
            description: invoiceData.description,
            line_items: lineItems as any,
            sms_notify: 1,
            email_notify: 1,
            expire_by: invoiceData.expiryAt,
        });

        this.logger.log(`Invoice created: ${invoice.id} for ₹${subtotal + gst}`);
        return { invoice, subtotal, gst, total: subtotal + gst };
    }

    // ── Webhook Verification ───────────────────────────────────

    verifyWebhookSignature(body: string, signature: string): boolean {
        const webhookSecret = this.config.getOrThrow('RAZORPAY_WEBHOOK_SECRET');
        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(body)
            .digest('hex');
        return expectedSignature === signature;
    }

    verifyPaymentSignature(
        orderId: string,
        paymentId: string,
        signature: string,
    ): boolean {
        const keySecret = this.config.getOrThrow('RAZORPAY_KEY_SECRET');
        const expectedSignature = crypto
            .createHmac('sha256', keySecret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');
        return expectedSignature === signature;
    }

    // ── Private Helpers ────────────────────────────────────────

    private async createOrFetchPlan(plan: (typeof INDIA_PLANS)[keyof typeof INDIA_PLANS]) {
        try {
            // Try to list plans and find matching
            const plans = await this.razorpay.plans.all({ count: 100 });
            const existing = (plans as any).items?.find(
                (p: any) => p.item?.name === plan.planName,
            );
            if (existing) return existing;

            // Create new plan
            return await this.razorpay.plans.create({
                period: plan.interval === 'monthly' ? 'monthly' : 'yearly',
                interval: 1,
                item: {
                    name: plan.planName,
                    amount: plan.amount,
                    currency: 'INR',
                    description: plan.features.description,
                },
            });
        } catch (err) {
            this.logger.error(`Plan creation failed: ${err.message}`);
            throw err;
        }
    }
}
