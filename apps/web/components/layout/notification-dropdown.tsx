'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle2, AlertTriangle, FileText, Info, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

type NotificationType = 'PA_APPROVED' | 'PA_DENIED' | 'PA_PENDING' | 'CLAIM_PAID' | 'CLAIM_DENIED' | 'NOTE_READY' | 'NOTE_PENDING_REVIEW' | 'SYSTEM_ALERT';

interface AppNotification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    data?: any;
}

export function NotificationDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Only fetch if token is likely present. Mock for now if no real auth is active.
        fetchNotifications();

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            // In a real app we would call the /api/notifications endpoint.
            // Mocking for development preview
            const mockData: AppNotification[] = [
                {
                    id: '1', type: 'PA_APPROVED', title: 'Prior Auth Approved',
                    message: 'PA for John Doe (MRI Brain) was approved by Star Health.',
                    read: false, createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
                },
                {
                    id: '2', type: 'PA_DENIED', title: 'Action Required: PA Denied',
                    message: 'PA for Jane Smith was denied by HDFC ERGO. AI has drafted an appeal.',
                    read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
                },
                {
                    id: '3', type: 'CLAIM_PAID', title: 'Claim Paid',
                    message: 'Claim #CLM-1234 (₹45,000) was paid by ICICI Lombard.',
                    read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
                },
            ];
            setNotifications(mockData);
            setUnreadCount(mockData.filter(n => !n.read).length);
        } catch (error) {
            console.error('Failed to load notifications', error);
        }
    };

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    };

    const IconMap: Record<string, any> = {
        PA_APPROVED: { icon: CheckCircle2, color: 'text-green-400' },
        PA_DENIED: { icon: AlertTriangle, color: 'text-red-400' },
        CLAIM_PAID: { icon: CheckCircle2, color: 'text-green-400' },
        CLAIM_DENIED: { icon: AlertTriangle, color: 'text-red-400' },
        NOTE_READY: { icon: FileText, color: 'text-blue-400' },
        SYSTEM_ALERT: { icon: Info, color: 'text-violet-400' },
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
            >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full border border-card" />
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 glass rounded-xl shadow-xl shadow-black/20 border border-border z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-border flex items-center justify-between bg-card/50">
                        <h3 className="font-semibold text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-xs text-primary hover:underline"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="max-h-[70vh] overflow-y-auto">
                        {loading ? (
                            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                                <Loader2 className="w-5 h-5 animate-spin mb-2" />
                                <span className="text-xs">Loading...</span>
                            </div>
                        ) : notifications.length > 0 ? (
                            <div className="divide-y divide-border">
                                {notifications.map(notif => {
                                    const Icon = IconMap[notif.type]?.icon || Info;
                                    const color = IconMap[notif.type]?.color || 'text-muted-foreground';

                                    return (
                                        <div
                                            key={notif.id}
                                            onClick={() => markAsRead(notif.id)}
                                            className={cn(
                                                "p-4 hover:bg-accent/50 transition-colors cursor-pointer group",
                                                !notif.read && "bg-primary/5"
                                            )}
                                        >
                                            <div className="flex gap-3">
                                                <div className={cn("mt-0.5 shrink-0", color)}>
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className={cn("text-xs font-medium", !notif.read ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                                                        {notif.title}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                                        {notif.message}
                                                    </p>
                                                    <p className="text-[10px] text-muted-foreground/70">
                                                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                                                    </p>
                                                </div>
                                                {!notif.read && (
                                                    <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1 ml-auto" />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                                <Bell className="w-8 h-8 opacity-20 mb-3" />
                                <p className="text-sm">No new notifications</p>
                            </div>
                        )}
                    </div>

                    <div className="p-3 border-t border-border bg-card/50 text-center">
                        <button className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors">
                            View all notifications
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
