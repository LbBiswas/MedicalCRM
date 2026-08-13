-- CreateEnum
CREATE TYPE "PfaStatus" AS ENUM ('ACTIVE', 'ON_HOLD', 'CLOSED');

-- CreateEnum
CREATE TYPE "LedgerEntryType" AS ENUM ('DEBIT', 'CREDIT', 'NEUTRAL');

-- CreateEnum
CREATE TYPE "FinancialTransactionType" AS ENUM ('CHARGE_POSTED', 'INVOICE_FINALIZED', 'PAYMENT_COMPLETED', 'PAYMENT_ALLOCATED', 'RECEIPT_ISSUED', 'REFUND_COMPLETED', 'ADJUSTMENT_APPLIED', 'REVERSAL_APPLIED', 'WRITE_OFF_APPLIED', 'ADVANCE_RECEIVED');

-- CreateEnum
CREATE TYPE "FinancialDirection" AS ENUM ('DEBIT', 'CREDIT', 'NEUTRAL');

-- CreateEnum
CREATE TYPE "ChargeSheetStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'VERIFIED', 'POSTED', 'CANCELLED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PatientChargeStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'VERIFIED', 'POSTED', 'PARTIALLY_INVOICED', 'FULLY_INVOICED', 'CANCELLED', 'ADJUSTED', 'REVERSED');

-- CreateEnum
CREATE TYPE "PostingStatus" AS ENUM ('NOT_POSTED', 'POSTED');

-- CreateEnum
CREATE TYPE "InvoiceCoverageStatus" AS ENUM ('NOT_INVOICED', 'PARTIALLY_INVOICED', 'FULLY_INVOICED');

-- CreateEnum
CREATE TYPE "BillingSourceModule" AS ENUM ('APPOINTMENT', 'LABORATORY', 'PHARMACY', 'IPD', 'PROCEDURE', 'RADIOLOGY', 'EMERGENCY', 'MANUAL', 'OTHER');

-- CreateEnum
CREATE TYPE "BillingCatalogStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'ACTIVE', 'INACTIVE', 'SUPERSEDED', 'RETIRED');

-- CreateEnum
CREATE TYPE "BillingApprovalStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'EXPIRED', 'SUPERSEDED');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'PENDING', 'PARTIALLY_PAID', 'PAID', 'CANCELLED', 'PARTIALLY_REFUNDED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'VOID', 'PARTIALLY_REFUNDED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'CARD', 'UPI', 'BANK_TRANSFER', 'INSURANCE', 'CORPORATE', 'ADVANCE', 'OTHER');

-- CreateEnum
CREATE TYPE "SettlementStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'SETTLED', 'FAILED', 'RECONCILIATION_REQUIRED');

