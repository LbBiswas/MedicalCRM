-- Sprint8_3B_8 Enterprise Radiology Service Master
-- Clinical master data only. No billing, pricing, charge intake, or financial mapping.

ALTER TYPE "NumberSequenceEntity" ADD VALUE IF NOT EXISTS 'RADIOLOGY_SERVICE_CATEGORY';
ALTER TYPE "NumberSequenceEntity" ADD VALUE IF NOT EXISTS 'RADIOLOGY_SERVICE';

CREATE TABLE IF NOT EXISTS "radiology_service_categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "hospital_id" UUID NOT NULL,
    "category_number" VARCHAR(60) NOT NULL,
    "business_code" VARCHAR(60) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "radiology_service_categories_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "radiology_service_categories_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "radiology_service_categories_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "radiology_service_categories_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "radiology_service_categories_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "radiology_services" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "hospital_id" UUID NOT NULL,
    "service_number" VARCHAR(60) NOT NULL,
    "category_id" UUID NOT NULL,
    "department_id" UUID,
    "service_name" VARCHAR(200) NOT NULL,
    "short_name" VARCHAR(80),
    "clinical_description" TEXT,
    "preparation_instructions" TEXT,
    "estimated_duration_minutes" INTEGER,
    "turnaround_time_minutes" INTEGER,
    "requires_contrast" BOOLEAN NOT NULL DEFAULT false,
    "requires_fasting" BOOLEAN NOT NULL DEFAULT false,
    "requires_consent" BOOLEAN NOT NULL DEFAULT false,
    "gender_restriction" VARCHAR(40),
    "min_age_years" INTEGER,
    "max_age_years" INTEGER,
    "default_priority" VARCHAR(40) NOT NULL DEFAULT 'ROUTINE',
    "default_notes" TEXT,
    "status" VARCHAR(40) NOT NULL DEFAULT 'ACTIVE',
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" UUID NOT NULL,
    "updated_by" UUID,
    "deleted_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "radiology_services_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "radiology_services_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "radiology_services_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "radiology_service_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "radiology_services_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "radiology_services_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "radiology_services_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "radiology_services_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "radiology_service_categories_hospital_id_category_number_key" ON "radiology_service_categories"("hospital_id", "category_number");
CREATE UNIQUE INDEX IF NOT EXISTS "radiology_service_categories_hospital_id_business_code_key" ON "radiology_service_categories"("hospital_id", "business_code");
CREATE UNIQUE INDEX IF NOT EXISTS "radiology_service_categories_hospital_id_name_key" ON "radiology_service_categories"("hospital_id", "name");
CREATE INDEX IF NOT EXISTS "radiology_service_categories_hospital_id_active_idx" ON "radiology_service_categories"("hospital_id", "active");
CREATE INDEX IF NOT EXISTS "radiology_service_categories_deleted_at_idx" ON "radiology_service_categories"("deleted_at");

CREATE UNIQUE INDEX IF NOT EXISTS "radiology_services_hospital_id_service_number_key" ON "radiology_services"("hospital_id", "service_number");
CREATE UNIQUE INDEX IF NOT EXISTS "radiology_services_hospital_id_service_name_key" ON "radiology_services"("hospital_id", "service_name");
CREATE INDEX IF NOT EXISTS "radiology_services_hospital_id_category_id_idx" ON "radiology_services"("hospital_id", "category_id");
CREATE INDEX IF NOT EXISTS "radiology_services_hospital_id_department_id_idx" ON "radiology_services"("hospital_id", "department_id");
CREATE INDEX IF NOT EXISTS "radiology_services_hospital_id_active_idx" ON "radiology_services"("hospital_id", "active");
CREATE INDEX IF NOT EXISTS "radiology_services_hospital_id_status_idx" ON "radiology_services"("hospital_id", "status");
CREATE INDEX IF NOT EXISTS "radiology_services_deleted_at_idx" ON "radiology_services"("deleted_at");
