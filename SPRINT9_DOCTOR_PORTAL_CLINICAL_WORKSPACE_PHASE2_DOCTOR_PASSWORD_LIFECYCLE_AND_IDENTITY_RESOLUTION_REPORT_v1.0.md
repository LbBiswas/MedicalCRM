# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE2_DOCTOR_PASSWORD_LIFECYCLE_AND_IDENTITY_RESOLUTION_REPORT_v1.0

## 1. Executive Summary

Sprint 9 Phase 2 implemented the secure Doctor Identity Resolution foundation and revalidated the Doctor password lifecycle against the existing IAM architecture.

The current repository already provides the approved minimum password lifecycle through the shared IAM `/auth/change-password` and `/auth/reset-password` flows. No Doctor-specific authentication system was created.

Final decision: 🟢 SPRINT9 PHASE2 COMPLETE — READY FOR NEXT AUTHORIZED PHASE

## 2. Scope

Implemented:

- Reusable server-side Doctor Identity Resolver.
- Exact active DoctorProfile resolution by authenticated user and active hospital.
- Fail-closed behavior for no profile and ambiguous multiple active profiles.
- Doctor self-context endpoint: `GET /doctor-workspace/me`.
- OpenAPI documentation for the new self-context endpoint.
- Focused password lifecycle tests validating existing IAM behavior.
- Focused Doctor identity resolution tests.

Deferred:

- Mandatory first-login password-change state.
- Doctor Portal UI.
- Doctor-to-patient authorization.
- My Appointments.
- My Patients.
- Consultation, diagnosis, prescription, and patient history workflows.
- Browser E2E certification.

Intentionally not implemented:

- New password storage columns.
- New Prisma migration.
- New RBAC model.
- Doctor-specific login route.
- Frontend password-change screen.

## 3. Inputs Reviewed

Reviewed:

