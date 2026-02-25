/**
 * @medisync/utils
 * Shared utility functions used across the platform.
 */

// ── Date formatting ──────────────────────────────────────────────────────────
export function formatDate(date: Date | string, locale = 'en-IN'): string {
    return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(date));
}

export function formatCurrency(amount: number, currency = 'INR'): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
}

// ── Status helpers ───────────────────────────────────────────────────────────
export function getStatusColor(status: string): string {
    const map: Record<string, string> = {
        APPROVED: 'text-green-400',
        PAID: 'text-green-400',
        DENIED: 'text-red-400',
        PENDING: 'text-yellow-400',
        SUBMITTED: 'text-blue-400',
        DRAFT: 'text-muted-foreground',
    };
    return map[status.toUpperCase()] ?? 'text-muted-foreground';
}

// ── String helpers ───────────────────────────────────────────────────────────
export function truncate(str: string, maxLength = 60): string {
    return str.length > maxLength ? `${str.slice(0, maxLength)}…` : str;
}

export function initials(firstName: string, lastName: string): string {
    return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
}

// ── ABHA/NPI Validation ──────────────────────────────────────────────────────
export function isValidAbha(abha: string): boolean {
    // ABHA number is 14 digits
    return /^\d{14}$/.test(abha);
}

export function isValidNpi(npi: string): boolean {
    return /^\d{10}$/.test(npi);
}

// ── Clinical helpers ─────────────────────────────────────────────────────────
export function getDenialRiskLabel(score: number): 'Low' | 'Medium' | 'High' {
    if (score < 0.3) return 'Low';
    if (score < 0.6) return 'Medium';
    return 'High';
}

export function getDenialRiskColor(score: number): string {
    if (score < 0.3) return 'text-green-400';
    if (score < 0.6) return 'text-yellow-400';
    return 'text-red-400';
}
