'use client';

import { useState } from 'react';
import {
    Shield, Plus, Search, Filter, ChevronDown, Eye, Send, ArrowLeftRight,
    RefreshCw, Clock, CheckCircle2, XCircle, AlertTriangle, FileText,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';

const MOCK_PAS = [
    {
        id: '1', patient: 'John Carter', dob: '1970-03-15', procedure: 'MRI Brain w/o Contrast (70553)',
        payer: 'UnitedHealth', status: 'APPROVED', urgency: 'ROUTINE',
        submittedAt: '2026-02-20T09:00:00Z', approvalNumber: 'UH-2026-84921',
        riskScore: 0.12, provider: 'Dr. Martinez',
    },
    {
        id: '2', patient: 'Sarah Williams', dob: '1982-07-22', procedure: 'Chemotherapy — FOLFOX (96413)',
        payer: 'Aetna', status: 'PENDING_DECISION', urgency: 'URGENT',
        submittedAt: '2026-02-20T11:30:00Z', approvalNumber: null,
        riskScore: 0.34, provider: 'Dr. Kim',
    },
    {
        id: '3', patient: 'Michael Chen', dob: '1965-11-08', procedure: 'Cardiac Catheterization (93454)',
        payer: 'Blue Cross', status: 'SUBMITTED', urgency: 'ROUTINE',
        submittedAt: '2026-02-20T13:15:00Z', approvalNumber: null,
        riskScore: 0.28, provider: 'Dr. Patel',
    },
    {
        id: '4', patient: 'Emily Davis', dob: '1958-04-30', procedure: 'Radiation — IMRT (77385)',
        payer: 'Cigna', status: 'DENIED', urgency: 'ROUTINE',
        submittedAt: '2026-02-19T08:00:00Z', approvalNumber: null,
        riskScore: 0.78, provider: 'Dr. Martinez',
    },
    {
        id: '5', patient: 'Robert Kim', dob: '1975-09-12', procedure: 'Spinal Fusion L4-L5 (22633)',
        payer: 'Humana', status: 'APPROVED', urgency: 'ROUTINE',
        submittedAt: '2026-02-19T10:30:00Z', approvalNumber: 'HU-2026-33201',
        riskScore: 0.15, provider: 'Dr. Okonkwo',
    },
    {
        id: '6', patient: 'Lisa Johnson', dob: '1990-01-28', procedure: 'PET Scan (78816)',
        payer: 'Medicare', status: 'DRAFT', urgency: 'ROUTINE',
        submittedAt: null, approvalNumber: null,
        riskScore: 0.22, provider: 'Dr. Kim',
    },
];

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: React.ElementType }> = {
    APPROVED: { label: 'Approved', className: 'status-approved', icon: CheckCircle2 },
    DENIED: { label: 'Denied', className: 'status-denied', icon: XCircle },
    SUBMITTED: { label: 'Submitted', className: 'status-submitted', icon: Send },
    PENDING_DECISION: { label: 'Pending', className: 'status-pending', icon: Clock },
    DRAFT: { label: 'Draft', className: 'status-draft', icon: FileText },
    APPEALED: { label: 'Appealed', className: 'status-appealed', icon: ArrowLeftRight },
};

const URGENCY_CONFIG: Record<string, string> = {
    ROUTINE: 'text-muted-foreground',
    URGENT: 'text-yellow-400',
    EMERGENCY: 'text-red-400',
};

function StatusBadge({ status }: { status: string }) {
    const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT;
    const Icon = config.icon;
    return (
        <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', config.className)}>
            <Icon className="w-3 h-3" />
            {config.label}
        </span>
    );
}

