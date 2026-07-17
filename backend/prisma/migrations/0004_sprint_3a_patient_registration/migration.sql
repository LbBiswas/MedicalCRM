CREATE TABLE "patients" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "patient_id" VARCHAR(40) NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255),
    "phone" VARCHAR(20) NOT NULL,
    "date_of_birth" DATE NOT NULL,
    "gender_code" VARCHAR(40) NOT NULL,
    "address" TEXT,
    "emergency_contact" VARCHAR(160),
    "emergency_phone" VARCHAR(20),
    "blood_type_code" VARCHAR(40),
    "allergies" TEXT,
    "medical_history" TEXT,
    "status" VARCHAR(30) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "patients_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "patient_documents" (
    "id" UUID NOT NULL,
    "hospital_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "document_type_code" VARCHAR(60) NOT NULL,
    "document_number" VARCHAR(80) NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "verified_by" UUID,
    "verified_at" TIMESTAMPTZ(6),
    "file_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "patient_documents_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "patients_hospital_id_patient_id_key" ON "patients"("hospital_id", "patient_id");
CREATE INDEX "patients_hospital_id_phone_idx" ON "patients"("hospital_id", "phone");
CREATE INDEX "patients_hospital_id_last_name_first_name_idx" ON "patients"("hospital_id", "last_name", "first_name");
CREATE INDEX "patients_hospital_id_email_idx" ON "patients"("hospital_id", "email");
CREATE INDEX "patients_deleted_at_idx" ON "patients"("deleted_at");
CREATE UNIQUE INDEX "patient_documents_hospital_id_document_type_code_document_number_key" ON "patient_documents"("hospital_id", "document_type_code", "document_number");
CREATE INDEX "patient_documents_patient_id_idx" ON "patient_documents"("patient_id");
CREATE INDEX "patient_documents_hospital_id_idx" ON "patient_documents"("hospital_id");

ALTER TABLE "patients" ADD CONSTRAINT "patients_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "patients" ADD CONSTRAINT "patients_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "patients" ADD CONSTRAINT "patients_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "patient_documents" ADD CONSTRAINT "patient_documents_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "patient_documents" ADD CONSTRAINT "patient_documents_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "patient_documents" ADD CONSTRAINT "patient_documents_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
