'use client';

import { useState } from 'react';
import {
    FileText, Plus, Search, Filter, IndianRupee, CheckCircle2, XCircle,
    Clock, Send, AlertTriangle, ArrowUpRight, TrendingUp, TrendingDown,
    Building2, ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Indian formatting helpers
function formatINR(amount: number) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

const MOCK_CLAIMS = [
    {
        id: '1', claimNumber: 'CLM/20260221/A1B2C3D4',
        patient: 'Rajesh Gupta', mrn: 'AH-2025-00142',
        payer: 'Star Health Insurance', tpa: 'Medi Assist',
        type: 'institutional', wardType: 'private',
        isCashless: true, rohiniCode: '110001001',
        admissionDate: '2026-02-15', dischargeDate: '2026-02-20',
        diagnoses: ['I25.10'], procedures: ['36.09'],
        totalINR: 385000, paidINR: 341500,
        status: 'PAID', preAuthNumber: 'STAR-PA-2026-00891',
        submittedDate: '2026-02-18',
    },
    {
        id: '2', claimNumber: 'CLM/20260220/E5F6G7H8',
        patient: 'Sunita Patel', mrn: 'AH-2025-00198',
        payer: 'HDFC ERGO', tpa: 'Vidal Health',
        type: 'professional', wardType: null,
        isCashless: false, rohiniCode: null,
        admissionDate: null, dischargeDate: null,
        diagnoses: ['C50.9'], procedures: ['85.41'],
        totalINR: 125000, paidINR: null,
        status: 'SUBMITTED', preAuthNumber: 'HDFC-PA-2026-04521',
        submittedDate: '2026-02-20',
    },
    {
        id: '3', claimNumber: 'CLM/20260219/I9J0K1L2',
        patient: 'Mohammed Anwar', mrn: 'AH-2025-00234',
        payer: 'Ayushman Bharat (PMJAY)', tpa: null,
        type: 'institutional', wardType: 'general',
        isCashless: true, rohiniCode: '110001001',
        admissionDate: '2026-02-10', dischargeDate: '2026-02-19',
        diagnoses: ['N18.6'], procedures: ['17.43'],
        totalINR: 180000, paidINR: 180000, // PMJAY covers full amount
        status: 'PAID', preAuthNumber: 'PMJAY-2026-MH-00567',
        submittedDate: '2026-02-12',
    },
    {
        id: '4', claimNumber: 'CLM/20260218/M3N4O5P6',
        patient: 'Lakshmi Devi', mrn: 'AH-2025-00089',
        payer: 'ICICI Lombard', tpa: 'MD India',
        type: 'professional', wardType: null,
        isCashless: true, rohiniCode: '110001001',
        admissionDate: null, dischargeDate: null,
        diagnoses: ['M16.11'], procedures: ['81.54'],
        totalINR: 265000, paidINR: null,
        status: 'DENIED', preAuthNumber: 'ICICI-PA-2026-00234',
        denialReason: 'Medical necessity not established — Hip replacement age criteria not met (< 60 years)',
        submittedDate: '2026-02-15',
    },
    {
        id: '5', claimNumber: 'CLM/20260217/Q7R8S9T0',
        patient: 'Arjun Singh', mrn: 'AH-2025-00312',
        payer: 'CGHS', tpa: null,
        type: 'institutional', wardType: 'semi_private',
        isCashless: true, rohiniCode: '110001001',
        admissionDate: '2026-02-14', dischargeDate: '2026-02-17',
        diagnoses: ['J18.9'], procedures: ['31.1'],
        totalINR: 95000, paidINR: null,
        status: 'PENDING_REVIEW', preAuthNumber: null,
        submittedDate: '2026-02-17',
    },
];

const STATUS_MAP: Record<string, { label: string; icon: React.ElementType; className: string }> = {
    PAID: { label: 'Paid', icon: CheckCircle2, className: 'status-approved' },
    SUBMITTED: { label: 'Submitted', icon: Send, className: 'status-submitted' },
    PENDING_REVIEW: { label: 'Under Review', icon: Clock, className: 'status-pending' },
    DENIED: { label: 'Denied', icon: XCircle, className: 'status-denied' },
    DRAFT: { label: 'Draft', icon: FileText, className: 'status-draft' },
};

export default function ClaimsPage() {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const filtered = MOCK_CLAIMS.filter((c) =>
        (statusFilter === 'ALL' || c.status === statusFilter) &&
        (!search || c.patient.toLowerCase().includes(search.toLowerCase()) ||
            c.claimNumber.toLowerCase().includes(search.toLowerCase()) ||
            c.payer.toLowerCase().includes(search.toLowerCase())),
    );

    const totalCharged = MOCK_CLAIMS.reduce((s, c) => s + c.totalINR, 0);
    const totalCollected = MOCK_CLAIMS.reduce((s, c) => s + (c.paidINR ?? 0), 0);
    const collectionRate = ((totalCollected / totalCharged) * 100).toFixed(1);
    const denied = MOCK_CLAIMS.filter((c) => c.status === 'DENIED').length;

    return (
        <div className="animate-fadeIn space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                        <IndianRupee className="w-6 h-6 text-green-400" />
                        Claims Management
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Cashless & reimbursement claims — All Indian insurers & TPAs
                    </p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-medium shadow-lg shadow-primary/20 transition-colors">
                    <Plus className="w-4 h-4" />
                    New Claim
                </button>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    {
                        label: 'Total Charged', value: formatINR(totalCharged),
                        icon: IndianRupee, color: 'text-foreground',
                        sub: `${MOCK_CLAIMS.length} claims`,
                    },
                    {
                        label: 'Total Collected', value: formatINR(totalCollected),
                        icon: TrendingUp, color: 'text-green-400',
                        sub: `${collectionRate}% collection rate`,
                    },
                    {
                        label: 'Cashless Claims', value: `${MOCK_CLAIMS.filter((c) => c.isCashless).length}`,
                        icon: Building2, color: 'text-blue-400',
                        sub: 'Via TPA / insurer',
                    },
                    {
                        label: 'Denial Rate', value: `${((denied / MOCK_CLAIMS.length) * 100).toFixed(0)}%`,
                        icon: AlertTriangle, color: 'text-red-400',
                        sub: `${denied} denied this period`,
                    },
                ].map((kpi) => (
                    <div key={kpi.label} className="glass rounded-xl p-4">
                        <kpi.icon className={cn('w-4 h-4 mb-1.5', kpi.color)} />
                        <p className="text-lg font-bold font-syne">{kpi.value}</p>
                        <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{kpi.sub}</p>
                    </div>
                ))}
            </div>

            {/* Status pills + search */}
            <div className="glass rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                    {[
                        { key: 'ALL', label: 'All Claims' },
                        { key: 'PAID', label: 'Paid' },
                        { key: 'SUBMITTED', label: 'Submitted' },
                        { key: 'PENDING_REVIEW', label: 'Under Review' },
                        { key: 'DENIED', label: 'Denied' },
                    ].map((f) => (
                        <button
                            key={f.key}
                            onClick={() => setStatusFilter(f.key)}
                            className={cn(
                                'px-3 py-1 rounded-full text-xs font-medium transition-all',
                                statusFilter === f.key
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-accent text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {f.label}
                        </button>
                    ))}
                    <div className="flex-1 relative ml-auto min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                        <input
                            placeholder="Search patient, claim, payer..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-sm bg-accent border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
                        />
                    </div>
                </div>
            </div>

            {/* Claims Table */}
            <div className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b border-border bg-accent/30">
                            <tr>
                                {['Claim #', 'Patient', 'Payer / TPA', 'Type', 'Charged', 'Collected', 'Status', 'Action'].map((h) => (
                                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground first:pl-6 last:pr-6">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.map((c) => {
                                const s = STATUS_MAP[c.status] ?? STATUS_MAP.DRAFT;
                                const StatusIcon = s.icon;
                                return (
                                    <tr key={c.id} className="hover:bg-accent/30 transition-colors group cursor-pointer">
                                        <td className="px-4 py-3.5 first:pl-6">
                                            <p className="text-xs font-mono text-foreground">{c.claimNumber.slice(-8)}</p>
                                            {c.isCashless && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-medium">Cashless</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <p className="text-xs font-medium text-foreground">{c.patient}</p>
                                            <p className="text-[10px] text-muted-foreground">{c.mrn}</p>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <p className="text-xs text-foreground">{c.payer}</p>
                                            {c.tpa && <p className="text-[10px] text-muted-foreground">TPA: {c.tpa}</p>}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <p className="text-xs text-foreground capitalize">{c.type}</p>
                                            {c.wardType && (
                                                <p className="text-[10px] text-muted-foreground capitalize">{c.wardType.replace('_', '-')} Ward</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <p className="text-xs font-medium text-foreground">{formatINR(c.totalINR)}</p>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            {c.paidINR ? (
                                                <p className="text-xs text-green-400 font-medium">{formatINR(c.paidINR)}</p>
                                            ) : (
                                                <p className="text-xs text-muted-foreground">—</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', s.className)}>
                                                <StatusIcon className="w-3 h-3" />
                                                {s.label}
                                            </span>
                                            {c.status === 'DENIED' && (
                                                <p className="text-[10px] text-red-400 mt-1 max-w-[180px] truncate" title={c.denialReason}>
                                                    {c.denialReason}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 last:pr-6">
                                            <button className="opacity-0 group-hover:opacity-100 text-xs text-primary hover:underline flex items-center gap-1 transition-all">
                                                View <ArrowUpRight className="w-3 h-3" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                        <IndianRupee className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No claims match your filters</p>
                    </div>
                )}
            </div>
        </div>
    );
}
