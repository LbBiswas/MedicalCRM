CREATE TYPE "PrescriptionStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CANCELLED');

CREATE TYPE "NumberSequenceEntity" AS ENUM ('PATIENT', 'APPOINTMENT', 'PRESCRIPTION', 'ADMISSION', 'ENCOUNTER', 'INVOICE', 'LAB_ORDER', 'PURCHASE_ORDER', 'PHARMACY_SALE', 'DISCHARGE');

CREATE TABLE "prescriptions" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "prescription_number" VARCHAR(60) NOT NULL,
    "patient_id" UUID NOT NULL,
    "doctor_id" UUID NOT NULL,
    "encounter_id" UUID,
    "medical_record_id" UUID,
    "status" "PrescriptionStatus" NOT NULL DEFAULT 'DRAFT',
    "notes" TEXT,
    "prescribed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "cancelled_at" TIMESTAMPTZ(6),
    "cancelled_by" UUID,
    "cancellation_reason" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "deleted_at" TIMESTAMPTZ(6),
    "deleted_by" UUID,

    CONSTRAINT "prescriptions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "prescription_items" (
    "id" UUID NOT NULL,
    "prescription_id" UUID NOT NULL,
    "line_number" INTEGER NOT NULL,
    "medicine_id" UUID,
    "medicine_name" VARCHAR(200) NOT NULL,
    "dosage" VARCHAR(100),
    "frequency" VARCHAR(100),
    "duration" VARCHAR(100),
    "quantity" DECIMAL(10,2),
    "instructions" TEXT,
    "dispensed_quantity" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "prescription_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "number_sequences" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "entity_type" "NumberSequenceEntity" NOT NULL,
    "prefix" VARCHAR(20) NOT NULL,
    "year" INTEGER NOT NULL,
    "current_value" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "number_sequences_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "prescriptions_hospital_id_patient_id_idx" ON "prescriptions"("hospital_id", "patient_id");
CREATE INDEX "prescriptions_hospital_id_doctor_id_idx" ON "prescriptions"("hospital_id", "doctor_id");
CREATE INDEX "prescriptions_hospital_id_prescribed_at_idx" ON "prescriptions"("hospital_id", "prescribed_at");
CREATE INDEX "prescriptions_hospital_id_status_idx" ON "prescriptions"("hospital_id", "status");
CREATE INDEX "prescriptions_hospital_id_medical_record_id_idx" ON "prescriptions"("hospital_id", "medical_record_id");
CREATE INDEX "prescriptions_hospital_id_encounter_id_idx" ON "prescriptions"("hospital_id", "encounter_id");
CREATE INDEX "prescriptions_deleted_at_idx" ON "prescriptions"("deleted_at");
CREATE UNIQUE INDEX "prescriptions_hospital_id_prescription_number_key" ON "prescriptions"("hospital_id", "prescription_number");

CREATE INDEX "prescription_items_prescription_id_idx" ON "prescription_items"("prescription_id");
CREATE INDEX "prescription_items_medicine_name_idx" ON "prescription_items"("medicine_name");
CREATE UNIQUE INDEX "prescription_items_prescription_id_line_number_key" ON "prescription_items"("prescription_id", "line_number");

CREATE INDEX "number_sequences_hospital_id_entity_type_idx" ON "number_sequences"("hospital_id", "entity_type");
CREATE UNIQUE INDEX "number_sequences_hospital_id_entity_type_year_key" ON "number_sequences"("hospital_id", "entity_type", "year");

ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_encounter_id_fkey" FOREIGN KEY ("encounter_id") REFERENCES "encounters"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_medical_record_id_fkey" FOREIGN KEY ("medical_record_id") REFERENCES "medical_records"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "prescription_items" ADD CONSTRAINT "prescription_items_prescription_id_fkey" FOREIGN KEY ("prescription_id") REFERENCES "prescriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "number_sequences" ADD CONSTRAINT "number_sequences_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
