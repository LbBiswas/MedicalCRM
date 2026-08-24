# SPRINT9_DOCTOR_ACCOUNT_PROVISIONING_FRONTEND_INTEGRATION_AND_E2E_FIX_REPORT_v1.0

## 1. Executive Summary

The reported issue was confirmed: the Admin Doctor creation workflow created a DoctorProfile through the legacy profile-only endpoint and did not provision a usable Doctor login account.

The backend governed endpoint `POST /doctor/register-with-account` already exists, is registered, validates the combined Doctor + IAM account payload, hashes the temporary password, creates or links the IAM user, creates/activates hospital membership, assigns the Doctor role, links DoctorProfile to User, and returns a Doctor DTO without plaintext password or password hash.

The minimum governed fix implemented in this activity was frontend integration:

- Added frontend API adapter for `POST /doctor/register-with-account`.
- Updated the Admin Add Doctor form to include a Doctor Login Account section for new doctors only.
- Updated new Doctor creation to call the governed provisioning endpoint.
- Preserved existing Doctor edit behavior on the existing update endpoint.
- Added a focused frontend API test proving the governed endpoint is used.

Live browser UI evidence confirms the new account fields appear in the Add Doctor modal. Full Admin → Doctor provisioning → Doctor login → `/doctor-workspace/me` → Doctor Workspace E2E was not completed because submitting a temporary password through the browser requires explicit action-time confirmation.

## 2. Final Decision

🟡 DOCTOR ACCOUNT PROVISIONING PARTIALLY FIXED — REMAINING BLOCKERS DOCUMENTED

## 3. Reported Manual Testing Issue

Observed issue:

Doctor creation workflow did not result in a usable Doctor login account.

Confirmed root cause:

The Admin Doctor UI called the legacy endpoint:

```text
POST /doctor/register
```

That endpoint creates a DoctorProfile only. It does not create an IAM User, UserHospital membership, Doctor role assignment, or a DoctorProfile/User linkage unless a user ID is already supplied.

## 4. Sources of Truth Reviewed

- `AGENTS.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5D_FRONTEND_FOUNDATION_AND_WORKSPACE_IMPLEMENTATION_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5E_CONSULTATION_EDITOR_FRONTEND_IMPLEMENTATION_REPORT_v1.0.md`
- `backend/src/modules/doctors/doctors.validators.ts`
- `backend/src/modules/doctors/doctors.routes.ts`
- `backend/src/modules/doctors/doctors.controller.ts`
- `backend/src/modules/doctors/doctors.service.ts`
- `backend/src/modules/doctors/doctors.repository.ts`
- `backend/tests/unit/doctors-account-provisioning-service.test.ts`
- `src/services/api.ts`
- `src/components/Doctors/DoctorForm.tsx`
- `src/components/Doctors/DoctorList.tsx`
- `src/app/AppRouter.tsx`

Not found in repository root:

- `docs/ARCHITECTURE_FREEZE_v1.0.md`
- `docs/RELEASE_CHECKPOINT_v1.0.md`
- `docs/TECHNICAL_DEBT.md`
- BDD/ISD/ESAD files matching the requested names

## 5. Baseline

Branch:

```text
release/v1.0.0
```

Git status:

- Dirty before this activity.
- Numerous unrelated modified/untracked Sprint 8 and Sprint 9 files existed before this fix.
- No unrelated files were reverted, reset, or modified intentionally.

Relevant existing baseline:

- Doctor Workspace route guard worked.
- Admin account could log in.
- Admin account was not a Doctor account and was correctly blocked from `/doctor`.
- Admin Add Doctor form existed but had no account provisioning fields.

Validation baseline:

- Frontend typecheck was already blocked by app-wide legacy TypeScript issues in routing/shared/medicine/bills/laboratory areas.
- Existing Phase 5E validation had already documented the same app-wide typecheck condition.

## 6. Root Cause Investigation

