-- CreateEnum
CREATE TYPE "AllocationStatus" AS ENUM ('APPLIED', 'REVERSED');

-- CreateEnum
CREATE TYPE "LedgerEventType" AS ENUM ('PAYMENT_CREATED', 'PAYMENT_ALLOCATED', 'RECEIPT_ISSUED', 'RECEIPT_REPRINTED', 'REFUND_PROCESSED', 'INVOICE_PAYMENT_STATE_UPDATED');

-- AlterTable
ALTER TABLE "payment_allocations" ADD COLUMN     "status" "AllocationStatus" NOT NULL DEFAULT 'APPLIED',
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_by" UUID,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "currency_code" VARCHAR(3) NOT NULL DEFAULT 'INR',
ADD COLUMN     "external_reference" VARCHAR(120),
ADD COLUMN     "notes" VARCHAR(500);

-- AlterTable
ALTER TABLE "receipts" ADD COLUMN     "created_by" UUID,
ADD COLUMN     "receipt_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_by" UUID;

-- AlterTable
ALTER TABLE "refunds" ADD COLUMN     "approved_at" TIMESTAMPTZ(6),
ADD COLUMN     "approved_by" UUID;

-- CreateTable
CREATE TABLE "ledgers" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "pfa_id" UUID NOT NULL,
    "payment_id" UUID,
    "invoice_id" UUID,
    "source_aggregate" VARCHAR(80) NOT NULL,
    "source_aggregate_id" UUID NOT NULL,
    "event_type" "LedgerEventType" NOT NULL,
    "event_timestamp" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency_code" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "actor_id" UUID,
    "correlation_id" VARCHAR(100),
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ledgers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ledgers_hospital_id_pfa_id_event_timestamp_idx" ON "ledgers"("hospital_id", "pfa_id", "event_timestamp");

-- CreateIndex
CREATE INDEX "ledgers_hospital_id_event_type_event_timestamp_idx" ON "ledgers"("hospital_id", "event_type", "event_timestamp");

-- CreateIndex
CREATE INDEX "ledgers_source_aggregate_source_aggregate_id_idx" ON "ledgers"("source_aggregate", "source_aggregate_id");

-- CreateIndex
CREATE INDEX "ledgers_payment_id_idx" ON "ledgers"("payment_id");

-- CreateIndex
CREATE INDEX "ledgers_invoice_id_idx" ON "ledgers"("invoice_id");

-- CreateIndex
CREATE INDEX "ledgers_actor_id_event_timestamp_idx" ON "ledgers"("actor_id", "event_timestamp");

-- CreateIndex
CREATE INDEX "ledgers_correlation_id_idx" ON "ledgers"("correlation_id");

-- CreateIndex
CREATE UNIQUE INDEX "ledgers_hospital_id_source_aggregate_source_aggregate_id_ev_key" ON "ledgers"("hospital_id", "source_aggregate", "source_aggregate_id", "event_type");

-- CreateIndex
CREATE INDEX "payment_allocations_hospital_id_status_allocation_date_idx" ON "payment_allocations"("hospital_id", "status", "allocation_date");

-- CreateIndex
CREATE UNIQUE INDEX "payment_allocations_payment_id_invoice_id_status_key" ON "payment_allocations"("payment_id", "invoice_id", "status");

-- CreateIndex
CREATE INDEX "payments_hospital_id_external_reference_idx" ON "payments"("hospital_id", "external_reference");

-- CreateIndex
CREATE INDEX "payments_hospital_id_created_at_idx" ON "payments"("hospital_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "payments_hospital_id_external_reference_key" ON "payments"("hospital_id", "external_reference");

-- CreateIndex
CREATE INDEX "receipts_hospital_id_status_receipt_date_idx" ON "receipts"("hospital_id", "status", "receipt_date");

-- CreateIndex
CREATE INDEX "refunds_approved_by_idx" ON "refunds"("approved_by");

-- CreateIndex
CREATE UNIQUE INDEX "refunds_hospital_id_payment_id_amount_reason_key" ON "refunds"("hospital_id", "payment_id", "amount", "reason");

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledgers" ADD CONSTRAINT "ledgers_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledgers" ADD CONSTRAINT "ledgers_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledgers" ADD CONSTRAINT "ledgers_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledgers" ADD CONSTRAINT "ledgers_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

