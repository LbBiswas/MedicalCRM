CREATE TABLE "users" (
  "id" UUID NOT NULL,
  "username" VARCHAR(80) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(20),
  "password_hash" TEXT NOT NULL,
  "full_name" VARCHAR(200) NOT NULL,
  "status" VARCHAR(30) NOT NULL DEFAULT 'active',
  "email_verified_at" TIMESTAMPTZ(6),
  "phone_verified_at" TIMESTAMPTZ(6),
  "last_login_at" TIMESTAMPTZ(6),
  "failed_login_count" INTEGER NOT NULL DEFAULT 0,
  "locked_until" TIMESTAMPTZ(6),
  "provider" VARCHAR(30) NOT NULL DEFAULT 'local',
  "provider_subject" VARCHAR(255),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hospitals" (
  "id" UUID NOT NULL,
  "hospital_code" VARCHAR(40) NOT NULL,
  "name" VARCHAR(200) NOT NULL,
  "legal_name" VARCHAR(240),
  "registration_number" VARCHAR(100),
  "gst_number" VARCHAR(30),
  "phone" VARCHAR(20),
  "email" VARCHAR(255),
  "address_line1" VARCHAR(255),
  "address_line2" VARCHAR(255),
  "city" VARCHAR(100),
  "state" VARCHAR(100),
  "postal_code" VARCHAR(20),
  "country" VARCHAR(80) NOT NULL DEFAULT 'India',
  "timezone" VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
  "status" VARCHAR(30) NOT NULL DEFAULT 'active',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  "deleted_at" TIMESTAMPTZ(6),
  CONSTRAINT "hospitals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "roles" (
  "id" UUID NOT NULL,
  "code" VARCHAR(60) NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "description" TEXT,
  "is_system" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "permissions" (
  "id" UUID NOT NULL,
  "code" VARCHAR(100) NOT NULL,
  "module" VARCHAR(60) NOT NULL,
  "action" VARCHAR(40) NOT NULL,
  "description" TEXT,
  CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "role_permissions" (
  "role_id" UUID NOT NULL,
  "permission_id" UUID NOT NULL,
  CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

CREATE TABLE "user_hospitals" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "hospital_id" UUID NOT NULL,
  "employee_id" VARCHAR(80),
  "status" VARCHAR(30) NOT NULL DEFAULT 'active',
  "joined_at" DATE,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "user_hospitals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_hospital_roles" (
  "user_hospital_id" UUID NOT NULL,
  "role_id" UUID NOT NULL,
  CONSTRAINT "user_hospital_roles_pkey" PRIMARY KEY ("user_hospital_id","role_id")
);

CREATE TABLE "refresh_tokens" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "token_hash" TEXT NOT NULL,
  "session_id" UUID NOT NULL,
  "device_label" VARCHAR(200),
  "ip_address" TEXT,
  "user_agent" TEXT,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "revoked_at" TIMESTAMPTZ(6),
  "replaced_by_token_id" UUID,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_status_idx" ON "users"("status");
CREATE INDEX "users_deleted_at_idx" ON "users"("deleted_at");
CREATE UNIQUE INDEX "hospitals_hospital_code_key" ON "hospitals"("hospital_code");
CREATE INDEX "hospitals_status_idx" ON "hospitals"("status");
CREATE INDEX "hospitals_deleted_at_idx" ON "hospitals"("deleted_at");
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");
CREATE INDEX "permissions_module_idx" ON "permissions"("module");
CREATE UNIQUE INDEX "user_hospitals_user_id_hospital_id_key" ON "user_hospitals"("user_id","hospital_id");
CREATE INDEX "user_hospitals_hospital_id_idx" ON "user_hospitals"("hospital_id");
CREATE INDEX "user_hospitals_status_idx" ON "user_hospitals"("status");
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");
CREATE INDEX "refresh_tokens_session_id_idx" ON "refresh_tokens"("session_id");
CREATE INDEX "refresh_tokens_expires_at_idx" ON "refresh_tokens"("expires_at");

ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_hospitals" ADD CONSTRAINT "user_hospitals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "user_hospitals" ADD CONSTRAINT "user_hospitals_hospital_id_fkey" FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "user_hospital_roles" ADD CONSTRAINT "user_hospital_roles_user_hospital_id_fkey" FOREIGN KEY ("user_hospital_id") REFERENCES "user_hospitals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_hospital_roles" ADD CONSTRAINT "user_hospital_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
