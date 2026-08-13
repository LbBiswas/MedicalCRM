# Hospital Management System Backend Architecture Report

## Phase 1 - Project Analysis

### Current Project State

The project is a Vite React TypeScript frontend for a multi-hospital medical CRM / hospital management system. It includes a small local mock Node HTTP server (`server/server.cjs`) backed by `server/data.json`, but it does not contain a production backend, database, migrations, secure authentication, authorization, business workflows, or persistent enterprise services.

Frontend stack:

- React 18, TypeScript, Vite
- React Router v7
- TanStack React Query
- Axios
- React Hook Form
- Tailwind CSS
- Lucide React
- React Toastify

Important finding: `src/services/config.ts` currently hardcodes `https://hospital-api-ce5r.onrender.com/hms/api`; the previous local mock URL is commented out. Production backend implementation must either preserve this `/hms/api` contract or the frontend service layer must be updated deliberately.

### Folder Structure

- `src/App.tsx`: route tree, authentication gate, modal orchestration for patients, appointments, doctors, and bills.
- `src/main.tsx`: React root, query provider, auth provider.
- `src/components/Auth`: login screen.
- `src/components/Layout`: header, sidebar, hospital selector, notifications/profile menus.
- `src/components/Dashboard`: dashboard metrics and charts.
- `src/components/Patients`: patient list, form, details.
- `src/components/Doctors`: doctor list and forms.
- `src/components/Appointments`: appointment page, list, form, calendar.
- `src/components/Departments`: department list/form.
- `src/components/Medicine`: medicine list/form/batch form.
- `src/components/MedicalRecords`: medical record list/form.
- `src/components/ICU`, `src/components/NonICU`: bed management screens using mock data.
- `src/components/MedicalTests`: tests and test orders using mock data.
- `src/components/IPD`: inpatient daily-entry screen using mock data.
- `src/components/Bills`: bill list, bill entry, bill detail/forms using mock data.
- `src/context`: auth context and hook.
- `src/services`: Axios instances, auth API, module API wrappers.
- `src/types`: TypeScript domain interfaces.
- `src/utils`: tax calculation, document validation, hospital-selection utilities.
- `server`: local mock backend only.

### Routing

Routes currently available:

- `/`, `/dashboard`
- `/patients`
- `/patients/:patientId/ipd-entry`
- `/appointments`
- `/medical-records`
- `/doctors`
- `/departments`
- `/medicines`
- `/icu`
- `/non-icu`
- `/medical-tests`
- `/bills`
- `/bills/entry`
- `/bills/create`
- `/about`

Unauthenticated users see `LoginPage`; authenticated users enter `MainLayout`.

### Existing API-Backed Features

Partially API-backed modules:

- Authentication: `/auth/login`, `/auth/me`, `/auth/logout`
- Hospitals assigned to user: `/user-hospitals/{username}/hospitals`
- Common masters: `/commons/fetch-by-types/{type}`
- Taxes: `/tax/active`
- Patients: search, get by id, register, update, delete wrapper exists
- Doctors: search, get by id, register, update, stats
- Departments: search, create, update, delete, by hospital
- Specializations: search, create/update wrappers exist
- Medicines: search, get by id, register, update
- Appointments: search, get by id, register, update, counts
- Medical records: list and create only
- Staff: list wrapper only

### Mock / Incomplete Features

The following screens are not production-backed:

- Dashboard analytics are not fully backed by dedicated aggregate APIs.
- Header notifications are hardcoded.
- Header global search is visual only.
- User profile/settings/privacy/notification buttons are visual only.
- ICU beds use mock data.
- Non-ICU beds use mock data.
- Medical tests and test orders use mock data.
- IPD admission and daily entries use mock data.
- Billing screens use mock bills and local calculations.
- Medical record form uses mock patients/doctors.
- Role-based access is described but not enforced in routing.
- Keycloak-related files exist, but current auth is local token auth.
- File upload/document storage is absent.
- Audit logs, activity logs, reporting, insurance, payments, invoices, staff management, and notifications are absent or UI-only.

### Existing Business Rules and Validation

Frontend validations found:

- Patient: first name, last name, email, phone, DOB, gender; phone pattern; at least one valid identity document.
- Patient documents: Aadhaar, PAN, voter, ration, driving license, passport regex checks.
- Doctor: first/last name, email, phone, at least one specialization, department, license number, experience, consultation charge, degree fields.
- Medicine: form-level required fields and tax selection.
- Appointment: patient/doctor/date/time/status/reason patterns in UI.
- Billing: frontend tax calculation supports SGST, CGST, IGST, service tax, discount.

Missing backend rules:

- Hospital tenant isolation on every resource.
- Appointment slot conflict prevention.
- Doctor availability schedules and leave management.
- Bed occupancy constraints.
- IPD admission lifecycle and discharge rules.
- Medicine stock ledger and batch expiry rules.
- Prescription-to-stock dispensing rules.
- Billing finalization, payment, refund, invoice numbering, tax lock-in.
- Medical record immutability/amendment policy.
- Patient duplicate detection.
- Insurance policy validation and claim workflow.
- Role/permission matrix enforcement.
- Audit trail for PHI and financial actions.

## Phase 2 - Proposed Backend Architecture

### Project Overview

Purpose: provide a production-ready backend for a multi-hospital medical CRM covering patient registration, doctors, departments, appointments, IPD/OPD care, medical records, pharmacy inventory, lab tests, billing, notifications, reports, and administration.

Target users:

- Super Admin
- Hospital Admin
- Doctor
- Nurse
- Receptionist
- Lab Staff
- Pharmacist
- Billing Staff / Accountant
- Patient

Workflow:

1. User authenticates.
2. User selects assigned hospital.
3. Reception registers patient and schedules appointment/admission.
4. Doctor consults patient and creates medical records/prescriptions/test orders.
5. Lab/pharmacy/nursing staff execute ordered services.
6. Billing staff generates invoices, records payments, and closes encounters.
7. Notifications, reports, and audit logs track the lifecycle.

### Functional Modules

- Authentication and RBAC: login, refresh, logout, password reset, email verification, sessions, roles, permissions.
- Hospitals and user-hospital access: tenant isolation and hospital selection.
- Dashboard and analytics: operational metrics, appointment counts, stock alerts, revenue, bed occupancy.
- Patients: demographics, documents, emergency contact, allergies, medical history.
- Doctors: profile, degrees, licenses, departments, specializations, availability.
- Departments and specializations: hospital service organization.
- Appointments: scheduling, status transitions, conflict detection, reminders.
- Medical records: diagnoses, treatment notes, prescriptions, attachments.
- Prescriptions: medication lines, dosage, frequency, dispensing status.
- Lab tests and reports: test catalog, orders, samples, results, attachments.
- ICU and Non-ICU beds: bed inventory, assignment, occupancy, maintenance.
- IPD admissions: admission, daily entries, procedures, discharge.
- Pharmacy/medicine inventory: medicines, batches, taxes, stock ledger.
- Billing/invoices/payments: invoice items, taxes, discounts, payments, refunds.
- Insurance: policies, payer details, claims, approvals.
- Staff: employee profiles, roles, departments.
- Notifications: email, SMS, in-app alerts.
- Documents/file upload: patient documents, reports, prescriptions, invoices.
- Search: global search across patients, doctors, appointments, invoices.
- Reports: operational, financial, clinical summaries.
- Settings/masters: common code tables, tax configuration, hospital settings.
- Audit/activity logs: compliance trail.

### Backend Folder Structure

Recommended stack: Node.js, Express.js, TypeScript, PostgreSQL, Prisma or Knex migrations, Redis, BullMQ, Jest/Supertest, OpenAPI.

```
backend/
  src/
    app.ts
    server.ts
    config/
    db/
      migrations/
      seeds/
      prisma-or-query-builder/
    modules/
      auth/
      users/
      hospitals/
      patients/
      doctors/
      departments/
      appointments/
      medical-records/
      prescriptions/
      lab/
      beds/
      ipd/
      pharmacy/
      billing/
      insurance/
      notifications/
      files/
      reports/
      audit/
      masters/
    common/
      controllers/
      middleware/
      validators/
      errors/
      repositories/
      services/
      utils/
      types/
    jobs/
    docs/
    tests/
```

Why:

