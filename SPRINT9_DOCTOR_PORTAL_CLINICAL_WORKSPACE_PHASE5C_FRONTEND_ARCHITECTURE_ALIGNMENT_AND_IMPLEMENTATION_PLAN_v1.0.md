# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5C_FRONTEND_ARCHITECTURE_ALIGNMENT_AND_IMPLEMENTATION_PLAN_v1.0

## 1. Executive Summary

Sprint 9 Phase 5C was completed as a read-only frontend architecture alignment and implementation planning review.

The current frontend can support the completed Doctor Portal backend foundation, but it must do so through a dedicated Doctor Portal route namespace and a dedicated Doctor Workspace frontend API adapter. The frontend must not reuse hospital-wide patient, appointment, prescription, laboratory, or radiology data sources as authorization substitutes.

The existing application shell, authentication provider, Axios interceptor, hospital context utility, React Query usage, route loader, permission utilities, shared UI components, appointment presentation, patient presentation, and prescription UI patterns are reusable. A new Doctor Portal feature area is recommended so the doctor-scoped backend contracts remain separated from generic hospital administration flows.

Final decision:

🟢 `FRONTEND ARCHITECTURE ALIGNED AND IMPLEMENTATION PLAN READY — AUTHORIZATION REQUIRED`

## 2. Phase Objective

Objective:

- Align current frontend architecture with completed Sprint 9 Doctor Portal backend APIs.
- Define an implementation-ready frontend plan.
- Identify reusable architecture and components.
- Identify backend blockers, if any.
- Preserve Doctor-patient authorization boundaries.

This phase did not implement frontend code.

## 3. Scope and Non-Scope

In scope:

- Frontend architecture review.
- Backend-to-frontend API inventory.
- Doctor identity flow planning.
- Doctor route and navigation planning.
- Appointment, patient, consultation, prescription, clinical history, password, error, and test planning.
- Read-only validation baseline.
- Planning report generation.

Non-scope:

- Frontend code changes.
- Backend code changes.
- Prisma/schema/migration changes.
- RBAC configuration changes.
- API contract changes.
- Test modifications.
- Browser E2E execution.
- Laboratory or Radiology Doctor Portal history implementation.

## 4. Sources of Truth Reviewed

Reviewed governance and architecture:

- `AGENTS.md`
- `docs/ARCHITECTURE_FREEZE_v1.0.md`
- `docs/RELEASE_CHECKPOINT_v1.0.md`
- `docs/TECHNICAL_DEBT.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE2_DOCTOR_PASSWORD_LIFECYCLE_AND_IDENTITY_RESOLUTION_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE3_DOCTOR_PATIENT_AUTHORIZATION_AND_APPOINTMENT_WORKSPACE_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_CLINICAL_RELATIONSHIP_AND_CONSULTATION_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5A_CLINICAL_BACKEND_FOUNDATION_IMPLEMENTATION_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5B_CLINICAL_DATA_FEATURES_IMPLEMENTATION_REPORT_v1.0.md`

Reviewed backend contracts:

- `backend/src/modules/doctors/doctors.routes.ts`
- `backend/src/modules/doctors/doctors.controller.ts`
- `backend/src/modules/doctors/doctor-workspace.validators.ts`
- `backend/src/modules/doctors/doctor-workspace.service.ts`
- `backend/src/modules/doctors/doctor-identity.service.ts`
- `backend/src/modules/doctors/doctor-patient-authorization.service.ts`
- `backend/src/modules/doctors/doctor-consultation.service.ts`
- `backend/src/modules/appointments/appointments.routes.ts`
- `backend/src/modules/appointments/appointments.service.ts`
- `backend/src/modules/prescriptions/prescriptions.routes.ts`
- `backend/src/modules/prescriptions/prescriptions.service.ts`
- `backend/src/modules/auth/auth.routes.ts`
- `backend/src/modules/auth/auth.validators.ts`
- `backend/src/docs/openapi.ts`

Reviewed frontend:

- `package.json`
- `src/app/AppRouter.tsx`
- `src/context/AuthContext.tsx`
- `src/routes/ProtectedRoute.tsx`
- `src/routes/PermissionRoute.tsx`
- `src/components/Layout/Sidebar.tsx`
- `src/components/Layout/Header.tsx`
- `src/services/axiosInstance.ts`
- `src/services/api.ts`
- `src/services/apiClient.ts`
- `src/services/auth.ts`
- `src/services/queryKeys.ts`
- `src/utils/hospitalManager.ts`
- `src/utils/permissions.ts`
- `src/hooks/usePermission.ts`
- Appointment, Patient, Prescription, shared component, billing, laboratory, and radiology frontend modules.

Applicable BDD/ISD/ESAD note:

- Locally available architecture sources include `AGENTS.md`, `docs/ARCHITECTURE_FREEZE_v1.0.md`, `docs/RELEASE_CHECKPOINT_v1.0.md`, `docs/TECHNICAL_DEBT.md`, Sprint 9 governance reports, and `docs/ENTERPRISE_SECURITY_ARCHITECTURE_DOCUMENT.md`.

## 5. Read-Only Baseline

Branch:

- `release/v1.0.0`

Git status:

- Dirty worktree before Phase 5C.
- Pre-existing modified files include backend Doctor, Appointment, Billing, Laboratory, Patient, RBAC, OpenAPI, frontend Billing, Laboratory, Patient details, and test files.
- Pre-existing untracked files include Sprint 8/9 reports, Doctor Workspace backend files, Laboratory billing mapping files, QA evidence, and backend unit tests.

Frontend validation baseline:

- Root `npm run typecheck`: failed with existing frontend/AppRouter/Bills/Medicine/Laboratory/shared component TypeScript issues.
- Root `npm run build`: passed.
- Root `npm run lint`: failed during execution with an `ENOENT` missing Vite timestamp file while a parallel build was active; this is recorded as a baseline execution issue, not a Doctor Portal finding.

No source, test, schema, or API file was modified during this planning review except this report artifact.

## 6. Current Frontend Architecture

The current frontend is a React + TypeScript + Vite application using:

- React Router route tree in `src/app/AppRouter.tsx`.
- Existing authenticated `DashboardLayout`.
- `ProtectedRoute` for authenticated areas.
- `PermissionRoute` for permission-gated nested routes.
- React Query for server state.
- Axios wrappers in `src/services`.
- Local shared components under `src/components/shared`.
- Existing feature modules under `src/features`.
- Existing older module components under `src/components`.

Architecture finding:

- Doctor Portal should be implemented as a new feature area, preferably `src/features/doctor-workspace`, and registered incrementally in `AppRouter`.
- Generic Patients/Appointments/Prescriptions pages should not be reused as data containers because they call hospital-wide APIs.

## 7. Authentication and Session Architecture

Current flow:

1. `LoginPage` collects username/password.
2. `AuthContext.login` calls `loginRequest`.
3. Tokens are stored in localStorage as `authToken` and `refreshToken`.
4. User payload is stored in localStorage as `authUser`.
5. Session user and active hospital are mirrored into sessionStorage.
6. `AuthContext` restores `/auth/me` on app load.
7. Axios interceptors attach `Authorization: Bearer <token>`.
8. Axios interceptors attach `X-Hospital-Id` from `getCurrentHospitalId()`.

Doctor Portal implication:

- `/doctor-workspace/me` should be called only after authenticated user and active hospital context are present.
- Frontend must not infer doctor identity from user roles, doctor list APIs, sessionStorage, or URL params.

## 8. Active Hospital Context Architecture

Current hospital context:

- `AuthContext.syncSessionState` defaults to the first hospital membership.
- `utils/hospitalManager.ts` stores `hospitalId`, `selectedHospitalId`, and `hospitalCode` in sessionStorage.
- `Header` can change the selected hospital and dispatch `hospitalChange`.
- Axios sends `X-Hospital-Id`.

Doctor Portal implication:

- Hospital selection must remain active before resolving Doctor identity.
- If hospital changes, Doctor Workspace queries must invalidate/refetch.
- Doctor identity must be re-resolved after hospital changes.
- Cross-hospital doctor identity mismatch must be handled as a backend 403/409 outcome.