- `AGENTS.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `backend/prisma/schema.prisma`
- `backend/src/modules/auth/auth.service.ts`
- `backend/src/modules/auth/auth.repository.ts`
- `backend/src/modules/auth/auth.validators.ts`
- `backend/src/modules/auth/password.service.ts`
- `backend/src/middleware/auth.middleware.ts`
- `backend/src/middleware/tenant.middleware.ts`
- `backend/src/middleware/permission.middleware.ts`
- `backend/src/modules/doctors/doctors.repository.ts`
- `backend/src/modules/doctors/doctors.service.ts`
- `backend/src/modules/doctors/doctors.controller.ts`
- `backend/src/modules/doctors/doctors.routes.ts`
- Existing backend unit and integration tests.

## 4. Repository Baseline

Branch: `release/v1.0.0`

Pre-existing git state:

- The worktree was already dirty before Phase 2.
- Existing dirty areas included Sprint 8 billing/laboratory/frontend files, Phase 1 doctor provisioning files, generated reports, QA evidence, and `tsconfig.app.tsbuildinfo`.
- Phase 2 did not revert or overwrite unrelated changes.

Relevant baseline validation:

- Phase 1 doctor account provisioning implementation was present.
- Existing IAM password lifecycle was present.
- Existing tenant middleware resolves active hospital context before doctor routes execute.

## 5. Phase 1 Revalidation

StaffProfile relationship finding:

- `StaffProfile` exists and has `@@unique([hospitalId, userId])`.
- `DoctorProfile` independently links to `User` through optional `userId`.
- The approved Sprint 9 plan states StaffProfile is reused/optional and that DoctorProfile can link directly to User unless hospital HR governance requires StaffProfile.
- Phase 1 Doctor provisioning is therefore not blocked by absence of StaffProfile creation.

Finding classification: not required by current approved Sprint 9 architecture.

## 6. Password Lifecycle Decision Implemented

Implemented decision:

- Reuse existing IAM password lifecycle.
- Doctors authenticate through the shared IAM login flow.
- Doctors change their own passwords through `/auth/change-password`.
- Admin reset remains through existing privileged `/auth/reset-password`.
- No parallel Doctor password module was introduced.

## 7. Initial Credential / First Login Behavior

Actual implemented flow:

- Phase 1 creates new Doctor IAM users with a hashed temporary password.
- Plaintext password is not persisted.
- Plaintext password is not returned in the Doctor provisioning response.
- Doctor can authenticate using the initial credential and then change the password through the existing IAM change-password endpoint.

## 8. Mandatory Password Change Enforcement

Mandatory first-login enforcement was not implemented in Phase 2.

Reason:

- The approved plan confirms no visible `mustChangePassword` field, password expiration field, or first-login enforcement state exists in the current schema.
- The approved plan states schema changes for first-login enforcement require database governance before implementation.
- Implementing this without schema governance would create contract and data-model drift.

## 9. Self Password Change Implementation

Existing IAM behavior revalidated:

- Identity source: `request.context.user.id`.
- Client-supplied arbitrary `userId` is not accepted by `/auth/change-password`.
- Current password is verified against the stored hash.
- New password uses the existing server-side policy from `auth.validators.ts`.
- New password is hashed by the existing bcrypt-backed password service.
- Password hash is persisted through `AuthRepository.updatePassword`.

## 10. Session/Token Behavior

Actual behavior after successful password change:

- `AuthRepository.revokeAllUserSessions(userId)` is called.
- Existing refresh tokens for the user are revoked.
- Audit event `auth.password.change` is recorded after password persistence and revocation.

No additional session versioning or token model was introduced.

## 11. Password Security Controls

Verified:

- Plaintext passwords are not stored.
- Password hashes are not returned.
- Change-password endpoint operates only on authenticated identity.
- Temporary password is hashed before repository persistence in Phase 1 provisioning.
- Passwords and hashes are not written to audit metadata by Phase 2 changes.
- Existing logger redaction and audit infrastructure remain unchanged.

## 12. Doctor Identity Resolution

Implemented resolution logic:

Authenticated request

↓

Authenticated `User`

↓

Active hospital context from tenant middleware

↓

Repository lookup for active, non-deleted `DoctorProfile` where:

- `DoctorProfile.userId = authenticated user id`
- `DoctorProfile.hospitalId = active hospital id`
- `DoctorProfile.active = true`
- `DoctorProfile.deletedAt = null`
- related `User.status = active`
- related `User.deletedAt = null`
- related `Hospital.status = active`
- related `Hospital.deletedAt = null`

↓

Resolved Doctor identity returned.

## 13. Exactly-One-Profile Integrity Rule

Implemented behavior:

- None: `AuthorizationError`
- Exactly one: resolve successfully
- Multiple: `ConflictError`

The repository lookup uses `take: 2` so ambiguity is detected without loading unnecessary rows. The resolver never silently uses `findFirst()` to select one of multiple valid profiles.

## 14. Hospital Isolation

Hospital isolation is enforced by:

- Existing `tenantMiddleware`, which resolves active membership and hospital context.
- Resolver lookup scoped to `request.context.hospital.id`.
- No client-supplied doctor identifier is accepted by the resolver.
- A DoctorProfile in another hospital does not resolve for the current hospital context.

## 15. RBAC Integration

Layered model:

- Authentication: existing `authMiddleware`.
- Hospital scope: existing `tenantMiddleware`.
- RBAC: existing `requireRole(ROLE_CODES.DOCTOR)` on `GET /doctor-workspace/me`.
- Doctor identity: new `DoctorIdentityService.resolveFromRequest`.

Doctor identity resolution does not replace RBAC and does not grant broad patient access.

## 16. API Changes

Added:

- `GET /doctor-workspace/me`

No other APIs were added or modified.

## 17. OpenAPI / Swagger Changes

Updated:

- `backend/src/docs/openapi.ts`

Documented:

- endpoint
- bearer authentication
- `X-Hospital-Id` active hospital context header
- success response
- 401, 403, and 409 error outcomes

## 18. Frontend Changes

No Doctor Portal frontend implementation was performed in Phase 2.

## 19. Tests Added / Updated

Added:

- `backend/tests/unit/auth-password-lifecycle.test.ts`
  - verifies existing self-password change uses authenticated user identity
  - verifies current password check
  - verifies new password hashing
  - verifies session revocation
  - verifies incorrect current password blocks persistence and revocation

- `backend/tests/unit/doctor-identity-service.test.ts`
  - resolves exactly one active profile
  - denies no profile
  - fails closed for multiple profiles
  - verifies active hospital context drives lookup

## 20. Validation Results

Backend typecheck: PASS

Backend lint: PASS

Backend build: PASS

Focused Phase 2 tests: PASS

Full backend Jest suite: PASS

Frontend lint: NOT APPLICABLE

Frontend typecheck: NOT APPLICABLE

Frontend focused tests: NOT APPLICABLE

Frontend build: NOT APPLICABLE

Validation evidence:

- `cmd /c npm run typecheck`: PASS
- `cmd /c npm run lint`: PASS
- `cmd /c npm run build`: PASS
- `cmd /c npx jest tests/unit/doctor-identity-service.test.ts tests/unit/auth-password-lifecycle.test.ts --runInBand`: PASS, 2 suites, 6 tests
- `cmd /c npm test -- --runInBand`: PASS, 85 suites, 529 passed, 7 todo

## 21. Regression Review

No regression identified in:

- Existing login.
- Existing logout.
- Existing refresh-token/session behavior.
- Existing non-Doctor user password behavior.
- Existing admin reset-password flow.
- Existing Doctor registration route.
- Phase 1 Doctor account provisioning.
- Existing IAM RBAC behavior.
- Tenant hospital isolation.
- Existing Sprint 8 billing functionality.

The shared IAM password lifecycle applies globally by design and was not changed in behavior.

## 22. Security Review

Verified:

- Plaintext password handling: no plaintext persistence or response exposure.
- Password hash exposure: no response exposes hash.
- Arbitrary user password changes: self-change route uses authenticated user identity only.
- Mandatory password-change bypass: not applicable because no approved persisted mandatory state exists yet.
- Ambiguous DoctorProfile selection: fails closed with conflict.
- Cross-hospital Doctor resolution: scoped to active hospital context.

## 23. Known Blockers

No Phase 2 implementation blocker remains.

Known future blocker:

- Mandatory first-login password-change enforcement requires governed schema/API design for account state such as `mustChangePassword` or an equivalent model.

## 24. Deferred Sprint 9 Work

Deferred:

- Doctor-to-Patient authorization.
- My Appointments.
- My Patients.
- Patient history.
- Consultation.
- Diagnosis.
- Prescription.
- Laboratory visibility.
- Radiology visibility.
- Doctor Portal full UI.
- Browser E2E certification.

## 25. Changed Files Summary

Created:

- `backend/src/modules/doctors/doctor-identity.service.ts`
- `backend/tests/unit/auth-password-lifecycle.test.ts`
- `backend/tests/unit/doctor-identity-service.test.ts`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE2_DOCTOR_PASSWORD_LIFECYCLE_AND_IDENTITY_RESOLUTION_REPORT_v1.0.md`

Modified:

- `backend/src/modules/doctors/doctors.repository.ts`
- `backend/src/modules/doctors/doctors.controller.ts`
- `backend/src/modules/doctors/doctors.routes.ts`
- `backend/src/docs/openapi.ts`

## 26. Final Decision

🟢 SPRINT9 PHASE2 COMPLETE — READY FOR NEXT AUTHORIZED PHASE