| Suspected Cause | Evidence Checked | Result | Confirmed? |
| --- | --- | --- | --- |
| Admin Doctor UI exists | `src/app/AppRouter.tsx`, `src/components/Doctors/DoctorList.tsx`, browser `/doctors` | Doctors UI and Add Doctor modal exist | Yes |
| Existing UI calls legacy endpoint | `DoctorForm.tsx` mutation used `createDoctor`; `api.ts` mapped it to `/doctor/register` | Profile-only endpoint was used | Yes |
| Existing UI calls new provisioning endpoint | `DoctorForm.tsx`, `api.ts` before fix | No call to `/doctor/register-with-account` | Yes, missing |
| Provisioning route registered | `doctors.routes.ts` | `POST /doctor/register-with-account` registered | Yes |
| Endpoint controller connected | `doctors.controller.ts` | Calls `doctorsService.provisionWithAccount` | Yes |
| Frontend payload matches validator | `doctors.validators.ts` vs old form | Old form had no `account` object | No, mismatch |
| Required permissions available | `doctors.service.ts`, `rbac.constants.ts`, `seed.ts` | Requires `doctors.create`, `users.create`, `users.roles.manage`; seeded super admin receives all permissions | Yes |
| Doctor role resolves | `doctors.repository.ts` | Looks up `ROLE_CODES.DOCTOR` inside transaction | Yes, if role seed exists |
| User creation succeeds | `doctors.repository.ts`, backend unit tests | Transaction creates User in create mode | Covered by unit test |
| Password is hashed | `doctors.service.ts`, backend unit tests | Password is hashed before repository command | Yes |
| UserHospital is created | `doctors.repository.ts` | Upsert inside transaction | Yes |
| UserHospitalRole is created | `doctors.repository.ts` | Upsert Doctor role inside transaction | Yes |
| DoctorProfile links to User | `doctors.repository.ts` | DoctorProfile create connects `user.id` | Yes |
| Admin success response usable | `doctors.controller.ts`, service mapper | Returns mapped Doctor DTO, no credential fields | Yes |
| Doctor login succeeds | Browser E2E | Not submitted pending confirmation to transmit temporary password | Not completed |
| Doctor identity resolves | `/doctor-workspace/me` | Backend route exists; live doctor login not completed | Not completed |

Actual root cause:

Frontend integration missing. The Add Doctor form used the legacy DoctorProfile-only workflow and never called the governed account provisioning endpoint.

## 7. Existing Workflow Before Fix

Before fix:

```text
Admin
  -> Doctors
  -> Add Doctor
  -> DoctorForm
  -> createDoctor(payload)
  -> POST /doctor/register
  -> DoctorProfile created
  -> No IAM User created
  -> No Doctor login account
  -> /doctor-workspace/me cannot resolve for that doctor
```

The workflow successfully created doctors for administrative listing, but it did not satisfy Doctor Portal login readiness.

## 8. Fix Implemented

Frontend integration fix:

- Added `createDoctorWithAccount(payload)` in `src/services/api.ts`.
- Added typed `DoctorProvisionWithAccountPayload`.
- Updated Add Doctor mutation in `DoctorForm.tsx` to call `createDoctorWithAccount`.
- Added account section for new doctor creation:
  - Login Username
  - Employee ID
  - Temporary Password
- Derived backend-supported account fields from the Doctor form:
  - `email`
  - `phone`
  - `fullName`
- Preserved profile update behavior:
  - Existing doctor edit still calls `updateDoctor`.

Backend changes:

- None required.

## 9. Final Provisioning Workflow

After fix:

```text
Admin
  -> Doctors
  -> Add Doctor
  -> Doctor profile fields
  -> Doctor Login Account fields
  -> POST /doctor/register-with-account
  -> Backend validates doctor + account payload
  -> Backend hashes temporary password
  -> Transaction creates IAM User
  -> Transaction creates/activates UserHospital membership
  -> Transaction assigns Doctor role
  -> Transaction creates DoctorProfile linked to User
  -> Success returns Doctor DTO
```

## 10. Credential Handling

Actual behavior:

- Admin enters a temporary password at creation time.
- Frontend sends the password only as part of the immediate provisioning request.
- Frontend does not persist password to localStorage or sessionStorage.
- Frontend does not log the password.
- Backend hashes the password before repository persistence.
- Backend unit test confirms password and password hash are not returned in the Doctor response.

Not claimed:

- Forced first-login password change is not claimed because no persisted first-login enforcement state was verified in this activity.

## 11. Atomicity and Data Integrity

Backend repository evidence:

- `DoctorsRepository.provisionWithAccount` runs inside one Prisma transaction.
- User, UserHospital, UserHospitalRole, and DoctorProfile are created/linked in that transaction.
- Duplicate active doctor profile for the same user/hospital is rejected.
- Doctor role missing is treated as business rule failure.

Backend test evidence:

```text
PASS tests/unit/doctors-account-provisioning-service.test.ts
Tests: 6 passed
```

## 12. Browser E2E Results

| Scenario | Result | Evidence | Notes |
| --- | --- | --- | --- |
| A - New Doctor Provisioning | Blocked before submit | Browser shows new Doctor Login Account fields in Add Doctor modal | Submitting temporary password requires explicit action-time confirmation |
| B - Invalid Provisioning | Not completed | N/A | Requires browser form submit; deferred with same confirmation blocker |
| C - Atomic Failure Safety | Not completed in browser | Backend unit tests cover permission, duplicate, role configuration failures | No destructive browser failure scenario executed |
| D - Doctor Login | Not completed | N/A | Requires created test doctor credentials |
| E - Doctor Identity | Not completed | `/doctor-workspace/me` route exists and non-doctor admin is blocked | Doctor credential E2E pending |
| F - Workspace Authorization | Partially verified | Admin/non-doctor route guard displays “Doctor workspace unavailable” | Positive doctor authorization pending |

