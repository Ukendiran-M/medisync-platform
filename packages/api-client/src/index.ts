/**
 * @medisync/api-client
 * Typed API client for all MediSync platform services.
 * Used by web and admin apps.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    const res = await fetch(`${BASE_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options?.headers,
        },
        ...options,
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(error.message ?? `HTTP ${res.status}`);
    }
    return res.json();
}

// ── Auth ─────────────────────────────────────────────────────────────────────
export const auth = {
    login: (email: string, password: string) =>
        request<{ accessToken: string; refreshToken: string }>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    register: (data: Record<string, string>) =>
        request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    refresh: (refreshToken: string) =>
        request<{ accessToken: string }>('/api/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        }),
};

// ── Prior Authorizations ─────────────────────────────────────────────────────
export const priorAuth = {
    list: (params?: Record<string, string>) =>
        request(`/api/medisync/prior-authorizations?${new URLSearchParams(params)}`),
    get: (id: string) => request(`/api/medisync/prior-authorizations/${id}`),
    create: (data: Record<string, any>) =>
        request('/api/medisync/prior-authorizations', { method: 'POST', body: JSON.stringify(data) }),
    submit: (id: string) =>
        request(`/api/medisync/prior-authorizations/${id}/submit`, { method: 'POST' }),
    appeal: (id: string, reason: string) =>
        request(`/api/medisync/prior-authorizations/${id}/appeal`, {
            method: 'POST',
            body: JSON.stringify({ reason }),
        }),
};

// ── Claims ────────────────────────────────────────────────────────────────────
export const claims = {
    list: () => request('/api/medisync/claims'),
    get: (id: string) => request(`/api/medisync/claims/${id}`),
    create: (data: Record<string, any>) =>
        request('/api/medisync/claims', { method: 'POST', body: JSON.stringify(data) }),
    submit: (id: string) =>
        request(`/api/medisync/claims/${id}/submit`, { method: 'POST' }),
};

// ── Clinical Notes ────────────────────────────────────────────────────────────
export const clinicalNotes = {
    list: (params?: Record<string, string>) =>
        request(`/api/clinica/notes?${new URLSearchParams(params)}`),
    get: (id: string) => request(`/api/clinica/notes/${id}`),
    approve: (id: string) =>
        request(`/api/clinica/notes/${id}/approve`, { method: 'POST' }),
    syncToEhr: (id: string) =>
        request(`/api/clinica/notes/${id}/sync-to-ehr`, { method: 'POST' }),
};

// ── Analytics ─────────────────────────────────────────────────────────────────
export const analytics = {
    dashboard: () => request('/api/medisync/analytics/revenue'),
    approvalTrends: (days = 30) =>
        request(`/api/medisync/analytics/approval-trends?days=${days}`),
    denialReasons: () => request('/api/medisync/analytics/denial-reasons'),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const ai = {
    predictOutcome: (patientData: Record<string, any>) =>
        request('/api/ai/predict/patient-outcome', { method: 'POST', body: JSON.stringify(patientData) }),
    forecastRevenue: (data: Record<string, any>) =>
        request('/api/ai/predict/cash-flow', { method: 'POST', body: JSON.stringify(data) }),
};
