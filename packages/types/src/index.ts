// Core shared types for the MediSync AI & ClinicaNote platform

// ─── Base Types ─────────────────────────────────────────────
export type UUID = string;
export type Timestamp = string;
export type ISODate = string;

// ─── User & Auth ─────────────────────────────────────────────
export type UserRole = 'super_admin' | 'org_admin' | 'provider' | 'billing_staff' | 'staff' | 'read_only';

export interface User {
    id: UUID;
    organizationId: UUID;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    avatarUrl?: string;
    role: UserRole;
    permissions: string[];
    status: 'active' | 'inactive' | 'suspended';
    lastLoginAt?: Timestamp;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface JWTPayload {
    sub: UUID;
    email: string;
    organizationId: UUID;
    role: UserRole;
    permissions: string[];
    iat: number;
    exp: number;
}

// ─── Organization ─────────────────────────────────────────────
export type OrgType = 'clinic' | 'hospital' | 'billing_company' | 'health_system';
export type SubscriptionTier = 'starter' | 'professional' | 'enterprise';

export interface Organization {
    id: UUID;
    name: string;
    slug: string;
    type: OrgType;
    npi?: string;
    taxId?: string;
    settings: OrgSettings;
    subscriptionTier: SubscriptionTier;
    subscriptionStatus: 'active' | 'past_due' | 'canceled' | 'trialing';
    logoUrl?: string;
    primaryColor?: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface OrgSettings {
    timezone: string;
    dateFormat: string;
    currency: string;
    autoSubmitPA: boolean;
    requireNoteApproval: boolean;
    ehrSystem?: string;
    ehrSettings?: Record<string, unknown>;
    notificationPreferences: NotificationPreferences;
}

export interface NotificationPreferences {
    emailEnabled: boolean;
    smsEnabled: boolean;
    pushEnabled: boolean;
    paApprovals: boolean;
    paDenials: boolean;
    claimPayments: boolean;
    claimDenials: boolean;
}

// ─── Patient ─────────────────────────────────────────────────
export interface Patient {
    id: UUID;
    organizationId: UUID;
    firstName: string;
    lastName: string;
    dateOfBirth: ISODate;
    gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
    email?: string;
    phone?: string;
    address?: Address;
    primaryInsurance?: InsuranceCoverage;
    secondaryInsurance?: InsuranceCoverage;
    mrn?: string;
    externalId?: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface Address {
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

export interface InsuranceCoverage {
    payerId: UUID;
    payerName: string;
    memberId: string;
    groupNumber?: string;
    planName?: string;
    coverageStartDate?: ISODate;
    coverageEndDate?: ISODate;
    copay?: number;
    deductible?: number;
    outOfPocketMax?: number;
}

// ─── Prior Authorization ──────────────────────────────────────
export type PAStatus =
    | 'draft'
    | 'pending_review'
    | 'submitted'
    | 'pending_decision'
    | 'approved'
    | 'denied'
    | 'appealed'
    | 'expired'
    | 'cancelled';

export type PAUrgency = 'routine' | 'urgent' | 'emergency';

export interface PriorAuthorization {
    id: UUID;
    organizationId: UUID;
    patientId: UUID;
    patient?: Patient;
    providerId: UUID;
    provider?: User;
    payerId: UUID;
    payer?: Payer;

    paNumber?: string;
    procedureCodes: string[];
    diagnosisCodes: string[];
    serviceDate?: ISODate;
    serviceDateEnd?: ISODate;
    urgency: PAUrgency;
    status: PAStatus;

    submissionDate?: Timestamp;
    decisionDate?: Timestamp;
    expirationDate?: Timestamp;
    approvalNumber?: string;
    denialReason?: string;
    denialCode?: string;

    clinicalNotesUrl?: string;
    supportingDocsUrls?: string[];

    aiConfidenceScore?: number;
    denialRiskScore?: number;
    extractedData?: PAExtractedData;

    timeline?: PATimelineEvent[];
    assignedTo?: UUID;
    notes?: string;

    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface PAExtractedData {
    diagnosisConfidence: number;
    procedureConfidence: number;
    medicalNecessityScore: number;
    keyFindings: string[];
    riskFactors: string[];
    recommendedAdditionalDocs?: string[];
}

export interface PATimelineEvent {
    id: UUID;
    paId: UUID;
    eventType: string;
    description: string;
    actor?: string;
    metadata?: Record<string, unknown>;
    createdAt: Timestamp;
}

// ─── Claims ───────────────────────────────────────────────────
export type ClaimStatus =
    | 'draft'
    | 'scrubbing'
    | 'ready'
    | 'submitted'
    | 'accepted'
    | 'rejected'
    | 'pending_payment'
    | 'paid'
    | 'denied'
    | 'appealed'
    | 'written_off';

export type ClaimType = 'professional' | 'institutional';

export interface Claim {
    id: UUID;
    organizationId: UUID;
    patientId: UUID;
    patient?: Patient;
    priorAuthId?: UUID;

    claimNumber: string;
    claimType: ClaimType;
    billingProviderId: UUID;
    renderingProviderId: UUID;

    totalCharge: number;
    allowedAmount?: number;
    paidAmount?: number;
    patientResponsibility?: number;
    adjustmentAmount?: number;

    status: ClaimStatus;
    payerId: UUID;
    payer?: Payer;
    payerClaimNumber?: string;

    submissionDate?: Timestamp;
    paymentDate?: Timestamp;
    checkNumber?: string;
    eraNumber?: string;

    lineItems: ClaimLineItem[];

    denialReason?: string;
    denialCode?: string;
    appealStatus?: string;
    appealDate?: Timestamp;

    scrubErrors?: ScrubError[];
    aiSuggestions?: ClaimAISuggestions;

    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface ClaimLineItem {
    lineNumber: number;
    procedureCode: string;
    modifiers?: string[];
    diagnosisCodes: string[];
    units: number;
    charge: number;
    allowedAmount?: number;
    paidAmount?: number;
    serviceDate: ISODate;
    serviceFacility?: string;
    ndcCode?: string;
    description?: string;
}

export interface ScrubError {
    code: string;
    severity: 'error' | 'warning' | 'info';
    message: string;
    field?: string;
    lineNumber?: number;
}

export interface ClaimAISuggestions {
    codeCorrections: CodeCorrection[];
    missingModifiers: string[];
    emLevel?: string;
    estimatedReimbursement?: number;
}

export interface CodeCorrection {
    currentCode: string;
    suggestedCode: string;
    reason: string;
    confidence: number;
}

// ─── Clinical Notes ────────────────────────────────────────────
export type NoteType = 'soap' | 'h_and_p' | 'progress' | 'discharge' | 'consult' | 'procedure' | 'therapy';
export type NoteStatus = 'recording' | 'processing' | 'draft' | 'pending_review' | 'approved' | 'signed' | 'amended';
export type Specialty =
    | 'primary_care'
    | 'internal_medicine'
    | 'cardiology'
    | 'oncology'
    | 'mental_health'
    | 'orthopedics'
    | 'neurology'
    | 'gastroenterology'
    | 'dermatology'
    | 'endocrinology'
    | 'pulmonology'
    | 'nephrology'
    | 'rheumatology'
    | 'surgery'
    | 'emergency_medicine'
    | 'pediatrics'
    | 'obstetrics'
    | 'urology'
    | 'ophthalmology'
    | 'ent';

export interface ClinicalNote {
    id: UUID;
    organizationId: UUID;
    patientId: UUID;
    patient?: Patient;
    providerId: UUID;
    provider?: User;
    sessionId?: UUID;

    noteType: NoteType;
    specialty: Specialty;
    encounterDate: Timestamp;

    transcript?: TranscriptSegment[];
    structuredNote: StructuredNote;
    rawText?: string;

    status: NoteStatus;
    reviewedBy?: UUID;
    reviewedAt?: Timestamp;
    signedAt?: Timestamp;

    aiConfidenceScore?: number;
    qualityScore?: number;
    qualityIssues?: QualityIssue[];
    suggestedCodes?: SuggestedCodes;
    clinicalEntities?: ClinicalEntities;

    ehrSystem?: string;
    ehrNoteId?: string;
    syncedToEhr: boolean;
    syncedAt?: Timestamp;

    durationMinutes?: number;
    wordCount?: number;

    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface TranscriptSegment {
    id: UUID;
    speaker: 'provider' | 'patient' | 'unknown';
    text: string;
    confidence: number;
    startTime: number;
    endTime: number;
    medicalEntities?: string[];
}

export interface StructuredNote {
    chiefComplaint?: string;
    historyOfPresentIllness?: string;
    pastMedicalHistory?: string;
    medications?: string;
    allergies?: string;
    familyHistory?: string;
    socialHistory?: string;
    reviewOfSystems?: string;
    physicalExamination?: string;
    assessment?: string;
    plan?: string;
    // Specialty-specific sections
    mentalStatusExam?: string;
    riskAssessment?: string;
    treatmentPlan?: string;
    followUp?: string;
    patientInstructions?: string;
}

export interface QualityIssue {
    section: string;
    severity: 'critical' | 'warning' | 'suggestion';
    message: string;
}

export interface SuggestedCodes {
    icd10Primary?: string;
    icd10Secondary?: string[];
    cpt?: string[];
    emLevel?: string;
    hcpcs?: string[];
    confidence: number;
}

export interface ClinicalEntities {
    medications: Entity[];
    diagnoses: Entity[];
    procedures: Entity[];
    symptoms: Entity[];
    labValues: LabValue[];
    vitalSigns: VitalSigns;
}

export interface Entity {
    text: string;
    normalizedName?: string;
    code?: string;
    confidence: number;
    negated?: boolean;
}

export interface LabValue {
    name: string;
    value: string;
    unit?: string;
    referenceRange?: string;
    flag?: 'high' | 'low' | 'critical' | 'normal';
}

export interface VitalSigns {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    respiratoryRate?: number;
    oxygenSaturation?: number;
    weight?: number;
    height?: number;
    bmi?: number;
}

// ─── Payer ─────────────────────────────────────────────────────
export type PayerType = 'commercial' | 'medicare' | 'medicaid' | 'tricare' | 'workers_comp' | 'self_pay';

export interface Payer {
    id: UUID;
    name: string;
    payerId: string;
    type: PayerType;
    phone?: string;
    website?: string;
    portalUrl?: string;
    apiEnabled: boolean;
    turnaroundTimeDays?: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

// ─── Analytics ────────────────────────────────────────────────
export interface DashboardMetrics {
    medisync: MediSyncMetrics;
    clinica: ClinicaMetrics;
    revenue: RevenueMetrics;
    period: {
        start: ISODate;
        end: ISODate;
    };
}

export interface MediSyncMetrics {
    approvalRate: number;
    approvalRateTrend: number;
    avgApprovalTimeHours: number;
    avgApprovalTimeTrend: number;
    pendingPACount: number;
    totalPACount: number;
    denialRate: number;
    denialRateTrend: number;
    approvalsByStatus: Record<PAStatus, number>;
    topDenialReasons: Array<{ reason: string; count: number; percentage: number }>;
    approvalTrends: ChartDataPoint[];
}

export interface ClinicaMetrics {
    notesCreated: number;
    notesCreatedTrend: number;
    avgNoteTime: number;
    avgQualityScore: number;
    pendingReview: number;
    syncedToEhr: number;
    notesBySpecialty: Record<Specialty, number>;
    notesPerDay: ChartDataPoint[];
}

export interface RevenueMetrics {
    totalCharged: number;
    totalCollected: number;
    collectionRate: number;
    collectionRateTrend: number;
    daysInAR: number;
    daysInARTrend: number;
    claimDenialRate: number;
    netCollectionRate: number;
    revenueByPayer: Array<{ payerName: string; amount: number; percentage: number }>;
    revenueTrends: ChartDataPoint[];
}

export interface ChartDataPoint {
    date: ISODate;
    value: number;
    label?: string;
    metadata?: Record<string, unknown>;
}

// ─── Subscription ────────────────────────────────────────────
export interface Subscription {
    id: UUID;
    organizationId: UUID;
    tier: SubscriptionTier;
    status: 'active' | 'past_due' | 'canceled' | 'trialing';
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    maxProviders: number;
    maxPAsPerMonth: number;
    maxNotesPerMonth: number;
    currentProviders: number;
    currentPAsThisMonth: number;
    currentNotesThisMonth: number;
    trialEndsAt?: Timestamp;
    currentPeriodStart?: Timestamp;
    currentPeriodEnd?: Timestamp;
    canceledAt?: Timestamp;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

// ─── Notifications ────────────────────────────────────────────
export type NotificationType =
    | 'pa_approved'
    | 'pa_denied'
    | 'pa_pending'
    | 'claim_paid'
    | 'claim_denied'
    | 'note_ready'
    | 'note_pending_review'
    | 'system_alert';

export interface Notification {
    id: UUID;
    userId: UUID;
    organizationId: UUID;
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, unknown>;
    read: boolean;
    readAt?: Timestamp;
    createdAt: Timestamp;
}

// ─── API Response Wrappers ─────────────────────────────────────
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    timestamp: Timestamp;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
    timestamp: Timestamp;
}

export interface ApiError {
    success: false;
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
        stack?: string;
    };
    timestamp: Timestamp;
}

// ─── Pagination & Filters ──────────────────────────────────────
export interface PaginationParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface DateRangeFilter {
    startDate?: ISODate;
    endDate?: ISODate;
}