## 9. Current RBAC / Permission UI Architecture

Current frontend RBAC:

- `hasPermission`, `hasAnyPermission`, `hasRole`, and `hasAnyRole` inspect the authenticated user payload.
- `PermissionRoute` redirects to access denied when permissions are missing.
- Sidebar partially hides permission-controlled items.

Doctor Portal backend uses:

- `requireRole(ROLE_CODES.DOCTOR)` on `/doctor-workspace/*` routes.
- Relationship authorization inside backend services.

Frontend decision:

- Use a Doctor role guard for UX routing, but treat backend as authoritative.
- Do not invent Doctor Portal permissions unless backend adds them in a governed phase.
- Use route guard only to improve UX; never as the authorization boundary.

## 10. Backend-to-Frontend API Contract Inventory

| Capability | Exact API | Method | Auth | Response Shape | Status |
|---|---|---:|---|---|---|
| Doctor self context | `/doctor-workspace/me` | GET | Bearer + `X-Hospital-Id` + Doctor role | `ResolvedDoctorIdentity` in API envelope | READY |
| Doctor appointments | `/doctor-workspace/appointments/search` | POST | Bearer + hospital + Doctor role | `ApiPage<AppointmentDto>` | READY WITH ADAPTER |
| Appointment detail | `/doctor-workspace/appointments/{appointmentNumber}` | GET | Bearer + hospital + Doctor role | `AppointmentDto` | READY WITH ADAPTER |
| Doctor patients | `/doctor-workspace/patients/search` | POST | Bearer + hospital + Doctor role | `ApiPage<DoctorWorkspacePatient>` | READY WITH ADAPTER |
| Patient detail | `/doctor-workspace/patients/{patientNumber}` | GET | Bearer + hospital + Doctor role + relationship guard | `DoctorWorkspacePatient` | READY WITH ADAPTER |
| Start/resume consultation | `/doctor-workspace/appointments/{appointmentNumber}/consultation/start` | POST | Bearer + hospital + Doctor role | `{ encounter, medicalRecord, created }` | READY |
| Read consultation | `/doctor-workspace/consultations/{medicalRecordId}` | GET | Bearer + hospital + Doctor role + owner check | `MedicalRecordResponse` | READY |
| Save draft | `/doctor-workspace/consultations/{medicalRecordId}` | PATCH | Bearer + hospital + Doctor role + owner check | `MedicalRecordResponse` | READY |
| Finalize consultation | `/doctor-workspace/consultations/{medicalRecordId}/finalize` | POST | Bearer + hospital + Doctor role + owner check | `MedicalRecordResponse` | READY |
| Create prescription | `/doctor-workspace/consultations/{medicalRecordId}/prescriptions` | POST | Bearer + hospital + Doctor role + owner check | `PrescriptionResponseDto` | READY |
| Clinical history | `/doctor-workspace/patients/{patientNumber}/clinical-history` | GET | Bearer + hospital + Doctor role + relationship guard | MedicalRecord page + Prescription page + deferred Lab/Radiology metadata | READY |
| Change password | `/auth/change-password` | POST | Bearer + hospital + `auth.me` permission | `{}` in API envelope | READY WITH ADAPTER |
| Lab history in Doctor Portal | No certified Doctor Portal API | N/A | N/A | N/A | OUT OF SCOPE |
| Radiology history in Doctor Portal | No certified Doctor Portal API | N/A | N/A | N/A | OUT OF SCOPE |

## 11. Doctor Identity Frontend Flow

Recommended bootstrap:

```text
Login
→ AuthContext stores tokens and authenticated user
→ Hospital context selected/restored
→ DoctorWorkspaceProvider calls GET /doctor-workspace/me
→ Success: render Doctor Portal routes
→ 401: redirect login/session recovery
→ 403: show "Doctor workspace unavailable for this hospital"
→ 409: show "Ambiguous Doctor identity; contact administrator"
```

Doctor identity states:

- Authenticated Doctor: `/doctor-workspace/me` succeeds.
- Non-Doctor user: role guard may block; backend returns 403 if reached.
- No active DoctorProfile: backend returns 403.
- Inactive DoctorProfile: backend returns 403.
- Ambiguous Doctor identity: backend returns 409.
- Cross-hospital context: backend returns 403 or 404 depending resource.