export default function PriorAuthPage() {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const filtered = MOCK_PAS.filter((pa) => {
        const matchSearch = !search ||
            pa.patient.toLowerCase().includes(search.toLowerCase()) ||
            pa.procedure.toLowerCase().includes(search.toLowerCase()) ||
            pa.payer.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || pa.status === statusFilter;
        return matchSearch && matchStatus;
    });

    // Summary counts
    const counts = MOCK_PAS.reduce((acc, pa) => {
        acc[pa.status] = (acc[pa.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className="animate-fadeIn space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                        <Shield className="w-6 h-6 text-blue-400" />
                        Prior Authorizations
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">Manage and track all PA requests</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-medium transition-colors shadow-lg shadow-primary/20">
                    <Plus className="w-4 h-4" />
                    New PA Request
                </button>
            </div>

            {/* Status Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                    { status: 'APPROVED', label: 'Approved', color: 'text-green-400 bg-green-500/10 border-green-500/20' },
                    { status: 'DENIED', label: 'Denied', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
                    { status: 'SUBMITTED', label: 'Submitted', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
                    { status: 'PENDING_DECISION', label: 'Pending', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
                    { status: 'DRAFT', label: 'Draft', color: 'text-muted-foreground bg-muted border-border' },
                ].map((item) => (
                    <button
                        key={item.status}
                        onClick={() => setStatusFilter(statusFilter === item.status ? 'ALL' : item.status)}
                        className={cn(
                            'rounded-xl p-3 border text-center cursor-pointer transition-all',
                            item.color,
                            statusFilter === item.status ? 'ring-1 ring-current' : 'hover:opacity-80',
                        )}
                    >
                        <p className="text-xl font-bold font-syne">{counts[item.status] || 0}</p>
                        <p className="text-xs mt-0.5">{item.label}</p>
                    </button>
                ))}
            </div>

            {/* Filters & Search */}
            <div className="glass rounded-2xl p-4">
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            placeholder="Search patient, procedure, or payer..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-sm bg-accent/50 border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-3 py-2 bg-accent border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">
                        <Filter className="w-4 h-4" />
                        Filters
                        <ChevronDown className="w-3 h-3" />
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 bg-accent border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">
                        <RefreshCw className="w-3.5 h-3.5" />
                        Refresh
                    </button>
                    <span className="text-sm text-muted-foreground ml-auto">
                        {filtered.length} results
                    </span>
                </div>
            </div>

            {/* PA Table */}
            <div className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b border-border bg-accent/30">
                            <tr>
                                {['Patient', 'Procedure', 'Payer / Provider', 'Status', 'Urgency', 'AI Risk', 'Submitted', 'Actions'].map((h) => (
                                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground first:pl-6 last:pr-6">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.map((pa) => (
                                <tr key={pa.id} className="hover:bg-accent/30 transition-colors group">
                                    <td className="px-4 py-3.5 first:pl-6">
                                        <div>
                                            <p className="font-medium text-foreground text-xs">{pa.patient}</p>
                                            <p className="text-[10px] text-muted-foreground mt-0.5">
                                                DOB: {formatDate(pa.dob, 'MM/dd/yyyy')}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5 max-w-[200px]">
                                        <p className="text-xs text-foreground truncate">{pa.procedure}</p>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <p className="text-xs text-foreground">{pa.payer}</p>
                                        <p className="text-[10px] text-muted-foreground mt-0.5">{pa.provider}</p>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <StatusBadge status={pa.status} />
                                        {pa.approvalNumber && (
                                            <p className="text-[10px] text-muted-foreground mt-1"># {pa.approvalNumber}</p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className={cn('text-xs font-medium', URGENCY_CONFIG[pa.urgency])}>
                                            {pa.urgency.charAt(0) + pa.urgency.slice(1).toLowerCase()}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-14 h-1.5 rounded-full bg-border overflow-hidden">
                                                <div
                                                    className={cn('h-full rounded-full transition-all',
                                                        pa.riskScore <= 0.3 ? 'bg-green-400' : pa.riskScore <= 0.6 ? 'bg-yellow-400' : 'bg-red-400',
                                                    )}
                                                    style={{ width: `${pa.riskScore * 100}%` }}
                                                />
                                            </div>
                                            <span className={cn('text-[10px] font-medium',
                                                pa.riskScore <= 0.3 ? 'text-green-400' : pa.riskScore <= 0.6 ? 'text-yellow-400' : 'text-red-400',
                                            )}>
                                                {(pa.riskScore * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        {pa.submittedAt ? (
                                            <div>
                                                <p className="text-xs text-foreground">{formatDate(pa.submittedAt)}</p>
                                                <p className="text-[10px] text-muted-foreground">{formatRelativeTime(pa.submittedAt)}</p>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">Not submitted</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5 last:pr-6">
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors" title="View details">
                                                <Eye className="w-3.5 h-3.5" />
                                            </button>
                                            {pa.status === 'DRAFT' && (
                                                <button className="p-1.5 rounded-md hover:bg-blue-500/10 text-muted-foreground hover:text-blue-400 transition-colors" title="Submit PA">
                                                    <Send className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            {pa.status === 'DENIED' && (
                                                <button className="p-1.5 rounded-md hover:bg-violet-500/10 text-muted-foreground hover:text-violet-400 transition-colors" title="Appeal">
                                                    <ArrowLeftRight className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                        <Shield className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No prior authorizations match your filters</p>
                    </div>
                )}
            </div>
        </div>
    );
}