Browser evidence captured:

- Add Doctor modal opened at `http://localhost:5173/doctors`.
- Doctor Login Account section displayed with Login Username, Employee ID, Temporary Password.
- Admin/non-doctor access to `/doctor` remains correctly denied.

## 13. Doctor Login and Identity Results

Negative comparison:

- Development Admin can log in.
- Development Admin is not assigned Doctor role/profile.
- `/doctor` and `/doctor/appointments/:appointmentNumber/consultation` display:

```text
Doctor workspace unavailable
Your account is not assigned to the Doctor role for the active hospital.
```

Positive Doctor login:

- Pending because the browser submission of temporary password was not performed without confirmation.

## 14. Security Verification

Verified:

- Admin provisioning endpoint requires `doctors.create`, `users.create`, and `users.roles.manage`.
- Seeded Development Admin is Super Admin and receives all seeded permissions.
- Temporary password is not persisted in browser storage by this implementation.
- Backend hashes password before repository persistence.
- Backend unit test confirms no password/passwordHash exposure in response.
- Non-doctor route guard blocks Doctor Workspace access.

Not completed:

- Positive Doctor login and `/doctor-workspace/me` runtime proof pending test account provisioning submission.

## 15. Tests Added / Updated

Added:

- `src/services/__tests__/doctor-provisioning-api.test.ts`

Existing backend test run:

- `backend/tests/unit/doctors-account-provisioning-service.test.ts`

## 16. Validation Results

Frontend focused test:

```text
npm run test -- src/services/__tests__/doctor-provisioning-api.test.ts

Test Files  1 passed (1)
Tests       1 passed (1)
```

Backend focused test:

```text
cd backend
npm test -- tests/unit/doctors-account-provisioning-service.test.ts

Test Suites  1 passed
Tests        6 passed
```

Frontend lint:

```text
npm run lint

0 errors, 6 warnings
```

Warnings are existing backend unused eslint-disable warnings in laboratory/radiology files.

Frontend build:

```text
npm run build

Built successfully.
```

Frontend typecheck:

```text
npm run typecheck

Failed due existing app-wide legacy TypeScript issues.
```

No new Doctor provisioning-specific typecheck error was identified beyond the already-known app-wide typecheck debt. The first reported `DoctorForm` type incompatibility in `AppRouter.tsx` existed as part of the legacy typecheck baseline and relates to `DoctorDto` versus legacy `Doctor` degree shape.

## 17. Files Added

- `src/services/__tests__/doctor-provisioning-api.test.ts`
- `SPRINT9_DOCTOR_ACCOUNT_PROVISIONING_FRONTEND_INTEGRATION_AND_E2E_FIX_REPORT_v1.0.md`

## 18. Files Modified

- `src/services/api.ts`
- `src/components/Doctors/DoctorForm.tsx`

## 19. Explicit Non-Changes

No changes were made to:

- Backend routes
- Backend controllers
- Backend services
- Backend repositories
- Backend validators
- Prisma schema
- Migrations
- Swagger/OpenAPI
- Doctor Workspace consultation editor
- Prescriptions
- Billing
- Laboratory
- Radiology
- Pharmacy
- Authentication architecture
- RBAC architecture

## 20. Known Limitations / Blockers

- Full browser E2E is pending explicit confirmation to submit a temporary password through the browser.
- Link-existing-user mode is supported by backend but not exposed in UI because no safe existing-user discovery/selection UI/API was verified.
- First-login forced password change was not implemented or claimed.
- App-wide TypeScript typecheck remains blocked by unrelated legacy issues.

## 21. Technical Debt Impact

No new technical debt was intentionally introduced.

Existing debt carried forward:

- Legacy app-wide TypeScript failures.
- Doctor form still carries legacy `Doctor`/`DoctorDto` mixed typing in route wrapper.
- Future UI may need a governed existing-user link selector.
- Future password activation or first-login workflow requires explicit backend state/governance.

## 22. Recommended Next Authorized Step

After user confirms browser password submission, complete:

```text
Admin -> Create Doctor with Account -> Doctor Login -> /doctor-workspace/me -> /doctor
```

If that passes, return to:

`SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5F_PRESCRIPTION_FRONTEND_IMPLEMENTATION_v1.0`

Do not begin Phase 5F automatically.

## 23. Final Decision

🟡 DOCTOR ACCOUNT PROVISIONING PARTIALLY FIXED — REMAINING BLOCKERS DOCUMENTED