## 12. Doctor Route Architecture Decision

Recommended route namespace:

```text
/doctor
/doctor/appointments
/doctor/appointments/:appointmentNumber
/doctor/patients
/doctor/patients/:patientNumber
/doctor/consultations/:medicalRecordId
/doctor/patients/:patientNumber/history
/doctor/security/password
```

Parent layout:

- Reuse existing `DashboardLayout` initially.
- Add a Doctor Workspace layout inside the route tree if implementation complexity grows.

Route guard:

- `ProtectedRoute` plus a Doctor role/Doctor context guard.
- Backend remains authoritative.

## 13. Navigation Architecture

Doctor navigation should include only:

- Doctor Dashboard.
- My Appointments.
- My Patients.
- Clinical Workspace entry from appointment/patient context.
- Security / Password.

Do not include:

- Hospital-wide Patients.
- Billing administration.
- Laboratory administration.
- Radiology administration.
- Pharmacy administration.

Navigation implementation should avoid adding Doctor Portal items to users who do not have Doctor role or whose `/doctor-workspace/me` fails.

## 14. Doctor Dashboard Feasibility

| UI Item | Backend Source | Ready? | Notes |
|---|---|---|---|
| Today appointments | `/doctor-workspace/appointments/search` with date filter | Yes | Compose from existing API. |
| Checked-in appointments | `/doctor-workspace/appointments/search` with `status=checked_in` | Yes | Use as consultation-ready list. |
| Authorized patients | `/doctor-workspace/patients/search` | Yes | Search/list, not broad hospital patient list. |
| Recent consultations | Clinical history is patient-scoped, not dashboard aggregate | No | Do not invent dashboard metric. |
| Counts/KPIs | No Doctor dashboard aggregate API | Not supported | Use list snippets only. |

Recommendation:

- Implement a minimal Doctor dashboard composed from appointment search and authorized patient search.
- Do not invent aggregate cards requiring unsupported APIs.

## 15. Appointment Workspace Plan

Features:

- Doctor-scoped appointment list.
- Filters: `appointmentDate`, `dateFrom`, `dateTo`, `status`, `search`, pagination, sort.
- Appointment detail by `appointmentNumber`.
- Start/resume consultation action only from checked-in appointment.
- Non-checked-in appointments show clear eligibility messaging.

States:

- Loading: route loader/skeleton.
- Empty: no Doctor appointments.
- Error: API normalized error.
- Unauthorized/Forbidden: Doctor context failure.
- Not found: appointment unavailable or not owned by Doctor.
- Consultation active: start endpoint may return existing MedicalRecord with `created=false`.
- Finalized: consultation detail should render read-only.

## 16. Authorized Patient Workspace Plan

Use only:

- `/doctor-workspace/patients/search`
- `/doctor-workspace/patients/{patientNumber}`
- `/doctor-workspace/patients/{patientNumber}/clinical-history`

Do not use:

- `/patients/search`
- `/patients/fetch-by-id/{id}`
- Any local filtering of hospital-wide patient lists.

Reusable presentation:

- Patient name/number/contact display can reuse visual patterns from `PatientDetails`.
- Data source must remain Doctor Workspace APIs.

## 17. Consultation Workspace Plan

Recommended sections:

- Patient and appointment context.
- Consultation status/version.
- Diagnosis/Assessment.
- Treatment.
- Clinical notes.
- Prescription creation panel.
- Clinical history panel.
- Save draft and Finalize actions.

Field/API mapping:

| UI Section | UI Field | Backend Field/API | Editable | Lifecycle Rule |
|---|---|---|---|---|
| Header | Patient number/name | Appointment or Doctor patient DTO | No | Doctor-scoped source only. |
| Header | Appointment number/status | Appointment DTO | No | Start requires `checked_in`. |
| Consultation | Diagnosis | `MedicalRecordResponse.diagnosis` | Yes until completed/locked | Required before finalize. |
| Consultation | Treatment | `MedicalRecordResponse.treatment` | Yes until completed/locked | Required before finalize. |
| Consultation | Notes | `MedicalRecordResponse.notes` | Yes until completed/locked | Optional. |
| Consultation | Version | `MedicalRecordResponse.version` | No | Required as `expectedVersion`. |
| Consultation | Status | `MedicalRecordResponse.status` | No | `completed` renders read-only. |
| Consultation | Record date | `MedicalRecordResponse.recordDate` | Start request only via optional `recordDate` | Not edited after start in Doctor Portal plan. |
| Prescription | Notes | Prescription create `notes` | Create only | Existing Phase 5B supports create, not edit. |
| Prescription | Items | Prescription create `items[]` | Create only | Minimum one item. |

## 18. Draft Save and Concurrency Plan

Flow:

```text
Load consultation
→ Store server version
→ Doctor edits
→ PATCH with expectedVersion
→ Success updates local cache with new version
→ 409 conflict
→ Show conflict notice
→ Do not overwrite
→ Offer reload latest server version
→ Doctor reviews/reapplies changes manually
```

No automatic merge behavior should be implemented.

## 19. Finalization UX Plan

Preconditions:

- Backend-owned consultation exists.
- Diagnosis and treatment are provided.
- Current version is available.

UX:

- Validate obvious empty fields client-side for convenience.
- Submit finalization to backend with `expectedVersion`.
- Show confirmation before finalize.
- On success, update cache and render read-only.
- On 409, use concurrency conflict UX.
- On 422, show backend lifecycle/validation message.

Do not assume finalization automatically completes the appointment.

## 20. Prescription UI Plan

Use:

- `POST /doctor-workspace/consultations/{medicalRecordId}/prescriptions`

Payload:

- `status`: `DRAFT` or `ACTIVE`
- `notes`
- `prescribedAt`
- `items[]`
- item fields: `lineNumber`, `medicineId`, `medicineName`, `dosage`, `frequency`, `duration`, `quantity`, `instructions`

Plan:

- Reuse concepts from `PrescriptionForm` and `MedicineRow`.
- Remove patient and doctor selectors; backend derives those from consultation ownership.
- Use free-text medicine name.
- Do not add edit/delete/cancel prescription controls in Doctor consultation UI unless a later phase authorizes lifecycle APIs through Doctor Portal.

## 21. Clinical History UI Plan

Available now:

- MedicalRecord history.
- Prescription history.

Deferred:

- Laboratory history.
- Radiology history.

UI rule:

- Do not show empty Lab/Radiology panels that imply no results exist.
- Show a controlled informational note: "Laboratory and Radiology history are not available in Doctor Portal in this phase."

Clinical history should support pagination from the API query.

## 22. Appointment Completion UX Decision

Decision:

- Doctor Portal should not expose an appointment completion button in Phase 5C.

Reason:

- Backend appointment completion exists in the general Appointment service, not the Doctor Workspace API.
- Existing completion workflow and permission ownership are not certified as Doctor Portal responsibilities.
- Phase 5B added a backend guard to prevent completion while clinical work is unfinished, but did not authorize Doctor-owned completion UI.

Plan:

- Show clinical status and messaging after finalization.
- If a future staff/reception workflow calls completion and receives "Appointment completion blocked by unfinished clinical work", show the backend message there.

## 23. Password Change UI Decision

Decision:

- Reuse existing IAM `/auth/change-password`.
- Implement a Doctor navigation entry to a shared account/security password change page if such UI exists; otherwise plan a small reusable account password form.

Request fields:

- `currentPassword`
- `newPassword`

Validation:

- Minimum 10.
- Maximum 128.
- Uppercase, lowercase, number.

Do not create:

- Doctor-specific password API.
- Doctor-specific password lifecycle.
- First-login enforcement without backend/schema governance.

## 24. API Client and State Management Plan

Use:

- Existing Axios `axiosInstance`.
- Existing `unwrapApiResponse`.
- Existing React Query.
- Existing toast/error conventions.

Add planned modules:

