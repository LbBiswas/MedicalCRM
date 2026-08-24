# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE3_DOCTOR_PATIENT_AUTHORIZATION_AND_APPOINTMENT_WORKSPACE_REPORT_v1.0

## 1. Executive Summary

Sprint 9 Phase 3 implemented the backend security boundary for Doctor-to-Patient authorization and the Doctor Appointment/Patient Workspace foundation.

The implementation reuses Phase 2 Doctor identity resolution, existing authentication, existing tenant hospital context, and existing RBAC role guards. It does not weaken existing admin patient or appointment APIs.

Final decision: 🟢 SPRINT9 PHASE3 COMPLETE — READY FOR NEXT AUTHORIZED PHASE

## 2. Scope

Implemented:

- Centralized Doctor-to-Patient relationship authorization service.
- Doctor-scoped appointment search.
- Doctor-scoped appointment detail by appointment number.
- Doctor-scoped authorized patient search.
- Doctor-scoped direct patient detail by patient number.
- OpenAPI documentation for Phase 3 endpoints.
- Focused security and workspace tests.

Deferred:

- Consultation creation.
- MedicalRecord authoring.
- Diagnosis workflow.
- Prescription workflow.
- Full patient clinical history.
- Laboratory clinical history UI.
- Radiology clinical history UI.
- Full Doctor Portal dashboard.
- Browser E2E certification.

Intentionally not implemented:

- New database tables or indexes.
- New Prisma migration.
- New broad doctor patient permissions.
- Frontend Doctor Portal UI.
- Any clinical authoring workflow.

## 3. Inputs Reviewed

Reviewed:

- `AGENTS.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE2_DOCTOR_PASSWORD_LIFECYCLE_AND_IDENTITY_RESOLUTION_REPORT_v1.0.md`
- `backend/prisma/schema.prisma`
- Existing Appointment repository, service, controller, routes, validators, mapper, and policy.
- Existing Patient repository, service, validators, and mapper.
- Existing Auth, tenant, RBAC, permission, and audit infrastructure.
- Existing Doctor identity resolver.
- Existing appointment, patient, IAM, RBAC, and security tests.

## 4. Repository Baseline

Branch: `release/v1.0.0`

Pre-existing git state:

- Worktree was already dirty before Phase 3.
- Existing dirty files included Sprint 8 billing/laboratory/frontend changes, Phase 1/2 Doctor files, generated governance reports, QA evidence, and frontend build metadata.
- Phase 3 changes were limited to Doctor workspace backend files, OpenAPI, tests, and this report.

## 5. Phase 2 Reuse

Reused:

- Existing IAM authentication through `authMiddleware`.
- Existing hospital context through `tenantMiddleware`.
- Existing RBAC role guard through `requireRole(ROLE_CODES.DOCTOR)`.
- Existing `DoctorIdentityService.resolveFromRequest`.

No second Doctor identity resolver was created.

## 6. Doctor-to-Patient Relationship Decision

Approved rule implemented:

Allow patient access only when:

- Same active hospital.
- Resolved active DoctorProfile.
- Target Patient belongs to the same hospital.
- A valid current appointment relationship exists.

Actual Appointment status behavior:

| Actual Status | Access | Reason |
| --- | --- | --- |
| `draft` | DENY | Not approved as a valid current appointment relationship. |
| `scheduled` | ALLOW | Approved current appointment relationship. |
| `confirmed` | ALLOW | Approved current appointment relationship. |
| `checked_in` | ALLOW | Approved current appointment relationship. |
| `completed` | DENY in Phase 3 | Completed appointment alone does not grant permanent access; future clinical relationship is required. |
| `cancelled` | DENY | Cancelled appointment does not grant chart access. |
| `no_show` | DENY | No-show appointment does not grant chart access. |

## 7. Relationship Authorization Implementation

Implemented service:

- `DoctorPatientAuthorizationService`

Authorization flow:

1. Resolve authenticated Doctor identity from request.
2. Resolve Patient by patient business identifier inside active hospital.
3. Check appointment relationship by active hospital, resolved doctor id, target patient id, non-deleted appointment, and approved statuses.
4. Deny if the relationship cannot be proven.