-- CreateEnum
CREATE TYPE "ReceiptStatus" AS ENUM ('ISSUED', 'REISSUED_COPY');

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AdjustmentStatus" AS ENUM ('REQUESTED', 'APPROVED', 'APPLIED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReversalStatus" AS ENUM ('REQUESTED', 'APPROVED', 'APPLIED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WriteOffStatus" AS ENUM ('REQUESTED', 'APPROVED', 'APPLIED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BadDebtStatus" AS ENUM ('CANDIDATE', 'CLASSIFIED', 'REVIEWED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "HoldType" AS ENUM ('INSURANCE', 'DISPUTE', 'COMPLIANCE', 'ADMINISTRATIVE', 'COLLECTION', 'REFUND', 'OTHER');

-- CreateEnum
CREATE TYPE "HoldStatus" AS ENUM ('PLACED', 'ACTIVE', 'RELEASED', 'EXPIRED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "CollectionStatus" AS ENUM ('ELIGIBLE', 'ACTIVE', 'ON_HOLD', 'RESOLVED', 'WRITTEN_OFF_CANDIDATE', 'CLOSED');

-- CreateEnum
CREATE TYPE "CollectionActionType" AS ENUM ('CALL', 'MESSAGE', 'NOTICE', 'FOLLOW_UP', 'HOLD_PLACED', 'ESCALATED', 'RESOLVED', 'OTHER');

-- CreateEnum
CREATE TYPE "AgingBucket" AS ENUM ('CURRENT', 'DAYS_1_30', 'DAYS_31_60', 'DAYS_61_90', 'DAYS_90_PLUS');

-- CreateEnum
CREATE TYPE "FinancialPeriodStatus" AS ENUM ('OPEN', 'CLOSING', 'CLOSED', 'LOCKED');

-- CreateEnum
CREATE TYPE "ConfigurationStatus" AS ENUM ('DRAFT', 'APPROVED', 'ACTIVE', 'SUPERSEDED', 'RETIRED');

-- CreateEnum
CREATE TYPE "ApprovalDecisionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED', 'ESCALATED', 'SUPERSEDED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NumberSequenceEntity" ADD VALUE 'CHARGE_SHEET';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'PATIENT_CHARGE';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'FINANCIAL_TRANSACTION';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'PAYMENT';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'RECEIPT';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'REFUND';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'ADJUSTMENT';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'REVERSAL';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'WRITE_OFF';
ALTER TYPE "NumberSequenceEntity" ADD VALUE 'COLLECTION_CASE';

-- CreateTable
CREATE TABLE "patient_financial_accounts" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "pfa_number" VARCHAR(60) NOT NULL,
    "status" "PfaStatus" NOT NULL DEFAULT 'ACTIVE',
    "current_balance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "outstanding_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "advance_balance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "opened_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "patient_financial_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_financial_ledger_entries" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "transaction_id" UUID NOT NULL,
    "ledger_entry_number" VARCHAR(60) NOT NULL,
    "entry_type" "LedgerEntryType" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "balance_after" DECIMAL(18,2) NOT NULL,
    "entry_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "correlation_id" VARCHAR(100),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patient_financial_ledger_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "financial_transactions" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "transaction_number" VARCHAR(60) NOT NULL,
    "transaction_type" "FinancialTransactionType" NOT NULL,
    "direction" "FinancialDirection" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "source_entity" VARCHAR(80) NOT NULL,
    "source_id" UUID NOT NULL,
    "reason" VARCHAR(500),
    "transaction_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "correlation_id" VARCHAR(100),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "financial_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_services" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "service_code" VARCHAR(50) NOT NULL,
    "service_name" VARCHAR(200) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "status" "BillingCatalogStatus" NOT NULL DEFAULT 'DRAFT',
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "billing_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_service_versions" (
    "id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "effective_from" DATE NOT NULL,
    "effective_to" DATE,
    "price" DECIMAL(18,2) NOT NULL,
    "unit" VARCHAR(50) NOT NULL,
    "approval_status" "BillingApprovalStatus" NOT NULL DEFAULT 'DRAFT',
    "pricing_rule_id" UUID,
    "discount_rule_id" UUID,
    "tax_id" UUID,
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "billing_service_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_rules" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "rule_code" VARCHAR(50) NOT NULL,
    "rule_name" VARCHAR(150) NOT NULL,
    "pricing_basis" VARCHAR(100) NOT NULL,
    "status" "BillingCatalogStatus" NOT NULL DEFAULT 'DRAFT',
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "pricing_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "discount_rules" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "rule_code" VARCHAR(50) NOT NULL,
    "rule_name" VARCHAR(150) NOT NULL,
    "authorization_level" VARCHAR(100) NOT NULL,
    "status" "BillingCatalogStatus" NOT NULL DEFAULT 'DRAFT',
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "discount_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "currencies" (
    "id" UUID NOT NULL,
    "hospital_id" UUID,
    "currency_code" VARCHAR(3) NOT NULL,
    "currency_name" VARCHAR(100) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "currencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "charge_sheets" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "charge_sheet_number" VARCHAR(60) NOT NULL,
    "patient_id" UUID NOT NULL,
    "source_department_id" UUID,
    "source_module" "BillingSourceModule" NOT NULL,
    "source_reference" VARCHAR(120),
    "status" "ChargeSheetStatus" NOT NULL DEFAULT 'DRAFT',
    "verified_by" UUID,
    "verified_at" TIMESTAMPTZ(6),
    "cancellation_reason" VARCHAR(500),
    "cancelled_by" UUID,
    "cancelled_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "charge_sheets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_charges" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "charge_sheet_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "service_version_id" UUID,
    "charge_number" VARCHAR(60) NOT NULL,
    "source_module" "BillingSourceModule" NOT NULL,
    "source_reference" VARCHAR(120),
    "service_snapshot" JSONB NOT NULL,
    "quantity" DECIMAL(12,3) NOT NULL DEFAULT 1,
    "amount" DECIMAL(18,2) NOT NULL,
    "status" "PatientChargeStatus" NOT NULL DEFAULT 'DRAFT',
    "posting_status" "PostingStatus" NOT NULL DEFAULT 'NOT_POSTED',
    "invoice_coverage_status" "InvoiceCoverageStatus" NOT NULL DEFAULT 'NOT_INVOICED',
    "verified_by" UUID,
    "verified_at" TIMESTAMPTZ(6),
    "posted_by" UUID,
    "posted_at" TIMESTAMPTZ(6),
    "cancellation_reason" VARCHAR(500),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "patient_charges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "invoice_number" VARCHAR(60) NOT NULL,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "invoice_date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gross_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "discount_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "tax_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "net_payable_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "paid_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "outstanding_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "finalized_by" UUID,
    "finalized_at" TIMESTAMPTZ(6),
    "cancellation_reason" VARCHAR(500),
    "cancelled_by" UUID,
    "cancelled_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_lines" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "charge_id" UUID NOT NULL,
    "line_number" INTEGER NOT NULL,
    "service_snapshot" JSONB NOT NULL,
    "quantity" DECIMAL(12,3) NOT NULL,
    "line_amount" DECIMAL(18,2) NOT NULL,
    "discount_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "tax_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "invoice_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "invoice_id" UUID,
    "currency_id" UUID,
    "payment_number" VARCHAR(60) NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "payment_method" "PaymentMethod" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "available_allocation_amount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "payment_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settlement_status" "SettlementStatus",
    "completed_by" UUID,
    "completed_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_allocations" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "payment_id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "allocation_number" VARCHAR(60) NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "allocation_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" VARCHAR(500),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "receipts" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "payment_id" UUID NOT NULL,
    "invoice_id" UUID,
    "receipt_number" VARCHAR(60) NOT NULL,
    "status" "ReceiptStatus" NOT NULL DEFAULT 'ISSUED',
    "receipt_amount" DECIMAL(18,2) NOT NULL,
    "issued_by" UUID NOT NULL,
    "issued_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_reissue" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "receipts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refunds" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "payment_id" UUID NOT NULL,
    "invoice_id" UUID,
    "approval_id" UUID,
    "refund_number" VARCHAR(60) NOT NULL,
    "status" "RefundStatus" NOT NULL DEFAULT 'REQUESTED',
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "completed_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "refunds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "adjustments" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "original_transaction_id" UUID NOT NULL,
    "approval_id" UUID,
    "adjustment_number" VARCHAR(60) NOT NULL,
    "status" "AdjustmentStatus" NOT NULL DEFAULT 'REQUESTED',
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "applied_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "adjustments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reversals" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "original_transaction_id" UUID NOT NULL,
    "approval_id" UUID,
    "reversal_number" VARCHAR(60) NOT NULL,
    "status" "ReversalStatus" NOT NULL DEFAULT 'REQUESTED',
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "applied_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "reversals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "write_offs" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "invoice_id" UUID,
    "approval_id" UUID,
    "write_off_number" VARCHAR(60) NOT NULL,
    "status" "WriteOffStatus" NOT NULL DEFAULT 'REQUESTED',
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "applied_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "write_offs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bad_debt_classifications" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "collection_case_id" UUID,
    "bad_debt_number" VARCHAR(60) NOT NULL,
    "status" "BadDebtStatus" NOT NULL DEFAULT 'CANDIDATE',
    "reason" VARCHAR(500) NOT NULL,
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "bad_debt_classifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "financial_holds" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "hold_number" VARCHAR(60) NOT NULL,
    "target_entity" VARCHAR(80) NOT NULL,
    "target_id" UUID NOT NULL,
    "hold_type" "HoldType" NOT NULL,
    "status" "HoldStatus" NOT NULL DEFAULT 'ACTIVE',
    "reason" VARCHAR(500) NOT NULL,
    "released_reason" VARCHAR(500),
    "released_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "financial_holds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_cases" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "invoice_id" UUID,
    "collection_case_number" VARCHAR(60) NOT NULL,
    "outstanding_amount_snapshot" DECIMAL(18,2) NOT NULL,
    "aging_bucket" "AgingBucket" NOT NULL,
    "status" "CollectionStatus" NOT NULL DEFAULT 'ELIGIBLE',
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "collection_cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_actions" (
    "id" UUID NOT NULL,
    "collection_case_id" UUID NOT NULL,
    "action_type" "CollectionActionType" NOT NULL,
    "action_notes" TEXT,
    "action_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "collection_actions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "financial_periods" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "period_code" VARCHAR(50) NOT NULL,
    "period_name" VARCHAR(100) NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" "FinancialPeriodStatus" NOT NULL DEFAULT 'OPEN',
    "closed_by" UUID,
    "closed_at" TIMESTAMPTZ(6),
    "locked_by" UUID,
    "locked_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "financial_periods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_configurations" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "configuration_code" VARCHAR(50) NOT NULL,
    "configuration_category" VARCHAR(100) NOT NULL,
    "configuration_value" JSONB NOT NULL,
    "status" "ConfigurationStatus" NOT NULL DEFAULT 'DRAFT',
    "effective_from" DATE,
    "effective_to" DATE,
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "billing_configurations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_decisions" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "approval_number" VARCHAR(60) NOT NULL,
    "target_entity" VARCHAR(80) NOT NULL,
    "target_id" UUID NOT NULL,
    "decision" "ApprovalDecisionStatus" NOT NULL DEFAULT 'PENDING',
    "reason" VARCHAR(500) NOT NULL,
    "decided_by" UUID,
    "decided_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "approval_decisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "financial_audit_evidence" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "target_entity" VARCHAR(80) NOT NULL,
    "target_id" UUID NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "actor_id" UUID NOT NULL,
    "action_reason" VARCHAR(500),
    "prior_state" JSONB,
    "resulting_state" JSONB,
    "correlation_id" VARCHAR(100),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "financial_audit_evidence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "patient_financial_accounts_hospital_id_status_idx" ON "patient_financial_accounts"("hospital_id", "status");

-- CreateIndex
CREATE INDEX "patient_financial_accounts_hospital_id_patient_id_idx" ON "patient_financial_accounts"("hospital_id", "patient_id");

-- CreateIndex
CREATE INDEX "patient_financial_accounts_deleted_at_idx" ON "patient_financial_accounts"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "patient_financial_accounts_hospital_id_pfa_number_key" ON "patient_financial_accounts"("hospital_id", "pfa_number");

-- CreateIndex
CREATE UNIQUE INDEX "patient_financial_accounts_hospital_id_patient_id_key" ON "patient_financial_accounts"("hospital_id", "patient_id");

-- CreateIndex
CREATE UNIQUE INDEX "patient_financial_ledger_entries_transaction_id_key" ON "patient_financial_ledger_entries"("transaction_id");

-- CreateIndex
CREATE INDEX "patient_financial_ledger_entries_hospital_id_pfa_id_entry_d_idx" ON "patient_financial_ledger_entries"("hospital_id", "pfa_id", "entry_date");

-- CreateIndex
CREATE INDEX "patient_financial_ledger_entries_hospital_id_entry_type_idx" ON "patient_financial_ledger_entries"("hospital_id", "entry_type");

-- CreateIndex
CREATE INDEX "patient_financial_ledger_entries_entry_date_idx" ON "patient_financial_ledger_entries"("entry_date");

-- CreateIndex
CREATE UNIQUE INDEX "patient_financial_ledger_entries_hospital_id_ledger_entry_n_key" ON "patient_financial_ledger_entries"("hospital_id", "ledger_entry_number");

-- CreateIndex
CREATE INDEX "financial_transactions_hospital_id_pfa_id_transaction_date_idx" ON "financial_transactions"("hospital_id", "pfa_id", "transaction_date");

-- CreateIndex
CREATE INDEX "financial_transactions_hospital_id_transaction_type_idx" ON "financial_transactions"("hospital_id", "transaction_type");

-- CreateIndex
CREATE INDEX "financial_transactions_source_entity_source_id_idx" ON "financial_transactions"("source_entity", "source_id");

-- CreateIndex
CREATE INDEX "financial_transactions_transaction_date_idx" ON "financial_transactions"("transaction_date");

-- CreateIndex
CREATE UNIQUE INDEX "financial_transactions_hospital_id_transaction_number_key" ON "financial_transactions"("hospital_id", "transaction_number");

-- CreateIndex
CREATE INDEX "billing_services_hospital_id_service_name_idx" ON "billing_services"("hospital_id", "service_name");

-- CreateIndex
CREATE INDEX "billing_services_hospital_id_category_status_idx" ON "billing_services"("hospital_id", "category", "status");

-- CreateIndex
CREATE INDEX "billing_services_deleted_at_idx" ON "billing_services"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "billing_services_hospital_id_service_code_key" ON "billing_services"("hospital_id", "service_code");

-- CreateIndex
CREATE INDEX "billing_service_versions_service_id_effective_from_effectiv_idx" ON "billing_service_versions"("service_id", "effective_from", "effective_to", "approval_status");

-- CreateIndex
CREATE INDEX "billing_service_versions_pricing_rule_id_idx" ON "billing_service_versions"("pricing_rule_id");

-- CreateIndex
CREATE INDEX "billing_service_versions_discount_rule_id_idx" ON "billing_service_versions"("discount_rule_id");

-- CreateIndex
CREATE INDEX "billing_service_versions_tax_id_idx" ON "billing_service_versions"("tax_id");

-- CreateIndex
CREATE UNIQUE INDEX "billing_service_versions_service_id_version_number_key" ON "billing_service_versions"("service_id", "version_number");

-- CreateIndex
CREATE INDEX "pricing_rules_hospital_id_status_idx" ON "pricing_rules"("hospital_id", "status");

-- CreateIndex
CREATE INDEX "pricing_rules_deleted_at_idx" ON "pricing_rules"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "pricing_rules_hospital_id_rule_code_key" ON "pricing_rules"("hospital_id", "rule_code");

-- CreateIndex
CREATE INDEX "discount_rules_hospital_id_status_idx" ON "discount_rules"("hospital_id", "status");

-- CreateIndex
CREATE INDEX "discount_rules_deleted_at_idx" ON "discount_rules"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "discount_rules_hospital_id_rule_code_key" ON "discount_rules"("hospital_id", "rule_code");

-- CreateIndex
CREATE INDEX "currencies_hospital_id_active_idx" ON "currencies"("hospital_id", "active");

-- CreateIndex
CREATE UNIQUE INDEX "currencies_hospital_id_currency_code_key" ON "currencies"("hospital_id", "currency_code");

-- CreateIndex
CREATE INDEX "charge_sheets_hospital_id_patient_id_idx" ON "charge_sheets"("hospital_id", "patient_id");

-- CreateIndex
CREATE INDEX "charge_sheets_hospital_id_source_module_idx" ON "charge_sheets"("hospital_id", "source_module");

-- CreateIndex
CREATE INDEX "charge_sheets_hospital_id_status_idx" ON "charge_sheets"("hospital_id", "status");

-- CreateIndex
CREATE INDEX "charge_sheets_source_department_id_idx" ON "charge_sheets"("source_department_id");

-- CreateIndex
CREATE INDEX "charge_sheets_deleted_at_idx" ON "charge_sheets"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "charge_sheets_hospital_id_charge_sheet_number_key" ON "charge_sheets"("hospital_id", "charge_sheet_number");

-- CreateIndex
CREATE INDEX "patient_charges_hospital_id_patient_id_idx" ON "patient_charges"("hospital_id", "patient_id");

-- CreateIndex
CREATE INDEX "patient_charges_hospital_id_status_posting_status_idx" ON "patient_charges"("hospital_id", "status", "posting_status");

-- CreateIndex
CREATE INDEX "patient_charges_hospital_id_posting_status_invoice_coverage_idx" ON "patient_charges"("hospital_id", "posting_status", "invoice_coverage_status");

-- CreateIndex
CREATE INDEX "patient_charges_charge_sheet_id_idx" ON "patient_charges"("charge_sheet_id");

-- CreateIndex
CREATE INDEX "patient_charges_service_version_id_idx" ON "patient_charges"("service_version_id");

-- CreateIndex
CREATE INDEX "patient_charges_deleted_at_idx" ON "patient_charges"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "patient_charges_hospital_id_charge_number_key" ON "patient_charges"("hospital_id", "charge_number");

-- CreateIndex
CREATE UNIQUE INDEX "patient_charges_hospital_id_source_module_source_reference_key" ON "patient_charges"("hospital_id", "source_module", "source_reference");

-- CreateIndex
CREATE INDEX "invoices_hospital_id_patient_id_idx" ON "invoices"("hospital_id", "patient_id");

-- CreateIndex
CREATE INDEX "invoices_hospital_id_pfa_id_idx" ON "invoices"("hospital_id", "pfa_id");

-- CreateIndex
CREATE INDEX "invoices_hospital_id_status_invoice_date_idx" ON "invoices"("hospital_id", "status", "invoice_date");

-- CreateIndex
CREATE INDEX "invoices_hospital_id_outstanding_amount_status_idx" ON "invoices"("hospital_id", "outstanding_amount", "status");

-- CreateIndex
CREATE INDEX "invoices_deleted_at_idx" ON "invoices"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_hospital_id_invoice_number_key" ON "invoices"("hospital_id", "invoice_number");

-- CreateIndex
CREATE INDEX "invoice_lines_charge_id_idx" ON "invoice_lines"("charge_id");

-- CreateIndex
CREATE UNIQUE INDEX "invoice_lines_invoice_id_line_number_key" ON "invoice_lines"("invoice_id", "line_number");

-- CreateIndex
CREATE UNIQUE INDEX "invoice_lines_invoice_id_charge_id_key" ON "invoice_lines"("invoice_id", "charge_id");

-- CreateIndex
CREATE INDEX "payments_hospital_id_status_payment_date_idx" ON "payments"("hospital_id", "status", "payment_date");

-- CreateIndex
CREATE INDEX "payments_hospital_id_pfa_id_idx" ON "payments"("hospital_id", "pfa_id");

-- CreateIndex
CREATE INDEX "payments_invoice_id_status_idx" ON "payments"("invoice_id", "status");

-- CreateIndex
CREATE INDEX "payments_currency_id_idx" ON "payments"("currency_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_hospital_id_payment_number_key" ON "payments"("hospital_id", "payment_number");

-- CreateIndex
CREATE INDEX "payment_allocations_payment_id_idx" ON "payment_allocations"("payment_id");

-- CreateIndex
CREATE INDEX "payment_allocations_invoice_id_idx" ON "payment_allocations"("invoice_id");

-- CreateIndex
CREATE INDEX "payment_allocations_hospital_id_allocation_date_idx" ON "payment_allocations"("hospital_id", "allocation_date");

-- CreateIndex
CREATE UNIQUE INDEX "payment_allocations_hospital_id_allocation_number_key" ON "payment_allocations"("hospital_id", "allocation_number");

-- CreateIndex
CREATE INDEX "receipts_payment_id_idx" ON "receipts"("payment_id");

-- CreateIndex
CREATE INDEX "receipts_invoice_id_idx" ON "receipts"("invoice_id");

-- CreateIndex
CREATE INDEX "receipts_hospital_id_issued_at_idx" ON "receipts"("hospital_id", "issued_at");

-- CreateIndex
CREATE UNIQUE INDEX "receipts_hospital_id_receipt_number_key" ON "receipts"("hospital_id", "receipt_number");

-- CreateIndex
CREATE INDEX "refunds_hospital_id_status_created_at_idx" ON "refunds"("hospital_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "refunds_payment_id_idx" ON "refunds"("payment_id");

-- CreateIndex
CREATE INDEX "refunds_invoice_id_idx" ON "refunds"("invoice_id");

-- CreateIndex
CREATE INDEX "refunds_approval_id_idx" ON "refunds"("approval_id");

-- CreateIndex
CREATE UNIQUE INDEX "refunds_hospital_id_refund_number_key" ON "refunds"("hospital_id", "refund_number");

-- CreateIndex
CREATE INDEX "adjustments_hospital_id_status_created_at_idx" ON "adjustments"("hospital_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "adjustments_original_transaction_id_idx" ON "adjustments"("original_transaction_id");

-- CreateIndex
CREATE INDEX "adjustments_approval_id_idx" ON "adjustments"("approval_id");

-- CreateIndex
CREATE UNIQUE INDEX "adjustments_hospital_id_adjustment_number_key" ON "adjustments"("hospital_id", "adjustment_number");

-- CreateIndex
CREATE INDEX "reversals_hospital_id_status_created_at_idx" ON "reversals"("hospital_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "reversals_original_transaction_id_idx" ON "reversals"("original_transaction_id");

-- CreateIndex
CREATE INDEX "reversals_approval_id_idx" ON "reversals"("approval_id");

-- CreateIndex
CREATE UNIQUE INDEX "reversals_hospital_id_reversal_number_key" ON "reversals"("hospital_id", "reversal_number");

-- CreateIndex
CREATE INDEX "write_offs_hospital_id_status_created_at_idx" ON "write_offs"("hospital_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "write_offs_pfa_id_idx" ON "write_offs"("pfa_id");

-- CreateIndex
CREATE INDEX "write_offs_invoice_id_idx" ON "write_offs"("invoice_id");

-- CreateIndex
CREATE INDEX "write_offs_approval_id_idx" ON "write_offs"("approval_id");

-- CreateIndex
CREATE UNIQUE INDEX "write_offs_hospital_id_write_off_number_key" ON "write_offs"("hospital_id", "write_off_number");

-- CreateIndex
CREATE INDEX "bad_debt_classifications_hospital_id_status_created_at_idx" ON "bad_debt_classifications"("hospital_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "bad_debt_classifications_pfa_id_idx" ON "bad_debt_classifications"("pfa_id");

-- CreateIndex
CREATE INDEX "bad_debt_classifications_collection_case_id_idx" ON "bad_debt_classifications"("collection_case_id");

-- CreateIndex
CREATE UNIQUE INDEX "bad_debt_classifications_hospital_id_bad_debt_number_key" ON "bad_debt_classifications"("hospital_id", "bad_debt_number");

-- CreateIndex
CREATE INDEX "financial_holds_hospital_id_target_entity_target_id_status_idx" ON "financial_holds"("hospital_id", "target_entity", "target_id", "status");

-- CreateIndex
CREATE INDEX "financial_holds_hospital_id_status_idx" ON "financial_holds"("hospital_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "financial_holds_hospital_id_hold_number_key" ON "financial_holds"("hospital_id", "hold_number");

-- CreateIndex
CREATE INDEX "collection_cases_hospital_id_status_aging_bucket_idx" ON "collection_cases"("hospital_id", "status", "aging_bucket");

-- CreateIndex
CREATE INDEX "collection_cases_pfa_id_idx" ON "collection_cases"("pfa_id");

-- CreateIndex
CREATE INDEX "collection_cases_invoice_id_idx" ON "collection_cases"("invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "collection_cases_hospital_id_collection_case_number_key" ON "collection_cases"("hospital_id", "collection_case_number");

-- CreateIndex
CREATE INDEX "collection_actions_collection_case_id_action_at_idx" ON "collection_actions"("collection_case_id", "action_at");

-- CreateIndex
CREATE INDEX "collection_actions_action_type_idx" ON "collection_actions"("action_type");

-- CreateIndex
CREATE INDEX "financial_periods_hospital_id_status_idx" ON "financial_periods"("hospital_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "financial_periods_hospital_id_period_code_key" ON "financial_periods"("hospital_id", "period_code");

-- CreateIndex
CREATE UNIQUE INDEX "financial_periods_hospital_id_start_date_end_date_key" ON "financial_periods"("hospital_id", "start_date", "end_date");

-- CreateIndex
CREATE INDEX "billing_configurations_hospital_id_configuration_category_s_idx" ON "billing_configurations"("hospital_id", "configuration_category", "status");

-- CreateIndex
CREATE UNIQUE INDEX "billing_configurations_hospital_id_configuration_code_key" ON "billing_configurations"("hospital_id", "configuration_code");

-- CreateIndex
CREATE INDEX "approval_decisions_hospital_id_decision_target_entity_creat_idx" ON "approval_decisions"("hospital_id", "decision", "target_entity", "created_at");

-- CreateIndex
CREATE INDEX "approval_decisions_target_entity_target_id_idx" ON "approval_decisions"("target_entity", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "approval_decisions_hospital_id_approval_number_key" ON "approval_decisions"("hospital_id", "approval_number");

-- CreateIndex
CREATE INDEX "financial_audit_evidence_hospital_id_idx" ON "financial_audit_evidence"("hospital_id");

-- CreateIndex
CREATE INDEX "financial_audit_evidence_target_entity_target_id_idx" ON "financial_audit_evidence"("target_entity", "target_id");

-- CreateIndex
CREATE INDEX "financial_audit_evidence_actor_id_created_at_idx" ON "financial_audit_evidence"("actor_id", "created_at");

-- CreateIndex
CREATE INDEX "financial_audit_evidence_correlation_id_idx" ON "financial_audit_evidence"("correlation_id");

-- AddForeignKey
ALTER TABLE "patient_financial_accounts" ADD CONSTRAINT "patient_financial_accounts_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_financial_accounts" ADD CONSTRAINT "patient_financial_accounts_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_financial_ledger_entries" ADD CONSTRAINT "patient_financial_ledger_entries_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_financial_ledger_entries" ADD CONSTRAINT "patient_financial_ledger_entries_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "financial_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_transactions" ADD CONSTRAINT "financial_transactions_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_transactions" ADD CONSTRAINT "financial_transactions_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_services" ADD CONSTRAINT "billing_services_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_service_versions" ADD CONSTRAINT "billing_service_versions_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "billing_services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_service_versions" ADD CONSTRAINT "billing_service_versions_pricing_rule_id_fkey" FOREIGN KEY ("pricing_rule_id") REFERENCES "pricing_rules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_service_versions" ADD CONSTRAINT "billing_service_versions_discount_rule_id_fkey" FOREIGN KEY ("discount_rule_id") REFERENCES "discount_rules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_service_versions" ADD CONSTRAINT "billing_service_versions_tax_id_fkey" FOREIGN KEY ("tax_id") REFERENCES "taxes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pricing_rules" ADD CONSTRAINT "pricing_rules_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discount_rules" ADD CONSTRAINT "discount_rules_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "currencies" ADD CONSTRAINT "currencies_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "charge_sheets" ADD CONSTRAINT "charge_sheets_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "charge_sheets" ADD CONSTRAINT "charge_sheets_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "charge_sheets" ADD CONSTRAINT "charge_sheets_source_department_id_fkey" FOREIGN KEY ("source_department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_charges" ADD CONSTRAINT "patient_charges_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_charges" ADD CONSTRAINT "patient_charges_charge_sheet_id_fkey" FOREIGN KEY ("charge_sheet_id") REFERENCES "charge_sheets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_charges" ADD CONSTRAINT "patient_charges_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_charges" ADD CONSTRAINT "patient_charges_service_version_id_fkey" FOREIGN KEY ("service_version_id") REFERENCES "billing_service_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_charge_id_fkey" FOREIGN KEY ("charge_id") REFERENCES "patient_charges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "currencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "receipts" ADD CONSTRAINT "receipts_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "receipts" ADD CONSTRAINT "receipts_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "receipts" ADD CONSTRAINT "receipts_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_approval_id_fkey" FOREIGN KEY ("approval_id") REFERENCES "approval_decisions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adjustments" ADD CONSTRAINT "adjustments_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adjustments" ADD CONSTRAINT "adjustments_original_transaction_id_fkey" FOREIGN KEY ("original_transaction_id") REFERENCES "financial_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adjustments" ADD CONSTRAINT "adjustments_approval_id_fkey" FOREIGN KEY ("approval_id") REFERENCES "approval_decisions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reversals" ADD CONSTRAINT "reversals_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reversals" ADD CONSTRAINT "reversals_original_transaction_id_fkey" FOREIGN KEY ("original_transaction_id") REFERENCES "financial_transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reversals" ADD CONSTRAINT "reversals_approval_id_fkey" FOREIGN KEY ("approval_id") REFERENCES "approval_decisions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "write_offs" ADD CONSTRAINT "write_offs_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "write_offs" ADD CONSTRAINT "write_offs_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "write_offs" ADD CONSTRAINT "write_offs_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "write_offs" ADD CONSTRAINT "write_offs_approval_id_fkey" FOREIGN KEY ("approval_id") REFERENCES "approval_decisions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bad_debt_classifications" ADD CONSTRAINT "bad_debt_classifications_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bad_debt_classifications" ADD CONSTRAINT "bad_debt_classifications_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bad_debt_classifications" ADD CONSTRAINT "bad_debt_classifications_collection_case_id_fkey" FOREIGN KEY ("collection_case_id") REFERENCES "collection_cases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_holds" ADD CONSTRAINT "financial_holds_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_cases" ADD CONSTRAINT "collection_cases_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_cases" ADD CONSTRAINT "collection_cases_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_cases" ADD CONSTRAINT "collection_cases_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_actions" ADD CONSTRAINT "collection_actions_collection_case_id_fkey" FOREIGN KEY ("collection_case_id") REFERENCES "collection_cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_periods" ADD CONSTRAINT "financial_periods_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_configurations" ADD CONSTRAINT "billing_configurations_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_decisions" ADD CONSTRAINT "approval_decisions_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "financial_audit_evidence" ADD CONSTRAINT "financial_audit_evidence_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "appointments_hospital_id_doctor_id_appointment_date_appointment" RENAME TO "appointments_hospital_id_doctor_id_appointment_date_appoint_idx";

-- RenameIndex
ALTER INDEX "patient_documents_hospital_id_document_type_code_document_numbe" RENAME TO "patient_documents_hospital_id_document_type_code_document_n_key";