- `src/features/doctor-workspace/api/doctorWorkspaceApi.ts`
- `src/features/doctor-workspace/hooks/useDoctorWorkspace.ts`
- `src/features/doctor-workspace/queryKeys.ts`
- `src/features/doctor-workspace/types.ts`

Cache strategy:

- Doctor me: `['doctorWorkspace','me', hospitalId]`
- Appointments: `['doctorWorkspace','appointments', filters, hospitalId]`
- Appointment detail: `['doctorWorkspace','appointment', appointmentNumber, hospitalId]`
- Consultation: `['doctorWorkspace','consultation', medicalRecordId, hospitalId]`
- Clinical history: `['doctorWorkspace','patient','history', patientNumber, page, size, hospitalId]`

Mutation invalidation:

- Start consultation: seed consultation cache and invalidate appointment detail.
- Save/finalize: update consultation cache.
- Create prescription: invalidate clinical history for patient and any prescription subpanel.

## 25. Error and Security UX

| Condition | UX Handling | Security Boundary |
|---|---|---|
| 401 | Redirect/relogin flow | Backend auth middleware |
| 403 | Access denied / Doctor workspace unavailable | Backend role and relationship guard |
| 404 | Resource unavailable in Doctor workspace | Backend ownership/hospital scoping |
| 409 | Conflict panel; do not overwrite | Backend version/identity conflict |
| 422 | Show validation/lifecycle message | Backend validators/business rules |
| Network failure | Retry affordance | N/A |
| Doctor profile missing | Doctor workspace unavailable | `/doctor-workspace/me` |
| Ambiguous Doctor identity | Admin contact message | `/doctor-workspace/me` |
| Hospital mismatch | Refresh Doctor context after hospital change | Tenant middleware |
| Unauthorized patient | Access denied message | Doctor-patient authorization service |

## 26. Component Reuse Analysis

| Existing Component/Page | Reuse As-Is | Adapt | Do Not Reuse | Reason |
|---|---:|---:|---:|---|
| `DashboardLayout` | Yes |  |  | Existing authenticated shell. |
| `Sidebar` |  | Yes |  | Needs Doctor-only navigation items. |
| `ProtectedRoute` | Yes |  |  | Auth guard is valid. |
| `PermissionRoute` |  | Yes |  | Doctor routes need role/context guard, not permission-only. |
| `RouteLoader` | Yes |  |  | Loading convention. |
| `AppointmentDetailPage` |  | Yes |  | Presentation useful; data source must change. |
| `AppointmentPage` |  | Yes |  | UI concepts useful; current hospital-wide API cannot be reused. |
| `PatientDetails` |  | Yes |  | Presentation useful; generic patient API not allowed. |
| `PrescriptionForm` |  | Yes |  | Item UI useful; patient/doctor selectors must be removed. |
| `PrescriptionTable` |  | Yes |  | History display useful. |
| Shared `ErrorState`, `EmptyState`, `Skeleton`, `Dialog`, `DataTable` | Yes |  |  | Existing design system. |
| Generic Lab/Radiology history pages |  |  | Yes | Not Doctor Portal authorized in Phase 5C. |
| Generic hospital-wide Patient search |  |  | Yes | Violates Doctor Portal authorization model. |

## 27. Frontend Typecheck / Validation Baseline

Root validation:

- `npm run typecheck`: failed.
- `npm run build`: passed.
- `npm run lint`: inconclusive due transient Vite timestamp ENOENT while build ran concurrently.

Failure categories:

- Pre-existing/unrelated: Bills, Medicine, ICU/NonICU, MedicalTests, Shared component type inheritance, Laboratory DTO typing, AppRouter older props.
- Potentially relevant: AppRouter already has type issues where new routes will be registered; future implementation must isolate Doctor Portal route additions and avoid worsening this.
- Sprint 9 relevant failures found in this planning pass: none proven.

Recommended future validation:

- Backend already validates independently.
- Frontend implementation should include focused Doctor Workspace tests and, if root typecheck remains noisy, an implementation-scoped TypeScript check or targeted test gate until legacy issues are governed.

## 28. Future Test Strategy

Unit/component tests:

- Doctor route guard.
- Doctor context loading.
- Hospital change re-resolution.
- Appointment list/detail states.
- Patient authorization failure states.
- Consultation form mapping.
- Save draft and 409 conflict.
- Finalization read-only behavior.
- Prescription creation payload.
- Clinical history rendering.
- Deferred Lab/Radiology message.
- Password change form validation.

Integration tests:

- Login/session to Doctor context.
- Appointment to start consultation.
- Consultation save.
- Conflict handling.
- Finalize.
- Create prescription.
- Clinical history load.

Browser E2E:

- Doctor login.
- Active hospital selection.
- My appointments.
- Checked-in appointment.
- Start/resume consultation.
- Save draft.
- Finalize.
- Create prescription.
- View clinical history.
- Unauthorized patient attempt.

## 29. Browser E2E Fixture Requirements

Required fixtures:

- Doctor IAM user.
- Active hospital membership.
- Active DoctorProfile linked to user.
- Doctor role assignment.
- Authorized patient.
- Checked-in appointment for that Doctor/patient.
- Appointment not owned by Doctor.
- Draft consultation.
- Finalized consultation.
- Existing prescription.
- Unauthorized patient in same hospital.
- Cross-hospital patient or appointment.

## 30. Proposed Implementation Phasing

Frontend Phase A:

- Doctor API client, types, query keys.
- Doctor context provider.
- Doctor route guard.
- Route namespace and navigation entry.

Frontend Phase B:

- Doctor dashboard.
- My appointments list/detail.
- My patients list/detail.

Frontend Phase C:

- Consultation start/resume.
- Consultation read workspace.
- Save draft.
- Conflict UX.
- Finalization.

Frontend Phase D:

- Consultation-linked prescription creation.
- Clinical history for MedicalRecords and Prescriptions.
- Deferred Lab/Radiology messaging.

Frontend Phase E:

- Password/security route integration.
- Component/integration/browser E2E certification.

## 31. Exact Implementation Plan

| Step | Frontend Area | Exact Files/Modules Expected | Backend Dependency | Reuse/New | Risks |
|---|---|---|---|---|---|
| 1 | API types | `src/features/doctor-workspace/types.ts` | Doctor Workspace DTOs | New | Must avoid UUID display where business identifiers exist. |
| 2 | API client | `src/features/doctor-workspace/api/doctorWorkspaceApi.ts` | `/doctor-workspace/*` | New, reuse Axios | Contract mapping errors. |
| 3 | Query hooks | `src/features/doctor-workspace/hooks/*` | Doctor Workspace APIs | New, reuse React Query | Cache invalidation after mutations. |
| 4 | Doctor context | `src/features/doctor-workspace/context/DoctorWorkspaceContext.tsx` | `/doctor-workspace/me` | New | Hospital change handling. |
| 5 | Route guard | `src/features/doctor-workspace/routes/DoctorWorkspaceRoute.tsx` | Doctor identity endpoint | New | Must not replace backend auth. |
| 6 | Route registration | `src/app/AppRouter.tsx` | N/A | Modify | Existing AppRouter type debt. |
| 7 | Navigation | `src/components/Layout/Sidebar.tsx` or feature nav component | Doctor context | Adapt | Avoid exposing admin modules. |
| 8 | Dashboard | `src/features/doctor-workspace/pages/DoctorDashboardPage.tsx` | appointment/patient search | New | No fake metrics. |
| 9 | Appointments | `DoctorAppointmentsPage`, `DoctorAppointmentDetailPage` | appointment search/detail/start | New/adapt | Must use appointmentNumber. |
| 10 | Patients | `DoctorPatientsPage`, `DoctorPatientDetailPage` | patient search/detail/history | New/adapt | Must not use generic patient API. |
| 11 | Consultation | `ConsultationWorkspacePage` and components | consultation APIs | New | Version conflict handling. |
| 12 | Prescription | `ConsultationPrescriptionPanel` | create prescription API | Adapt from existing prescription form | Create-only limitation. |
| 13 | History | `ClinicalHistoryPanel` | clinical history API | New/adapt | Lab/Radiology deferred messaging. |
| 14 | Password | `DoctorSecurityPage` or shared account page | `/auth/change-password` | Reuse/new minimal | No duplicate lifecycle. |
| 15 | Tests | `src/features/doctor-workspace/__tests__/*` | mocked API/client fixtures | New | Root typecheck legacy noise. |

