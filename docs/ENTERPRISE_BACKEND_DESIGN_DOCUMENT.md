# Enterprise Backend Design Document

Medical CRM / Hospital Management System

Document status: Review Required  
Implementation status: Not Started  
Frontend source analyzed: Vite React TypeScript app under `src/`  
Primary frontend API prefix discovered: `/hms/api`

## 1. Executive Summary

This Backend Design Document defines a complete production backend for the uploaded Medical CRM frontend. The current project is primarily a frontend application with a small mock Node server and partial API service contracts. The backend described here converts the UI into a secure, multi-hospital, enterprise-grade medical CRM covering authentication, hospital tenancy, patients, doctors, departments, appointments, OPD/IPD clinical workflows, ICU/non-ICU bed management, pharmacy inventory, lab tests, billing, payments, insurance, notifications, file storage, reporting, and audit logging.

No backend code should be written until this BDD is reviewed and approved.

## 2. Frontend Findings That Drive Backend Design

### 2.1 Existing Screens

- Login
- Dashboard
- Patients
- Patient details
- Patient IPD entry
- Doctors
- Appointments
- Appointment calendar/list/form
- Medical records
- Departments
- Medicines
- ICU
- Non-ICU
- Medical tests
- Bills
- Bill entry
- Create bill
- About
- Header hospital selector
- Header notifications/profile menu

### 2.2 Existing API Contracts

The frontend service layer currently expects these important routes:

- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`
- `GET /user-hospitals/{username}/hospitals`
- `GET|POST /commons/fetch-by-types/{type}`
- `GET /tax/active`
- `POST /patients/search`
- `GET /patients/fetch-by-id/{id}`
- `POST /patients/register`
- `PUT /patients/{id}`
- `DELETE /patients/{id}`
- `POST /doctor/search`
- `GET /doctor/{id}`
- `POST /doctor/register`
- `PUT /doctor/update/{id}`
- `GET /doctor/stats/{hospitalId}`
- `POST /department/search`
- `GET /department/{id}`
- `POST /department`
- `PUT /department/{id}`
- `DELETE /department/{id}`
- `GET /department/by-hospital/{hospitalId}`
- `POST /specialization/search`
- `POST /medicine/search`
- `GET /medicine/{id}`
- `POST /medicine/register`
- `PUT /medicine/update/{id}`
- `POST /appointment/search`
- `GET /appointment/{id}`
- `POST /appointment/register`
- `PUT /appointment/update/{id}`
- `GET /appointment/search/{hospitalId}/{date}/count`
- `GET /appointment/search/{hospitalId}/{date}/{status}/count`
- `GET /appointment/search/{hospitalId}/{year}/{month}/status/count`
- `GET /medical-records`
- `POST /medical-records/register`
- `GET /staff`

Design decision: the production API will expose `/hms/api/v1` as the canonical versioned API and compatibility aliases for the current frontend paths during migration.

### 2.3 Mock-Only Features Requiring Backend

- Dashboard analytics
- Notifications
- Header global search
- Patient full history tabs
- ICU and Non-ICU beds
- Medical tests and test orders
- IPD admission/daily entries
- Billing/invoice/payment workflows
- Profile/settings/security
- File upload and document storage
- Audit/activity logs
- Role-based route/action enforcement

## 3. Product Scope

### 3.1 Purpose

The system manages hospital operations and patient care workflows across one or many hospitals. It supports front-desk registration, appointment scheduling, doctor consultation, inpatient care, pharmacy inventory, lab tests, billing, and management reporting.

### 3.2 Users

- Super Admin
- Hospital Admin
- Doctor
- Nurse
- Receptionist
- Lab Staff
- Pharmacist
- Billing Staff
- Accountant
- Patient
- Auditor

### 3.3 Tenancy Model

The system is multi-hospital. Every operational record belongs to a `hospital_id`. A user may belong to multiple hospitals through `user_hospitals`, with roles assigned per hospital. All queries and writes must be scoped to the selected hospital unless the user is a `SUPER_ADMIN`.

## 4. Non-Functional Requirements

### 4.1 Security

- JWT access tokens and rotating refresh tokens.
- Password hashing with Argon2id or bcrypt.
- Role and permission checks on every protected endpoint.
- Hospital tenant isolation.
- Audit logs for all protected health information and financial data actions.
- Strict input validation and output shaping.
- Rate limiting for authentication and write-heavy endpoints.
- Secure file storage with private signed URLs.

### 4.2 Reliability

- Database transactions for all multi-table writes.
- Idempotency keys for payment and high-risk write endpoints.
- Background jobs for reminders and notifications.
- Retry and dead-letter queues for email/SMS jobs.
- Health/readiness endpoints.

### 4.3 Performance

- Pagination on all list endpoints.
- Indexes on tenant, status, date, and foreign key columns.
- Redis caching for common masters, permissions, and dashboard aggregates.
- Connection pooling.

### 4.4 Compliance Posture

The design supports HIPAA-like controls and India DPDP-style privacy expectations, but final legal/compliance requirements must be confirmed before production deployment.

## 5. Recommended Technology Stack

- Runtime: Node.js 20+
- Framework: Express.js with TypeScript
- Database: PostgreSQL 15+
- ORM/Migrations: Prisma or Knex. Recommended: Prisma for schema clarity and generated types.
- Cache/Queue: Redis + BullMQ
- Validation: Zod
- Auth: Local JWT initially, OIDC/Keycloak compatible adapter later
- Testing: Jest/Vitest + Supertest
- API Docs: OpenAPI 3.1
- Logging: Pino
- Observability: OpenTelemetry, Prometheus metrics, structured logs
- File Storage: S3-compatible storage in production, local private storage in development

## 6. Backend Architecture

### 6.1 Logical Architecture

```mermaid
flowchart TD
  FE["React Frontend"] --> API["Express API Gateway"]
  API --> MW["Middleware: Auth, RBAC, Tenant, Validation"]
  MW --> CTL["Controllers"]
  CTL --> SVC["Domain Services"]
  SVC --> REPO["Repositories"]
  REPO --> DB[("PostgreSQL")]
  SVC --> CACHE[("Redis Cache")]
  SVC --> QUEUE["BullMQ Jobs"]
  QUEUE --> EMAIL["Email Provider"]
  QUEUE --> SMS["SMS Provider"]
  SVC --> FILES["Private File Storage"]
  API --> OBS["Logs, Metrics, Traces"]
```

### 6.2 Folder Structure

```text
backend/
  src/
    server.ts
    app.ts
    config/
      env.ts
      cors.ts
      logger.ts
      security.ts
    db/
      client.ts
      migrations/
      seeds/
    common/
      errors/
      middleware/
      validators/
      utils/
      types/
      pagination/
      response/
    modules/
      auth/
      users/
      hospitals/
      masters/
      patients/
      doctors/
      departments/
      appointments/
      encounters/
      medical-records/
      prescriptions/
      lab/
      beds/
      ipd/
      pharmacy/
      billing/
      insurance/
      files/
      notifications/
      reports/
      search/
      audit/
      settings/
    jobs/
      workers/
      schedulers/
    docs/
      openapi.yaml
    tests/
```

### 6.3 Module Internal Structure

Each domain module follows:

```text
module/
  module.routes.ts
  module.controller.ts
  module.service.ts
  module.repository.ts
  module.validators.ts
  module.types.ts
  module.mapper.ts
  module.policy.ts
  module.test.ts
```

Responsibilities:

- Routes: URL binding and middleware composition.
- Controllers: HTTP input/output only.
- Services: business rules, transactions, side effects.
- Repositories: database reads/writes.
- Validators: request body/query/params validation.
- Mappers: convert DB records to frontend DTOs.
- Policies: module-specific authorization decisions.

## 7. Data Model Standards

### 7.1 Common Columns

Most tables include:

- `id UUID PRIMARY KEY`
- `hospital_id UUID NULL` for tenant-owned rows
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`
- `deleted_at TIMESTAMPTZ NULL`
- `created_by UUID NULL REFERENCES users(id)`
- `updated_by UUID NULL REFERENCES users(id)`

### 7.2 Naming

- Database: snake_case.
- API DTOs: camelCase to match React.
- Human-readable codes: `patient_id`, `invoice_number`, `admission_number`.

### 7.3 Soft Deletes

Use `deleted_at` for patients, doctors, departments, medicines, lab tests, beds, users, and configurable masters. Clinical, billing, audit, and stock transaction records must not be physically deleted.

## 8. Database Schema

### 8.1 Auth and RBAC

#### users

| Column             | Type         | Rules                                          |
| ------------------ | ------------ | ---------------------------------------------- |
| id                 | UUID         | PK                                             |
| username           | VARCHAR(80)  | unique, not null                               |
| email              | VARCHAR(255) | unique, not null                               |
| phone              | VARCHAR(20)  | nullable                                       |
| password_hash      | TEXT         | nullable for OIDC users                        |
| full_name          | VARCHAR(200) | not null                                       |
| status             | VARCHAR(30)  | active, inactive, locked, pending_verification |
| email_verified_at  | TIMESTAMPTZ  | nullable                                       |
| phone_verified_at  | TIMESTAMPTZ  | nullable                                       |
| last_login_at      | TIMESTAMPTZ  | nullable                                       |
| failed_login_count | INT          | default 0                                      |
| locked_until       | TIMESTAMPTZ  | nullable                                       |
| provider           | VARCHAR(30)  | local, keycloak, oidc                          |
| provider_subject   | VARCHAR(255) | nullable                                       |
| created_at         | TIMESTAMPTZ  | not null                                       |
| updated_at         | TIMESTAMPTZ  | not null                                       |
| deleted_at         | TIMESTAMPTZ  | nullable                                       |

Indexes:

- unique `users_username_uq(username)`
- unique `users_email_uq(email)`
- index `users_status_idx(status)`

#### roles

