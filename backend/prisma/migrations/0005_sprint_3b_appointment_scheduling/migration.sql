CREATE TABLE "appointments" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "appointment_number" VARCHAR(60) NOT NULL,
    "patient_id" UUID NOT NULL,
    "doctor_id" UUID NOT NULL,
    "department_id" UUID,
    "specialization_id" UUID,
    "appointment_date" DATE NOT NULL,
    "appointment_time" TIME(6) NOT NULL,
    "duration_minutes" INTEGER NOT NULL DEFAULT 15,
    "status" VARCHAR(30) NOT NULL DEFAULT 'scheduled',
    "reason" VARCHAR(500) NOT NULL,
    "notes" TEXT,
    "cancellation_reason" TEXT,
    "cancelled_by" UUID,
    "cancelled_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "appointments_hospital_id_appointment_number_key" ON "appointments"("hospital_id", "appointment_number");
CREATE INDEX "appointments_hospital_id_doctor_id_appointment_date_appointment_time_idx" ON "appointments"("hospital_id", "doctor_id", "appointment_date", "appointment_time");
CREATE UNIQUE INDEX "appointments_active_slot_key" ON "appointments"("hospital_id", "doctor_id", "appointment_date", "appointment_time") WHERE "deleted_at" IS NULL AND "status" NOT IN ('cancelled', 'no_show');
CREATE INDEX "appointments_hospital_id_appointment_date_idx" ON "appointments"("hospital_id", "appointment_date");
CREATE INDEX "appointments_hospital_id_appointment_date_status_idx" ON "appointments"("hospital_id", "appointment_date", "status");
CREATE INDEX "appointments_hospital_id_patient_id_idx" ON "appointments"("hospital_id", "patient_id");
CREATE INDEX "appointments_deleted_at_idx" ON "appointments"("deleted_at");

ALTER TABLE "appointments" ADD CONSTRAINT "appointments_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_specialization_id_fkey" FOREIGN KEY ("specialization_id") REFERENCES "specializations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
