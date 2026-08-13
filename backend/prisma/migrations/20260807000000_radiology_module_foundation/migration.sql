-- Sprint8.3B Enterprise Radiology clinical module foundation.
-- Clinical ownership only; no Billing Charge Intake, PatientCharge, ChargeSheet, Invoice, Payment, Receipt, Refund, or Ledger integration.

CREATE TYPE "RadiologyTestCategory" AS ENUM ('XRAY', 'CT', 'MRI', 'ULTRASOUND', 'MAMMOGRAPHY', 'FLUOROSCOPY', 'OTHER');
CREATE TYPE "RadiologyOrderStatus" AS ENUM ('DRAFT', 'ORDERED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'RESULT_PENDING', 'RESULT_APPROVED', 'CANCELLED', 'REJECTED', 'REPEAT_REQUIRED');
CREATE TYPE "RadiologyPriority" AS ENUM ('ROUTINE', 'URGENT', 'STAT');

ALTER TYPE "NumberSequenceEntity" ADD VALUE IF NOT EXISTS 'RADIOLOGY_ORDER';

CREATE TABLE "radiology_tests" (
  "id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "test_code" VARCHAR(60) NOT NULL,
  "name" VARCHAR(200) NOT NULL,
  "category_code" "RadiologyTestCategory" NOT NULL,
  "modality" VARCHAR(80),
  "body_part" VARCHAR(120),
  "description" TEXT,
  "price" DECIMAL(12,2) NOT NULL,
  "duration_minutes" INTEGER,
  "preparation" TEXT,
  "department_id" UUID,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  "created_by" UUID NOT NULL,
  "updated_by" UUID,
  "deleted_by" UUID,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "radiology_tests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "radiology_orders" (
  "id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "order_number" VARCHAR(60) NOT NULL,
  "patient_id" UUID NOT NULL,
  "doctor_id" UUID,
  "department_id" UUID,
  "appointment_id" UUID,
  "encounter_id" UUID,
  "pfa_id" UUID,
  "status" "RadiologyOrderStatus" NOT NULL DEFAULT 'ORDERED',
  "source_type" VARCHAR(40),
  "source_reference" VARCHAR(120),
  "priority" "RadiologyPriority" NOT NULL DEFAULT 'ROUTINE',
  "order_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "scheduled_at" TIMESTAMPTZ(6),
  "imaging_started_at" TIMESTAMPTZ(6),
  "imaging_completed_at" TIMESTAMPTZ(6),
  "result_pending_at" TIMESTAMPTZ(6),
  "approved_at" TIMESTAMPTZ(6),
  "notes" TEXT,
  "cancellation_reason" TEXT,
  "cancelled_at" TIMESTAMPTZ(6),
  "cancelled_by" UUID,
  "rejection_reason" TEXT,
  "repeat_reason" TEXT,
  "created_by" UUID NOT NULL,
  "updated_by" UUID,
  "deleted_by" UUID,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "radiology_orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "radiology_order_items" (
  "id" UUID NOT NULL,
  "radiology_order_id" UUID NOT NULL,
  "radiology_test_id" UUID NOT NULL,
  "line_number" INTEGER NOT NULL,
  "status" "RadiologyOrderStatus" NOT NULL DEFAULT 'ORDERED',
  "price_snapshot" DECIMAL(12,2) NOT NULL,
  "test_code_snapshot" VARCHAR(60) NOT NULL,
  "test_name_snapshot" VARCHAR(200) NOT NULL,
  "category_snapshot" "RadiologyTestCategory" NOT NULL,
  "modality_snapshot" VARCHAR(80),
  "body_part_snapshot" VARCHAR(120),
  "imaging_started_at" TIMESTAMPTZ(6),
  "imaging_completed_at" TIMESTAMPTZ(6),
  "result_pending_at" TIMESTAMPTZ(6),
  "approved_at" TIMESTAMPTZ(6),
  "cancellation_reason" TEXT,
  "cancelled_at" TIMESTAMPTZ(6),
  "cancelled_by" UUID,
  "rejection_reason" TEXT,
  "repeat_reason" TEXT,
  "updated_by" UUID,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "radiology_order_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "radiology_results" (
  "id" UUID NOT NULL,
  "radiology_order_item_id" UUID NOT NULL,
  "result_text" TEXT,
  "result_json" JSONB,
  "impression" TEXT,
  "findings" TEXT,
  "recommendation" TEXT,
  "file_id" UUID,
  "entered_by" UUID NOT NULL,
  "updated_by" UUID,
  "approved_by" UUID,
  "approved_at" TIMESTAMPTZ(6),
  "approval_notes" TEXT,
  "published_at" TIMESTAMPTZ(6),
  "deleted_by" UUID,
  "deleted_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "radiology_results_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "radiology_tests_hospital_id_test_code_key" ON "radiology_tests"("hospital_id", "test_code");
CREATE INDEX "radiology_tests_hospital_id_idx" ON "radiology_tests"("hospital_id");
CREATE INDEX "radiology_tests_hospital_id_name_idx" ON "radiology_tests"("hospital_id", "name");
CREATE INDEX "radiology_tests_hospital_id_category_code_idx" ON "radiology_tests"("hospital_id", "category_code");
CREATE INDEX "radiology_tests_hospital_id_active_idx" ON "radiology_tests"("hospital_id", "active");
CREATE INDEX "radiology_tests_department_id_idx" ON "radiology_tests"("department_id");
CREATE INDEX "radiology_tests_deleted_at_idx" ON "radiology_tests"("deleted_at");

CREATE UNIQUE INDEX "radiology_orders_hospital_id_order_number_key" ON "radiology_orders"("hospital_id", "order_number");
CREATE INDEX "radiology_orders_hospital_id_idx" ON "radiology_orders"("hospital_id");
CREATE INDEX "radiology_orders_hospital_id_patient_id_order_date_idx" ON "radiology_orders"("hospital_id", "patient_id", "order_date");
CREATE INDEX "radiology_orders_hospital_id_patient_id_status_idx" ON "radiology_orders"("hospital_id", "patient_id", "status");
CREATE INDEX "radiology_orders_hospital_id_doctor_id_order_date_idx" ON "radiology_orders"("hospital_id", "doctor_id", "order_date");
CREATE INDEX "radiology_orders_hospital_id_department_id_idx" ON "radiology_orders"("hospital_id", "department_id");
CREATE INDEX "radiology_orders_hospital_id_status_order_date_idx" ON "radiology_orders"("hospital_id", "status", "order_date");
CREATE INDEX "radiology_orders_hospital_id_priority_idx" ON "radiology_orders"("hospital_id", "priority");
CREATE INDEX "radiology_orders_hospital_id_scheduled_at_idx" ON "radiology_orders"("hospital_id", "scheduled_at");
CREATE INDEX "radiology_orders_hospital_id_approved_at_idx" ON "radiology_orders"("hospital_id", "approved_at");
CREATE INDEX "radiology_orders_appointment_id_idx" ON "radiology_orders"("appointment_id");
CREATE INDEX "radiology_orders_encounter_id_idx" ON "radiology_orders"("encounter_id");
CREATE INDEX "radiology_orders_pfa_id_idx" ON "radiology_orders"("pfa_id");
CREATE INDEX "radiology_orders_deleted_at_idx" ON "radiology_orders"("deleted_at");

CREATE UNIQUE INDEX "radiology_order_items_radiology_order_id_line_number_key" ON "radiology_order_items"("radiology_order_id", "line_number");
CREATE UNIQUE INDEX "radiology_order_items_radiology_order_id_radiology_test_id_key" ON "radiology_order_items"("radiology_order_id", "radiology_test_id");
CREATE INDEX "radiology_order_items_radiology_order_id_idx" ON "radiology_order_items"("radiology_order_id");
CREATE INDEX "radiology_order_items_radiology_test_id_idx" ON "radiology_order_items"("radiology_test_id");
CREATE INDEX "radiology_order_items_status_idx" ON "radiology_order_items"("status");
CREATE INDEX "radiology_order_items_radiology_order_id_status_idx" ON "radiology_order_items"("radiology_order_id", "status");
CREATE INDEX "radiology_order_items_approved_at_idx" ON "radiology_order_items"("approved_at");
CREATE INDEX "radiology_order_items_cancelled_at_idx" ON "radiology_order_items"("cancelled_at");

CREATE UNIQUE INDEX "radiology_results_radiology_order_item_id_key" ON "radiology_results"("radiology_order_item_id");
CREATE INDEX "radiology_results_approved_at_idx" ON "radiology_results"("approved_at");
CREATE INDEX "radiology_results_published_at_idx" ON "radiology_results"("published_at");
CREATE INDEX "radiology_results_deleted_at_idx" ON "radiology_results"("deleted_at");

ALTER TABLE "radiology_tests" ADD CONSTRAINT "radiology_tests_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_tests" ADD CONSTRAINT "radiology_tests_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_tests" ADD CONSTRAINT "radiology_tests_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_tests" ADD CONSTRAINT "radiology_tests_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_tests" ADD CONSTRAINT "radiology_tests_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_encounter_id_fkey" FOREIGN KEY ("encounter_id") REFERENCES "encounters"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_pfa_id_fkey" FOREIGN KEY ("pfa_id") REFERENCES "patient_financial_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_orders" ADD CONSTRAINT "radiology_orders_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "radiology_order_items" ADD CONSTRAINT "radiology_order_items_radiology_order_id_fkey" FOREIGN KEY ("radiology_order_id") REFERENCES "radiology_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "radiology_order_items" ADD CONSTRAINT "radiology_order_items_radiology_test_id_fkey" FOREIGN KEY ("radiology_test_id") REFERENCES "radiology_tests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_order_items" ADD CONSTRAINT "radiology_order_items_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_order_items" ADD CONSTRAINT "radiology_order_items_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "radiology_results" ADD CONSTRAINT "radiology_results_radiology_order_item_id_fkey" FOREIGN KEY ("radiology_order_item_id") REFERENCES "radiology_order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_results" ADD CONSTRAINT "radiology_results_entered_by_fkey" FOREIGN KEY ("entered_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "radiology_results" ADD CONSTRAINT "radiology_results_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_results" ADD CONSTRAINT "radiology_results_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "radiology_results" ADD CONSTRAINT "radiology_results_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