| Column      | Type         | Rules            |
| ----------- | ------------ | ---------------- |
| id          | UUID         | PK               |
| code        | VARCHAR(60)  | unique, not null |
| name        | VARCHAR(120) | not null         |
| description | TEXT         | nullable         |
| is_system   | BOOLEAN      | default false    |
| created_at  | TIMESTAMPTZ  | not null         |

Seed roles: `SUPER_ADMIN`, `HOSPITAL_ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`, `LAB_STAFF`, `PHARMACIST`, `BILLING_STAFF`, `ACCOUNTANT`, `PATIENT`, `AUDITOR`.

#### permissions

| Column      | Type         | Rules                                                 |
| ----------- | ------------ | ----------------------------------------------------- |
| id          | UUID         | PK                                                    |
| code        | VARCHAR(100) | unique, not null                                      |
| module      | VARCHAR(60)  | not null                                              |
| action      | VARCHAR(40)  | create, read, update, delete, approve, export, manage |
| description | TEXT         | nullable                                              |

Examples: `patients.read`, `patients.create`, `billing.payments.create`, `audit.read`, `settings.manage`.

#### role_permissions

| Column        | Type | Rules          |
| ------------- | ---- | -------------- |
| role_id       | UUID | FK roles       |
| permission_id | UUID | FK permissions |

PK: `(role_id, permission_id)`

#### user_hospitals

| Column      | Type        | Rules                  |
| ----------- | ----------- | ---------------------- |
| id          | UUID        | PK                     |
| user_id     | UUID        | FK users, not null     |
| hospital_id | UUID        | FK hospitals, not null |
| employee_id | VARCHAR(80) | nullable               |
| status      | VARCHAR(30) | active, inactive       |
| joined_at   | DATE        | nullable               |

Unique: `(user_id, hospital_id)`

#### user_hospital_roles

| Column           | Type | Rules             |
| ---------------- | ---- | ----------------- |
| user_hospital_id | UUID | FK user_hospitals |
| role_id          | UUID | FK roles          |

PK: `(user_hospital_id, role_id)`

#### refresh_tokens

| Column               | Type         | Rules            |
| -------------------- | ------------ | ---------------- |
| id                   | UUID         | PK               |
| user_id              | UUID         | FK users         |
| token_hash           | TEXT         | unique, not null |
| session_id           | UUID         | not null         |
| device_label         | VARCHAR(200) | nullable         |
| ip_address           | INET         | nullable         |
| user_agent           | TEXT         | nullable         |
| expires_at           | TIMESTAMPTZ  | not null         |
| revoked_at           | TIMESTAMPTZ  | nullable         |
| replaced_by_token_id | UUID         | nullable         |
| created_at           | TIMESTAMPTZ  | not null         |

### 8.2 Hospitals and Masters

#### hospitals

| Column              | Type         | Rules                |
| ------------------- | ------------ | -------------------- |
| id                  | UUID         | PK                   |
| hospital_code       | VARCHAR(40)  | unique, not null     |
| name                | VARCHAR(200) | not null             |
| legal_name          | VARCHAR(240) | nullable             |
| registration_number | VARCHAR(100) | nullable             |
| gst_number          | VARCHAR(30)  | nullable             |
| phone               | VARCHAR(20)  | nullable             |
| email               | VARCHAR(255) | nullable             |
| address_line1       | VARCHAR(255) | nullable             |
| address_line2       | VARCHAR(255) | nullable             |
| city                | VARCHAR(100) | nullable             |
| state               | VARCHAR(100) | nullable             |
| postal_code         | VARCHAR(20)  | nullable             |
| country             | VARCHAR(80)  | default India        |
| timezone            | VARCHAR(80)  | default Asia/Kolkata |
| status              | VARCHAR(30)  | active, inactive     |
| created_at          | TIMESTAMPTZ  | not null             |
| updated_at          | TIMESTAMPTZ  | not null             |
| deleted_at          | TIMESTAMPTZ  | nullable             |

#### common_masters

| Column             | Type         | Rules                       |
| ------------------ | ------------ | --------------------------- |
| id                 | UUID         | PK                          |
| hospital_id        | UUID         | nullable for global masters |
| common_type_desc   | VARCHAR(80)  | not null                    |
| common_code        | VARCHAR(80)  | not null                    |
| common_desc        | VARCHAR(160) | not null                    |
| parent_common_code | VARCHAR(80)  | nullable                    |
| common_srl_no      | INT          | default 0                   |
| editable           | BOOLEAN      | default false               |
| active             | BOOLEAN      | default true                |
| metadata           | JSONB        | default `{}`                |
| created_at         | TIMESTAMPTZ  | not null                    |
| updated_at         | TIMESTAMPTZ  | not null                    |

Unique: `(hospital_id, common_type_desc, common_code)`

Master types required by frontend:

- `GENDER`
- `DOCUMENT_TYPE`
- `BLOOD_TYPE`
- `MEDICINE_CATEGORY`
- `APPOINTMENT_STATUS`
- `BED_STATUS`
- `ROOM_TYPE`
- `TEST_CATEGORY`
- `PAYMENT_METHOD`
- `INVOICE_STATUS`
- `IPD_ENTRY_TYPE`

#### taxes

| Column         | Type         | Rules        |
| -------------- | ------------ | ------------ |
| id             | UUID         | PK           |
| hospital_id    | UUID         | nullable     |
| tax_code       | VARCHAR(40)  | not null     |
| tax_name       | VARCHAR(120) | not null     |
| rate           | NUMERIC(7,4) | not null     |
| description    | TEXT         | nullable     |
| active         | BOOLEAN      | default true |
| effective_from | DATE         | not null     |
| effective_to   | DATE         | nullable     |
| created_at     | TIMESTAMPTZ  | not null     |

Unique: `(hospital_id, tax_code, effective_from)`

### 8.3 Organization

#### departments

| Column         | Type         | Rules                       |
| -------------- | ------------ | --------------------------- |
| id             | UUID         | PK                          |
| hospital_id    | UUID         | FK hospitals, not null      |
| dept_code      | VARCHAR(40)  | not null                    |
| name           | VARCHAR(120) | not null                    |
| description    | TEXT         | nullable                    |
| location       | VARCHAR(200) | nullable                    |
| phone          | VARCHAR(20)  | nullable                    |
| head_doctor_id | UUID         | nullable FK doctor_profiles |
| active         | BOOLEAN      | default true                |
| created_at     | TIMESTAMPTZ  | not null                    |
| updated_at     | TIMESTAMPTZ  | not null                    |
| deleted_at     | TIMESTAMPTZ  | nullable                    |

Unique: `(hospital_id, dept_code)`, `(hospital_id, name)`

#### specializations

| Column        | Type         | Rules          |
| ------------- | ------------ | -------------- |
| id            | UUID         | PK             |
| hospital_id   | UUID         | FK hospitals   |
| department_id | UUID         | FK departments |
| speciality    | VARCHAR(160) | not null       |
| description   | TEXT         | nullable       |
| active        | BOOLEAN      | default true   |
| created_at    | TIMESTAMPTZ  | not null       |
| updated_at    | TIMESTAMPTZ  | not null       |

Unique: `(hospital_id, department_id, speciality)`

#### staff_profiles

| Column        | Type         | Rules                      |
| ------------- | ------------ | -------------------------- |
| id            | UUID         | PK                         |
| hospital_id   | UUID         | FK hospitals               |
| user_id       | UUID         | FK users                   |
| department_id | UUID         | nullable FK departments    |
| employee_id   | VARCHAR(80)  | not null                   |
| first_name    | VARCHAR(100) | not null                   |
| last_name     | VARCHAR(100) | not null                   |
| phone         | VARCHAR(20)  | nullable                   |
| role_label    | VARCHAR(80)  | nullable                   |
| join_date     | DATE         | nullable                   |
| status        | VARCHAR(30)  | active, inactive, on_leave |
| created_at    | TIMESTAMPTZ  | not null                   |
| updated_at    | TIMESTAMPTZ  | not null                   |
| deleted_at    | TIMESTAMPTZ  | nullable                   |

Unique: `(hospital_id, employee_id)`, `(hospital_id, user_id)`

### 8.4 Doctors

#### doctor_profiles

| Column              | Type          | Rules             |
| ------------------- | ------------- | ----------------- |
| id                  | UUID          | PK                |
| hospital_id         | UUID          | FK hospitals      |
| user_id             | UUID          | nullable FK users |
| department_id       | UUID          | FK departments    |
| doctor_code         | VARCHAR(60)   | nullable          |
| first_name          | VARCHAR(100)  | not null          |
| last_name           | VARCHAR(100)  | not null          |
| email               | VARCHAR(255)  | not null          |
| phone               | VARCHAR(20)   | not null          |
| experience_years    | INT           | default 0         |
| consultation_charge | NUMERIC(12,2) | default 0         |
| active              | BOOLEAN       | default true      |
| created_at          | TIMESTAMPTZ   | not null          |
| updated_at          | TIMESTAMPTZ   | not null          |
| deleted_at          | TIMESTAMPTZ   | nullable          |

Unique: `(hospital_id, email)`, `(hospital_id, doctor_code)`

#### doctor_degrees

| Column          | Type         | Rules              |
| --------------- | ------------ | ------------------ |
| id              | UUID         | PK                 |
| doctor_id       | UUID         | FK doctor_profiles |
| degree_name     | VARCHAR(120) | not null           |
| institute       | VARCHAR(200) | not null           |
| year_of_passing | INT          | not null           |
| license_code    | VARCHAR(100) | not null           |
| created_at      | TIMESTAMPTZ  | not null           |

Unique: `(doctor_id, license_code)`

#### doctor_specializations

| Column            | Type | Rules              |
| ----------------- | ---- | ------------------ |
| doctor_id         | UUID | FK doctor_profiles |
| specialization_id | UUID | FK specializations |

PK: `(doctor_id, specialization_id)`

#### doctor_availability

| Column       | Type    | Rules              |
| ------------ | ------- | ------------------ |
| id           | UUID    | PK                 |
| doctor_id    | UUID    | FK doctor_profiles |
| day_of_week  | INT     | 0-6                |
| start_time   | TIME    | not null           |
| end_time     | TIME    | not null           |
| slot_minutes | INT     | default 15         |
| active       | BOOLEAN | default true       |

