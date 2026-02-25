import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, pattern = 'MMM d, yyyy') {
    return format(new Date(date), pattern);
}

export function formatRelativeTime(date: string | Date) {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatCurrency(amount: number, currency = 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}

export function formatPercent(value: number, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
}

export function getPAStatusColor(status: string) {
    const map: Record<string, string> = {
        APPROVED: 'status-approved',
        DENIED: 'status-denied',
        SUBMITTED: 'status-submitted',
        PENDING_DECISION: 'status-pending',
        DRAFT: 'status-draft',
        APPEALED: 'status-appealed',
        PENDING_REVIEW: 'status-pending',
        CANCELLED: 'status-draft',
        EXPIRED: 'status-draft',
    };
    return map[status?.toUpperCase()] ?? 'status-draft';
}

export function getClaimStatusColor(status: string) {
    const map: Record<string, string> = {
        PAID: 'status-approved',
        DENIED: 'status-denied',
        SUBMITTED: 'status-submitted',
        PENDING_PAYMENT: 'status-pending',
        DRAFT: 'status-draft',
        APPEALED: 'status-appealed',
    };
    return map[status?.toUpperCase()] ?? 'status-draft';
}

export function getRiskColor(score: number) {
    if (score <= 0.3) return 'text-green-400';
    if (score <= 0.6) return 'text-yellow-400';
    return 'text-red-400';
}

export function getRiskLabel(score: number) {
    if (score <= 0.3) return 'Low Risk';
    if (score <= 0.6) return 'Medium Risk';
    return 'High Risk';
}

export function truncate(str: string, maxLength: number) {
    if (str.length <= maxLength) return str;
    return `${str.slice(0, maxLength)}...`;
}

export function getInitials(firstName: string, lastName: string) {
    return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();
}
