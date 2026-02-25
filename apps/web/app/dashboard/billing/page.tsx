'use client';

import { useState } from 'react';
import {
    CreditCard, CheckCircle2, Zap, Shield, Mic, BarChart3, ArrowRight,
    Star, Building2, Phone, Mail, Tag, Receipt, AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Indian Pricing Plans ──────────────────────────────────────────────────
const PLANS = [
    {
        key: 'STARTER_MONTHLY',
        name: 'Starter',
        priceMonthly: 24999,
        priceYearly: 24999 * 10,
        tagline: 'Solo practitioners & small clinics',
        color: 'from-blue-500 to-blue-600',
        shadow: 'shadow-blue-500/20',
        border: 'border-blue-500/30',
        features: [
            '1 Provider',
            '200 Pre-Auth requests/month',
            '500 AI Notes/month',
            'Star Health, HDFC ERGO, ICICI APIs',
            'ABDM / ABHA Integration',
            'ROHINI & Cashless Processing',
            'Email + WhatsApp Notifications',
            'Basic Analytics',
        ],
        popular: false,
    },
    {
        key: 'PROFESSIONAL_MONTHLY',
        name: 'Professional',
        priceMonthly: 74999,
        priceYearly: 74999 * 10,
        tagline: 'Multi-specialty clinics & hospitals',
        color: 'from-violet-500 to-violet-600',
        shadow: 'shadow-violet-500/20',
        border: 'border-violet-500/30',
        features: [
            '5 Providers',
            '1,000 Pre-Auth requests/month',
            '3,000 AI Notes/month',
            'All 19 Insurer integrations',
            'TPA Integration (7 Major TPAs)',
            'PMJAY / CGHS / ESIC Support',
            'ABDM Health Records Access',
            'Priority Support',
            'Advanced Revenue Analytics',
            'Custom Note Templates',
            'GST Invoice Generation',
        ],
        popular: true,
    },
    {
        key: 'ENTERPRISE_MONTHLY',
        name: 'Enterprise',
        priceMonthly: null,
        priceYearly: null,
        tagline: 'Hospital networks & healthcare chains',
        color: 'from-amber-500 to-orange-500',
        shadow: 'shadow-amber-500/20',
        border: 'border-amber-500/30',
        features: [
            'Unlimited Providers',
            'Unlimited Pre-Auths',
            'Unlimited AI Notes',
            'All Insurer & TPA Integrations',
            'Epic / Cerner EHR Integration',
            'Multi-branch Support',
            'White-label Option',
            'Custom AI Models',
            'Dedicated Account Manager',
            'SLA Guarantee',
            'On-premise Deployment Option',
            'NABH/JCI Compliance Reports',
        ],
        popular: false,
    },
];

const INSURERS_SUPPORTED = [
    'New India Assurance', 'Star Health', 'HDFC ERGO', 'ICICI Lombard',
    'Bajaj Allianz', 'Niva Bupa', 'Care Health', 'Aditya Birla Health',
    'Tata AIG', 'SBI General', 'PMJAY', 'CGHS', 'ESIC', '+6 more',
];

function formatINR(amount: number) {
    return `₹${amount.toLocaleString('en-IN')}`;
}

export default function BillingPage() {
    const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
    const [showCheckout, setShowCheckout] = useState(false);
    const [checkoutForm, setCheckoutForm] = useState({
        name: '', email: '', contact: '', gstin: '', orgName: '',
    });
    const [step, setStep] = useState<'plan' | 'details' | 'payment'>('plan');

    const currentPlan = 'STARTER_MONTHLY'; // From org subscription

    const handleSelectPlan = (key: string) => {
        if (key === 'ENTERPRISE_MONTHLY') {
            // Redirect to contact
            window.location.href = 'mailto:sales@medisync.in?subject=Enterprise Plan Inquiry';
            return;
        }
        setSelectedPlan(key);
        setStep('details');
        setShowCheckout(true);
    };

    const handlePayWithRazorpay = () => {
        const plan = PLANS.find((p) => p.key === selectedPlan);
        if (!plan) return;

        const amount = billing === 'monthly' ? plan.priceMonthly! : plan.priceYearly!;

        // Load Razorpay
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        document.body.appendChild(script);
        script.onload = () => {
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: amount * 100, // paise
                currency: 'INR',
                name: 'MediSync AI',
                description: `${plan.name} Plan — ${billing === 'monthly' ? 'Monthly' : 'Yearly'}`,
                image: '/logo.png',
                handler: function (response: any) {
                    // Verify on server
                    fetch('/api/billing/payment/verify', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }),
                    }).then(() => {
                        setStep('payment');
                    });
                },
                prefill: {
                    name: checkoutForm.name,
                    email: checkoutForm.email,
                    contact: checkoutForm.contact,
                },
                notes: { gstin: checkoutForm.gstin, plan: selectedPlan },
                theme: { color: '#3b82f6' },
            };
            const razor = new (window as any).Razorpay(options);
            razor.open();
        };
    };

    return (
        <div className="animate-fadeIn space-y-8">
            {/* Header */}
            <div className="text-center space-y-3">
                <h1 className="text-3xl font-bold font-syne gradient-text">
                    Healthcare AI for India
                </h1>
                <p className="text-muted-foreground">
                    Built for Indian insurance workflows — PMJAY, CGHS, all major health insurers & TPAs
                </p>

                {/* Billing toggle */}
                <div className="inline-flex items-center gap-3 bg-card border border-border rounded-xl p-1.5 mt-4">
                    <button
                        onClick={() => setBilling('monthly')}
                        className={cn(
                            'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                            billing === 'monthly' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >Monthly</button>
                    <button
                        onClick={() => setBilling('yearly')}
                        className={cn(
                            'px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5',
                            billing === 'yearly' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        Yearly
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-400 font-semibold">
                            2 Months FREE
                        </span>
                    </button>
                </div>
            </div>

            {/* Supported Insurers banner */}
            <div className="glass rounded-2xl p-4">
                <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">Insurer Coverage:</span>
                    {INSURERS_SUPPORTED.map((insurer) => (
                        <span key={insurer} className="px-2 py-0.5 bg-accent rounded-md text-xs text-foreground border border-border">
                            {insurer}
                        </span>
                    ))}
                </div>
            </div>

            {/* Plans Grid */}
            {step === 'plan' || !showCheckout ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {PLANS.map((plan) => {
                        const price = billing === 'monthly' ? plan.priceMonthly : plan.priceYearly;
                        const isCurrent = plan.key === currentPlan;
                        return (
                            <div
                                key={plan.key}
                                className={cn(
                                    'glass rounded-2xl p-6 border transition-all duration-200 flex flex-col',
                                    plan.popular ? `border-violet-500/40 shadow-xl shadow-violet-500/10` : 'border-border',
                                    plan.border,
                                )}
                            >
                                {plan.popular && (
                                    <div className="flex items-center gap-1.5 text-violet-400 text-xs font-semibold mb-3">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        Most Popular
                                    </div>
                                )}
                                {isCurrent && (
                                    <div className="flex items-center gap-1.5 text-green-400 text-xs font-semibold mb-3">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Current Plan
                                    </div>
                                )}

                                <h2 className="text-xl font-bold font-syne">{plan.name}</h2>
                                <p className="text-xs text-muted-foreground mt-1 mb-4">{plan.tagline}</p>

                                <div className="mb-5">
                                    {price ? (
                                        <>
                                            <div className="flex items-end gap-1.5">
                                                <span className="text-3xl font-bold font-syne">{formatINR(price)}</span>
                                                <span className="text-muted-foreground text-sm mb-1">
                                                    /{billing === 'monthly' ? 'month' : 'year'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">+ 18% GST applicable</p>
                                            {billing === 'yearly' && (
                                                <p className="text-xs text-green-400 mt-1">
                                                    Save {formatINR(price / 10 * 2)} vs monthly
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-2xl font-bold font-syne">Custom Pricing</div>
                                    )}
                                </div>

                                <ul className="space-y-2 flex-1 mb-6">
                                    {plan.features.map((feat) => (
                                        <li key={feat} className="flex items-start gap-2 text-xs text-muted-foreground">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0 mt-0.5" />
                                            {feat}
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    onClick={() => handleSelectPlan(plan.key)}
                                    disabled={isCurrent}
                                    className={cn(
                                        'w-full py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2',
                                        isCurrent
                                            ? 'bg-muted text-muted-foreground cursor-not-allowed'
                                            : plan.popular
                                                ? `bg-gradient-to-r ${plan.color} text-white shadow-lg hover:opacity-90`
                                                : 'border border-border text-foreground hover:bg-accent',
                                    )}
                                >
                                    {isCurrent ? 'Current Plan' : plan.priceMonthly ? 'Upgrade with Razorpay' : 'Contact Sales'}
                                    {!isCurrent && <ArrowRight className="w-4 h-4" />}
                                </button>
                            </div>
                        );
                    })}
                </div>
            ) : step === 'details' ? (
                /* Billing Details Form */
                <div className="max-w-lg mx-auto glass rounded-2xl p-6 space-y-4">
                    <h2 className="font-syne font-bold text-lg">Billing Details</h2>
                    <p className="text-sm text-muted-foreground">Required for GST invoice generation</p>
                    {[
                        { label: 'Organisation / Clinic Name', key: 'orgName', placeholder: 'Apollo Hospitals, Mumbai' },
                        { label: 'Contact Person Name', key: 'name', placeholder: 'Dr. Arun Kumar' },
                        { label: 'Email Address', key: 'email', placeholder: 'billing@clinic.in' },
                        { label: 'Mobile Number', key: 'contact', placeholder: '+91 98765 43210' },
                        { label: 'GSTIN (Optional)', key: 'gstin', placeholder: '27AABCA1234C1Z5' },
                    ].map((field) => (
                        <div key={field.key}>
                            <label className="text-xs font-medium text-muted-foreground">{field.label}</label>
                            <input
                                placeholder={field.placeholder}
                                value={(checkoutForm as any)[field.key]}
                                onChange={(e) => setCheckoutForm((f) => ({ ...f, [field.key]: e.target.value }))}
                                className="mt-1 w-full px-3 py-2 text-sm bg-accent border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                    ))}
                    <div className="flex gap-3 pt-2">
                        <button onClick={() => setShowCheckout(false)} className="flex-1 py-2.5 border border-border rounded-xl text-sm text-muted-foreground hover:text-foreground transition-colors">
                            Back
                        </button>
                        <button
                            onClick={handlePayWithRazorpay}
                            className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <CreditCard className="w-4 h-4" />
                            Pay with Razorpay
                        </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center">
                        Secured by Razorpay · 256-bit SSL · PCI DSS Compliant
                    </p>
                </div>
            ) : (
                /* Payment Success */
                <div className="max-w-md mx-auto glass rounded-2xl p-8 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                    </div>
                    <h2 className="text-xl font-bold font-syne">Payment Successful!</h2>
                    <p className="text-sm text-muted-foreground">
                        Your subscription has been activated. A GST invoice will be sent to {checkoutForm.email}.
                    </p>
                    <button
                        onClick={() => { setShowCheckout(false); setStep('plan'); }}
                        className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium"
                    >
                        Go to Dashboard
                    </button>
                </div>
            )}

            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { icon: Shield, title: 'IRDAI Compliant', desc: 'Built to Insurance Regulatory and Development Authority of India standards' },
                    { icon: Receipt, title: 'Auto GST Invoice', desc: 'Automatic GST-compliant invoices with HSN code 998314 for every billing cycle' },
                    { icon: Phone, title: 'WhatsApp Alerts', desc: 'PA approvals, claim payments, and denials via WhatsApp — not just email' },
                ].map((item) => (
                    <div key={item.title} className="glass rounded-xl p-4 flex items-start gap-3">
                        <item.icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
