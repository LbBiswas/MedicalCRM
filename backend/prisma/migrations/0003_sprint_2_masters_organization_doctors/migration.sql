CREATE TABLE "common_masters" (
  "id" UUID NOT NULL,
  "hospital_id" UUID,
  "common_type_desc" VARCHAR(80) NOT NULL,
  "common_code" VARCHAR(80) NOT NULL,
  "common_desc" VARCHAR(160) NOT NULL,
  "parent_common_code" VARCHAR(80),
  "common_srl_no" INTEGER NOT NULL DEFAULT 0,
  "editable" BOOLEAN NOT NULL DEFAULT false,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "common_masters_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "taxes" (
  "id" UUID NOT NULL,
  "hospital_id" UUID,
  "tax_code" VARCHAR(40) NOT NULL,
  "tax_name" VARCHAR(120) NOT NULL,
  "rate" DECIMAL(7,4) NOT NULL,
  "description" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "effective_from" DATE NOT NULL,
  "effective_to" DATE,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "taxes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "departments" (
  "id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "dept_code" VARCHAR(40) NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "description" TEXT,
  "location" VARCHAR(200),
  "phone" VARCHAR(20),
  "head_doctor_id" UUID,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "specializations" (
  "id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "department_id" UUID NOT NULL,
  "speciality" VARCHAR(160) NOT NULL,
  "description" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "specializations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "staff_profiles" (
  "id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "department_id" UUID,
  "employee_id" VARCHAR(80) NOT NULL,
  "first_name" VARCHAR(100) NOT NULL,
  "last_name" VARCHAR(100) NOT NULL,
  "phone" VARCHAR(20),
  "role_label" VARCHAR(80),
  "join_date" DATE,
  "status" VARCHAR(30) NOT NULL DEFAULT 'active',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  CONSTRAINT "staff_profiles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "doctor_profiles" (
  "id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "user_id" UUID,
  "department_id" UUID NOT NULL,
  "doctor_code" VARCHAR(60),
  "first_name" VARCHAR(100) NOT NULL,
  "last_name" VARCHAR(100) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(20) NOT NULL,
  "experience_years" INTEGER NOT NULL DEFAULT 0,
  "consultation_charge" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  CONSTRAINT "doctor_profiles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "doctor_degrees" (
  "id" UUID NOT NULL,
  "doctor_id" UUID NOT NULL,
  "degree_name" VARCHAR(120) NOT NULL,
  "institute" VARCHAR(200) NOT NULL,
  "year_of_passing" INTEGER NOT NULL,
  "license_code" VARCHAR(100) NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "doctor_degrees_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "doctor_specializations" (
  "doctor_id" UUID NOT NULL,
  "specialization_id" UUID NOT NULL,
  CONSTRAINT "doctor_specializations_pkey" PRIMARY KEY ("doctor_id","specialization_id")
);

CREATE TABLE "doctor_availability" (
  "id" UUID NOT NULL,
  "doctor_id" UUID NOT NULL,
  "day_of_week" INTEGER NOT NULL,
  "start_time" VARCHAR(8) NOT NULL,
  "end_time" VARCHAR(8) NOT NULL,
  "slot_minutes" INTEGER NOT NULL DEFAULT 15,
  "active" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "doctor_availability_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "doctor_leave" (
  "id" UUID NOT NULL,
  "doctor_id" UUID NOT NULL,
  "leave_start" TIMESTAMPTZ(6) NOT NULL,
  "leave_end" TIMESTAMPTZ(6) NOT NULL,
  "reason" TEXT,
  "status" VARCHAR(30) NOT NULL DEFAULT 'approved',
  CONSTRAINT "doctor_leave_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "common_masters_hospital_id_common_type_desc_common_code_key" ON "common_masters"("hospital_id","common_type_desc","common_code");
CREATE INDEX "common_masters_common_type_desc_idx" ON "common_masters"("common_type_desc");
CREATE INDEX "common_masters_hospital_id_active_idx" ON "common_masters"("hospital_id","active");
CREATE UNIQUE INDEX "taxes_hospital_id_tax_code_effective_from_key" ON "taxes"("hospital_id","tax_code","effective_from");
CREATE INDEX "taxes_hospital_id_active_idx" ON "taxes"("hospital_id","active");
CREATE UNIQUE INDEX "departments_hospital_id_dept_code_key" ON "departments"("hospital_id","dept_code");
CREATE UNIQUE INDEX "departments_hospital_id_name_key" ON "departments"("hospital_id","name");
CREATE INDEX "departments_hospital_id_active_idx" ON "departments"("hospital_id","active");
CREATE INDEX "departments_deleted_at_idx" ON "departments"("deleted_at");
CREATE UNIQUE INDEX "specializations_hospital_id_department_id_speciality_key" ON "specializations"("hospital_id","department_id","speciality");
CREATE INDEX "specializations_hospital_id_active_idx" ON "specializations"("hospital_id","active");
CREATE UNIQUE INDEX "staff_profiles_hospital_id_employee_id_key" ON "staff_profiles"("hospital_id","employee_id");
CREATE UNIQUE INDEX "staff_profiles_hospital_id_user_id_key" ON "staff_profiles"("hospital_id","user_id");
CREATE INDEX "staff_profiles_hospital_id_status_idx" ON "staff_profiles"("hospital_id","status");
CREATE INDEX "staff_profiles_deleted_at_idx" ON "staff_profiles"("deleted_at");
CREATE UNIQUE INDEX "doctor_profiles_hospital_id_email_key" ON "doctor_profiles"("hospital_id","email");
CREATE UNIQUE INDEX "doctor_profiles_hospital_id_doctor_code_key" ON "doctor_profiles"("hospital_id","doctor_code");
CREATE INDEX "doctor_profiles_hospital_id_active_idx" ON "doctor_profiles"("hospital_id","active");
CREATE INDEX "doctor_profiles_department_id_idx" ON "doctor_profiles"("department_id");
CREATE INDEX "doctor_profiles_deleted_at_idx" ON "doctor_profiles"("deleted_at");
CREATE UNIQUE INDEX "doctor_degrees_doctor_id_license_code_key" ON "doctor_degrees"("doctor_id","license_code");
CREATE INDEX "doctor_availability_doctor_id_day_of_week_active_idx" ON "doctor_availability"("doctor_id","day_of_week","active");
CREATE INDEX "doctor_leave_doctor_id_status_idx" ON "doctor_leave"("doctor_id","status");

ALTER TABLE "common_masters" ADD CONSTRAINT "common_masters_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "taxes" ADD CONSTRAINT "taxes_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "departments" ADD CONSTRAINT "departments_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "specializations" ADD CONSTRAINT "specializations_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "specializations" ADD CONSTRAINT "specializations_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "staff_profiles" ADD CONSTRAINT "staff_profiles_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "staff_profiles" ADD CONSTRAINT "staff_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "staff_profiles" ADD CONSTRAINT "staff_profiles_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "doctor_profiles" ADD CONSTRAINT "doctor_profiles_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "doctor_profiles" ADD CONSTRAINT "doctor_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "doctor_profiles" ADD CONSTRAINT "doctor_profiles_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "departments" ADD CONSTRAINT "departments_head_doctor_id_fkey" FOREIGN KEY ("head_doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "doctor_degrees" ADD CONSTRAINT "doctor_degrees_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "doctor_specializations" ADD CONSTRAINT "doctor_specializations_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "doctor_specializations" ADD CONSTRAINT "doctor_specializations_specialization_id_fkey" FOREIGN KEY ("specialization_id") REFERENCES "specializations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "doctor_availability" ADD CONSTRAINT "doctor_availability_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "doctor_leave" ADD CONSTRAINT "doctor_leave_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