- Controllers adapt HTTP to use cases.
- Services hold business rules and transactions.
- Repositories isolate database access.
- Validators enforce request contracts.
- Middleware handles auth, RBAC, tenant scope, rate limits, logging, errors.
- Jobs handle reminders, email/SMS, expiry alerts, report exports.
- Modules keep medical CRM domains separate and testable.

### Database Design

Core tables:

- `users`: login identity, profile, status, password hash.
- `roles`, `permissions`, `role_permissions`, `user_roles`.
- `sessions` / `refresh_tokens`.
- `hospitals`, `user_hospitals`.
- `departments`, `specializations`.
- `staff_profiles`, `doctor_profiles`, `doctor_degrees`, `doctor_specializations`, `doctor_availability`.
- `patients`, `patient_documents`.
- `appointments`.
- `encounters` for OPD/IPD/emergency clinical context.
- `medical_records`.
- `prescriptions`, `prescription_items`.
- `lab_tests`, `lab_orders`, `lab_order_items`, `lab_results`.
- `beds`, `bed_assignments`, `ipd_admissions`, `ipd_entries`.
- `medicines`, `medicine_batches`, `medicine_stock_transactions`, `taxes`, `medicine_batch_taxes`.
- `invoices`, `invoice_items`, `payments`, `refunds`.
- `insurance_policies`, `insurance_claims`.
- `files`.
- `notifications`.
- `audit_logs`, `activity_logs`.
- `common_masters`.

All tenant-owned tables must include `hospital_id`, `created_at`, `updated_at`, and where appropriate `deleted_at` for soft deletes. Index all foreign keys, search fields, status/date fields, and tenant filters.

Text ER diagram:

```
users --< user_roles >-- roles --< role_permissions >-- permissions
users --< user_hospitals >-- hospitals
hospitals --< departments --< specializations
hospitals --< patients --< patient_documents
hospitals --< doctor_profiles --< doctor_degrees
doctor_profiles --< doctor_specializations >-- specializations
doctor_profiles --< doctor_availability
patients --< appointments >-- doctor_profiles
appointments --< encounters
patients --< encounters >-- doctor_profiles
encounters --< medical_records
encounters --< prescriptions --< prescription_items >-- medicines
hospitals --< lab_tests
encounters --< lab_orders --< lab_order_items >-- lab_tests
lab_order_items --< lab_results
hospitals --< beds --< bed_assignments
patients --< ipd_admissions --< ipd_entries
hospitals --< medicines --< medicine_batches --< medicine_stock_transactions
medicine_batches --< medicine_batch_taxes >-- taxes
patients --< invoices --< invoice_items
invoices --< payments
patients --< insurance_policies --< insurance_claims
files attach to patients, encounters, lab_results, prescriptions, invoices
users --< audit_logs
users --< notifications
```

### API Design

Use versioned REST under `/hms/api/v1`. For frontend compatibility, either expose aliases for current paths or update `src/services/api.ts`.

Common response:

```
{ "success": true, "message": "...", "data": {}, "meta": {} }
```

Common errors:

- 400 validation error
- 401 unauthenticated
- 403 forbidden
- 404 not found
- 409 conflict
- 422 business rule failure
- 429 rate limited
- 500 server error