Constraint: `end_time > start_time`

#### doctor_leave

| Column      | Type        | Rules               |
| ----------- | ----------- | ------------------- |
| id          | UUID        | PK                  |
| doctor_id   | UUID        | FK doctor_profiles  |
| leave_start | TIMESTAMPTZ | not null            |
| leave_end   | TIMESTAMPTZ | not null            |
| reason      | TEXT        | nullable            |
| status      | VARCHAR(30) | approved, cancelled |

### 8.5 Patients

#### patients

| Column            | Type         | Rules                      |
| ----------------- | ------------ | -------------------------- |
| id                | UUID         | PK                         |
| hospital_id       | UUID         | FK hospitals               |
| patient_id        | VARCHAR(40)  | human-readable, not null   |
| first_name        | VARCHAR(100) | not null                   |
| last_name         | VARCHAR(100) | not null                   |
| email             | VARCHAR(255) | nullable                   |
| phone             | VARCHAR(20)  | not null                   |
| date_of_birth     | DATE         | not null                   |
| gender_code       | VARCHAR(40)  | FK common_masters logical  |
| address           | TEXT         | nullable                   |
| emergency_contact | VARCHAR(160) | nullable                   |
| emergency_phone   | VARCHAR(20)  | nullable                   |
| blood_type_code   | VARCHAR(40)  | nullable                   |
| allergies         | TEXT         | nullable                   |
| medical_history   | TEXT         | nullable                   |
| status            | VARCHAR(30)  | active, inactive, deceased |
| created_at        | TIMESTAMPTZ  | not null                   |
| updated_at        | TIMESTAMPTZ  | not null                   |
| deleted_at        | TIMESTAMPTZ  | nullable                   |
| created_by        | UUID         | FK users                   |
| updated_by        | UUID         | FK users                   |

Unique: `(hospital_id, patient_id)`  
Indexes: `(hospital_id, phone)`, `(hospital_id, last_name, first_name)`, `(hospital_id, email)`

#### patient_documents

| Column             | Type        | Rules             |
| ------------------ | ----------- | ----------------- |
| id                 | UUID        | PK                |
| hospital_id        | UUID        | FK hospitals      |
| patient_id         | UUID        | FK patients       |
| document_type_code | VARCHAR(60) | not null          |
| document_number    | VARCHAR(80) | not null          |
| is_verified        | BOOLEAN     | default false     |
| verified_by        | UUID        | nullable FK users |
| verified_at        | TIMESTAMPTZ | nullable          |
| file_id            | UUID        | nullable FK files |
| created_at         | TIMESTAMPTZ | not null          |
| updated_at         | TIMESTAMPTZ | not null          |

Unique: `(hospital_id, document_type_code, document_number)`

### 8.6 Appointments and Encounters

#### appointments

| Column              | Type         | Rules                                                         |
| ------------------- | ------------ | ------------------------------------------------------------- |
| id                  | UUID         | PK                                                            |
| hospital_id         | UUID         | FK hospitals                                                  |
| appointment_number  | VARCHAR(60)  | not null                                                      |
| patient_id          | UUID         | FK patients                                                   |
| doctor_id           | UUID         | FK doctor_profiles                                            |
| department_id       | UUID         | nullable FK departments                                       |
| specialization_id   | UUID         | nullable FK specializations                                   |
| appointment_date    | DATE         | not null                                                      |
| appointment_time    | TIME         | not null                                                      |
| duration_minutes    | INT          | default 15                                                    |
| status              | VARCHAR(30)  | scheduled, pending, checked_in, completed, cancelled, no_show |
| reason              | VARCHAR(500) | not null                                                      |
| notes               | TEXT         | nullable                                                      |
| cancellation_reason | TEXT         | nullable                                                      |
| cancelled_by        | UUID         | nullable FK users                                             |
| cancelled_at        | TIMESTAMPTZ  | nullable                                                      |
| created_at          | TIMESTAMPTZ  | not null                                                      |
| updated_at          | TIMESTAMPTZ  | not null                                                      |
| deleted_at          | TIMESTAMPTZ  | nullable                                                      |

Unique: `(hospital_id, appointment_number)`  
Conflict index: `(hospital_id, doctor_id, appointment_date, appointment_time)` where status not in cancelled/no_show

#### encounters

| Column           | Type        | Rules                       |
| ---------------- | ----------- | --------------------------- |
| id               | UUID        | PK                          |
| hospital_id      | UUID        | FK hospitals                |
| encounter_number | VARCHAR(60) | not null                    |
| patient_id       | UUID        | FK patients                 |
| doctor_id        | UUID        | nullable FK doctor_profiles |
| appointment_id   | UUID        | nullable FK appointments    |
| ipd_admission_id | UUID        | nullable FK ipd_admissions  |
| encounter_type   | VARCHAR(30) | opd, ipd, emergency         |
| status           | VARCHAR(30) | open, closed, cancelled     |
| started_at       | TIMESTAMPTZ | not null                    |
| closed_at        | TIMESTAMPTZ | nullable                    |
| chief_complaint  | TEXT        | nullable                    |
| created_at       | TIMESTAMPTZ | not null                    |
| updated_at       | TIMESTAMPTZ | not null                    |

Unique: `(hospital_id, encounter_number)`

### 8.7 Clinical Records and Prescriptions

#### medical_records

| Column            | Type        | Rules                    |
| ----------------- | ----------- | ------------------------ |
| id                | UUID        | PK                       |
| hospital_id       | UUID        | FK hospitals             |
| patient_id        | UUID        | FK patients              |
| doctor_id         | UUID        | FK doctor_profiles       |
| appointment_id    | UUID        | nullable FK appointments |
| encounter_id      | UUID        | nullable FK encounters   |
| record_type       | VARCHAR(30) | opd, ipd, emergency      |
| diagnosis         | TEXT        | not null                 |
| treatment         | TEXT        | not null                 |
| prescription_text | TEXT        | nullable                 |
| notes             | TEXT        | nullable                 |
| record_date       | DATE        | not null                 |
| version           | INT         | default 1                |
| locked_at         | TIMESTAMPTZ | nullable                 |
| created_at        | TIMESTAMPTZ | not null                 |
| updated_at        | TIMESTAMPTZ | not null                 |
| created_by        | UUID        | FK users                 |

Clinical records are append-only after locking. Corrections create a new version.

#### prescriptions

| Column              | Type        | Rules                               |
| ------------------- | ----------- | ----------------------------------- |
| id                  | UUID        | PK                                  |
| hospital_id         | UUID        | FK hospitals                        |
| prescription_number | VARCHAR(60) | not null                            |
| patient_id          | UUID        | FK patients                         |
| doctor_id           | UUID        | FK doctor_profiles                  |
| encounter_id        | UUID        | nullable FK encounters              |
| medical_record_id   | UUID        | nullable FK medical_records         |
| status              | VARCHAR(30) | draft, active, dispensed, cancelled |
| notes               | TEXT        | nullable                            |
| prescribed_at       | TIMESTAMPTZ | not null                            |
| created_at          | TIMESTAMPTZ | not null                            |

#### prescription_items

| Column             | Type          | Rules                 |
| ------------------ | ------------- | --------------------- |
| id                 | UUID          | PK                    |
| prescription_id    | UUID          | FK prescriptions      |
| medicine_id        | UUID          | nullable FK medicines |
| medicine_name      | VARCHAR(200)  | not null              |
| dosage             | VARCHAR(100)  | nullable              |
| frequency          | VARCHAR(100)  | nullable              |
| duration           | VARCHAR(100)  | nullable              |
| quantity           | NUMERIC(12,2) | nullable              |
| instructions       | TEXT          | nullable              |
| dispensed_quantity | NUMERIC(12,2) | default 0             |

### 8.8 Lab

#### lab_tests

| Column           | Type          | Rules                                               |
| ---------------- | ------------- | --------------------------------------------------- |
| id               | UUID          | PK                                                  |
| hospital_id      | UUID          | FK hospitals                                        |
| test_code        | VARCHAR(60)   | not null                                            |
| name             | VARCHAR(200)  | not null                                            |
| category_code    | VARCHAR(60)   | blood, urine, imaging, cardiac, neurological, other |
| description      | TEXT          | nullable                                            |
| price            | NUMERIC(12,2) | not null                                            |
| duration_minutes | INT           | nullable                                            |
| preparation      | TEXT          | nullable                                            |
| department_id    | UUID          | nullable FK departments                             |
| active           | BOOLEAN       | default true                                        |
| created_at       | TIMESTAMPTZ   | not null                                            |
| updated_at       | TIMESTAMPTZ   | not null                                            |
| deleted_at       | TIMESTAMPTZ   | nullable                                            |

Unique: `(hospital_id, test_code)`

#### lab_orders

| Column       | Type        | Rules                                                        |
| ------------ | ----------- | ------------------------------------------------------------ |
| id           | UUID        | PK                                                           |
| hospital_id  | UUID        | FK hospitals                                                 |
| order_number | VARCHAR(60) | not null                                                     |
| patient_id   | UUID        | FK patients                                                  |
| doctor_id    | UUID        | nullable FK doctor_profiles                                  |
| encounter_id | UUID        | nullable FK encounters                                       |
| status       | VARCHAR(30) | ordered, sample_collected, in_progress, completed, cancelled |
| order_date   | TIMESTAMPTZ | not null                                                     |
| scheduled_at | TIMESTAMPTZ | nullable                                                     |
| completed_at | TIMESTAMPTZ | nullable                                                     |
| notes        | TEXT        | nullable                                                     |
| created_at   | TIMESTAMPTZ | not null                                                     |

#### lab_order_items

| Column         | Type          | Rules                                      |
| -------------- | ------------- | ------------------------------------------ |
| id             | UUID          | PK                                         |
| lab_order_id   | UUID          | FK lab_orders                              |
| lab_test_id    | UUID          | FK lab_tests                               |
| status         | VARCHAR(30)   | ordered, in_progress, completed, cancelled |
| price_snapshot | NUMERIC(12,2) | not null                                   |

