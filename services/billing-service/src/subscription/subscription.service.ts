import { Injectable } from '@nestjs/common';

export type SubscriptionTier = 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';

const PLANS: Record<SubscriptionTier, { name: string; price: number; currency: string; features: string[] }> = {
    STARTER: {
        name: 'Starter',
        price: 24999,
        currency: 'INR',
        features: ['50 Prior Auths/month', '100 Notes/month', '2 Providers', 'Email Support'],
    },
    PROFESSIONAL: {
        name: 'Professional',
        price: 74999,
        currency: 'INR',
        features: ['Unlimited Prior Auths', 'Unlimited Notes', '20 Providers', 'ABDM Integration', 'Priority Support'],
    },
    ENTERPRISE: {
        name: 'Enterprise',
        price: 0,
        currency: 'INR',
        features: ['Everything in Professional', 'Custom Integrations', 'Dedicated SLA', 'White-label options'],
    },
};

@Injectable()
export class SubscriptionService {
    getPlans() {
        return Object.entries(PLANS).map(([tier, plan]) => ({ tier, ...plan }));
    }

    getPlanDetails(tier: SubscriptionTier) {
        return { tier, ...PLANS[tier] };
    }

    async createSubscription(organizationId: string, tier: SubscriptionTier, razorpayOrderId?: string) {
        const plan = PLANS[tier];
        // In production: persists to DB and triggers Razorpay payment flow
        return {
            organizationId,
            tier,
            planName: plan.name,
            amount: plan.price,
            currency: plan.currency,
            status: tier === 'ENTERPRISE' ? 'ACTIVE' : 'PENDING_PAYMENT',
            createdAt: new Date().toISOString(),
        };
    }

    async getUsage(organizationId: string) {
        // In production: queries DB for actual usage counts
        return {
            organizationId,
            priorAuthsThisMonth: 34,
            notesThisMonth: 78,
            activeProviders: 3,
            usageUpdatedAt: new Date().toISOString(),
        };
    }
}