Core endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/verify-email`
- `GET /hospitals`
- `GET /user-hospitals/:username/hospitals`
- `GET/POST/PATCH/DELETE /patients`
- `POST /patients/search`
- `GET /patients/:id`
- `GET/POST/PATCH/DELETE /doctors`
- `POST /doctor/search`
- `GET /doctor/stats/:hospitalId`
- `GET/POST/PATCH/DELETE /departments`
- `POST /department/search`
- `GET /department/by-hospital/:hospitalId`
- `GET/POST/PATCH/DELETE /specializations`
- `GET/POST/PATCH/DELETE /appointments`
- `POST /appointment/search`
- `PATCH /appointments/:id/cancel`
- `GET /appointment/search/:hospitalId/:date/count`
- `GET /appointment/search/:hospitalId/:date/:status/count`
- `GET /appointment/search/:hospitalId/:year/:month/status/count`
- `GET/POST/PATCH/DELETE /medical-records`
- `GET/POST/PATCH/DELETE /prescriptions`
- `GET/POST/PATCH/DELETE /lab-tests`
- `GET/POST/PATCH /lab-orders`
- `POST /lab-results`
- `GET/POST/PATCH/DELETE /beds`
- `POST /ipd/admissions`
- `PATCH /ipd/admissions/:id/discharge`
- `GET/POST /ipd/admissions/:id/entries`
- `GET/POST/PATCH/DELETE /medicine`
- `POST /medicine/search`
- `POST /medicine/:id/batches`
- `POST /medicine/stock-transactions`
- `GET/POST/PATCH/DELETE /invoices`
- `POST /invoices/:id/payments`
- `GET /reports/dashboard`
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `POST /files`
- `GET /files/:id`
- `GET /commons/fetch-by-types/:type`
- `GET /tax/active`
- `GET /audit-logs`

Pagination/filtering/searching:

- `page`, `size`, `sortBy`, `sortDir`, `search`
- module filters such as `hospitalId`, `status`, `doctorId`, `patientId`, `dateFrom`, `dateTo`.

### Authentication and Authorization

- Passwords hashed using Argon2id or bcrypt with strong cost.
- Access JWT: short lived, 10-15 minutes.
- Refresh token: opaque, rotated, stored hashed in DB, revocable.
- Logout revokes current refresh token/session.
- RBAC: permissions checked by middleware, not only roles in UI.
- Tenant guard: every request must verify user access to `hospitalId`.
- Optional future OIDC/Keycloak integration can be supported through a provider abstraction.

Suggested roles:

- `SUPER_ADMIN`
- `HOSPITAL_ADMIN`
- `DOCTOR`
- `NURSE`
- `RECEPTIONIST`
- `LAB_STAFF`
- `PHARMACIST`
- `BILLING_STAFF`
- `PATIENT`

### Data Flow

Frontend calls Axios service -> Express route -> auth middleware -> hospital access middleware -> validator -> controller -> service -> repository -> PostgreSQL transaction -> response mapper -> JSON response.

Major module examples:

- Patient registration: validate patient + documents -> duplicate checks -> create patient and documents in transaction -> audit log.
- Appointment booking: validate patient/doctor/hospital -> check doctor availability and slot conflict -> create appointment -> schedule reminder.
- IPD admission: validate patient, doctor, bed -> ensure bed available -> create admission and bed assignment in transaction.
- Billing: collect billable services -> calculate locked tax/discount -> create invoice -> payment updates balance/status.
- Medicine dispensing: validate prescription/invoice context -> reduce batch stock through stock transaction -> low-stock notification.

### Security

- HTTPS in production.
- Helmet security headers.
- Strict CORS allowlist.
- Rate limits on auth and write endpoints.
- Input validation with Zod/Joi.
- SQL injection protection through parameterized ORM/query builder.
- XSS prevention by output escaping and sanitizing rich text.
- CSRF protection if cookies are used; if using Authorization header only, enforce CORS and token strategy.
- Secrets only through environment/secret manager.
- PHI audit logs for read/write/export actions.
- Field-level access where needed for sensitive clinical and billing data.
- File malware scanning and content-type validation.

### File Management

- Store files in S3-compatible object storage or private disk in development.
- DB `files` table stores owner, module, mime, size, checksum, storage key, visibility, uploaded_by.
- Private signed URLs for download.
- Allowed file types: PDF, JPG/PNG, DOCX where needed.
- Max size and virus scanning.
- Attachments supported for patient documents, lab reports, prescriptions, invoices, and discharge summaries.

### Notifications

- In-app notifications persisted in DB.
- Email provider abstraction for transactional messages.
- SMS provider abstraction for appointment reminders and urgent alerts.
- BullMQ workers schedule reminders, stock alerts, test completion notices, unpaid invoice alerts.

### Scalability

- 100 users: single Node instance, PostgreSQL, daily backups.
- 1,000 users: connection pooling, Redis cache, workers separated.
- 10,000 users: horizontal API replicas, read replicas for reports, queue-backed notifications.
- 100,000 users: multi-tenant sharding or partitioning by hospital, CDN for files, dedicated analytics pipeline, observability stack.

## Phase 3 - Gap Analysis

### Missing APIs

- Production auth lifecycle: registration, refresh, password reset, email verification.
- RBAC and permissions.
- Dashboard aggregate APIs.
- ICU/non-ICU bed CRUD and assignment APIs.
- IPD admission and entry APIs.
- Lab test/order/result APIs.
- Billing/invoice/payment/refund APIs.
- Prescription APIs.
- Insurance APIs.
- Notification APIs.
- Global search API.
- File upload/download APIs.
- Reports APIs.
- Staff CRUD APIs.
- Audit/activity log APIs.
- Settings/profile APIs.

### Missing Models and Tables

Missing production models include users, roles, permissions, refresh tokens, hospitals, user-hospital membership, doctor schedules, encounters, prescriptions, lab orders/results, bed assignments, admissions, invoice/payment/refund entities, insurance, files, notifications, reports, and audit logs.

### Missing Validations and Business Logic

- Multi-hospital authorization.
- Unique constraints for patient documents, doctor licenses, invoice numbers, medicine batches.
- Appointment conflict checks.
- Bed availability and admission/discharge constraints.
- Batch expiry and stock movement checks.
- Immutable financial/clinical record policies.
- Payment status transitions.
- Notification preference and delivery rules.

### Clarifications Required

- PostgreSQL or MySQL preference.
- Whether Keycloak/OIDC is required or local JWT auth is preferred.
- Exact hospital tenant model: one user can access multiple hospitals; need role per hospital?
- Patient self-service portal required now or later?
- Billing jurisdiction/tax rules beyond current SGST/CGST/IGST/service tax.
- Payment gateway and SMS/email providers.
- File storage target.
- Required compliance regime: HIPAA-like, India DPDP, internal only, etc.

## Phase 4 - Implementation Roadmap

### Milestone 1 - Backend Foundation

Complexity: Medium. Dependencies: database choice, environment setup.

Deliver:

- Express TypeScript backend scaffold.
- Config/env validation.
- PostgreSQL connection and migrations.
- Error handling, logging, request IDs.
- OpenAPI skeleton.
- Health endpoint.

### Milestone 2 - Auth, Users, Hospitals, RBAC

Complexity: High. Dependencies: role model and token strategy.

Deliver:

- Users, roles, permissions, sessions.
- Login, refresh, logout, me, password reset.
- Hospital membership.
- Tenant guard and permission middleware.

### Milestone 3 - Masters, Departments, Doctors

Complexity: Medium.

Deliver:

- Common masters, taxes.
- Departments/specializations.
- Doctor profiles, degrees, availability, stats.
- Compatibility with current doctor UI.

### Milestone 4 - Patients and Documents

Complexity: Medium.

Deliver:

- Patient CRUD/search.
- Patient document validation.
- Duplicate checks.
- File-ready document model.
- Current patient list/form integration.

### Milestone 5 - Appointments and Calendar

Complexity: Medium-High.

Deliver:

- Appointment CRUD/search/counts.
- Slot conflict validation.
- Status lifecycle.
- Reminder job hooks.

### Milestone 6 - Clinical Records, Prescriptions, Lab

Complexity: High.

Deliver:

- Encounters.
- Medical records.
- Prescriptions and items.
- Lab tests, orders, results.
- Attachments.

### Milestone 7 - Beds and IPD

Complexity: High.

Deliver:

- ICU/non-ICU beds.
- Bed assignment.
- IPD admission/discharge.
- Daily entries.

### Milestone 8 - Pharmacy Inventory

Complexity: High.

Deliver:

- Medicines, batches, taxes.
- Stock ledger.
- Low-stock/expiry alerts.
- Dispensing hooks.

### Milestone 9 - Billing, Payments, Insurance

Complexity: High.

Deliver:

- Invoices, items, tax snapshots, discounts.
- Payments/refunds.
- Insurance policy and claim basics.
- Printable invoice data.

### Milestone 10 - Notifications, Search, Reports, Audit

Complexity: Medium-High.

Deliver:

- In-app notifications.
- Email/SMS workers.
- Global search.
- Dashboard/report APIs.
- Audit and activity logs.

### Milestone 11 - Testing, Security, Deployment

Complexity: High.

Deliver:

- Unit and integration tests.
- Seed data.
- API docs.
- Docker compose.
- CI-ready scripts.
- Production hardening checklist.
