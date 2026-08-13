# Implementation Specification Document

Medical CRM / Hospital Management System Backend

Document status: Review Required  
Depends on: `ENTERPRISE_BACKEND_DESIGN_DOCUMENT.md`  
Implementation status: Not Started

## 1. Purpose

This Implementation Specification Document converts the approved Backend Design Document into a build-ready specification for the production backend. It defines exact implementation conventions, module order, folder structure, migration strategy, API behavior, validation rules, business services, test requirements, and acceptance criteria.

No backend code should be written until this ISD is reviewed and approved.

## 2. Implementation Scope

### 2.1 In Scope

- Node.js + Express.js + TypeScript backend.
- PostgreSQL relational database.
- JWT authentication and rotating refresh tokens.
- Hospital-scoped multi-tenant authorization.
- RBAC permissions.
- Production-compatible APIs for existing frontend routes.
- Database migrations and seed data.
- Validation, logging, error handling, audit logging.
- Core modules from the frontend:
  - Auth
  - Users/RBAC
  - Hospitals
  - Masters/taxes
  - Patients/documents
  - Doctors/departments/specializations
  - Appointments
  - Medical records
  - Medicines/pharmacy
  - Beds/IPD
  - Lab tests/orders/results
  - Billing/payments
  - Notifications
  - Reports/dashboard
  - Files
  - Audit/activity logs

### 2.2 Out of Scope Until Explicitly Approved

- External payment gateway integration.
- External insurance claim submission.
- Full patient portal.
- Keycloak/OIDC migration.
- Production SMS/email provider credentials.
- AI/ML diagnostics or clinical decision automation.

## 3. Engineering Standards

### 3.1 Language and Runtime

- TypeScript strict mode enabled.
- Node.js 20 or newer.
- Express.js.
- PostgreSQL 15 or newer.
- Prisma recommended for migrations and query layer unless changed during approval.

### 3.2 Code Style

- One module per domain.
- Controllers must not contain business logic.
- Services own business rules and transactions.
- Repositories own persistence.
- DTO mappers isolate database structure from frontend response shape.
- Zod schemas validate all request params, query strings, and bodies.
- All date/time values returned in ISO 8601 unless frontend contract requires `DATE` or `TIME` strings.

### 3.3 API Compatibility Rule

The backend must support current frontend routes under `/hms/api` while also allowing future `/hms/api/v1`.

Compatibility fields that must be preserved:

- `data.token` for login, with `data.accessToken` also returned.
- `patientDTO`
- `patientDocumentDTO`
- `departmentDTO`
- `specializationDTO`
- `nameSpecilization` typo, plus corrected `nameSpecialization`
- Pagination fields: `content`, `page`, `pageNumber`, `size`, `pageSize`, `totalElements`, `totalPages`, `first`, `last`, `hasNext`, `hasPrevious`

## 4. Repository Layout

Target backend folder:

```text
backend/
  package.json
  tsconfig.json
  .env.example
  prisma/
    schema.prisma
    migrations/
    seed.ts
  src/
    server.ts
    app.ts
    config/
      env.ts
      logger.ts
      cors.ts
      security.ts
    db/
      prisma.ts
      transaction.ts
    common/
      constants/
      errors/
      middleware/
      pagination/
      response/
      types/
      utils/
      validators/
    modules/
      auth/
      users/
      hospitals/
      masters/
      departments/
      doctors/
      patients/
      appointments/
      encounters/
      medical-records/
      prescriptions/
      pharmacy/
      lab/
      beds/
      ipd/
      billing/
      insurance/
      files/
      notifications/
      reports/
      search/
      audit/
    jobs/
      queues.ts
      workers/
      schedulers/
    docs/
      openapi.yaml
    tests/
      setup.ts
      factories/
      integration/
      unit/
```

Each module:

```text
module/
  module.routes.ts
  module.controller.ts
  module.service.ts
  module.repository.ts
  module.validators.ts
  module.mapper.ts
  module.policy.ts
  module.types.ts
  module.test.ts
```

## 5. Configuration Specification

### 5.1 Required Environment Variables

```text
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://user:pass@localhost:5432/hms
JWT_ACCESS_SECRET=change-me
JWT_REFRESH_SECRET=change-me
ACCESS_TOKEN_TTL_SECONDS=900
REFRESH_TOKEN_TTL_DAYS=30
CORS_ORIGINS=http://localhost:5173
LOG_LEVEL=info
FILE_STORAGE_DRIVER=local
LOCAL_FILE_STORAGE_PATH=./storage
REDIS_URL=redis://localhost:6379
```