Fail-closed behavior:

- Missing Doctor identity: denied through Phase 2 resolver.
- Ambiguous Doctor identity: denied through Phase 2 resolver.
- Missing/cross-hospital Patient: `NotFoundError`.
- No approved appointment relationship: `AuthorizationError`.

## 8. Historical Access Behavior

Historical access through completed appointments was not implemented in Phase 3.

Reason:

- Approved architecture states a completed appointment grants chart access only when tied to a valid clinical relationship such as Encounter or MedicalRecord.
- Consultation and MedicalRecord authoring are explicitly deferred.

## 9. Doctor Appointment Workspace

Implemented APIs:

- `POST /doctor-workspace/appointments/search`
- `GET /doctor-workspace/appointments/:appointmentNumber`

Server-side scoping:

- active hospital id from tenant context
- resolved DoctorProfile id from Doctor identity resolver

Filtering:

- appointmentDate
- dateFrom
- dateTo
- status
- search

Pagination:

- existing page, size, totalElements, totalPages, first, last, hasNext, hasPrevious response convention.

Detail authorization:

- appointment detail lookup requires active hospital and resolved DoctorProfile ownership.
- another doctor's appointment resolves as not found for the authenticated doctor.

## 10. Doctor Patient Workspace

Implemented APIs:

- `POST /doctor-workspace/patients/search`
- `GET /doctor-workspace/patients/:patientNumber`

Behavior:

- Patient list is relationship-derived from Appointment.
- Patient list is scoped by active hospital and resolved doctor id.
- Patients are deduplicated by querying Patient as the root entity with an appointment relationship filter.
- Direct patient detail performs relationship authorization independently.
- Returned patient fields are minimized for Phase 3 workspace needs.

## 11. RBAC Integration

Authorization layers:

- Authentication: `authMiddleware`.
- Hospital scope: `tenantMiddleware`.
- RBAC: `requireRole(ROLE_CODES.DOCTOR)`.
- Doctor identity: `DoctorIdentityService`.
- Relationship guard: `DoctorPatientAuthorizationService`.

No broad hospital-wide `patients.read` access was introduced for the Doctor workspace.

## 12. API Changes

Added:

- `POST /doctor-workspace/appointments/search`
- `GET /doctor-workspace/appointments/:appointmentNumber`
- `POST /doctor-workspace/patients/search`
- `GET /doctor-workspace/patients/:patientNumber`

Existing Phase 2 endpoint retained:

- `GET /doctor-workspace/me`

## 13. OpenAPI / Swagger Changes

Updated:

- `backend/src/docs/openapi.ts`

Documented:

- Doctor workspace appointment search.
- Doctor workspace appointment detail.
- Doctor workspace patient search.
- Doctor workspace patient detail.
- Authentication and active hospital context.
- Validation, unauthorized, forbidden, not-found, and conflict outcomes.

## 14. Frontend Changes

No frontend implementation was performed in Phase 3.

## 15. Performance Review

Query strategy:

- Doctor appointments query filters directly by `hospitalId` and `doctorId`.
- Authorized patients query uses Patient root query with Appointment `some` relationship.
- No appointment-to-patient loop is used.
- Pagination is enforced on appointment and patient search.

Existing indexes considered:

- Appointment has `@@index([hospitalId, doctorId, appointmentDate, appointmentTime])`.
- Appointment has `@@index([hospitalId, patientId])`.
- Appointment has unique `[hospitalId, appointmentNumber]`.
- Patient has unique `[hospitalId, patientId]`.

No migration was required.

## 16. Audit Review

Existing route audit middleware is used for request-level audit events.

Additional service-level audit events:

- `doctor_workspace.appointment.read`
- `doctor_workspace.patient.read`

No clinical contents or full patient records are logged.

## 17. Tests Added / Updated

Added:

- `backend/tests/unit/doctor-patient-authorization-service.test.ts`
- `backend/tests/unit/doctor-workspace-service.test.ts`

