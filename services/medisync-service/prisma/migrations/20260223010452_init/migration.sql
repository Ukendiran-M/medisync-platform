-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CreateEnum
CREATE TYPE "OrgType" AS ENUM ('CLINIC', 'HOSPITAL', 'BILLING_COMPANY', 'HEALTH_SYSTEM');

-- CreateEnum
CREATE TYPE "SubscriptionTier" AS ENUM ('STARTER', 'PROFESSIONAL', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELED', 'TRIALING', 'PAUSED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'ORG_ADMIN', 'PROVIDER', 'BILLING_STAFF', 'STAFF', 'READ_ONLY');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "PayerType" AS ENUM ('COMMERCIAL', 'MEDICARE', 'MEDICAID', 'TRICARE', 'WORKERS_COMP', 'SELF_PAY');

-- CreateEnum
CREATE TYPE "PAUrgency" AS ENUM ('ROUTINE', 'URGENT', 'EMERGENCY');

-- CreateEnum
CREATE TYPE "PAStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'SUBMITTED', 'PENDING_DECISION', 'APPROVED', 'DENIED', 'APPEALED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ClaimType" AS ENUM ('PROFESSIONAL', 'INSTITUTIONAL');

-- CreateEnum
CREATE TYPE "ClaimStatus" AS ENUM ('DRAFT', 'SCRUBBING', 'READY', 'SUBMITTED', 'ACCEPTED', 'REJECTED', 'PENDING_PAYMENT', 'PAID', 'DENIED', 'APPEALED', 'WRITTEN_OFF');

-- CreateEnum
CREATE TYPE "NoteType" AS ENUM ('SOAP', 'H_AND_P', 'PROGRESS', 'DISCHARGE', 'CONSULT', 'PROCEDURE', 'THERAPY');

-- CreateEnum
CREATE TYPE "NoteStatus" AS ENUM ('RECORDING', 'PROCESSING', 'DRAFT', 'PENDING_REVIEW', 'APPROVED', 'SIGNED', 'AMENDED');

