'use client';

import { Search, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { NotificationDropdown } from './notification-dropdown';

const routeLabels: Record<string, string> = {
    '/dashboard': 'Overview Dashboard',
    '/dashboard/prior-auth': 'Prior Authorizations',
    '/dashboard/claims': 'Claims Management',
    '/dashboard/analytics': 'Revenue Analytics',
    '/dashboard/scribe': 'AI Medical Scribe',
    '/dashboard/notes': 'Clinical Notes',
    '/dashboard/patients': 'Patients',
    '/dashboard/billing': 'Billing & Subscription',
    '/dashboard/settings': 'Settings',
};

export function TopBar() {
    const { theme, setTheme } = useTheme();
    const pathname = usePathname();
    const title = routeLabels[pathname] || 'MediSync AI';

    return (
        <header className="h-14 border-b border-border px-6 flex items-center justify-between shrink-0 bg-card/50 backdrop-blur-sm">
            <h1 className="text-sm font-semibold text-foreground">{title}</h1>
            <div className="flex items-center gap-2">
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                        placeholder="Search patients, PAs, claims..."
                        className="pl-8 pr-4 py-1.5 text-xs bg-accent border border-border rounded-lg w-52 focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
                    />
                </div>
                <NotificationDropdown />
                <button
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                >
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
            </div>
        </header>
    );
}