### 5.2 Config Rules

- Validate environment on startup.
- Fail fast if required variables are missing.
- Never log secrets.
- Use separate `.env.example`, `.env.development`, `.env.test`, and deployment secrets.

## 6. Middleware Specification

Middleware order:

1. `requestIdMiddleware`
2. `securityHeadersMiddleware`
3. `corsMiddleware`
4. `jsonBodyParser`
5. `rateLimitMiddleware`
6. `accessLogMiddleware`
7. Routes
8. `notFoundMiddleware`
9. `errorHandler`

Protected route middleware order:

1. `authMiddleware`
2. `hospitalContextMiddleware`
3. `permissionMiddleware`
4. `validateRequestMiddleware`
5. Controller

### 6.1 Auth Middleware

Responsibilities:

- Parse `Authorization: Bearer <token>`.
- Verify access JWT.
- Load user id, username, roles, permissions.
- Reject inactive or locked users.

Failure:

- Missing token: 401 `AUTH_REQUIRED`
- Invalid/expired token: 401 `TOKEN_INVALID`
- Inactive user: 403 `USER_INACTIVE`

### 6.2 Hospital Context Middleware

Accepted hospital identifiers:

- `X-Hospital-Id`
- `hospitalId` body/query field
- `hospitalCode` body/query field

Responsibilities:

- Resolve hospital code to internal hospital UUID.
- Verify user membership unless role is `SUPER_ADMIN`.
- Attach `req.context.hospital`.

Failure:

- Missing hospital for tenant endpoint: 400 `HOSPITAL_REQUIRED`
- No access: 403 `HOSPITAL_ACCESS_DENIED`

### 6.3 Permission Middleware

Responsibilities:

- Require route-level permission codes.
- Support ownership policies for self-service routes.

Failure:

- Missing permission: 403 `PERMISSION_DENIED`

## 7. Error and Response Specification

