'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard, Users, FileText, Activity, CreditCard,
    Settings, LogOut, ChevronLeft, Building2, Mic, Shield, Sparkles, Key,
    ClipboardCheck, BarChart3
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const navItems = [
    {
        title: 'Overview',
        items: [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ],
    },
    {
        title: 'MediSync AI',
        items: [
            { href: '/dashboard/prior-auth', label: 'Prior Authorizations', icon: Shield },
            { href: '/dashboard/claims', label: 'Claims Engine', icon: FileText },
            { href: '/dashboard/scribe', label: 'AI Scribe', icon: Mic },
            { href: '/dashboard/collaborate', label: 'Live Collab', icon: Users },
        ],
    },
    {
        title: 'ClinicaNote',
        items: [
            { href: '/dashboard/notes', label: 'Clinical Notes', icon: ClipboardCheck },
        ],
    },
    {
        title: 'Platform',
        items: [
            { href: '/dashboard/patients', label: 'Patients', icon: Users },
            { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
            { href: '/dashboard/abdm', label: 'ABDM / ABHA', icon: Shield },
            { href: '/dashboard/activity', label: 'Activity', icon: Activity },
            { href: '/dashboard/billing', label: 'Billing & Plans', icon: CreditCard },
            { href: '/dashboard/organization', label: 'Organization', icon: Building2 },
            { href: '/dashboard/api-keys', label: 'API Integrations', icon: Key },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ],
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div
            className={cn(
                'flex flex-col h-full bg-card border-r border-border transition-all duration-300',
                collapsed ? 'w-16' : 'w-64',
            )}
        >
            {/* Logo */}
            <div className="flex items-center justify-between px-4 py-5 border-b border-border">
                {!collapsed && (
                    <Link href="/dashboard" className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <p className="font-syne font-bold text-sm text-foreground leading-none">MediSync AI</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">Healthcare Platform</p>
                        </div>
                    </Link>
                )}
                {collapsed && (
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center mx-auto">
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={cn(
                        'p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors',
                        collapsed && 'hidden',
                    )}
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
                {navItems.map((group) => (
                    <div key={group.title}>
                        {!collapsed && (
                            <p className="px-3 mb-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                                {group.title}
                            </p>
                        )}
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        id={`nav-${item.href.split('/').pop()}`}
                                        className={cn(
                                            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150',
                                            collapsed && 'justify-center px-2',
                                            isActive
                                                ? 'bg-primary/10 text-primary font-medium'
                                                : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                                        )}
                                        title={collapsed ? item.label : undefined}
                                    >
                                        <Icon className={cn('shrink-0', isActive ? 'w-4 h-4' : 'w-4 h-4')} />
                                        {!collapsed && <span>{item.label}</span>}
                                        {isActive && !collapsed && (
                                            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User footer */}
            {!collapsed && (
                <div className="px-3 py-3 border-t border-border">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-xs font-bold text-white">
                            DR
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">Dr. Smith</p>
                            <p className="text-[10px] text-muted-foreground truncate">Oncology · Admin</p>
                        </div>
                        <button className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                            <LogOut className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