#### lab_results

| Column            | Type        | Rules              |
| ----------------- | ----------- | ------------------ |
| id                | UUID        | PK                 |
| lab_order_item_id | UUID        | FK lab_order_items |
| result_text       | TEXT        | nullable           |
| result_json       | JSONB       | nullable           |
| abnormal_flag     | BOOLEAN     | default false      |
| file_id           | UUID        | nullable FK files  |
| verified_by       | UUID        | nullable FK users  |
| verified_at       | TIMESTAMPTZ | nullable           |
| created_at        | TIMESTAMPTZ | not null           |

### 8.9 Beds and IPD

#### beds

| Column      | Type          | Rules                                      |
| ----------- | ------------- | ------------------------------------------ |
| id          | UUID          | PK                                         |
| hospital_id | UUID          | FK hospitals                               |
| bed_number  | VARCHAR(60)   | not null                                   |
| ward        | VARCHAR(120)  | not null                                   |
| bed_type    | VARCHAR(30)   | icu, non_icu                               |
| room_type   | VARCHAR(30)   | general, private, semi_private, icu        |
| status      | VARCHAR(30)   | available, occupied, maintenance, cleaning |
| equipment   | JSONB         | default `[]`                               |
| daily_rate  | NUMERIC(12,2) | not null                                   |
| active      | BOOLEAN       | default true                               |
| created_at  | TIMESTAMPTZ   | not null                                   |
| updated_at  | TIMESTAMPTZ   | not null                                   |
| deleted_at  | TIMESTAMPTZ   | nullable                                   |

Unique: `(hospital_id, bed_number)`

#### ipd_admissions

| Column            | Type          | Rules                                        |
| ----------------- | ------------- | -------------------------------------------- |
| id                | UUID          | PK                                           |
| hospital_id       | UUID          | FK hospitals                                 |
| admission_number  | VARCHAR(60)   | not null                                     |
| patient_id        | UUID          | FK patients                                  |
| primary_doctor_id | UUID          | FK doctor_profiles                           |
| current_bed_id    | UUID          | nullable FK beds                             |
| admission_date    | TIMESTAMPTZ   | not null                                     |
| discharge_date    | TIMESTAMPTZ   | nullable                                     |
| admission_type    | VARCHAR(30)   | emergency, planned, transfer                 |
| primary_diagnosis | TEXT          | not null                                     |
| treatment_plan    | TEXT          | nullable                                     |
| discharge_summary | TEXT          | nullable                                     |
| total_cost        | NUMERIC(12,2) | default 0                                    |
| status            | VARCHAR(30)   | admitted, discharged, transferred, cancelled |
| notes             | TEXT          | nullable                                     |
| created_at        | TIMESTAMPTZ   | not null                                     |
| updated_at        | TIMESTAMPTZ   | not null                                     |

Unique: `(hospital_id, admission_number)`

#### bed_assignments

| Column              | Type          | Rules             |
| ------------------- | ------------- | ----------------- |
| id                  | UUID          | PK                |
| hospital_id         | UUID          | FK hospitals      |
| bed_id              | UUID          | FK beds           |
| patient_id          | UUID          | FK patients       |
| ipd_admission_id    | UUID          | FK ipd_admissions |
| assigned_at         | TIMESTAMPTZ   | not null          |
| released_at         | TIMESTAMPTZ   | nullable          |
| daily_rate_snapshot | NUMERIC(12,2) | not null          |
| assigned_by         | UUID          | FK users          |

Only one active assignment per bed.

#### ipd_entries

| Column           | Type          | Rules                                                       |
| ---------------- | ------------- | ----------------------------------------------------------- |
| id               | UUID          | PK                                                          |
| hospital_id      | UUID          | FK hospitals                                                |
| ipd_admission_id | UUID          | FK ipd_admissions                                           |
| patient_id       | UUID          | FK patients                                                 |
| entry_date       | DATE          | not null                                                    |
| entry_time       | TIME          | not null                                                    |
| entry_type       | VARCHAR(40)   | doctor_visit, medication, lab_test, procedure, nursing_note |
| doctor_id        | UUID          | nullable FK doctor_profiles                                 |
| medicine_id      | UUID          | nullable FK medicines                                       |
| lab_test_id      | UUID          | nullable FK lab_tests                                       |
| description      | TEXT          | not null                                                    |
| quantity         | NUMERIC(12,2) | nullable                                                    |
| dosage           | VARCHAR(100)  | nullable                                                    |
| frequency        | VARCHAR(100)  | nullable                                                    |
| duration         | VARCHAR(100)  | nullable                                                    |
| results          | TEXT          | nullable                                                    |
| notes            | TEXT          | nullable                                                    |
| created_by       | UUID          | FK users                                                    |
| created_at       | TIMESTAMPTZ   | not null                                                    |
| updated_at       | TIMESTAMPTZ   | not null                                                    |

### 8.10 Pharmacy

#### medicines

| Column        | Type          | Rules        |
| ------------- | ------------- | ------------ |
| id            | UUID          | PK           |
| hospital_id   | UUID          | FK hospitals |
| medicine_code | VARCHAR(60)   | nullable     |
| name          | VARCHAR(200)  | not null     |
| generic_name  | VARCHAR(200)  | nullable     |
| manufacturer  | VARCHAR(200)  | nullable     |
| category_code | VARCHAR(60)   | nullable     |
| dosage        | VARCHAR(80)   | nullable     |
| unit          | VARCHAR(40)   | nullable     |
| description   | TEXT          | nullable     |
| min_stock     | NUMERIC(12,2) | default 10   |
| active        | BOOLEAN       | default true |
| created_at    | TIMESTAMPTZ   | not null     |
| updated_at    | TIMESTAMPTZ   | not null     |
| deleted_at    | TIMESTAMPTZ   | nullable     |

Unique: `(hospital_id, medicine_code)`

#### medicine_batches

| Column             | Type          | Rules         |
| ------------------ | ------------- | ------------- |
| id                 | UUID          | PK            |
| hospital_id        | UUID          | FK hospitals  |
| medicine_id        | UUID          | FK medicines  |
| batch_number       | VARCHAR(80)   | not null      |
| manufacturing_date | DATE          | nullable      |
| expiry_date        | DATE          | not null      |
| purchase_date      | DATE          | nullable      |
| cost_price         | NUMERIC(12,2) | default 0     |
| sell_price         | NUMERIC(12,2) | not null      |
| opening_quantity   | NUMERIC(12,2) | not null      |
| remaining_quantity | NUMERIC(12,2) | not null      |
| expired            | BOOLEAN       | default false |
| low_stock          | BOOLEAN       | default false |
| created_at         | TIMESTAMPTZ   | not null      |
| updated_at         | TIMESTAMPTZ   | not null      |

Unique: `(hospital_id, medicine_id, batch_number)`

#### medicine_batch_taxes

| Column        | Type         | Rules               |
| ------------- | ------------ | ------------------- |
| batch_id      | UUID         | FK medicine_batches |
| tax_id        | UUID         | FK taxes            |
| rate_snapshot | NUMERIC(7,4) | not null            |

PK: `(batch_id, tax_id)`

#### medicine_stock_transactions

| Column            | Type          | Rules                                                   |
| ----------------- | ------------- | ------------------------------------------------------- |
| id                | UUID          | PK                                                      |
| hospital_id       | UUID          | FK hospitals                                            |
| medicine_id       | UUID          | FK medicines                                            |
| batch_id          | UUID          | FK medicine_batches                                     |
| transaction_type  | VARCHAR(40)   | purchase, dispense, adjustment, return, expiry_writeoff |
| quantity          | NUMERIC(12,2) | not null                                                |
| previous_quantity | NUMERIC(12,2) | not null                                                |
| new_quantity      | NUMERIC(12,2) | not null                                                |
| reference_type    | VARCHAR(60)   | prescription, invoice, manual                           |
| reference_id      | UUID          | nullable                                                |
| notes             | TEXT          | nullable                                                |
| created_by        | UUID          | FK users                                                |
| created_at        | TIMESTAMPTZ   | not null                                                |

### 8.11 Billing, Payments, Insurance

#### invoices

| Column            | Type          | Rules                                                              |
| ----------------- | ------------- | ------------------------------------------------------------------ |
| id                | UUID          | PK                                                                 |
| hospital_id       | UUID          | FK hospitals                                                       |
| patient_id        | UUID          | FK patients                                                        |
| encounter_id      | UUID          | nullable FK encounters                                             |
| ipd_admission_id  | UUID          | nullable FK ipd_admissions                                         |
| invoice_number    | VARCHAR(80)   | not null                                                           |
| status            | VARCHAR(30)   | draft, pending, paid, partially_paid, overdue, cancelled, refunded |
| subtotal          | NUMERIC(12,2) | not null                                                           |
| total_sgst        | NUMERIC(12,2) | default 0                                                          |
| total_cgst        | NUMERIC(12,2) | default 0                                                          |
| total_igst        | NUMERIC(12,2) | default 0                                                          |
| total_service_tax | NUMERIC(12,2) | default 0                                                          |
| total_tax         | NUMERIC(12,2) | default 0                                                          |
| discount          | NUMERIC(12,2) | default 0                                                          |
| discount_type     | VARCHAR(20)   | percentage, amount                                                 |
| total_amount      | NUMERIC(12,2) | not null                                                           |
| paid_amount       | NUMERIC(12,2) | default 0                                                          |
| balance_amount    | NUMERIC(12,2) | not null                                                           |
| invoice_date      | DATE          | not null                                                           |
| due_date          | DATE          | nullable                                                           |
| paid_at           | TIMESTAMPTZ   | nullable                                                           |
| notes             | TEXT          | nullable                                                           |
| finalized_at      | TIMESTAMPTZ   | nullable                                                           |
| created_at        | TIMESTAMPTZ   | not null                                                           |
| updated_at        | TIMESTAMPTZ   | not null                                                           |
| deleted_at        | TIMESTAMPTZ   | nullable                                                           |