### 7.1 Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### 7.2 Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "field": "phone",
        "message": "Phone is required"
      }
    ]
  },
  "requestId": "uuid"
}
```

### 7.3 Error Classes

- `AppError`
- `ValidationError`
- `AuthenticationError`
- `AuthorizationError`
- `NotFoundError`
- `ConflictError`
- `BusinessRuleError`
- `RateLimitError`

## 8. Database Implementation Specification

### 8.1 Migration Order

1. Auth base: users, roles, permissions, role_permissions.
2. Hospitals and memberships: hospitals, user_hospitals, user_hospital_roles.
3. Masters: common_masters, taxes.
4. Organization: departments, specializations, staff_profiles.
5. Doctors: doctor_profiles, doctor_degrees, doctor_specializations, doctor_availability, doctor_leave.
6. Patients: patients, patient_documents.
7. Appointments and encounters.
8. Medical records and prescriptions.
9. Lab tests/orders/results.
10. Beds/IPD.
11. Pharmacy.
12. Billing/payments/insurance.
13. Files.
14. Notifications.
15. Audit/activity logs.
16. Reports/materialized views if needed.

### 8.2 Transaction Requirements

Must use transactions for:

- Login refresh token rotation.
- Patient + documents create/update.
- Doctor + degrees + specializations create/update.
- Appointment create/update with slot conflict check.
- IPD admission + bed assignment + bed status update.
- Bed transfer.
- Medical record lock/amendment.
- Lab order + items.
- Lab result verification.
- Medicine stock transactions.
- Invoice create/finalize.
- Payment/refund.

### 8.3 Soft Delete Rules

Soft delete with `deleted_at`:

- Users
- Hospitals
- Departments
- Specializations
- Doctors
- Patients
- Medicines
- Lab tests
- Beds

Never soft delete:

- Audit logs
- Activity logs
- Payments
- Stock transactions
- Finalized invoices
- Locked medical records

## 9. Seed Data Specification

Initial seed data:

- Roles:
  - `SUPER_ADMIN`
  - `HOSPITAL_ADMIN`
  - `DOCTOR`
  - `NURSE`
  - `RECEPTIONIST`
  - `LAB_STAFF`
  - `PHARMACIST`
  - `BILLING_STAFF`
  - `ACCOUNTANT`
  - `PATIENT`
  - `AUDITOR`
- Permissions for every module/action.
- Global masters:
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
- Taxes:
  - SGST 9%
  - CGST 9%
  - IGST 18%
  - SERVICE 5%
- Demo hospital:
  - `HOSP1`
- Demo admin:
  - username `admin`
  - password only in development seed

## 10. Module Implementation Specifications

### 10.1 Auth Module

Files:

```text
modules/auth/auth.routes.ts
modules/auth/auth.controller.ts
modules/auth/auth.service.ts
modules/auth/auth.repository.ts
modules/auth/auth.validators.ts
modules/auth/token.service.ts
modules/auth/password.service.ts
```

Endpoints:

- `POST /hms/api/auth/login`
- `GET /hms/api/auth/me`
- `POST /hms/api/auth/refresh`
- `POST /hms/api/auth/logout`
- `POST /hms/api/auth/forgot-password`
- `POST /hms/api/auth/reset-password`

Implementation:

- Hash passwords with Argon2id or bcrypt.
- Access JWT contains user id, username, session id.
- Refresh token is opaque and stored hashed.
- Login resets failed login count.
- Failed login increments failed login count.
- Lock account after configured failed attempts.

Acceptance criteria:

- Current frontend login works.
- `localStorage.authToken` can authenticate all protected API calls.
- `/auth/me` returns `data.user`.
- Logout revokes refresh token and returns success.

### 10.2 Users and RBAC Module

Endpoints:

- `GET /users`
- `POST /users`
- `GET /users/{id}`
- `PATCH /users/{id}`
- `DELETE /users/{id}`
- `GET /roles`
- `GET /permissions`
- `PUT /users/{id}/hospital-roles`

Implementation:

- Enforce roles per hospital.
- Cache permissions by user/session in Redis when available.
- Invalidate permission cache on role changes.

Acceptance criteria:

- Hospital admin cannot assign roles outside own hospital.
- Cross-hospital data access is blocked.

### 10.3 Hospitals Module

Endpoints:

- `GET /user-hospitals/{username}/hospitals`
- `GET /hospitals`
- `POST /hospital`
- `GET /hospitals/{id}`
- `PATCH /hospitals/{id}`

Mapper for current frontend:

```json
{
  "id": "membership-id",
  "userId": "user-id",
  "hospitalId": "HOSP1",
  "hospitalName": "City General Hospital",
  "employeeId": "EMP001"
}
```

Acceptance criteria:

- Header hospital selector receives array or `data` array.
- Changing hospital causes hospital-scoped lists to refresh successfully.

### 10.4 Masters and Taxes Module

Endpoints:

- `GET /commons/fetch-by-types/{type}`
- `POST /commons/fetch-by-types/{type}`
- `GET /tax/active`
- `POST /tax`
- `PATCH /tax/{id}`

Implementation:

- Return current frontend format for commons.
- Cache active masters by hospital/type.
- Cache active taxes.

Acceptance criteria:

- Patient form loads gender/document/blood type options.
- Medicine form loads medicine categories and taxes.

### 10.5 Patients Module

Endpoints:

- `POST /patients/search`
- `GET /patients/fetch-by-id/{id}`
- `POST /patients/register`
- `PUT /patients/{id}`
- `DELETE /patients/{id}`

Validation:

- `firstName`: required, 1-100 chars.
- `lastName`: required, 1-100 chars.
- `phone`: required, normalized, 10-15 digits.
- `email`: optional valid email.
- `dateOfBirth`: required, not future.
- `genderCode`: required.
- At least one document required on create.
- PAN regex: `^[A-Z]{5}[0-9]{4}[A-Z]$`
- Aadhaar regex: `^\d{12}$`
- Passport regex: `^[A-Z][0-9]{7}$`

Business logic:

- Generate server patient ID if missing.
- Enforce unique document per hospital.
- Warn or block likely duplicates based on configured policy.
- Store document numbers uppercase/no spaces for validation, but preserve display value if required.

Response mapping:

- Search response must wrap each row as `{ patientDTO, patientDocumentDTO }`.
- Details response must return `{ success, data: { patientDTO, patientDocumentDTO } }`.

Acceptance criteria:

- Patient list loads with pagination.
- Patient details modal opens.
- Patient create/edit invalidates frontend query and shows new data.
- IPD entry route receives valid patient id.

### 10.6 Departments Module

Endpoints:

- `POST /department/search`
- `GET /department/{id}`
- `POST /department`
- `PUT /department/{id}`
- `DELETE /department/{id}`
- `GET /department/by-hospital/{hospitalId}`

Validation:

- `name`: required, unique per hospital.
- `phone`: optional valid phone.
- `headDoctorId`: doctor must belong to same hospital.

Acceptance criteria:

- Department list supports hospital filtering.
- Doctor form can load departments for selected hospital.

### 10.7 Specializations Module

Endpoints:

- `POST /specialization/search`
- `POST /specialization/register`
- `PUT /specialization/{id}`

Response:

```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": "uuid",
        "hospitalId": "HOSP1",
        "speciality": "Cardiology",
        "departmentDTO": {
          "id": "uuid",
          "name": "Cardiology",
          "active": true
        }
      }
    ]
  }
}
```

Acceptance criteria:

- Doctor form can select specializations.
- Doctor list filter by specialization works.

### 10.8 Doctors Module

Endpoints:

- `POST /doctor/search`
- `GET /doctor/{id}`
- `POST /doctor/register`
- `PUT /doctor/update/{id}`
- `GET /doctor/stats/{hospitalId}`

Validation:

- First and last name required.
- Email required and unique per hospital.
- Phone required.
- Department required and active.
- At least one specialization.
- Experience >= 0.
- Consultation charge >= 0.
- At least one degree with license code.

Business logic:

- Create doctor, degrees, and specialization links in one transaction.
- Update replaces degree/specialization sets transactionally.
- Inactive doctors cannot receive new appointments.

Acceptance criteria:

- Doctor infinite list loads.
- Doctor stats load.
- Add/edit doctor form works.
- Doctor DTO includes degrees, department, specializations.

### 10.9 Appointments Module

Endpoints:

- `POST /appointment/search`
- `GET /appointment/{id}`
- `POST /appointment/register`
- `PUT /appointment/update/{id}`
- `PATCH /appointments/{id}/cancel`
- `GET /appointment/search/{hospitalId}/{date}/count`
- `GET /appointment/search/{hospitalId}/{date}/{status}/count`
- `GET /appointment/search/{hospitalId}/{year}/{month}/status/count`

Validation:

- Patient required and same hospital.
- Doctor required and same hospital.
- Appointment date required.
- Appointment time required.
- Reason required.
- Status must be valid.

Business logic:

- Prevent double-booking active doctor slots.
- Optional availability enforcement.
- Cancel requires reason if configured.
- Completion may create or close encounter depending workflow.

Acceptance criteria:

- Appointment list loads by selected hospital.
- Calendar loads appointments by date.
- Dashboard counts can be derived.
- Duplicate slot returns 409 conflict.

### 10.10 Encounters and Medical Records Module

Endpoints:

- `GET /medical-records`
- `POST /medical-records/register`
- `GET /medical-records/{id}`
- `PATCH /medical-records/{id}`
- `POST /medical-records/{id}/lock`
- `POST /medical-records/{id}/amendments`

Validation:

- Patient required.
- Doctor required for clinical diagnosis.
- Diagnosis required.
- Treatment required.
- Record date required.

Business logic:

- Create encounter if no encounter exists and appointment is completed.
- Locked records immutable.
- Amendments create new version.
- Audit all reads and writes.

Acceptance criteria:

- Medical record list displays records.
- Medical record form can use real patients/doctors when frontend is wired.

### 10.11 Prescriptions Module

Endpoints:

- `POST /prescriptions`
- `GET /prescriptions/{id}`
- `GET /patients/{id}/prescriptions`
- `PATCH /prescriptions/{id}`
- `POST /prescriptions/{id}/cancel`
- `POST /prescriptions/{id}/dispense`

Business logic:

- Dispense operation creates pharmacy stock transactions.
- Cannot dispense more than prescribed unless override permission exists.
- Dispensed prescriptions become read-only except notes.

Acceptance criteria:

- Patient details medication tab can be backed by this module.

### 10.12 Pharmacy Module

Endpoints:

- `POST /medicine/search`
- `GET /medicine/{id}`
- `POST /medicine/register`
- `PUT /medicine/update/{id}`
- `POST /medicine/{id}/batches`
- `GET /medicine/{id}/stock-ledger`
- `POST /medicine/stock-transactions`

Validation:

- Medicine name required.
- Batch number required for stock.
- Expiry date required and must be future on purchase.
- Sell price >= 0.
- Quantity > 0 for purchase.

Business logic:

- All quantity changes use ledger transactions.
- Batch tax rates are snapshotted.
- Low stock is computed after every transaction.
- Expired batches cannot be dispensed.

Acceptance criteria:

- Medicine list and edit screens work.
- Batch stock totals are correct.
- Billing can use medicine batches.

### 10.13 Lab Module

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

Validation:

- Test name required.
- Category required.
- Price >= 0.
- Order must include patient and at least one test.

Business logic:

- Completed lab order item requires result.
- Verified result can notify doctor/patient.
- Result attachments use Files module.

Acceptance criteria:

- Medical tests screen can replace mock tests/orders.
- Patient details test tab can show real results.

### 10.14 Beds Module

Endpoints:

- `POST /beds/search`
- `GET /beds/{id}`
- `POST /beds`
- `PUT /beds/{id}`
- `PATCH /beds/{id}/status`

Validation:

- Bed number unique per hospital.
- Bed type required: `icu`, `non_icu`.
- Status valid.
- Daily rate >= 0.

Business logic:

- Occupied status can only be set through assignment unless override permission exists.
- Maintenance/cleaning beds cannot be assigned.

Acceptance criteria:

- ICU and Non-ICU pages can load real beds.
- Status counts are correct.

### 10.15 IPD Module

Endpoints:

- `POST /ipd/admissions`
- `GET /ipd/admissions/{id}`
- `GET /patients/{patientId}/ipd-admissions`
- `PATCH /ipd/admissions/{id}/transfer-bed`
- `PATCH /ipd/admissions/{id}/discharge`
- `GET /ipd/admissions/{id}/entries`
- `POST /ipd/admissions/{id}/entries`

Validation:

- Patient required.
- Primary doctor required.
- Bed required for admission unless configured otherwise.
- Primary diagnosis required.
- Entry description required.
- Entry type valid.

Business logic:

- Admission creates bed assignment and marks bed occupied.
- Discharge releases active bed assignment and marks bed cleaning or available.
- IPD entry can optionally generate billable item.

Acceptance criteria:

- Patient IPD route shows real admission and entries.
- Add IPD entry works by entry type.
- Bed occupancy updates correctly.

### 10.16 Billing Module

Endpoints:

- `POST /invoices/search`
- `GET /invoices/{id}`
- `POST /invoices/preview`
- `POST /invoices`
- `PUT /invoices/{id}`
- `POST /invoices/{id}/finalize`
- `POST /invoices/{id}/cancel`
- `POST /invoices/{id}/payments`
- `GET /patients/{id}/billable-items`

Validation:

- Patient required.
- At least one item.
- Quantity > 0.
- Unit price >= 0.
- Discount >= 0.
- Payment amount > 0.

Business logic:

- Draft invoices can be edited.
- Finalized invoices lock tax and totals.
- Payment updates paid amount, balance, and status.
- Payment idempotency key prevents duplicate payment.
- Medicine invoice items may create stock transactions if configured.

Acceptance criteria:

- Bill list can be backed by invoices.
- Bill entry can create invoice.
- Payment status is accurate.
- Tax totals match frontend calculation within rounding policy.

### 10.17 Files Module

Endpoints:

- `POST /files`
- `GET /files/{id}`
- `DELETE /files/{id}`

Validation:

- Allowed mime types only.
- Max file size enforced.
- Owner type valid.

Business logic:

- Private storage only.
- Check permission and tenant on download.
- Store checksum.
- Future virus scanning hook.

Acceptance criteria:

- Patient documents and lab reports can attach files.

### 10.18 Notifications Module

Endpoints:

- `GET /notifications`
- `PATCH /notifications/{id}/read`
- `PATCH /notifications/read-all`
- `GET /notification-preferences`
- `PUT /notification-preferences`

Business logic:

- Store in-app notification for all events.
- Queue email/SMS only when enabled.
- Read state per user.

Acceptance criteria:

- Header notification dropdown can load real notifications.
- Mark as read updates unread count.

### 10.19 Reports and Dashboard Module

Endpoints:

- `GET /reports/dashboard`
- `GET /reports/revenue`
- `GET /reports/appointments`
- `GET /reports/bed-occupancy`
- `GET /reports/pharmacy-stock`
- `POST /reports/export`

Business logic:

- All reports are hospital-scoped.
- Export jobs run asynchronously.
- Expensive aggregate results cached.

Acceptance criteria:

- Dashboard can stop using mock/static stats.

### 10.20 Audit Module

Endpoints:

- `GET /audit-logs`
- `GET /activity-logs`

Business logic:

- Write audit for create/update/delete and sensitive reads.
- Include actor, hospital, resource, request id, IP, user agent.
- Audit logs are immutable.

Acceptance criteria:

- Admin/auditor can inspect filtered logs.
- Cross-hospital logs hidden.

## 11. Rounding and Money Rules

- Store money as `NUMERIC(12,2)`.
- Store tax rates as `NUMERIC(7,4)`.
- Round line-level tax amounts to 2 decimals.
- Invoice total equals sum of rounded line totals.
- Discount applies before tax unless approved otherwise.
- Preserve invoice item tax snapshots after finalization.

## 12. Search Specification

Use PostgreSQL indexes initially.

Patient search matches:

- patient ID
- first name
- last name
- email
- phone
- document number

Doctor search matches:

- first name
- last name
- email
- phone
- specialization

Global search returns:

```json
{
  "success": true,
  "data": {
    "patients": [],
    "doctors": [],
    "appointments": [],
    "invoices": [],
    "medicines": []
  }
}
```

## 13. Background Job Specification

Queues:

- `notifications`
- `reports`
- `maintenance`
- `email`
- `sms`

Scheduled jobs:

- Appointment reminders every 5 minutes.
- Medicine expiry scan daily.
- Low stock scan daily.
- Invoice overdue scan daily.
- Audit export cleanup daily.

## 14. API Documentation Specification

OpenAPI must be generated/maintained for:

- All endpoints.
- Request schemas.
- Response schemas.
- Error schemas.
- Auth requirements.
- Permission requirements.

Docs route:

- `GET /hms/api/docs`

## 15. Test Specification

### 15.1 Unit Tests

Required coverage:

- Validators.
- Service business rules.
- DTO mappers.
- Permission policies.
- Money/tax calculations.
- Date/time helpers.

### 15.2 Integration Tests

Required scenarios:

- Login, me, logout.
- Refresh token rotation.
- User cannot access another hospital.
- Patient create/search/detail/update.
- Patient duplicate document conflict.
- Doctor create/update with degrees.
- Appointment slot conflict.
- IPD admission occupies bed.
- IPD discharge releases bed.
- Medicine purchase and dispense updates stock.
- Invoice finalization locks totals.
- Payment updates invoice status.
- Lab result verification.
- Notification mark read.

### 15.3 Security Tests

- Missing token returns 401.
- Invalid token returns 401.
- Missing permission returns 403.
- Cross-hospital resource access returns 403 or 404.
- Invalid file type rejected.
- SQL injection-like input handled safely.

## 16. Deployment Specification

### 16.1 Local Development

Expected commands after implementation:

```text
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