## 32. Files Expected to Change

Expected new files:

- `src/features/doctor-workspace/types.ts`
- `src/features/doctor-workspace/api/doctorWorkspaceApi.ts`
- `src/features/doctor-workspace/queryKeys.ts`
- `src/features/doctor-workspace/hooks/useDoctorWorkspaceMe.ts`
- `src/features/doctor-workspace/hooks/useDoctorAppointments.ts`
- `src/features/doctor-workspace/hooks/useDoctorPatients.ts`
- `src/features/doctor-workspace/hooks/useConsultation.ts`
- `src/features/doctor-workspace/context/DoctorWorkspaceContext.tsx`
- `src/features/doctor-workspace/routes/DoctorWorkspaceRoute.tsx`
- `src/features/doctor-workspace/pages/DoctorDashboardPage.tsx`
- `src/features/doctor-workspace/pages/DoctorAppointmentsPage.tsx`
- `src/features/doctor-workspace/pages/DoctorAppointmentDetailPage.tsx`
- `src/features/doctor-workspace/pages/DoctorPatientsPage.tsx`
- `src/features/doctor-workspace/pages/DoctorPatientDetailPage.tsx`
- `src/features/doctor-workspace/pages/ConsultationWorkspacePage.tsx`
- `src/features/doctor-workspace/pages/DoctorSecurityPage.tsx`
- `src/features/doctor-workspace/components/*`
- `src/features/doctor-workspace/__tests__/*`

Expected modified files:

- `src/app/AppRouter.tsx`
- `src/components/Layout/Sidebar.tsx`
- Potentially `src/services/queryKeys.ts` if global query key convention is preferred.

## 33. Backend Changes Required Before Frontend

NO BACKEND CONTRACT BLOCKER IDENTIFIED FOR THE PLANNED FRONTEND SCOPE.

Important limitations:

- No Doctor Portal Lab history API.
- No Doctor Portal Radiology history API.
- No Doctor Portal appointment completion API.
- No Doctor-specific password API.

These limitations are not blockers because Phase 5C planning excludes those capabilities.

## 34. Risks and Limitations

Risks:

- Root frontend typecheck already fails, making whole-repo TypeScript validation noisy.
- AppRouter is already one of the typecheck failure sources; route additions must be careful.
- Existing hospital context defaults to first hospital; Doctor identity must refetch after hospital changes.
- Generic presentation components may accidentally call generic APIs if reused without separation.
- Prescription existing UI uses patient/doctor selectors; Doctor Portal prescription UI must remove those fields.

Limitations:

- No Lab/Radiology Doctor Portal history.
- No Doctor appointment completion control.
- No dashboard aggregate KPIs.
- No medicine master/autocomplete.
- No prescription edit/cancel through Doctor Portal.

## 35. Technical Debt Impact

Relevant existing debt:

- TD-005 audit/PHI redaction remains important for production healthcare deployment.
- TD-006 authenticated multi-tenant integration test harness remains important for Doctor Portal relationship tests.
- TD-007 OpenAPI completeness affects generated client readiness.
- Existing frontend type debt must be handled or isolated before frontend release certification.

New planning debt:

- Doctor Portal should receive its own focused frontend validation suite because root typecheck contains unrelated failures.

## 36. Recommended Next Authorized Phase

Recommended next activity:

`SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5D_FRONTEND_FOUNDATION_IMPLEMENTATION_v1.0`

Recommended Phase 5D scope only:

- Doctor Workspace API client/types/query keys.
- Doctor context provider.
- Doctor route guard.
- Route namespace.
- Minimal navigation.
- No consultation UI beyond skeleton/route readiness unless separately authorized.

## 37. Final Decision

🟢 `FRONTEND ARCHITECTURE ALIGNED AND IMPLEMENTATION PLAN READY — AUTHORIZATION REQUIRED`

Implementation must not begin until the next governed frontend implementation phase is explicitly authorized.