Unique: `(hospital_id, invoice_number)`

#### invoice_items

| Column             | Type          | Rules                                               |
| ------------------ | ------------- | --------------------------------------------------- |
| id                 | UUID          | PK                                                  |
| invoice_id         | UUID          | FK invoices                                         |
| item_type          | VARCHAR(40)   | consultation, medicine, test, bed, procedure, other |
| reference_id       | UUID          | nullable                                            |
| batch_id           | UUID          | nullable FK medicine_batches                        |
| description        | VARCHAR(500)  | not null                                            |
| quantity           | NUMERIC(12,2) | not null                                            |
| unit_price         | NUMERIC(12,2) | not null                                            |
| sgst_rate          | NUMERIC(7,4)  | default 0                                           |
| cgst_rate          | NUMERIC(7,4)  | default 0                                           |
| igst_rate          | NUMERIC(7,4)  | default 0                                           |
| service_tax_rate   | NUMERIC(7,4)  | default 0                                           |
| sgst_amount        | NUMERIC(12,2) | default 0                                           |
| cgst_amount        | NUMERIC(12,2) | default 0                                           |
| igst_amount        | NUMERIC(12,2) | default 0                                           |
| service_tax_amount | NUMERIC(12,2) | default 0                                           |
| total_price        | NUMERIC(12,2) | not null                                            |
| service_date       | DATE          | not null                                            |

#### payments

| Column                | Type          | Rules                                     |
| --------------------- | ------------- | ----------------------------------------- |
| id                    | UUID          | PK                                        |
| hospital_id           | UUID          | FK hospitals                              |
| invoice_id            | UUID          | FK invoices                               |
| payment_number        | VARCHAR(80)   | not null                                  |
| amount                | NUMERIC(12,2) | not null                                  |
| payment_method        | VARCHAR(40)   | cash, card, insurance, bank_transfer, upi |
| transaction_reference | VARCHAR(160)  | nullable                                  |
| payment_status        | VARCHAR(30)   | pending, success, failed, reversed        |
| paid_at               | TIMESTAMPTZ   | not null                                  |
| received_by           | UUID          | FK users                                  |
| idempotency_key       | VARCHAR(120)  | nullable                                  |
| notes                 | TEXT          | nullable                                  |
| created_at            | TIMESTAMPTZ   | not null                                  |

Unique: `(hospital_id, payment_number)`, `(hospital_id, idempotency_key)`

#### refunds

| Column      | Type          | Rules                                  |
| ----------- | ------------- | -------------------------------------- |
| id          | UUID          | PK                                     |
| payment_id  | UUID          | FK payments                            |
| amount      | NUMERIC(12,2) | not null                               |
| reason      | TEXT          | not null                               |
| status      | VARCHAR(30)   | pending, approved, rejected, completed |
| approved_by | UUID          | nullable FK users                      |
| created_at  | TIMESTAMPTZ   | not null                               |

#### insurance_policies

| Column          | Type          | Rules                     |
| --------------- | ------------- | ------------------------- |
| id              | UUID          | PK                        |
| hospital_id     | UUID          | FK hospitals              |
| patient_id      | UUID          | FK patients               |
| provider_name   | VARCHAR(200)  | not null                  |
| policy_number   | VARCHAR(120)  | not null                  |
| holder_name     | VARCHAR(200)  | nullable                  |
| coverage_amount | NUMERIC(12,2) | nullable                  |
| valid_from      | DATE          | nullable                  |
| valid_to        | DATE          | nullable                  |
| status          | VARCHAR(30)   | active, expired, inactive |

#### insurance_claims

| Column          | Type          | Rules                                         |
| --------------- | ------------- | --------------------------------------------- |
| id              | UUID          | PK                                            |
| hospital_id     | UUID          | FK hospitals                                  |
| invoice_id      | UUID          | FK invoices                                   |
| policy_id       | UUID          | FK insurance_policies                         |
| claim_number    | VARCHAR(120)  | nullable                                      |
| claimed_amount  | NUMERIC(12,2) | not null                                      |
| approved_amount | NUMERIC(12,2) | nullable                                      |
| status          | VARCHAR(30)   | draft, submitted, approved, rejected, settled |
| submitted_at    | TIMESTAMPTZ   | nullable                                      |
| settled_at      | TIMESTAMPTZ   | nullable                                      |
| notes           | TEXT          | nullable                                      |

### 8.12 Files, Notifications, Logs

#### files

| Column          | Type         | Rules                                      |
| --------------- | ------------ | ------------------------------------------ |
| id              | UUID         | PK                                         |
| hospital_id     | UUID         | nullable FK hospitals                      |
| owner_type      | VARCHAR(60)  | patient, lab_result, invoice, prescription |
| owner_id        | UUID         | nullable                                   |
| original_name   | VARCHAR(255) | not null                                   |
| storage_key     | TEXT         | not null                                   |
| mime_type       | VARCHAR(120) | not null                                   |
| file_size       | BIGINT       | not null                                   |
| checksum_sha256 | CHAR(64)     | not null                                   |
| visibility      | VARCHAR(30)  | private, internal                          |
| uploaded_by     | UUID         | FK users                                   |
| uploaded_at     | TIMESTAMPTZ  | not null                                   |
| deleted_at      | TIMESTAMPTZ  | nullable                                   |

#### notifications

| Column       | Type         | Rules                         |
| ------------ | ------------ | ----------------------------- |
| id           | UUID         | PK                            |
| hospital_id  | UUID         | nullable FK hospitals         |
| user_id      | UUID         | FK users                      |
| type         | VARCHAR(40)  | info, warning, alert, success |
| channel      | VARCHAR(30)  | in_app, email, sms            |
| title        | VARCHAR(200) | not null                      |
| message      | TEXT         | not null                      |
| payload      | JSONB        | default `{}`                  |
| read_at      | TIMESTAMPTZ  | nullable                      |
| delivered_at | TIMESTAMPTZ  | nullable                      |
| created_at   | TIMESTAMPTZ  | not null                      |

#### audit_logs

| Column        | Type         | Rules                 |
| ------------- | ------------ | --------------------- |
| id            | UUID         | PK                    |
| hospital_id   | UUID         | nullable FK hospitals |
| actor_user_id | UUID         | nullable FK users     |
| action        | VARCHAR(120) | not null              |
| resource_type | VARCHAR(80)  | not null              |
| resource_id   | UUID         | nullable              |
| old_values    | JSONB        | nullable              |
| new_values    | JSONB        | nullable              |
| ip_address    | INET         | nullable              |
| user_agent    | TEXT         | nullable              |
| request_id    | UUID         | nullable              |
| created_at    | TIMESTAMPTZ  | not null              |

#### activity_logs

| Column        | Type        | Rules        |
| ------------- | ----------- | ------------ |
| id            | UUID        | PK           |
| hospital_id   | UUID        | nullable     |
| actor_user_id | UUID        | nullable     |
| activity_type | VARCHAR(80) | not null     |
| description   | TEXT        | not null     |
| metadata      | JSONB       | default `{}` |
| created_at    | TIMESTAMPTZ | not null     |

## 9. ER Diagrams

### 9.1 Core Identity and Tenancy

```mermaid
erDiagram
  USERS ||--o{ USER_HOSPITALS : belongs_to
  HOSPITALS ||--o{ USER_HOSPITALS : grants_access
  USER_HOSPITALS ||--o{ USER_HOSPITAL_ROLES : has
  ROLES ||--o{ USER_HOSPITAL_ROLES : assigned
  ROLES ||--o{ ROLE_PERMISSIONS : contains
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted
  USERS ||--o{ REFRESH_TOKENS : owns
```

### 9.2 Clinical Operations

```mermaid
erDiagram
  HOSPITALS ||--o{ PATIENTS : owns
  HOSPITALS ||--o{ DOCTOR_PROFILES : employs
  HOSPITALS ||--o{ DEPARTMENTS : contains
  DEPARTMENTS ||--o{ SPECIALIZATIONS : includes
  DOCTOR_PROFILES ||--o{ DOCTOR_DEGREES : has
  DOCTOR_PROFILES ||--o{ DOCTOR_SPECIALIZATIONS : has
  SPECIALIZATIONS ||--o{ DOCTOR_SPECIALIZATIONS : maps
  PATIENTS ||--o{ PATIENT_DOCUMENTS : provides
  PATIENTS ||--o{ APPOINTMENTS : books
  DOCTOR_PROFILES ||--o{ APPOINTMENTS : attends
  APPOINTMENTS ||--o| ENCOUNTERS : starts
  ENCOUNTERS ||--o{ MEDICAL_RECORDS : contains
  ENCOUNTERS ||--o{ PRESCRIPTIONS : contains
  PRESCRIPTIONS ||--o{ PRESCRIPTION_ITEMS : has
```

### 9.3 IPD, Lab, Pharmacy, Billing

```mermaid
erDiagram
  PATIENTS ||--o{ IPD_ADMISSIONS : admitted
  IPD_ADMISSIONS ||--o{ IPD_ENTRIES : records
  BEDS ||--o{ BED_ASSIGNMENTS : assigned
  IPD_ADMISSIONS ||--o{ BED_ASSIGNMENTS : uses
  PATIENTS ||--o{ LAB_ORDERS : receives
  LAB_ORDERS ||--o{ LAB_ORDER_ITEMS : includes
  LAB_TESTS ||--o{ LAB_ORDER_ITEMS : ordered
  LAB_ORDER_ITEMS ||--o{ LAB_RESULTS : produces
  MEDICINES ||--o{ MEDICINE_BATCHES : stocked_as
  MEDICINE_BATCHES ||--o{ MEDICINE_STOCK_TRANSACTIONS : moves
  PATIENTS ||--o{ INVOICES : billed
  INVOICES ||--o{ INVOICE_ITEMS : contains
  INVOICES ||--o{ PAYMENTS : paid_by
  PAYMENTS ||--o{ REFUNDS : may_refund
```