### 16.2 Production

Production requirements:

- TLS termination.
- Managed PostgreSQL with backups.
- Redis for cache/queues.
- Object storage for files.
- API replicas behind load balancer.
- Worker process deployed separately.
- Centralized logs and metrics.

### 16.3 Health Checks

Endpoints:

- `GET /health`
- `GET /ready`

`/ready` checks:

- Database connectivity.
- Redis connectivity if enabled.
- File storage connectivity if enabled.

## 17. Rollout Plan

### Phase A: Compatibility MVP

Implement enough backend to replace current API usage:

- Auth
- Hospitals
- Masters/taxes
- Patients
- Departments/specializations
- Doctors
- Medicines
- Appointments
- Medical records

### Phase B: Mock Feature Enablement

Implement:

- Beds
- IPD
- Lab
- Billing
- Notifications
- Dashboard reports

### Phase C: Enterprise Hardening

Implement:

- Files
- Audit logs
- Advanced reports
- Background jobs
- Deployment automation
- Security hardening

## 18. Definition of Done

For each module:

- Database migration exists.
- Seed data exists if needed.
- Routes/controllers/services/repositories implemented.
- Validators implemented.
- Permission checks implemented.
- Tenant checks implemented.
- DTO mapping matches frontend.
- Unit tests pass.
- Integration tests pass.
- OpenAPI updated.
- Error handling verified.
- Audit logging added for sensitive actions.
- Frontend page using the module works against backend.

## 19. Approval Checklist

Before coding, approve:

- ISD module order.
- PostgreSQL + Prisma choice.
- JWT refresh strategy.
- LocalStorage compatibility vs HttpOnly cookie enhancement.
- Compatibility route strategy.
- Seed demo credentials.
- First implementation milestone scope.
- Whether to create backend under `backend/` inside the current project.
