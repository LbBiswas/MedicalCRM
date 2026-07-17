CREATE TABLE "encounters" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "encounter_number" VARCHAR(60) NOT NULL,
    "patient_id" UUID NOT NULL,
    "doctor_id" UUID,
    "appointment_id" UUID,
    "encounter_type" VARCHAR(30) NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'open',
    "chief_complaint" TEXT,
    "started_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "encounters_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "medical_records" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "doctor_id" UUID NOT NULL,
    "appointment_id" UUID,
    "encounter_id" UUID,
    "record_type" VARCHAR(30) NOT NULL,
    "diagnosis" TEXT NOT NULL,
    "treatment" TEXT NOT NULL,
    "notes" TEXT,
    "record_date" DATE NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 1,
    "parent_record_id" UUID,
    "locked_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "medical_records_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "encounters_hospital_id_encounter_number_key" ON "encounters"("hospital_id", "encounter_number");
CREATE INDEX "encounters_hospital_id_patient_id_idx" ON "encounters"("hospital_id", "patient_id");
CREATE INDEX "encounters_hospital_id_doctor_id_idx" ON "encounters"("hospital_id", "doctor_id");
CREATE INDEX "encounters_hospital_id_appointment_id_idx" ON "encounters"("hospital_id", "appointment_id");
CREATE INDEX "encounters_hospital_id_status_idx" ON "encounters"("hospital_id", "status");
CREATE INDEX "encounters_hospital_id_started_at_idx" ON "encounters"("hospital_id", "started_at");
CREATE INDEX "medical_records_hospital_id_patient_id_idx" ON "medical_records"("hospital_id", "patient_id");
CREATE INDEX "medical_records_hospital_id_doctor_id_idx" ON "medical_records"("hospital_id", "doctor_id");
CREATE INDEX "medical_records_hospital_id_appointment_id_idx" ON "medical_records"("hospital_id", "appointment_id");
CREATE INDEX "medical_records_hospital_id_encounter_id_idx" ON "medical_records"("hospital_id", "encounter_id");
CREATE INDEX "medical_records_hospital_id_record_date_idx" ON "medical_records"("hospital_id", "record_date");
CREATE INDEX "medical_records_hospital_id_patient_id_record_date_idx" ON "medical_records"("hospital_id", "patient_id", "record_date");
CREATE INDEX "medical_records_hospital_id_status_idx" ON "medical_records"("hospital_id", "status");
CREATE INDEX "medical_records_parent_record_id_idx" ON "medical_records"("parent_record_id");

ALTER TABLE "encounters" ADD CONSTRAINT "encounters_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "encounters" ADD CONSTRAINT "encounters_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "encounters" ADD CONSTRAINT "encounters_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "encounters" ADD CONSTRAINT "encounters_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_encounter_id_fkey" FOREIGN KEY ("encounter_id") REFERENCES "encounters"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_parent_record_id_fkey" FOREIGN KEY ("parent_record_id") REFERENCES "medical_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