-- CreateEnum
CREATE TYPE "Specialty" AS ENUM ('PRIMARY_CARE', 'INTERNAL_MEDICINE', 'CARDIOLOGY', 'ONCOLOGY', 'MENTAL_HEALTH', 'ORTHOPEDICS', 'NEUROLOGY', 'GASTROENTEROLOGY', 'DERMATOLOGY', 'ENDOCRINOLOGY', 'PULMONOLOGY', 'NEPHROLOGY', 'RHEUMATOLOGY', 'SURGERY', 'EMERGENCY_MEDICINE', 'PEDIATRICS', 'OBSTETRICS', 'UROLOGY', 'OPHTHALMOLOGY', 'ENT');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('PA_APPROVED', 'PA_DENIED', 'PA_PENDING', 'CLAIM_PAID', 'CLAIM_DENIED', 'NOTE_READY', 'NOTE_PENDING_REVIEW', 'SYSTEM_ALERT');

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "type" "OrgType" NOT NULL DEFAULT 'HOSPITAL',
    "npi" VARCHAR(15),
    "tax_id" VARCHAR(50),
    "settings" JSONB NOT NULL DEFAULT '{}',
    "abdm_facility_id" VARCHAR(100),
    "rohini_code" VARCHAR(50),
    "subscription_tier" "SubscriptionTier" NOT NULL DEFAULT 'STARTER',
    "subscription_status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "logo_url" TEXT,
    "primary_color" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "organization_id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(20),
    "avatar_url" TEXT,
    "role" "UserRole" NOT NULL,
    "permissions" JSONB NOT NULL DEFAULT '[]',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patients" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "organization_id" UUID NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "date_of_birth" DATE NOT NULL,
    "gender" VARCHAR(20),
    "ssn" VARCHAR(11),
    "abha_id" VARCHAR(50),
    "abha_address" VARCHAR(100),
    "aadhaar_number" VARCHAR(20),
    "pmjay_beneficiary_id" VARCHAR(50),
    "email" VARCHAR(255),
    "phone" VARCHAR(20),
    "address" JSONB,
    "primary_insurance" JSONB,
    "secondary_insurance" JSONB,
    "mrn" VARCHAR(100),
    "external_id" VARCHAR(100),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "patients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payers" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "name" VARCHAR(255) NOT NULL,
    "payer_id" VARCHAR(100) NOT NULL,
    "type" "PayerType" NOT NULL,
    "phone" VARCHAR(20),
    "website" TEXT,
    "portal_url" TEXT,
    "api_enabled" BOOLEAN NOT NULL DEFAULT false,
    "api_credentials" JSONB,
    "pa_requirements" JSONB,
    "turnaround_time_days" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payer_rules" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "payer_id" UUID NOT NULL,
    "procedure_code" VARCHAR(20) NOT NULL,
    "diagnosis_codes" TEXT[],
    "requires_pa" BOOLEAN NOT NULL DEFAULT false,
    "required_documents" TEXT[],
    "turnaround_time_days" INTEGER,
    "rules" JSONB,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payer_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prior_authorizations" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "organization_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "payer_id" UUID NOT NULL,
    "pa_number" VARCHAR(100),
    "procedure_codes" TEXT[],
    "diagnosis_codes" TEXT[],
    "service_date" DATE,
    "service_date_end" DATE,
    "urgency" "PAUrgency" NOT NULL DEFAULT 'ROUTINE',
    "status" "PAStatus" NOT NULL DEFAULT 'DRAFT',
    "submission_date" TIMESTAMP(3),
    "decision_date" TIMESTAMP(3),
    "expiration_date" DATE,
    "approval_number" VARCHAR(100),
    "denial_reason" TEXT,
    "denial_code" VARCHAR(50),
    "clinical_notes_url" TEXT,
    "supporting_docs_urls" TEXT[],
    "ai_confidence_score" DECIMAL(5,2),
    "denial_risk_score" DECIMAL(5,2),
    "extracted_data" JSONB,
    "assigned_to" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "prior_authorizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pa_timeline" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "pa_id" UUID NOT NULL,
    "event_type" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "actor" VARCHAR(255),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pa_timeline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claims" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "prior_auth_id" UUID,
    "payer_id" UUID NOT NULL,
    "claim_number" VARCHAR(50) NOT NULL,
    "claimType" "ClaimType" NOT NULL,
    "billing_provider_id" UUID NOT NULL,
    "rendering_provider_id" UUID NOT NULL,
    "total_charge" INTEGER NOT NULL,
    "allowed_amount" DECIMAL(10,2),
    "paid_amount" INTEGER,
    "patient_responsibility" INTEGER,
    "adjustment_amount" DECIMAL(10,2),
    "status" "ClaimStatus" NOT NULL DEFAULT 'DRAFT',
    "payer_claim_number" VARCHAR(100),
    "submission_date" TIMESTAMP(3),
    "payment_date" TIMESTAMP(3),
    "check_number" VARCHAR(50),
    "era_number" VARCHAR(50),
    "lineItems" JSONB NOT NULL,
    "scrub_errors" JSONB,
    "ai_suggestions" JSONB,
    "denial_reason" TEXT,
    "denial_code" VARCHAR(20),
    "appeal_status" VARCHAR(50),
    "appeal_date" TIMESTAMP(3),
    "is_cashless" BOOLEAN NOT NULL DEFAULT false,
    "rohini_code" VARCHAR(50),
    "tpa_reference_number" VARCHAR(100),
    "admission_date" TIMESTAMP(3),
    "discharge_date" TIMESTAMP(3),
    "ward_type" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clinical_notes" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "organization_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "session_id" UUID,
    "noteType" "NoteType" NOT NULL,
    "specialty" "Specialty" NOT NULL,
    "encounter_date" TIMESTAMP(3) NOT NULL,
    "transcript" JSONB,
    "structured_note" JSONB NOT NULL,
    "raw_text" TEXT,
    "status" "NoteStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMP(3),
    "signed_at" TIMESTAMP(3),
    "ai_confidence_score" DECIMAL(5,2),
    "quality_score" DECIMAL(5,2),
    "quality_issues" JSONB,
    "suggested_codes" JSONB,
    "clinical_entities" JSONB,
    "ehr_system" VARCHAR(50),
    "ehr_note_id" VARCHAR(100),
    "synced_to_ehr" BOOLEAN NOT NULL DEFAULT false,
    "synced_at" TIMESTAMP(3),
    "duration_minutes" INTEGER,
    "word_count" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "clinical_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "tier" "SubscriptionTier" NOT NULL DEFAULT 'STARTER',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIALING',
    "stripe_customer_id" VARCHAR(100),
    "stripe_subscription_id" VARCHAR(100),
    "razorpay_customer_id" VARCHAR(100),
    "razorpay_subscription_id" VARCHAR(100),
    "max_providers" INTEGER NOT NULL,
    "max_pas_per_month" INTEGER NOT NULL,
    "max_notes_per_month" INTEGER NOT NULL,
    "current_providers" INTEGER NOT NULL DEFAULT 0,
    "current_pas_this_month" INTEGER NOT NULL DEFAULT 0,
    "current_notes_this_month" INTEGER NOT NULL DEFAULT 0,
    "trial_ends_at" TIMESTAMP(3),
    "current_period_start" TIMESTAMP(3),
    "current_period_end" TIMESTAMP(3),
    "canceled_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "organization_id" UUID NOT NULL,
    "user_id" UUID,
    "event_type" VARCHAR(100) NOT NULL,
    "resource_type" VARCHAR(50),
    "resource_id" UUID,
    "action" VARCHAR(50) NOT NULL,
    "changes" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "data" JSONB,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "organizations_slug_key" ON "organizations"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_npi_key" ON "organizations"("npi");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_abdm_facility_id_key" ON "organizations"("abdm_facility_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_organization_id_idx" ON "users"("organization_id");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE UNIQUE INDEX "patients_ssn_key" ON "patients"("ssn");

-- CreateIndex
CREATE UNIQUE INDEX "patients_abha_id_key" ON "patients"("abha_id");

-- CreateIndex
CREATE UNIQUE INDEX "patients_abha_address_key" ON "patients"("abha_address");

-- CreateIndex
CREATE UNIQUE INDEX "patients_aadhaar_number_key" ON "patients"("aadhaar_number");

-- CreateIndex
CREATE INDEX "patients_organization_id_idx" ON "patients"("organization_id");

-- CreateIndex
CREATE INDEX "patients_last_name_first_name_idx" ON "patients"("last_name", "first_name");

-- CreateIndex
CREATE INDEX "patients_date_of_birth_idx" ON "patients"("date_of_birth");

-- CreateIndex
CREATE INDEX "patients_mrn_idx" ON "patients"("mrn");

-- CreateIndex
CREATE UNIQUE INDEX "payers_payer_id_key" ON "payers"("payer_id");

-- CreateIndex
CREATE INDEX "payers_name_idx" ON "payers"("name");

-- CreateIndex
CREATE INDEX "payers_type_idx" ON "payers"("type");

-- CreateIndex
CREATE INDEX "payer_rules_payer_id_idx" ON "payer_rules"("payer_id");

-- CreateIndex
CREATE INDEX "payer_rules_procedure_code_idx" ON "payer_rules"("procedure_code");

-- CreateIndex
CREATE UNIQUE INDEX "prior_authorizations_pa_number_key" ON "prior_authorizations"("pa_number");

-- CreateIndex
CREATE INDEX "prior_authorizations_organization_id_idx" ON "prior_authorizations"("organization_id");

-- CreateIndex
CREATE INDEX "prior_authorizations_patient_id_idx" ON "prior_authorizations"("patient_id");

-- CreateIndex
CREATE INDEX "prior_authorizations_status_idx" ON "prior_authorizations"("status");

-- CreateIndex
CREATE INDEX "prior_authorizations_submission_date_idx" ON "prior_authorizations"("submission_date");

-- CreateIndex
CREATE INDEX "prior_authorizations_payer_id_idx" ON "prior_authorizations"("payer_id");

-- CreateIndex
CREATE INDEX "pa_timeline_pa_id_idx" ON "pa_timeline"("pa_id");

-- CreateIndex
CREATE UNIQUE INDEX "claims_claim_number_key" ON "claims"("claim_number");

-- CreateIndex
CREATE INDEX "claims_organization_id_idx" ON "claims"("organization_id");

-- CreateIndex
CREATE INDEX "claims_patient_id_idx" ON "claims"("patient_id");

-- CreateIndex
CREATE INDEX "claims_status_idx" ON "claims"("status");

-- CreateIndex
CREATE INDEX "claims_submission_date_idx" ON "claims"("submission_date");

-- CreateIndex
CREATE INDEX "clinical_notes_organization_id_idx" ON "clinical_notes"("organization_id");

-- CreateIndex
CREATE INDEX "clinical_notes_patient_id_idx" ON "clinical_notes"("patient_id");

-- CreateIndex
CREATE INDEX "clinical_notes_provider_id_idx" ON "clinical_notes"("provider_id");

-- CreateIndex
CREATE INDEX "clinical_notes_encounter_date_idx" ON "clinical_notes"("encounter_date");

-- CreateIndex
CREATE INDEX "clinical_notes_status_idx" ON "clinical_notes"("status");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_organization_id_key" ON "subscriptions"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_stripe_customer_id_key" ON "subscriptions"("stripe_customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_stripe_subscription_id_key" ON "subscriptions"("stripe_subscription_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_razorpay_customer_id_key" ON "subscriptions"("razorpay_customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_razorpay_subscription_id_key" ON "subscriptions"("razorpay_subscription_id");

-- CreateIndex
CREATE INDEX "audit_logs_organization_id_idx" ON "audit_logs"("organization_id");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "audit_logs_event_type_idx" ON "audit_logs"("event_type");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- CreateIndex
CREATE INDEX "notifications_user_id_idx" ON "notifications"("user_id");

-- CreateIndex
CREATE INDEX "notifications_organization_id_idx" ON "notifications"("organization_id");

-- CreateIndex
CREATE INDEX "notifications_read_idx" ON "notifications"("read");

-- CreateIndex
CREATE INDEX "notifications_created_at_idx" ON "notifications"("created_at");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patients" ADD CONSTRAINT "patients_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payer_rules" ADD CONSTRAINT "payer_rules_payer_id_fkey" FOREIGN KEY ("payer_id") REFERENCES "payers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prior_authorizations" ADD CONSTRAINT "prior_authorizations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prior_authorizations" ADD CONSTRAINT "prior_authorizations_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prior_authorizations" ADD CONSTRAINT "prior_authorizations_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prior_authorizations" ADD CONSTRAINT "prior_authorizations_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prior_authorizations" ADD CONSTRAINT "prior_authorizations_payer_id_fkey" FOREIGN KEY ("payer_id") REFERENCES "payers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pa_timeline" ADD CONSTRAINT "pa_timeline_pa_id_fkey" FOREIGN KEY ("pa_id") REFERENCES "prior_authorizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_prior_auth_id_fkey" FOREIGN KEY ("prior_auth_id") REFERENCES "prior_authorizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_payer_id_fkey" FOREIGN KEY ("payer_id") REFERENCES "payers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_billing_provider_id_fkey" FOREIGN KEY ("billing_provider_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_rendering_provider_id_fkey" FOREIGN KEY ("rendering_provider_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_notes" ADD CONSTRAINT "clinical_notes_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_notes" ADD CONSTRAINT "clinical_notes_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_notes" ADD CONSTRAINT "clinical_notes_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_notes" ADD CONSTRAINT "clinical_notes_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
