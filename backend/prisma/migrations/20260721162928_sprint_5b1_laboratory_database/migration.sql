-- CreateEnum
CREATE TYPE "LabTestCategory" AS ENUM ('BLOOD', 'URINE', 'IMAGING', 'CARDIAC', 'NEUROLOGICAL', 'OTHER');

-- CreateEnum
CREATE TYPE "LabOrderStatus" AS ENUM ('ORDERED', 'SAMPLE_COLLECTED', 'SAMPLE_RECEIVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "LabOrderItemStatus" AS ENUM ('ORDERED', 'SAMPLE_COLLECTED', 'SAMPLE_RECEIVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "LabPriority" AS ENUM ('ROUTINE', 'URGENT', 'STAT');

-- CreateTable
CREATE TABLE "lab_tests" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "test_code" VARCHAR(60) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "category_code" "LabTestCategory" NOT NULL,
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

    CONSTRAINT "lab_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_orders" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "order_number" VARCHAR(60) NOT NULL,
    "patient_id" UUID NOT NULL,
    "doctor_id" UUID,
    "encounter_id" UUID,
    "status" "LabOrderStatus" NOT NULL DEFAULT 'ORDERED',
    "source_type" VARCHAR(40),
    "source_reference" VARCHAR(120),
    "priority" "LabPriority" NOT NULL DEFAULT 'ROUTINE',
    "order_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "scheduled_at" TIMESTAMPTZ(6),
    "sample_collected_at" TIMESTAMPTZ(6),
    "sample_received_at" TIMESTAMPTZ(6),
    "testing_started_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "published_at" TIMESTAMPTZ(6),
    "notes" TEXT,
    "cancellation_reason" TEXT,
    "cancelled_at" TIMESTAMPTZ(6),
    "cancelled_by" UUID,
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "lab_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_order_items" (
    "id" UUID NOT NULL,
    "lab_order_id" UUID NOT NULL,
    "lab_test_id" UUID NOT NULL,
    "line_number" INTEGER NOT NULL,
    "status" "LabOrderItemStatus" NOT NULL DEFAULT 'ORDERED',
    "price_snapshot" DECIMAL(12,2) NOT NULL,
    "test_code_snapshot" VARCHAR(60) NOT NULL,
    "test_name_snapshot" VARCHAR(200) NOT NULL,
    "category_snapshot" "LabTestCategory" NOT NULL,
    "sample_required" BOOLEAN NOT NULL DEFAULT true,
    "sample_collected_at" TIMESTAMPTZ(6),
    "sample_received_at" TIMESTAMPTZ(6),
    "testing_started_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "cancellation_reason" TEXT,
    "cancelled_at" TIMESTAMPTZ(6),
    "cancelled_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "lab_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_results" (
    "id" UUID NOT NULL,
    "lab_order_item_id" UUID NOT NULL,
    "result_text" TEXT,
    "result_json" JSONB,
    "abnormal_flag" BOOLEAN NOT NULL DEFAULT false,
    "reference_range" VARCHAR(120),
    "unit" VARCHAR(60),
    "interpretation" TEXT,
    "file_id" UUID,
    "entered_by" UUID NOT NULL,
    "updated_by" UUID,
    "verified_by" UUID,
    "verified_at" TIMESTAMPTZ(6),
    "verification_notes" TEXT,
    "published_at" TIMESTAMPTZ(6),
    "deleted_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "lab_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "lab_tests_hospital_id_idx" ON "lab_tests"("hospital_id");

-- CreateIndex
CREATE INDEX "lab_tests_hospital_id_name_idx" ON "lab_tests"("hospital_id", "name");

-- CreateIndex
CREATE INDEX "lab_tests_hospital_id_category_code_idx" ON "lab_tests"("hospital_id", "category_code");

-- CreateIndex
CREATE INDEX "lab_tests_hospital_id_active_idx" ON "lab_tests"("hospital_id", "active");

-- CreateIndex
CREATE INDEX "lab_tests_department_id_idx" ON "lab_tests"("department_id");

-- CreateIndex
CREATE INDEX "lab_tests_deleted_at_idx" ON "lab_tests"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "lab_tests_hospital_id_test_code_key" ON "lab_tests"("hospital_id", "test_code");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_idx" ON "lab_orders"("hospital_id");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_patient_id_order_date_idx" ON "lab_orders"("hospital_id", "patient_id", "order_date");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_patient_id_status_idx" ON "lab_orders"("hospital_id", "patient_id", "status");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_doctor_id_order_date_idx" ON "lab_orders"("hospital_id", "doctor_id", "order_date");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_doctor_id_status_idx" ON "lab_orders"("hospital_id", "doctor_id", "status");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_status_order_date_idx" ON "lab_orders"("hospital_id", "status", "order_date");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_priority_idx" ON "lab_orders"("hospital_id", "priority");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_order_date_idx" ON "lab_orders"("hospital_id", "order_date");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_scheduled_at_idx" ON "lab_orders"("hospital_id", "scheduled_at");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_completed_at_idx" ON "lab_orders"("hospital_id", "completed_at");

-- CreateIndex
CREATE INDEX "lab_orders_hospital_id_cancelled_at_idx" ON "lab_orders"("hospital_id", "cancelled_at");

-- CreateIndex
CREATE INDEX "lab_orders_encounter_id_idx" ON "lab_orders"("encounter_id");

-- CreateIndex
CREATE INDEX "lab_orders_deleted_at_idx" ON "lab_orders"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "lab_orders_hospital_id_order_number_key" ON "lab_orders"("hospital_id", "order_number");

-- CreateIndex
CREATE INDEX "lab_order_items_lab_order_id_idx" ON "lab_order_items"("lab_order_id");

-- CreateIndex
CREATE INDEX "lab_order_items_lab_test_id_idx" ON "lab_order_items"("lab_test_id");

-- CreateIndex
CREATE INDEX "lab_order_items_status_idx" ON "lab_order_items"("status");

-- CreateIndex
CREATE INDEX "lab_order_items_lab_order_id_status_idx" ON "lab_order_items"("lab_order_id", "status");

-- CreateIndex
CREATE INDEX "lab_order_items_completed_at_idx" ON "lab_order_items"("completed_at");

-- CreateIndex
CREATE INDEX "lab_order_items_cancelled_at_idx" ON "lab_order_items"("cancelled_at");

-- CreateIndex
CREATE UNIQUE INDEX "lab_order_items_lab_order_id_line_number_key" ON "lab_order_items"("lab_order_id", "line_number");

-- CreateIndex
CREATE UNIQUE INDEX "lab_order_items_lab_order_id_lab_test_id_key" ON "lab_order_items"("lab_order_id", "lab_test_id");

-- CreateIndex
CREATE UNIQUE INDEX "lab_results_lab_order_item_id_key" ON "lab_results"("lab_order_item_id");

-- CreateIndex
CREATE INDEX "lab_results_verified_at_idx" ON "lab_results"("verified_at");

-- CreateIndex
CREATE INDEX "lab_results_published_at_idx" ON "lab_results"("published_at");

-- CreateIndex
CREATE INDEX "lab_results_abnormal_flag_idx" ON "lab_results"("abnormal_flag");

-- CreateIndex
CREATE INDEX "lab_results_deleted_at_idx" ON "lab_results"("deleted_at");

-- AddForeignKey
ALTER TABLE "lab_tests" ADD CONSTRAINT "lab_tests_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_tests" ADD CONSTRAINT "lab_tests_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_tests" ADD CONSTRAINT "lab_tests_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_tests" ADD CONSTRAINT "lab_tests_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_tests" ADD CONSTRAINT "lab_tests_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_encounter_id_fkey" FOREIGN KEY ("encounter_id") REFERENCES "encounters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_orders" ADD CONSTRAINT "lab_orders_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_order_items" ADD CONSTRAINT "lab_order_items_lab_order_id_fkey" FOREIGN KEY ("lab_order_id") REFERENCES "lab_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_order_items" ADD CONSTRAINT "lab_order_items_lab_test_id_fkey" FOREIGN KEY ("lab_test_id") REFERENCES "lab_tests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_order_items" ADD CONSTRAINT "lab_order_items_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_order_items" ADD CONSTRAINT "lab_order_items_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_lab_order_item_id_fkey" FOREIGN KEY ("lab_order_item_id") REFERENCES "lab_order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_entered_by_fkey" FOREIGN KEY ("entered_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