## 10. API Standards

### 10.1 Base URLs

- Canonical: `/hms/api/v1`
- Compatibility: `/hms/api`

### 10.2 Response Envelope

Success:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "meta": {}
}
```

Paginated:

```json
{
  "content": [],
  "page": 0,
  "size": 10,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [{ "field": "phone", "message": "Phone is required" }]
  },
  "requestId": "uuid"
}
```

### 10.3 Status Codes

- 200 OK
- 201 Created
- 204 No Content
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 409 Conflict
- 422 Business Rule Violation
- 429 Too Many Requests
- 500 Internal Server Error

### 10.4 Pagination and Filtering

All list/search endpoints support:

- `page`: zero-based page number
- `size`: page size
- `sort`: array like `createdAt,desc`
- `search`: text query
- `hospitalId`: required for tenant-scoped endpoints unless inferred from selected hospital header

Recommended header:

- `X-Hospital-Id: <hospitalCode-or-uuid>`

## 11. API Contracts by Module

### 11.1 Authentication

#### POST `/auth/login`

Purpose: Authenticate user and create token session.

Request:

```json
{
  "username": "admin",
  "password": "admin123"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt",
    "refreshToken": "opaque-token",
    "expiresIn": 900,
    "user": {
      "id": "uuid",
      "username": "admin",
      "fullName": "Admin User",
      "email": "admin@example.com",
      "roles": ["HOSPITAL_ADMIN"]
    }
  }
}
```

Validation:

- `username` required.
- `password` required.

Errors:

- 401 invalid credentials.
- 423 account locked.
- 429 too many attempts.

Compatibility note: current frontend expects `data.token`; mapper may return both `token` and `accessToken`.

#### GET `/auth/me`

Purpose: Return current user, hospitals, roles, permissions.

Response:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "admin",
      "fullName": "Admin User",
      "email": "admin@example.com",
      "roles": ["HOSPITAL_ADMIN"],
      "permissions": ["patients.read", "patients.create"]
    }
  }
}
```

#### POST `/auth/refresh`

Rotates refresh token and returns a new access token.

#### POST `/auth/logout`

Revokes current refresh token/session.

#### POST `/auth/forgot-password`

Creates a password reset token and sends email.

#### POST `/auth/reset-password`

Validates reset token and updates password hash.

### 11.2 Hospitals

#### GET `/user-hospitals/{username}/hospitals`