Reused:

- `backend/tests/unit/doctor-identity-service.test.ts`

Focused coverage:

- Valid relationship allows access.
- Missing/cross-hospital patient is not found.
- No relationship is forbidden.
- Appointment search scopes by resolved doctor/hospital.
- Appointment detail denies non-owned appointment.
- Patient search scopes by resolved doctor/hospital.
- Direct patient detail independently calls relationship authorization.

## 18. Validation Results

Backend typecheck: PASS

Backend lint: PASS

Backend build: PASS

Focused Phase 3 tests: PASS

Relevant appointment/patient tests: PASS

Full backend Jest suite: PASS

Frontend lint: NOT APPLICABLE

Frontend typecheck: NOT APPLICABLE

Frontend focused tests: NOT APPLICABLE

Frontend build: NOT APPLICABLE

Validation evidence:

- `cmd /c npm run typecheck`: PASS
- `cmd /c npm run lint`: PASS
- `cmd /c npm run build`: PASS
- `cmd /c npx jest tests/unit/doctor-patient-authorization-service.test.ts tests/unit/doctor-workspace-service.test.ts tests/unit/doctor-identity-service.test.ts --runInBand`: PASS, 3 suites, 11 tests
- `cmd /c npx jest tests/unit/appointments-validation.test.ts tests/unit/appointments-mapper.test.ts tests/unit/appointments-business-identifier-lookup.test.ts tests/unit/patients-validation.test.ts tests/unit/patients-repository.test.ts tests/unit/patients-registration-pfa-integration.test.ts --runInBand`: PASS, 6 suites, 40 tests
- `cmd /c npm test -- --runInBand`: PASS, 87 suites, 536 passed, 7 todo

## 19. Security Review

Verified:

- No unrestricted hospital patient access was added.
- No frontend-only authorization was used.
- No arbitrary `doctorId` is accepted by Doctor workspace APIs.
- Another Doctor's appointment is denied through doctor-scoped lookup.
- Another Doctor's Patient is denied through relationship guard.
- Cross-hospital access is denied by tenant context and hospital-scoped queries.
- Ambiguous Doctor identity fails closed through Phase 2 resolver.

## 20. Regression Review

No regression identified in:

- Phase 1 Doctor provisioning.
- Phase 2 password lifecycle.
- Phase 2 Doctor identity resolution.
- Existing IAM.
- Existing RBAC.
- Tenant isolation.
- Existing Admin Appointment workflows.
- Existing Admin Patient workflows.
- Existing Sprint 8 billing/laboratory workflows.
- Existing Radiology workflows.
- Existing Appointment status lifecycle.

## 21. Known Blockers

No Phase 3 implementation blocker remains.

Known future dependency:

- Completed appointment historical access requires governed Encounter/MedicalRecord relationship implementation.

## 22. Deferred Sprint 9 Work

Deferred:

- Consultation.
- MedicalRecord authoring.
- Diagnosis.
- Prescription.
- Full Patient clinical history.
- Laboratory history visibility.
- Radiology history visibility.
- Remaining Doctor Portal UI.
- Browser E2E certification.

## 23. Changed Files Summary

Created:

- `backend/src/modules/doctors/doctor-patient-authorization.service.ts`
- `backend/src/modules/doctors/doctor-workspace.repository.ts`
- `backend/src/modules/doctors/doctor-workspace.service.ts`
- `backend/src/modules/doctors/doctor-workspace.validators.ts`
- `backend/tests/unit/doctor-patient-authorization-service.test.ts`
- `backend/tests/unit/doctor-workspace-service.test.ts`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE3_DOCTOR_PATIENT_AUTHORIZATION_AND_APPOINTMENT_WORKSPACE_REPORT_v1.0.md`

Modified:

- `backend/src/modules/doctors/doctors.controller.ts`
- `backend/src/modules/doctors/doctors.routes.ts`
- `backend/src/docs/openapi.ts`

## 24. Final Decision

🟢 SPRINT9 PHASE3 COMPLETE — READY FOR NEXT AUTHORIZED PHASE
