'use client';

import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, DollarSign } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

// Mock data (would come from /api/analytics/* in production)
const MOCK_APPROVAL_TRENDS = [
    { date: 'Feb 10', approved: 24, denied: 4, revenue: 28000 },
    { date: 'Feb 11', approved: 31, denied: 2, revenue: 35000 },
    { date: 'Feb 12', approved: 18, denied: 6, revenue: 21000 },
    { date: 'Feb 13', approved: 40, denied: 3, revenue: 48000 },
    { date: 'Feb 14', approved: 28, denied: 5, revenue: 32000 },
    { date: 'Feb 15', approved: 35, denied: 4, revenue: 41000 },
    { date: 'Feb 16', approved: 22, denied: 7, revenue: 26000 },
    { date: 'Feb 17', approved: 45, denied: 2, revenue: 53000 },
    { date: 'Feb 18', approved: 38, denied: 3, revenue: 45000 },
    { date: 'Feb 19', approved: 52, denied: 4, revenue: 62000 },
    { date: 'Feb 20', approved: 47, denied: 5, revenue: 56000 },
];

const MOCK_DENIAL_REASONS = [
    { reason: 'Medical Necessity Not Met', count: 34 },
    { reason: 'Incomplete Documentation', count: 28 },
    { reason: 'Prior Auth Required', count: 19 },
    { reason: 'Provider Not In-Network', count: 14 },
    { reason: 'Duplicate Claim', count: 8 },
];

const PAYER_MIX = [
    { name: 'Medicare', value: 35 },
    { name: 'Medicaid', value: 20 },
    { name: 'UnitedHealth', value: 18 },
    { name: 'Aetna', value: 12 },
    { name: 'Other', value: 15 },
];
const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#6b7280'];

const KpiCard = ({ title, value, subtext, trend, icon: Icon, color }: any) => (
    <div className="glass rounded-2xl p-5">
        <div className="flex items-start justify-between mb-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
                <Icon className="w-5 h-5" />
            </div>
            {trend !== undefined && (
                <span className={cn('flex items-center gap-0.5 text-xs font-medium', trend >= 0 ? 'text-green-400' : 'text-red-400')}>
                    {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(trend)}%
                </span>
            )}
        </div>
        <p className="text-2xl font-bold font-syne">{value}</p>
        <p className="text-sm font-medium text-foreground mt-0.5">{title}</p>
        {subtext && <p className="text-xs text-muted-foreground mt-0.5">{subtext}</p>}
    </div>
);

export default function AnalyticsPage() {
    return (
        <div className="space-y-6 animate-fadeIn">
            <div>
                <h1 className="text-2xl font-bold font-syne flex items-center gap-2">
                    <BarChart3 className="w-6 h-6 text-primary" />
                    Revenue Cycle Analytics
                </h1>
                <p className="text-sm text-muted-foreground mt-1">Real-time performance metrics and financial insights</p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard title="Total Revenue" value="$4.82M" subtext="YTD collected" trend={12.4} icon={DollarSign} color="bg-green-500/10 text-green-400" />
                <KpiCard title="Approval Rate" value="91.2%" subtext="Last 30 days" trend={3.1} icon={CheckCircle2} color="bg-blue-500/10 text-blue-400" />
                <KpiCard title="Denial Rate" value="8.8%" subtext="Last 30 days" trend={-1.4} icon={AlertTriangle} color="bg-orange-500/10 text-orange-400" />
                <KpiCard title="Avg. Days to Collect" value="18.3" subtext="vs 24.1 last quarter" trend={-24} icon={BarChart3} color="bg-violet-500/10 text-violet-400" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Approval Trends */}
                <div className="lg:col-span-2 glass rounded-2xl p-5">
                    <h3 className="font-semibold mb-4">Approval Trends</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={MOCK_APPROVAL_TRENDS}>
                            <defs>
                                <linearGradient id="approvedGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7280' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} width={30} />
                            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 12 }} />
                            <Area type="monotone" dataKey="approved" stroke="#3b82f6" fill="url(#approvedGrad)" strokeWidth={2} name="Approved" />
                            <Area type="monotone" dataKey="denied" stroke="#ef4444" fill="none" strokeWidth={2} strokeDasharray="4 4" name="Denied" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Payer Mix */}
                <div className="glass rounded-2xl p-5">
                    <h3 className="font-semibold mb-4">Payer Mix</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie data={PAYER_MIX} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value">
                                {PAYER_MIX.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Pie>
                            <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 12 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                        {PAYER_MIX.map((p, i) => (
                            <div key={p.name} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                    <span className="text-muted-foreground">{p.name}</span>
                                </div>
                                <span className="font-medium">{p.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Denial Reasons */}
            <div className="glass rounded-2xl p-5">
                <h3 className="font-semibold mb-4">Top Denial Reasons</h3>
                <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={MOCK_DENIAL_REASONS} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7280' }} />
                        <YAxis dataKey="reason" type="category" tick={{ fontSize: 10, fill: '#6b7280' }} width={180} />
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 12 }} />
                        <Bar dataKey="count" fill="#8b5cf6" radius={[0, 6, 6, 0]} name="Cases" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