Purpose: Support current header hospital selector.

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "hospitalId": "HOSP1",
      "hospitalName": "City General Hospital",
      "employeeId": "EMP001"
    }
  ]
}
```

#### POST `/hospital`

Purpose: Create hospital. Restricted to `SUPER_ADMIN` or authorized admin.

### 11.3 Masters and Tax

#### GET|POST `/commons/fetch-by-types/{type}`

Purpose: Return active common master values.

Response:

```json
[
  {
    "id": "uuid",
    "commonCode": "F",
    "commonDesc": "Female",
    "commonTypeDesc": "GENDER",
    "parentCommonCode": "",
    "commonSrlNo": 2,
    "editable": 0,
    "active": true
  }
]
```

#### GET `/tax/active`

Response:

```json
{
  "success": true,
  "data": [{ "id": "uuid", "taxCode": "SGST", "taxName": "State GST", "rate": 9, "active": true }]
}
```

### 11.4 Patients

#### POST `/patients/search`

Purpose: Current frontend patient listing with filters.

Request:

```json
{
  "hospitalId": "HOSP1",
  "search": "rina",
  "genderCode": "F",
  "page": 0,
  "size": 10,
  "sort": ["createdAt,desc"]
}
```

Response:

```json
{
  "content": [
    {
      "patientDTO": {
        "id": "uuid",
        "patientId": "PAT20260001",
        "firstName": "Rina",
        "lastName": "Das",
        "email": "rina@example.com",
        "phone": "9874563210",
        "dateOfBirth": "1999-06-11",
        "gender": "female",
        "genderCode": { "commonCode": "F", "commonDesc": "Female" },
        "address": "",
        "emergencyContact": "",
        "emergencyPhone": "",
        "bloodType": "A+",
        "bloodTypeCode": { "commonCode": "A_POS", "commonDesc": "A+" },
        "allergies": [],
        "medicalHistory": "",
        "createdAt": "2026-07-16T10:00:00Z",
        "updatedAt": "2026-07-16T10:00:00Z"
      },
      "patientDocumentDTO": [
        {
          "id": "uuid",
          "type": "PAN",
          "documentNumber": "ABCDE1234F",
          "isVerified": true
        }
      ]
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

#### GET `/patients/fetch-by-id/{id}`

Returns:

```json
{
  "success": true,
  "message": "Patient fetched successfully",
  "data": {
    "patientDTO": {},
    "patientDocumentDTO": []
  }
}
```

#### POST `/patients/register`

Request:

```json
{
  "patientPayload": {
    "hospitalId": "HOSP1",
    "patientId": "PAT20260001",
    "firstName": "Rina",
    "lastName": "Das",
    "email": "rina@example.com",
    "phone": "9874563210",
    "dateOfBirth": "1999-06-11",
    "genderCode": "F",
    "address": "",
    "emergencyContact": "",
    "emergencyPhone": "",
    "bloodTypeCode": "A_POS",
    "allergies": "",
    "medicalHistory": ""
  },
  "patientDocumentPayload": [
    {
      "documentTypeCode": "PAN",
      "documentNumber": "ABCDE1234F",
      "hospitalId": "HOSP1"
    }
  ]
}
```

Validation:

- First name, last name required.
- Phone required and normalized.
- DOB must not be in future.
- Gender required.
- At least one valid document required.
- Document format validated by type.
- Unique document per hospital.

Business rules:

- Generate `patientId` server-side if missing.
- Duplicate warning on same phone + DOB + name.
- Patient documents must belong to same hospital.

### 11.5 Doctors

#### POST `/doctor/search`

Request:

```json
{
  "hospitalId": "HOSP1",
  "search": "emily",
  "specializations": ["SPEC1"],
  "page": 0,
  "size": 10
}
```

Response:

```json
{
  "content": [
    {
      "id": "uuid",
      "hospitalId": "HOSP1",
      "nameSpecilization": "Dr. Emily Davis - Cardiology",
      "firstName": "Emily",
      "lastName": "Davis",
      "email": "emily@example.com",
      "phone": "9876543210",
      "specializations": [{ "id": "uuid", "speciality": "Cardiology" }],
      "degrees": [
        {
          "id": "uuid",
          "degreeName": "MBBS",
          "institute": "Medical College",
          "yearOfPassing": 2012,
          "licenseCode": "MD12345",
          "doctorId": "uuid"
        }
      ],
      "department": { "id": "uuid", "name": "Cardiology", "active": true },
      "experience": 8,
      "consultationCharge": 800,
      "active": true
    }
  ],
  "totalElements": 1,
  "totalPages": 1
}
```

#### POST `/doctor/register`

Validation:

- Email unique per hospital.
- Phone required.
- Department must exist and be active.
- At least one specialization.
- At least one valid degree/license.
- Experience >= 0.
- Consultation charge >= 0.

Business rules:

- License code unique per doctor and preferably unique per hospital.
- Doctor cannot be assigned to inactive department.

### 11.6 Departments and Specializations

Endpoints:

- `POST /department/search`
- `GET /department/{id}`
- `POST /department`
- `PUT /department/{id}`
- `DELETE /department/{id}`
- `GET /department/by-hospital/{hospitalId}`
- `POST /specialization/search`
- `POST /specialization/register`
- `PUT /specialization/{id}`

Business rules:

- Cannot delete department with active doctors, appointments, lab tests, or beds unless soft delete is allowed and dependent records remain readable.
- Head doctor must belong to same hospital and department.

### 11.7 Appointments

#### POST `/appointment/search`

Request:

```json
{
  "hospitalId": "HOSP1",
  "appointmentDate": "2026-07-16",
  "status": "scheduled",
  "search": "Rina",
  "page": 0,
  "size": 20,
  "sort": ["appointmentTime,asc"]
}
```

#### POST `/appointment/register`

Request:

```json
{
  "hospitalId": "HOSP1",
  "patientId": "uuid",
  "doctorId": "uuid",
  "appointmentDate": "2026-07-16",
  "appointmentTime": "09:00:00",
  "appointmentStatusCode": "scheduled",
  "reason": "Routine checkup",
  "notes": ""
}
```

Validation:

- Patient and doctor must belong to same hospital.
- Doctor must be active.
- Appointment date/time must match availability unless override permission is present.
- Slot cannot conflict with active appointment.
- Status must be valid.

Status lifecycle:

```mermaid
stateDiagram-v2
  [*] --> scheduled
  scheduled --> checked_in
  scheduled --> cancelled
  scheduled --> no_show
  checked_in --> completed
  checked_in --> cancelled
  completed --> [*]
  cancelled --> [*]
  no_show --> [*]
```

### 11.8 Medical Records

Endpoints:

- `GET /medical-records?patientId=...`
- `POST /medical-records/register`
- `GET /medical-records/{id}`
- `PATCH /medical-records/{id}`
- `POST /medical-records/{id}/lock`
- `POST /medical-records/{id}/amendments`

Business rules:

- Doctors can create records for their own encounters.
- Nurses can add nursing notes but cannot alter diagnosis unless permission granted.
- Locked medical records cannot be edited; amendments create new versions.

### 11.9 Lab Tests

Endpoints:

- `POST /lab-tests/search`
- `GET /lab-tests/{id}`
- `POST /lab-tests`
- `PUT /lab-tests/{id}`
- `DELETE /lab-tests/{id}`
- `POST /lab-orders`
- `GET /lab-orders/{id}`
- `PATCH /lab-orders/{id}/status`
- `POST /lab-order-items/{id}/results`
- `POST /lab-results/{id}/verify`

Business rules:

- Lab orders may originate from appointment, encounter, IPD entry, or manual bill entry.
- Completed results require verification.
- Result file upload uses `files` module.

### 11.10 Beds and IPD

Endpoints:

- `POST /beds/search`
- `GET /beds/{id}`
- `POST /beds`
- `PUT /beds/{id}`
- `PATCH /beds/{id}/status`
- `POST /ipd/admissions`
- `GET /ipd/admissions/{id}`
- `PATCH /ipd/admissions/{id}/transfer-bed`
- `PATCH /ipd/admissions/{id}/discharge`
- `GET /ipd/admissions/{id}/entries`
- `POST /ipd/admissions/{id}/entries`

Business rules:

- A bed cannot have more than one active assignment.
- Only available beds can be assigned.
- Discharge releases the bed and generates final billable bed charges.
- IPD entries require active admission.

### 11.11 Pharmacy

Endpoints:

- `POST /medicine/search`
- `GET /medicine/{id}`
- `POST /medicine/register`
- `PUT /medicine/update/{id}`
- `POST /medicine/{id}/batches`
- `POST /medicine/stock-transactions`
- `GET /medicine/{id}/stock-ledger`

Business rules:

- Stock changes only through stock transactions.
- Dispense uses FEFO: first-expiring, first-out.
- Cannot dispense expired batch.
- Low stock notification when total remaining <= `min_stock`.
- Tax rates are snapshotted per batch/invoice item.

### 11.12 Billing

Endpoints:

- `POST /invoices/search`
- `GET /invoices/{id}`
- `POST /invoices`
- `PUT /invoices/{id}`
- `POST /invoices/{id}/finalize`
- `POST /invoices/{id}/cancel`
- `POST /invoices/{id}/payments`
- `GET /patients/{id}/billable-items`
- `POST /invoices/preview`

Invoice preview request:

```json
{
  "hospitalId": "HOSP1",
  "patientId": "uuid",
  "items": [
    {
      "type": "consultation",
      "description": "Doctor consultation",
      "quantity": 1,
      "unitPrice": 800,
      "sgstRate": 9,
      "cgstRate": 9,
      "igstRate": 0,
      "serviceTaxRate": 0,
      "date": "2026-07-16"
    }
  ],
  "discount": 0,
  "discountType": "amount"
}
```

Business rules:

- Draft invoice can be edited.
- Finalized invoice cannot be edited except payment/refund/cancel flow.
- Payments cannot exceed balance unless overpayment handling is enabled.
- Medicine invoice item may trigger stock dispense if configured.
- Invoice number generated server-side.

### 11.13 Notifications

Endpoints:

- `GET /notifications`
- `PATCH /notifications/{id}/read`
- `PATCH /notifications/read-all`
- `GET /notification-preferences`
- `PUT /notification-preferences`

Notification triggers:

- Appointment reminders.
- New admission.
- Medicine low stock.
- Medicine expiry.
- Lab result completed.
- Invoice overdue.
- Password reset/security events.

### 11.14 Search

Endpoint:

- `GET /search/global?q=&hospitalId=`

Searchable resources:

- Patients by name, phone, email, patient ID, document number.
- Doctors by name, specialization, phone.
- Appointments by patient/doctor/reason/date.
- Invoices by invoice number/patient.
- Medicines by name/generic/manufacturer.

### 11.15 Reports and Dashboard

Endpoints:

- `GET /reports/dashboard?hospitalId=&date=`
- `GET /reports/revenue?dateFrom=&dateTo=`
- `GET /reports/appointments?dateFrom=&dateTo=`
- `GET /reports/bed-occupancy`
- `GET /reports/pharmacy-stock`
- `GET /reports/lab`
- `POST /reports/export`

Dashboard response:

```json
{
  "success": true,
  "data": {
    "totalPatients": 1200,
    "todayAppointments": 45,
    "activeDoctors": 32,
    "occupiedBeds": 24,
    "revenueToday": 125000,
    "lowStockMedicines": 8,
    "pendingLabReports": 12
  }
}
```

## 12. RBAC Matrix

Legend: R read, C create, U update, D delete, A approve/action, E export.

| Module             | Super Admin | Hospital Admin    | Doctor        | Nurse        | Receptionist   | Lab Staff   | Pharmacist     | Billing     | Patient        | Auditor |
| ------------------ | ----------- | ----------------- | ------------- | ------------ | -------------- | ----------- | -------------- | ----------- | -------------- | ------- |
| Hospitals          | CRUD        | R/U own           | -             | -            | -              | -           | -              | -           | -              | R       |
| Users/Roles        | CRUD        | CRUD own hospital | R self        | R self       | R self         | R self      | R self         | R self      | R self         | R       |
| Patients           | CRUD/E      | CRUD/E            | R/U clinical  | R/U limited  | CRUD           | R limited   | R limited      | R billing   | R self         | R/E     |
| Documents          | CRUD        | CRUD              | R clinical    | R clinical   | C/R            | R lab       | -              | R billing   | R self         | R       |
| Doctors            | CRUD        | CRUD              | R/U self      | R            | R              | R           | R              | R           | R              | R       |
| Departments        | CRUD        | CRUD              | R             | R            | R              | R           | R              | R           | R              | R       |
| Appointments       | CRUD        | CRUD              | R/U assigned  | R/U check-in | CRUD           | R           | R              | R           | R self         | R       |
| Medical Records    | CRUD        | R/E               | CRUD assigned | C/R nursing  | R limited      | R related   | R prescription | -           | R self limited | R/E     |
| Prescriptions      | CRUD        | R                 | CRUD assigned | R            | R              | R           | R/U dispense   | R           | R self         | R       |
| Lab Tests Catalog  | CRUD        | CRUD              | R             | R            | R              | CRUD        | R              | R           | R              | R       |
| Lab Orders/Results | CRUD        | R                 | C/R           | C/R          | C/R            | CRUD/verify | R              | R           | R self         | R       |
| Beds/IPD           | CRUD        | CRUD              | R/U assigned  | CRUD entries | C/R admissions | R           | R              | R           | R self         | R       |
| Pharmacy           | CRUD        | CRUD              | R             | R            | R              | R           | CRUD           | R           | -              | R       |
| Billing            | CRUD        | CRUD/E            | R             | R            | C/R            | R           | R              | CRUD        | R self         | R/E     |
| Payments/Refunds   | CRUD        | CRUD/A            | -             | -            | C cash         | -           | -              | CRUD/A      | R self         | R/E     |
| Insurance          | CRUD        | CRUD              | R             | -            | C/R            | -           | -              | CRUD        | R self         | R/E     |
| Notifications      | CRUD        | R/U own           | R/U own       | R/U own      | R/U own        | R/U own     | R/U own        | R/U own     | R/U own        | R       |
| Reports            | CRUD/E      | R/E               | R limited     | R limited    | R limited      | R lab       | R pharmacy     | R/E billing | -              | R/E     |
| Audit Logs         | R/E         | R own hospital    | -             | -            | -              | -           | -              | -           | -              | R/E     |

## 13. Business Workflows

### 13.1 Login and Hospital Selection

```mermaid
sequenceDiagram
  participant U as User
  participant FE as React
  participant API as Backend
  participant DB as PostgreSQL
  U->>FE: Submit credentials
  FE->>API: POST /auth/login
  API->>DB: Validate user/password
  API->>DB: Create refresh token session
  API-->>FE: Access token + user
  FE->>API: GET /user-hospitals/{username}/hospitals
  API->>DB: Load hospital memberships
  API-->>FE: Hospital list
  U->>FE: Select hospital
  FE->>FE: Store selected hospital in sessionStorage
```

### 13.2 Patient Registration

```mermaid
sequenceDiagram
  participant R as Receptionist
  participant FE as React
  participant API as Backend
  participant DB as PostgreSQL
  R->>FE: Enter patient and documents
  FE->>API: POST /patients/register
  API->>API: Validate body, documents, hospital access
  API->>DB: Check duplicates
  API->>DB: Insert patient
  API->>DB: Insert documents
  API->>DB: Write audit log
  API-->>FE: Created patient DTO
```

### 13.3 Appointment Booking

```mermaid
sequenceDiagram
  participant R as Receptionist
  participant FE as React
  participant API as Backend
  participant DB as PostgreSQL
  participant Q as Queue
  R->>FE: Select patient, doctor, date, time
  FE->>API: POST /appointment/register
  API->>DB: Validate patient/doctor/hospital
  API->>DB: Check doctor availability and slot conflict
  API->>DB: Create appointment
  API->>Q: Schedule reminder
  API-->>FE: Appointment DTO
```

### 13.4 IPD Admission

```mermaid
sequenceDiagram
  participant R as Reception
  participant API as Backend
  participant DB as PostgreSQL
  R->>API: POST /ipd/admissions
  API->>DB: Validate patient, doctor, bed
  API->>DB: Begin transaction
  API->>DB: Create admission
  API->>DB: Create bed assignment
  API->>DB: Mark bed occupied
  API->>DB: Commit
  API-->>R: Admission DTO
```

### 13.5 Lab Order Result

```mermaid
sequenceDiagram
  participant D as Doctor
  participant L as Lab Staff
  participant API as Backend
  participant DB as PostgreSQL
  participant N as Notification
  D->>API: POST /lab-orders
  API->>DB: Create order/items
  L->>API: PATCH status sample_collected/in_progress
  L->>API: POST result
  API->>DB: Save result
  L->>API: POST verify
  API->>DB: Mark verified/completed
  API->>N: Notify doctor/patient
```

### 13.6 Invoice and Payment

```mermaid
sequenceDiagram
  participant B as Billing Staff
  participant API as Backend
  participant DB as PostgreSQL
  B->>API: POST /invoices/preview
  API-->>B: Tax and total preview
  B->>API: POST /invoices
  API->>DB: Create draft invoice/items
  B->>API: POST /invoices/{id}/finalize
  API->>DB: Lock invoice totals
  B->>API: POST /invoices/{id}/payments
  API->>DB: Insert payment
  API->>DB: Update paid/balance/status
  API-->>B: Payment receipt
```

## 14. Security Design

### 14.1 Authentication

- Access token TTL: 10-15 minutes.
- Refresh token TTL: 7-30 days depending policy.
- Refresh tokens stored hashed.
- Token rotation on every refresh.
- Session revocation on logout/password reset.

### 14.2 Authorization

Every protected request evaluates:

1. Is access token valid?
2. Is user active?
3. Does user have access to selected hospital?
4. Does user have required permission?
5. Does resource belong to selected hospital?
6. Are field/action-level business policies satisfied?

### 14.3 PHI Protection

- Audit reads of patient details, medical records, prescriptions, lab results, and invoices.
- Do not log request bodies containing PHI.
- Mask sensitive document numbers in list responses unless detail permission exists.
- Encrypt backups and file storage.

### 14.4 API Hardening

- Helmet headers.
- CORS allowlist.
- Rate limit auth endpoints.
- Request size limits.
- Zod validation.
- Parameterized queries.
- Central error handler.
- Secure cookies if refresh tokens are cookie-based.

## 15. File Management Design

### 15.1 Upload Flow

```mermaid
sequenceDiagram
  participant FE as React
  participant API as Backend
  participant FS as File Storage
  participant DB as PostgreSQL
  FE->>API: POST /files multipart
  API->>API: Validate auth, size, mime
  API->>API: Compute checksum
  API->>FS: Store private file
  API->>DB: Insert file metadata
  API-->>FE: fileId
```

### 15.2 Rules

- Default max size: 10 MB.
- Allowed: PDF, PNG, JPG, JPEG, DOCX for selected modules.
- Files are private by default.
- Downloads require permission and tenant check.
- Use signed URLs or streamed response.
- Virus scanning hook required before production.

## 16. Notification Design

### 16.1 Channels

- In-app
- Email
- SMS

### 16.2 Queue Jobs

- `appointment-reminder`
- `medicine-low-stock`
- `medicine-expiry-warning`
- `lab-result-ready`
- `invoice-overdue`
- `password-reset-email`
- `audit-export`

### 16.3 Delivery Rules

- In-app notification is always stored.
- Email/SMS depends on user preferences and hospital configuration.
- Failed external deliveries retry with exponential backoff.
- Permanent failure writes activity log.

## 17. Reporting and Analytics

### 17.1 Dashboard Metrics

- Total active patients.
- New patients today/week/month.
- Today appointments by status.
- Active doctors.
- Department patient count.
- Bed occupancy rate.
- ICU occupancy.
- Revenue today/month.
- Pending invoices.
- Pending lab reports.
- Low-stock medicine count.

### 17.2 Reporting Strategy

- Operational dashboards read from indexed transactional tables.
- Expensive reports use cached aggregates.
- Exports run asynchronously and produce downloadable files.
- Future scale can introduce materialized views.

## 18. Deployment Architecture

```mermaid
flowchart TD
  Client["Browser"] --> CDN["CDN / Static Frontend"]
  Client --> LB["Load Balancer / Reverse Proxy"]
  LB --> API1["API Instance 1"]
  LB --> API2["API Instance 2"]
  API1 --> PGPOOL["DB Pool"]
  API2 --> PGPOOL
  PGPOOL --> PGPRIMARY[("PostgreSQL Primary")]
  PGPRIMARY --> PGREAD[("Read Replica")]
  API1 --> REDIS[("Redis")]
  API2 --> REDIS
  REDIS --> WORKER["Background Workers"]
  WORKER --> EMAIL["Email Provider"]
  WORKER --> SMS["SMS Provider"]
  API1 --> S3["Object Storage"]
  API2 --> S3
  API1 --> OBS["Logs/Metrics/Traces"]
  API2 --> OBS
```

### 18.1 Environments

- Development: local API, local PostgreSQL, local Redis, local file storage.
- Staging: production-like with isolated DB and object storage.
- Production: managed PostgreSQL, Redis, object storage, TLS, monitoring.

### 18.2 Environment Variables

- `NODE_ENV`
- `PORT`
- `DATABASE_URL`
- `REDIS_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `ACCESS_TOKEN_TTL`
- `REFRESH_TOKEN_TTL`
- `CORS_ORIGINS`
- `FILE_STORAGE_DRIVER`
- `S3_BUCKET`
- `S3_REGION`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `EMAIL_PROVIDER`
- `SMS_PROVIDER`
- `LOG_LEVEL`

## 19. Implementation Specifications

### 19.1 Required Middleware

- `requestIdMiddleware`
- `securityHeadersMiddleware`
- `corsMiddleware`
- `rateLimitMiddleware`
- `jsonBodyLimitMiddleware`
- `authMiddleware`
- `hospitalContextMiddleware`
- `permissionMiddleware`
- `validateRequestMiddleware`
- `auditMiddleware`
- `errorHandler`

### 19.2 Transaction Rules

Use database transactions for:

- Patient + documents create/update.
- Doctor + degrees + specializations.
- Appointment create with conflict lock.
- IPD admission + bed assignment.
- Bed transfer.
- Invoice finalization.
- Payment application.
- Medicine stock transaction.
- Lab order + order items.

### 19.3 DTO Compatibility

Backend must provide DTOs matching current frontend names:

- `patientDTO`
- `patientDocumentDTO`
- `departmentDTO`
- `specializationDTO`
- `nameSpecilization` typo retained for compatibility, plus corrected `nameSpecialization`.
- Pagination fields: `content`, `page`, `pageNumber`, `size`, `pageSize`, `totalElements`, `totalPages`, `first`, `last`, `hasNext`, `hasPrevious`.

### 19.4 Validation Library

Use Zod schemas per endpoint. Validators must return field-level errors.

### 19.5 Testing Strategy

Unit tests:

- Services business rules.
- Validators.
- Tax calculation.
- Permission policies.

Integration tests:

- Auth lifecycle.
- Tenant isolation.
- Patient registration/search.
- Doctor create/update.
- Appointment conflict prevention.
- IPD bed assignment.
- Invoice/payment flow.
- Stock ledger.

Security tests:

- Cross-hospital access blocked.
- Missing permissions blocked.
- Expired/invalid tokens blocked.
- Malformed file upload rejected.

### 19.6 Seed Data

Initial seeds:

- System roles and permissions.
- Master values.
- Taxes.
- Demo hospital.
- Demo admin user.
- Optional demo patients/doctors/departments.

## 20. Migration Plan From Current Frontend

### Stage 1: Compatibility Backend

Implement current `/hms/api` routes exactly enough to replace the mock/remote API for:

- Auth
- Hospitals
- Masters
- Taxes
- Patients
- Doctors
- Departments
- Specializations
- Medicines
- Appointments
- Medical records

### Stage 2: Mock Screen Backend Enablement

Add APIs and frontend integration for:

- ICU/non-ICU
- IPD
- Medical tests/lab orders
- Billing
- Notifications
- Patient full history

### Stage 3: Enterprise Hardening

Add:

- RBAC UI awareness
- Audit logs
- File uploads
- Reports
- Background jobs
- Deployment automation

## 21. Risks and Clarifications

### 21.1 Risks

- Current frontend stores tokens in localStorage; production may prefer HttpOnly refresh cookies.
- Current API base URL is hardcoded to a Render-hosted URL.
- Current frontend uses mixed DTO conventions.
- Some modules have only mock data, so business rules need stakeholder confirmation.
- Medical and billing workflows can be jurisdiction-specific.

### 21.2 Required Clarifications Before Coding

1. PostgreSQL or MySQL?
2. Local JWT auth or Keycloak/OIDC from day one?
3. Should refresh tokens be returned in JSON or stored in HttpOnly cookies?
4. Is the app India-only for GST and document validation?
5. Which SMS/email providers should be used?
6. Which file storage target should production use?
7. Should patient portal access be included now?
8. Are insurance claims required in MVP or later?
9. Do invoices need PDF generation in the first backend milestone?
10. What compliance standard should be treated as mandatory?

## 22. Approval Checklist

Before implementation begins, approve or revise:

- Technology stack.
- Database choice.
- Authentication strategy.
- Hospital tenant and role model.
- MVP module order.
- API compatibility approach.
- File storage approach.
- Notification providers.
- Billing/tax assumptions.
- Deployment target.

## 23. Implementation Milestones

### Milestone 1: Backend Foundation

- Express TypeScript scaffold.
- Config validation.
- DB connection/migrations.
- Logging/error handling.
- Health/readiness.
- OpenAPI baseline.

### Milestone 2: Auth, RBAC, Hospitals

- Users, roles, permissions.
- Login/me/logout/refresh.
- User-hospital memberships.
- Tenant and permission middleware.

### Milestone 3: Masters, Departments, Doctors

- Common masters.
- Taxes.
- Departments and specializations.
- Doctors, degrees, availability.

### Milestone 4: Patients

- Patient CRUD/search.
- Documents.
- Duplicate checks.
- Current patient UI integration.

### Milestone 5: Appointments

- Appointment CRUD/search/counts.
- Calendar support.
- Conflict detection.
- Reminders hook.

### Milestone 6: Clinical Records and Prescriptions

- Encounters.
- Medical records.
- Prescriptions.
- Patient history support.

### Milestone 7: Lab

- Test catalog.
- Orders.
- Results.
- Attachments.

### Milestone 8: Beds and IPD

- Bed management.
- Admission/discharge.
- IPD entries.
- Bed billing hooks.

### Milestone 9: Pharmacy

- Medicines.
- Batches.
- Taxes.
- Stock ledger.
- Low stock/expiry notifications.

### Milestone 10: Billing, Payments, Insurance

- Invoice drafts/finalization.
- Payments/refunds.
- Insurance basics.

### Milestone 11: Notifications, Reports, Search, Audit

- In-app/email/SMS notification jobs.
- Dashboard/report endpoints.
- Global search.
- Audit/activity logs.

### Milestone 12: QA and Deployment

- Unit/integration/security tests.
- Seed scripts.
- Docker compose.
- Deployment docs.
- Production hardening.
