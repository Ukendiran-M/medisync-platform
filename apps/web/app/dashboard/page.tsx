'use client';

import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
    CheckCircle2, Clock, AlertTriangle, FileText, TrendingUp, TrendingDown,
    ArrowUpRight, Sparkles, Shield, Mic, DollarSign, Activity,
} from 'lucide-react';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';

// ── Sample data (replace with useQuery hooks in production) ─────────────────
const approvalTrends = [
    { date: 'Jan', approved: 142, denied: 18, pending: 23 },
    { date: 'Feb', approved: 168, denied: 14, pending: 19 },
    { date: 'Mar', approved: 185, denied: 12, pending: 28 },
    { date: 'Apr', approved: 201, denied: 9, pending: 15 },
    { date: 'May', approved: 222, denied: 8, pending: 21 },
    { date: 'Jun', approved: 247, denied: 7, pending: 18 },
];

const revenueTrends = [
    { date: 'Jan', charged: 420000, collected: 378000 },
    { date: 'Feb', charged: 485000, collected: 441000 },
    { date: 'Mar', charged: 512000, collected: 471000 },
    { date: 'Apr', charged: 498000, collected: 463000 },
    { date: 'May', charged: 543000, collected: 508000 },
    { date: 'Jun', charged: 581000, collected: 549000 },
];

const denialReasons = [
    { reason: 'Medical Necessity', count: 34, fill: '#3b82f6' },
    { reason: 'Missing Documentation', count: 28, fill: '#8b5cf6' },
    { reason: 'Not Covered', count: 19, fill: '#f59e0b' },
    { reason: 'Prior Auth Expired', count: 12, fill: '#ef4444' },
    { reason: 'Other', count: 7, fill: '#6b7280' },
];

const recentPAs = [
    { id: '1', patient: 'John Carter', procedure: 'MRI Brain w/o Contrast', payer: 'UnitedHealth', status: 'APPROVED', risk: 0.12, time: '2h ago' },
    { id: '2', patient: 'Sarah Williams', procedure: 'Chemotherapy — FOLFOX', payer: 'Aetna', status: 'PENDING_DECISION', risk: 0.34, time: '4h ago' },
    { id: '3', patient: 'Michael Chen', procedure: 'Cardiac Catheterization', payer: 'Blue Cross', status: 'SUBMITTED', risk: 0.28, time: '5h ago' },
    { id: '4', patient: 'Emily Davis', procedure: 'Radiation Therapy', payer: 'Cigna', status: 'DENIED', risk: 0.78, time: '6h ago' },
    { id: '5', patient: 'Robert Kim', procedure: 'Spinal Fusion L4-L5', payer: 'Humana', status: 'APPROVED', risk: 0.15, time: '8h ago' },
];

// ── KPI Card ─────────────────────────────────────────────────────────────────
function MetricCard({
    title, value, subtitle, trend, trendLabel, icon: Icon, iconBg, glow,
}: {
    title: string;
    value: string | number;
    subtitle?: string;
    trend?: number;
    trendLabel?: string;
    icon: React.ElementType;
    iconBg: string;
    glow?: string;
}) {
    const isPositive = (trend ?? 0) >= 0;
    return (
        <div className={cn('card-hover glass rounded-2xl p-5 shadow-xl', glow)}>
            <div className="flex items-start justify-between mb-4">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', iconBg)}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
                {trend !== undefined && (
                    <div
                        className={cn(
                            'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
                            isPositive
                                ? 'text-green-400 bg-green-500/10'
                                : 'text-red-400 bg-red-500/10',
                        )}
                    >
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(trend).toFixed(1)}%
                    </div>
                )}
            </div>
            <p className="text-2xl font-bold font-syne text-foreground mb-0.5">{value}</p>
            <p className="text-sm font-medium text-foreground/80">{title}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
            {trendLabel && <p className="text-xs text-muted-foreground mt-1">{trendLabel}</p>}
        </div>
    );
}

// ── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
    const map: Record<string, { label: string; className: string }> = {
        APPROVED: { label: 'Approved', className: 'status-approved' },
        DENIED: { label: 'Denied', className: 'status-denied' },
        SUBMITTED: { label: 'Submitted', className: 'status-submitted' },
        PENDING_DECISION: { label: 'Pending', className: 'status-pending' },
        DRAFT: { label: 'Draft', className: 'status-draft' },
    };
    const config = map[status] ?? { label: status, className: 'status-draft' };
    return (
        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium', config.className)}>
            {config.label}
        </span>
    );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function DashboardPage() {
    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-syne text-foreground flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-blue-400" />
                        Platform Overview
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Real-time metrics — February 2026
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-xs text-green-400 font-medium">All Systems Operational</span>
                    </div>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <MetricCard
                    title="PA Approval Rate"
                    value="96.8%"
                    trend={3.2}
                    trendLabel="vs. last month"
                    icon={Shield}
                    iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
                    glow="shadow-xl shadow-blue-500/10"
                />
                <MetricCard
                    title="Avg. Approval Time"
                    value="19h"
                    trend={-24.5}
                    trendLabel="↓ from 25h last month"
                    icon={Clock}
                    iconBg="bg-gradient-to-br from-violet-500 to-violet-600"
                    glow="shadow-xl shadow-violet-500/10"
                />
                <MetricCard
                    title="Revenue Collected"
                    value={formatCurrency(549000)}
                    trend={8.1}
                    trendLabel="vs. last month"
                    icon={DollarSign}
                    iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
                    glow="shadow-xl shadow-green-500/10"
                />
                <MetricCard
                    title="AI Notes Created"
                    value="1,247"
                    subtitle="This month"
                    trend={15.3}
                    icon={Mic}
                    iconBg="bg-gradient-to-br from-amber-500 to-orange-500"
                    glow="shadow-xl shadow-amber-500/10"
                />
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Pending PAs', value: '47', icon: FileText, color: 'text-blue-400' },
                    { label: 'Denied This Month', value: '12', icon: AlertTriangle, color: 'text-red-400' },
                    { label: 'Claim Denial Rate', value: '4.2%', icon: Activity, color: 'text-yellow-400' },
                    { label: 'Net Collection Rate', value: '94.5%', icon: CheckCircle2, color: 'text-green-400' },
                ].map((item) => (
                    <div key={item.label} className="glass rounded-xl p-4">
                        <item.icon className={cn('w-4 h-4 mb-2', item.color)} />
                        <p className="text-xl font-bold font-syne">{item.value}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.label}</p>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                {/* PA Approval Trends */}
                <div className="lg:col-span-3 glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="font-syne font-semibold text-foreground">PA Approval Trends</h2>
                            <p className="text-xs text-muted-foreground mt-0.5">Last 6 months by status</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />Approved</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-violet-500 inline-block" />Pending</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" />Denied</span>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={approvalTrends} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="approved" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="pending" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                            <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                            <Area type="monotone" dataKey="approved" stroke="#3b82f6" strokeWidth={2} fill="url(#approved)" />
                            <Area type="monotone" dataKey="pending" stroke="#8b5cf6" strokeWidth={2} fill="url(#pending)" />
                            <Area type="monotone" dataKey="denied" stroke="#ef4444" strokeWidth={2} fill="none" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Denial Reasons */}
                <div className="lg:col-span-2 glass rounded-2xl p-5">
                    <h2 className="font-syne font-semibold text-foreground mb-1">Denial Reasons</h2>
                    <p className="text-xs text-muted-foreground mb-5">Top denial categories this month</p>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie data={denialReasons} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="count">
                                {denialReasons.map((entry, index) => (
                                    <Cell key={index} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                        {denialReasons.slice(0, 3).map((item) => (
                            <div key={item.reason} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ background: item.fill }} />
                                    <span className="text-muted-foreground">{item.reason}</span>
                                </div>
                                <span className="font-medium">{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Revenue Chart */}
            <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="font-syne font-semibold text-foreground">Revenue Cycle Performance</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">Charged vs. Collected — 6 month trend</p>
                    </div>
                    <div className="text-right">
                        <p className="text-lg font-bold text-foreground">$549K</p>
                        <p className="text-xs text-green-400 flex items-center gap-1 justify-end">
                            <TrendingUp className="w-3 h-3" /> +8.1% vs last month
                        </p>
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={revenueTrends} margin={{ top: 0, right: 0, left: 0, bottom: 0 }} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false}
                            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                            formatter={(v: number) => [formatCurrency(v), '']} />
                        <Bar dataKey="charged" fill="#3b82f620" radius={[4, 4, 0, 0]} stroke="#3b82f6" strokeWidth={1} />
                        <Bar dataKey="collected" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Recent PAs Table */}
            <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-syne font-semibold text-foreground">Recent Prior Authorizations</h2>
                    <a href="/dashboard/prior-auth" className="text-xs text-primary hover:underline flex items-center gap-1">
                        View All <ArrowUpRight className="w-3 h-3" />
                    </a>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border">
                                {['Patient', 'Procedure', 'Payer', 'Status', 'AI Risk', 'Time'].map((h) => (
                                    <th key={h} className="text-left pb-3 font-medium text-muted-foreground text-xs px-2 first:pl-0 last:pr-0">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {recentPAs.map((pa) => (
                                <tr key={pa.id} className="hover:bg-accent/50 transition-colors cursor-pointer">
                                    <td className="py-3 px-2 first:pl-0 font-medium text-foreground text-xs">{pa.patient}</td>
                                    <td className="py-3 px-2 text-muted-foreground text-xs max-w-[180px] truncate">{pa.procedure}</td>
                                    <td className="py-3 px-2 text-muted-foreground text-xs">{pa.payer}</td>
                                    <td className="py-3 px-2"><StatusBadge status={pa.status} /></td>
                                    <td className="py-3 px-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 rounded-full bg-border overflow-hidden">
                                                <div
                                                    className={cn('h-full rounded-full', pa.risk <= 0.3 ? 'bg-green-400' : pa.risk <= 0.6 ? 'bg-yellow-400' : 'bg-red-400')}
                                                    style={{ width: `${pa.risk * 100}%` }}
                                                />
                                            </div>
                                            <span className={cn('text-xs font-medium', pa.risk <= 0.3 ? 'text-green-400' : pa.risk <= 0.6 ? 'text-yellow-400' : 'text-red-400')}>
                                                {pa.risk <= 0.3 ? 'Low' : pa.risk <= 0.6 ? 'Med' : 'High'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-2 last:pr-0 text-muted-foreground text-xs whitespace-nowrap">{pa.time}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
