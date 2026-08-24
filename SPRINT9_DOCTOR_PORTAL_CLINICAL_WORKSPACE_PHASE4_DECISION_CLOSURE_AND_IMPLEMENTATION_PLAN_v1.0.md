# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0

## 1. Executive Summary

This document performs the governed decision closure and implementation planning for Sprint 9 Phase 4: Doctor Portal Clinical Workspace clinical relationship, consultation architecture, diagnosis, prescription, historical access, and full backend/frontend implementation planning.

The prior Phase 4 alignment review concluded:

🟡 ARCHITECTURE PARTIALLY ALIGNED — DECISIONS REQUIRED

This decision closure verifies that finding against the current repository. The current HMS implementation has strong foundations for Appointment, Patient, Doctor, Encounter, MedicalRecord, Prescription, Audit, IAM/RBAC, hospital scoping, Doctor identity resolution, and Doctor appointment/patient workspace authorization.

The approved target architecture is:

```text
Appointment
→ Doctor-scoped appointment authorization
→ Start Clinical Workflow
→ Encounter
→ Primary MedicalRecord
→ Diagnosis as MedicalRecord content for Sprint 9
→ Prescription linked to Encounter and, when available, MedicalRecord
→ MedicalRecord finalization/lock
→ Appointment completion
→ Historical access derived from clinical artifacts, not appointment alone
```

All mandatory Phase 4 architecture decisions are closed sufficiently for controlled implementation planning. Implementation must not begin until separately authorized.

Final decision: 🟢 IMPLEMENTATION PLAN READY — AUTHORIZATION REQUIRED TO BEGIN CODING

## 2. Phase Objective

The objective of this phase is to close the remaining architecture decisions from the Phase 4 clinical relationship alignment review and convert them into an implementation-ready plan covering backend, frontend, schema, migration, APIs, authorization, services, repositories, validation, transactions, tests, and browser E2E certification.

## 3. Scope and Non-Goals

DECISION CLOSURE + IMPLEMENTATION PLANNING ONLY.

NO PRODUCTION IMPLEMENTATION PERFORMED.

In scope:

- Verify Phase 4 findings against current code.
- Close consultation architecture decisions.
- Close clinical relationship trigger rules.
- Close historical Doctor-to-Patient access rules.
- Define approved backend implementation plan.
- Define approved frontend implementation plan.
- Define implementation phasing and certification strategy.

Out of scope:

- Production code changes.
- Prisma schema changes.
- Migrations.
- API implementation.
- DTO implementation.
- RBAC implementation.
- Frontend implementation.
- Tests.
- Swagger/OpenAPI changes.
- Phase 5 execution.

## 4. Sources Reviewed

- `AGENTS.md`
- `docs/ARCHITECTURE_FREEZE_v1.0.md`
- `docs/RELEASE_CHECKPOINT_v1.0.md`
- `docs/TECHNICAL_DEBT.md`
- `backend/prisma/schema.prisma`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE2_DOCTOR_PASSWORD_LIFECYCLE_AND_IDENTITY_RESOLUTION_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE3_DOCTOR_PATIENT_AUTHORIZATION_AND_APPOINTMENT_WORKSPACE_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_CLINICAL_RELATIONSHIP_AND_CONSULTATION_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `backend/src/modules/appointments`
- `backend/src/modules/doctors`
- `backend/src/modules/patients`
- `backend/src/modules/medical-records`
- `backend/src/modules/prescriptions`
- `backend/src/modules/audit`
- `backend/src/modules/rbac`
- `src/app/AppRouter.tsx`
- `src/context/AuthContext.tsx`
- Existing unit/integration tests related to appointments, doctor workspace, medical records, prescriptions, auth, and RBAC

Applicable BDD/ISD/ESAD note:

- The repository uses `AGENTS.md`, `docs/ARCHITECTURE_FREEZE_v1.0.md`, and sprint governance artifacts as the locally available governing architecture documents. Separate root-level BDD, ISD, and ESAD files were not found during this planning pass.

## 5. Repository Baseline

| Item | Baseline |
|---|---|
| Branch | `release/v1.0.0` |
| Worktree | Dirty before this phase |
| Root `TECHNICAL_DEBT.md` | Not present |
| Technical debt register | Present at `docs/TECHNICAL_DEBT.md` |
| Phase type | Planning-only |
| Intended changed file | This report only |

Pre-existing uncommitted changes were present before this phase, including backend billing, doctor, laboratory, patient, RBAC files; frontend billing, laboratory, patient files; Sprint 8/9 reports; QA evidence; and Doctor Portal backend files from previous phases. These were not reverted or modified by this planning activity.

Baseline table:

| Area | Current State | Source Verified |
|---|---|---|
| Appointment | Hospital-scoped scheduling aggregate with status lifecycle and relations to Encounter/MedicalRecord | `schema.prisma`, `appointments.policy.ts` |
| Doctor | `DoctorProfile` is hospital-scoped and can link to `User` | `schema.prisma`, doctors module |
| Patient | Hospital-scoped patient aggregate with clinical/financial relationships | `schema.prisma`, patients module |
| Encounter | Existing clinical event/access boundary with open/closed/cancelled status | `schema.prisma`, medical-records repository/service |
| MedicalRecord | Existing clinical documentation artifact with lifecycle, versioning, lock, and amendment | `schema.prisma`, medical-records service/policy/tests |
| Prescription | Existing prescription aggregate with items, lifecycle, versioning, and optional Encounter/MedicalRecord links | `schema.prisma`, prescriptions service/routes/tests |
| Audit | Middleware and `AuditLog` model exist; medical records and doctor workspace events are audited | audit module, routes |
| Doctor Identity | Implemented through `DoctorIdentityService` | Phase 2 report, doctors module |
| Doctor Authorization | Active appointment relationship implemented for Phase 3 | Phase 3 report, `doctor-patient-authorization.service.ts` |
| Frontend Auth | Existing IAM login/AuthContext/localStorage/sessionStorage pattern | `src/context/AuthContext.tsx` |
| Frontend Routing | Existing `AppRouter`, `ProtectedRoute`, `PermissionRoute`, lazy-loaded module routes | `src/app/AppRouter.tsx` |
| Frontend Doctor Workspace | Not implemented yet | `AppRouter` and frontend search |

## 6. Verification of Phase 4 Architecture Findings

| Finding | Classification | Verification |
|---|---|---|
| Appointment-to-clinical transition ambiguity | VERIFIED | Appointment lifecycle exists, but no Doctor Portal consultation start command exists |
| Encounter responsibility | VERIFIED | Encounter exists and is created/reused by MedicalRecord registration |
| MedicalRecord responsibility | VERIFIED | MedicalRecord owns diagnosis/treatment/notes/status/version/lock/amendment |
| Consultation aggregate ambiguity | VERIFIED | No `Consultation` model/module exists |
| Historical Doctor-to-Patient access gap | VERIFIED | DoctorPatientAuthorizationService checks only scheduled/confirmed/checked_in appointments |
| Appointment completion interaction with clinical finalization | VERIFIED | Appointment completion does not enforce MedicalRecord finalization |
| Diagnosis ownership gap | VERIFIED | No separate Diagnosis model; diagnosis is free text on MedicalRecord |
| Prescription ownership alignment | PARTIALLY VERIFIED | Prescription exists and can link to Encounter/MedicalRecord, but Doctor Portal linkage is not mandatory |
| Clinical immutability/amendment requirements | VERIFIED | MedicalRecord lock/amendment model exists |
| Multiple Doctor access rules | REQUIRES DECISION | No explicit care continuity policy exists |
| Existing frontend readiness/gaps | VERIFIED | No dedicated Doctor Portal frontend routes/pages exist |

## 7. Architecture Decisions Closed

### Decision PH4-D01

| Field | Decision |
|---|---|
| Question | What event establishes the governed clinical relationship? |
| Options considered | Appointment scheduled, Appointment checked_in, Doctor starts consultation, First draft saved, Encounter created |
| Evidence | Appointment is scheduling; Encounter exists as clinical event; MedicalRecord service creates/reuses Encounter; Phase 3 denies completed appointment-only access |
| Final decision | APPROVED: Encounter creation/reuse during Doctor Start Clinical Workflow establishes the clinical relationship |
| Reason | Encounter is the existing clinical boundary and avoids treating scheduling as clinical care |
| Consequences | Historical access derives from Encounter/MedicalRecord/Prescription, not appointment alone |

Preconditions:

- Authenticated user.
- Active hospital context.
- Resolved active DoctorProfile.
- Appointment belongs to same hospital, patient, and doctor.
- Appointment status is `checked_in` by default.

Implementation note:

- `confirmed` may be supported later for telehealth or remote consultation only after explicit workflow governance.

### Decision PH4-D02

| Field | Decision |
|---|---|
| Question | What clinical aggregate should Sprint 9 use? |
| Options considered | Appointment→Encounter→MedicalRecord, Appointment→Consultation, Appointment→Encounter with MedicalRecord/Diagnosis/Prescription, repository-specific architecture |
| Evidence | No Consultation model exists; Encounter and MedicalRecord already exist with appropriate responsibilities |
| Final decision | APPROVED: Use Encounter as clinical relationship boundary and MedicalRecord as primary consultation documentation |
| Reason | Reuses current architecture and avoids duplicate clinical ownership |
| Consequences | UI may say "Consultation"; backend persists through Encounter + MedicalRecord |

### Decision PH4-D03

| Field | Decision |
|---|---|
| Question | Appointment to Encounter cardinality |
| Final decision | APPROVED: One appointment may have 0 or 1 primary consultation Encounter |
| Evidence | Current schema allows many; repository already reuses first encounter by appointment |
| Consequences | Future implementation should add duplicate prevention and preferably database uniqueness for appointment-owned Encounter |

Approved rule:

- 0 Encounter before clinical workflow starts.
- 1 Encounter after clinical workflow starts.
- Many Encounters per appointment are rejected for Sprint 9 primary consultation workflow.
- Follow-up consultations require new appointments/encounters unless future governance approves otherwise.

### Decision PH4-D04

| Field | Decision |
|---|---|
| Question | Encounter to MedicalRecord cardinality |
| Final decision | APPROVED: One Encounter may have one primary consultation MedicalRecord plus amendment/version records |
| Evidence | MedicalRecord supports parent/amendments/version/lock |
| Consequences | Service must distinguish primary consultation note from amendments |

### Decision PH4-D05

| Field | Decision |
|---|---|
| Question | What does "Consultation" mean in the UI? |
| Final decision | APPROVED: Consultation is UX terminology for Encounter + primary MedicalRecord workflow |
| Consequences | Backend entity names should remain Encounter and MedicalRecord unless schema governance later adds Consultation |

UX mapping:

| UX Action | Backend Operation |
|---|---|
| Start Consultation | Create/reuse Encounter + create/reuse draft primary MedicalRecord |
| Save Consultation | Update draft/in-progress MedicalRecord |
| Finalize Consultation | Transition MedicalRecord to completed and optionally lock according to workflow |
| View Consultation | Read Encounter + MedicalRecord + related prescriptions/history |
| Amend Consultation | Create amendment MedicalRecord from locked parent if approved by RBAC |

### Decision PH4-D06

| Field | Decision |
|---|---|
| Question | Can consultation start before checked-in? |
| Final decision | REJECTED for standard OPD Sprint 9 workflow |
| Reason | `scheduled` and `confirmed` are scheduling/prep statuses and are vulnerable to cancellation/no-show |
| Consequence | Start clinical workflow requires `checked_in` |

### Decision PH4-D07

| Field | Decision |
|---|---|
| Question | Can an Encounter exist before consultation content? |
| Final decision | APPROVED only inside Start Clinical Workflow transaction that also creates/reuses primary draft MedicalRecord |
| Reason | Prevent orphaned clinical relationships with no documentation |

### Decision PH4-D08

| Field | Decision |
|---|---|
| Question | Can draft exist without finalization? |
| Final decision | APPROVED temporarily |
| Reason | Real consultations may be saved before completion |
| Consequence | Drafts must remain visible as pending clinical work and block appointment completion unless explicitly abandoned/cancelled |

### Decision PH4-D09

| Field | Decision |
|---|---|
| Question | Must consultation be finalized before appointment completion? |
| Final decision | APPROVED |
| Reason | Appointment completion should not close a clinical visit with unfinished documentation |

### Decision PH4-D10

| Field | Decision |
|---|---|
| Question | Finalized clinical data mutability |
| Final decision | APPROVED: finalized/locked records are immutable; corrections require amendment/versioning |
| Evidence | Current MedicalRecord policy supports lock/amend |

### Decision PH4-D11

| Field | Decision |
|---|---|
| Question | Historical Doctor-to-Patient access |
| Final decision | APPROVED: bounded access through authored clinical artifacts |
| Rule | Completed appointment alone grants no ongoing chart access |
| Consequence | Authorization service must add clinical relationship sources |

### Decision PH4-D12

| Field | Decision |
|---|---|
| Question | Diagnosis implementation scope |
| Final decision | APPROVED: Sprint 9 uses `MedicalRecord.diagnosis` free text |
| Deferred | Structured diagnosis table, ICD/SNOMED, primary/secondary, diagnosis lifecycle |

### Decision PH4-D13

| Field | Decision |
|---|---|
| Question | Prescription parent aggregate |
| Final decision | APPROVED: Prescription remains its own aggregate, linked to Encounter and MedicalRecord when created from consultation |
| Consequence | Prescription does not own consultation and does not directly create billing charges in Sprint 9 |

## 8. Decisions Still Open

No mandatory Phase 4 decision remains open for implementation planning.

Deferred future governance items:

- Telehealth or remote consultation start from `confirmed` status.
- Structured diagnosis model.
- Medicine master/formulary integration.
- Break-glass emergency access.
- Department/team-based historical chart sharing beyond authored clinical artifacts.
- Legal/compliance-grade audit immutability hardening.

These are not Sprint 9 Phase 4 blockers.

## 9. Approved Target Clinical Architecture

```text
Doctor Login
→ Existing IAM Auth
→ Active Hospital Context
→ Doctor Identity Resolution
→ My Appointments / My Patients
→ Appointment checked_in
→ Start Clinical Workflow
→ Encounter open
→ Primary MedicalRecord draft
→ Save Draft / Update In Progress
→ Diagnosis captured in MedicalRecord.diagnosis
→ Prescription created and linked to Encounter + MedicalRecord
→ Finalize MedicalRecord
→ Lock MedicalRecord
→ Complete Appointment
→ Historical access derived from Encounter/MedicalRecord/Prescription
```

## 10. Clinical Relationship Model

The clinical relationship is derived, not stored as a new standalone table in Sprint 9.

Approved relationship sources:

- Current appointment relationship: `scheduled`, `confirmed`, `checked_in`.
- Active clinical relationship: Encounter in same hospital/patient/doctor.
- Historical clinical relationship: locked/completed MedicalRecord in same hospital/patient/doctor.
- Scope-limited prescription relationship: Prescription in same hospital/patient/doctor for prescription-related history.

Rejected relationship sources:

- Completed appointment without clinical artifact.
- Cancelled appointment.
- No-show appointment.
- Client-supplied doctor id.
- Frontend route visibility.

## 11. Aggregate and Ownership Model

| Entity | Owner | Responsibility |
|---|---|---|
| Appointment | Appointments module | Scheduling and visit status |
| Encounter | Clinical/medical-records module | Clinical event and access boundary |
| MedicalRecord | Clinical/medical-records module | Consultation documentation and immutability |
| Diagnosis | MedicalRecord for Sprint 9 | Free-text diagnosis content |
| Prescription | Prescriptions module | Medication order lifecycle |
| DoctorPatientAuthorization | Doctors module | Doctor-scoped authorization boundary |
| Audit | Audit module | Access and mutation audit trail |

## 12. Appointment / Clinical Lifecycle

Approved target lifecycle:

| From | To | Trigger | Actor | Preconditions | Authorization | Transaction | Audit |
|---|---|---|---|---|---|---|---|
| `scheduled` | `confirmed` | Confirm appointment | Front desk / admin | Appointment valid | Appointment permission | Appointment transaction | Appointment audit |
| `confirmed` | `checked_in` | Patient arrival | Front desk / admin | Patient present | Appointment permission | Appointment transaction | Appointment audit |
| `checked_in` | Encounter open + MedicalRecord draft | Start Consultation | Doctor | Doctor owns appointment | Doctor role + relationship guard | Required | Consultation start audit |
| MedicalRecord draft | in_progress/draft update | Save Consultation | Doctor | Active consultation | Doctor owns record | Recommended | Save audit |
| MedicalRecord draft/in_progress | completed | Finalize Consultation | Doctor | Required fields complete | Doctor owns record | Required | Finalize audit |
| completed | locked | Lock/finalize record | Doctor/system policy | Completed record | Lock permission/ownership | Required | Lock audit |
| `checked_in` | `completed` | Complete appointment | Doctor/front desk per workflow | Consultation finalized | Appointment + clinical guard | Required if coupled | Completion audit |

Mandatory lifecycle answers:

| Question | Decision |
|---|---|
| Can consultation start before checked_in? | REJECTED for standard Sprint 9 OPD |
| Can Encounter exist before consultation content? | APPROVED only transactionally with draft MedicalRecord |
| Can draft exist without finalization? | APPROVED temporarily |
| Can appointment complete with unfinished draft? | REJECTED |
| Must consultation finalize before appointment completion? | APPROVED |
| Can finalized content exist while appointment is non-completed? | APPROVED temporarily; appointment completion should follow |
| Cancellation after draft creation | DEFERRED to abnormal workflow; must require explicit abandon/cancel clinical workflow |
| No-show | REJECTED as clinical start source |
| Doctor starts but abandons consultation | Draft remains pending; future cleanup/escalation workflow required |

## 13. Immutability and Amendment Policy

Approved model:

- Draft and in-progress records are mutable by the authorized owner.
- Completed records may be locked.
- Locked records are immutable.
- Corrections require amendments as new versioned records.
- Original content must remain preserved.
- Actor and timestamp attribution are mandatory.

This aligns with current `MedicalRecordPolicy`, `LockPolicy`, `AmendmentPolicy`, and `MedicalRecordService`.

## 14. Historical Doctor-Patient Access Model

Approved minimum-necessary rule:

| Scenario | Access |
|---|---|
| Doctor has scheduled/confirmed/checked_in appointment | Current patient workspace access |
| Doctor has completed appointment only | No ongoing chart access |
| Doctor authored Encounter/MedicalRecord | Bounded historical access to authored clinical record and necessary patient summary |
| Doctor authored Prescription | Bounded prescription history access |
| Doctor B has later appointment | Access current patient summary and governed clinical history visible under hospital policy; not unrestricted access to Doctor A private drafts |
| Doctor profile inactive | Deny new portal access; preserve authored historical records |
| User disabled | Deny portal access |
| Hospital membership revoked | Deny hospital access |

Doctor A can access records authored by Doctor A and necessary patient context. Doctor B can access finalized clinically relevant history only through a valid current relationship and approved history endpoint. Draft records authored by another doctor are not broadly visible.

## 15. Multi-Doctor and Care Continuity Rules

| Scenario | Decision |
|---|---|
| Doctor A completes consultation; Doctor B later has appointment | Doctor B may view approved finalized clinical summary/history, not Doctor A drafts |
| Doctor A and B have active appointments | Each can access the patient through their own appointment relationship |
| Appointment reassigned before clinical workflow | New assigned doctor can start consultation |
| Appointment reassigned after clinical workflow starts | Requires governed transfer; original clinical author remains preserved |
| Doctor inactive after finalizing records | No new portal access; historical authored records retained |
| Doctor account disabled after finalizing records | No login/access; records retained |
| Patient visits different department | Access follows current appointment and approved historical visibility |

## 16. Diagnosis Architecture Decision

Diagnosis belongs to MedicalRecord for Sprint 9.

Approved implementation scope:

- Single free-text diagnosis field.
- Diagnosis editable while MedicalRecord is draft/in-progress.
- Diagnosis immutable after lock.
- Corrections through amendment.

Deferred:

- Multiple diagnosis rows.
- Primary/secondary diagnosis.
- ICD/SNOMED.
- Diagnosis master.
- Diagnosis analytics/reporting.

## 17. Prescription Architecture Decision

Prescription remains separate from MedicalRecord but collaborates with consultation context.

Approved rules:

- Parent relationship: hospital + patient + doctor.
- Consultation context: Encounter required when created from Doctor Portal consultation.
- MedicalRecord link required once a primary MedicalRecord exists.
- Multiple prescriptions per consultation allowed.
- Multiple medicine items per prescription already supported.
- Draft/active/cancel lifecycle remains from existing prescription module.
- Edits/cancellation require version checks.
- Pharmacy and billing charge creation remain separate future integrations.

## 18. Backend Implementation Plan

### 18.1 Data Model

| Model | Change | Reason | Migration Required |
|---|---|---|---|
| Encounter | Add uniqueness for primary appointment encounter if approved in schema phase | Prevent duplicate clinical relationship | Yes |
| MedicalRecord | Optional marker for primary consultation record may be needed if uniqueness cannot be inferred | Distinguish primary note from amendments | Possibly |
| Prescription | No immediate field required if existing Encounter/MedicalRecord links are used | Reuse existing model | No |
| Diagnosis | No new model for Sprint 9 | Use MedicalRecord.diagnosis | No |
| Consultation | No new model | UX concept only | No |

### 18.2 Migration

Planned migration only if schema governance authorizes uniqueness enforcement:

- Add composite uniqueness or partial unique strategy for one primary Encounter per appointment.
- If Prisma cannot express needed partial uniqueness with nullable appointment handling, service-level duplicate prevention must be used and database constraint deferred.

No migration is created in this planning phase.

### 18.3 Constraints / Indexes

Planned:

- Encounter lookup index for `hospitalId`, `appointmentId`.
- Doctor historical access indexes for Encounter/MedicalRecord by `hospitalId`, `doctorId`, `patientId`.
- Prescription history indexes by `hospitalId`, `doctorId`, `patientId`.
- Uniqueness for one primary appointment Encounter if approved.

### 18.4 Modules

| Module | Classification | Planned Responsibility |
|---|---|---|
| `doctors` | MODIFY EXISTING | Extend authorization to clinical relationship; Doctor Portal consultation facade |
| `medical-records` | MODIFY EXISTING | Reuse Encounter/MedicalRecord lifecycle; add consultation-safe service methods if needed |
| `prescriptions` | MODIFY EXISTING | Enforce consultation linkage for Doctor Portal prescription creation |
| `appointments` | MODIFY EXISTING | Prevent completion with unfinished consultation draft |
| `audit` | REUSE EXISTING | Add consultation lifecycle event usage |
| `rbac` | MODIFY EXISTING | Add Doctor Portal clinical permissions if not already present |
| `patients` | REUSE EXISTING | Patient summary through doctor-scoped facade |

### 18.5 Services

Planned services/responsibilities:

- `DoctorClinicalWorkspaceService`: aggregate Doctor Portal clinical workspace reads.
- `DoctorConsultationService`: start/resume/save/finalize consultation workflow.
- Extend `DoctorPatientAuthorizationService`: active and historical relationship checks.
- Reuse `MedicalRecordService`: persistence/lifecycle operations.
- Reuse `PrescriptionService`: prescription operations, with Doctor Portal validation wrapper.

### 18.6 Repositories

Repository requirements:

- Find Encounter by hospital + appointment.
- Find primary MedicalRecord by hospital + encounter.
- Search authorized clinical history by hospital + patient + authorized relationship.
- Check authored historical relationship by Encounter/MedicalRecord/Prescription.
- Avoid N+1 queries in patient clinical workspace.
- Never accept client-controlled doctor scope.
- Always scope by hospital.

### 18.7 APIs

Conceptual API plan:

| Capability | Method | Route Pattern | Authorization | Request | Response | Error Cases |
|---|---|---|---|---|---|---|
| Doctor self | GET | `/doctor-workspace/me` | Doctor role | none | doctor context | 401/403/409 |
| My appointments | POST | `/doctor-workspace/appointments/search` | Doctor role | search filters | paged appointments | 401/403/422 |
| Appointment detail | GET | `/doctor-workspace/appointments/:appointmentNumber` | Doctor owns appointment | appointmentNumber | appointment detail | 401/403/404 |
| My patients | POST | `/doctor-workspace/patients/search` | Doctor role + relationship | search filters | paged patients | 401/403/422 |
| Patient workspace | GET | `/doctor-workspace/patients/:patientNumber/clinical-workspace` | relationship guard | patientNumber | summary/history/current workflow | 401/403/404 |
| Start consultation | POST | `/doctor-workspace/appointments/:appointmentNumber/consultation/start` | checked_in relationship | optional chief complaint | Encounter + MedicalRecord | 400/401/403/404/409/422 |
| Save consultation | PATCH | `/doctor-workspace/consultations/:medicalRecordId` | owner + version | record fields/version | MedicalRecord | 401/403/404/409/422 |
| Finalize consultation | POST | `/doctor-workspace/consultations/:medicalRecordId/finalize` | owner + version | required final fields/version | MedicalRecord | 401/403/404/409/422 |
| Add prescription | POST | `/doctor-workspace/consultations/:medicalRecordId/prescriptions` | owner + active consultation | prescription fields | prescription | 401/403/404/409/422 |
| Clinical history | POST | `/doctor-workspace/patients/:patientNumber/clinical-history/search` | relationship guard | filters | bounded history | 401/403/404/422 |

Route names are conceptual and must be validated during API contract governance.

### 18.8 Validation

Required validation:

- Appointment number exists in hospital.
- Appointment belongs to resolved doctor and patient.
- Appointment status is `checked_in` for clinical start.
- No duplicate primary Encounter.
- No duplicate primary MedicalRecord.
- MedicalRecord version matches expected version.
- Required fields for finalization.
- Diagnosis length and content.
- Prescription item count and fields.
- Encounter/MedicalRecord/Prescription ownership consistency.
- Hospital scope for every operation.

### 18.9 Transactions

Atomic operations:

- Start clinical workflow: create/reuse Encounter + create/reuse draft MedicalRecord + audit.
- Finalize consultation: validate version + update MedicalRecord status + optional lock + audit.
- Appointment completion with clinical finalization verification.
- Prescription creation from consultation if attached in same user action.

Rollback behavior:

- No orphan Encounter without draft MedicalRecord.
- No appointment completion if clinical finalization fails.
- No prescription commit if consultation ownership validation fails.

### 18.10 Idempotency / Concurrency

Required protection:

- Double-click Start Consultation returns existing Encounter/MedicalRecord.
- Concurrent Start Consultation prevents duplicate Encounter/MedicalRecord.
- Save/finalize uses expected version.
- Duplicate finalization returns conflict or stable finalized state based on contract.
- Patient workspace reads remain scoped after retries/deep links.

### 18.11 Audit

Required audit events:

- `doctor_workspace.consultation.start`
- `doctor_workspace.consultation.read`
- `doctor_workspace.consultation.save`
- `doctor_workspace.consultation.finalize`
- `doctor_workspace.consultation.lock`
- `doctor_workspace.consultation.amend`
- `doctor_workspace.clinical_history.read`
- `doctor_workspace.prescription.create`

Audit metadata must avoid raw clinical note, diagnosis, treatment, and prescription free-text unless explicitly approved.

## 19. Frontend Implementation Plan

### 19.1 IAM / Doctor Entry

Reuse existing IAM login flow, `AuthContext`, `ProtectedRoute`, and hospital context. No separate Doctor login is approved.

Frontend must handle:

- Unauthorized session.
- Forbidden Doctor Portal access.
- Ambiguous DoctorProfile conflict.
- Session expiration.
- Active hospital context.

### 19.2 Admin Doctor Provisioning UI

Plan Admin-side UI enhancements:

- Create Doctor profile with linked IAM user.
- Link existing user to DoctorProfile where approved.
- Capture temporary credential only according to current security policy.
- Do not display plaintext password after creation unless explicitly approved.
- Present atomic provisioning failures clearly.

### 19.3 Doctor Dashboard

Minimum scope:

- Today's appointments.
- Upcoming appointments.
- Pending consultation drafts.
- Quick links to active patient workspaces.

No unsupported metrics.

### 19.4 My Appointments

Plan:

- Doctor-scoped list.
- Search/filter/pagination matching backend.
- Appointment detail by appointment number.
- Start Consultation action only when appointment is `checked_in`.
- Resume Consultation action when draft exists.

### 19.5 My Patients

Plan:

- Doctor-authorized patient list only.
- Search and pagination.
- Patient summary.
- Access denied and not found states.
- No global patient directory for Doctor role.

### 19.6 Patient Clinical Workspace

Layout:

```text
Patient Header
├── Permitted demographics
├── Current appointment context
├── Current consultation workspace
├── Authorized clinical history
├── Prescriptions
├── Laboratory history
└── Radiology history
```

Data must come from doctor-scoped backend endpoints.

### 19.7 Consultation UI

UI states:

- Not started.
- Draft.
- In progress.
- Completed.
- Locked/finalized read-only.
- Amendment available only when authorized.

Actions:

- Start.
- Save draft.
- Finalize.
- View finalized.
- Create amendment if approved.

Concurrent update handling must surface version conflict and reload option.

### 19.8 Diagnosis UI

Sprint 9 scope:

- Single diagnosis text area.
- Required for finalization if governance enforces.
- Read-only after lock.
- Amendment-based correction.

No ICD/SNOMED or multiple diagnosis UI in Sprint 9.

### 19.9 Prescription UI

Plan:

- Prescription section inside consultation workspace.
- Medicine name, dosage, frequency, duration, quantity, instructions.
- Add/remove line items.
- Draft/active/cancel states according to backend.
- Read-only historical prescriptions.

Do not invent fields absent from backend model.

### 19.10 Clinical History

Plan:

- Clearly separate current appointment access from historical clinical access.
- Do not show records the backend denies.
- Show finalized historical records according to approved relationship model.
- Draft records by other doctors remain hidden.

### 19.11 Password Change

Reuse existing `/auth/change-password` lifecycle. Do not duplicate password validation or reset logic.

### 19.12 Routes and Navigation

Proposed routes:

| Route | Actor | Purpose | Backend Dependency | Authorization |
|---|---|---|---|---|
| `/doctor` | Doctor | Dashboard | `/doctor-workspace/me`, appointments search | Doctor role |
| `/doctor/appointments` | Doctor | My appointments | appointment search | Doctor role |
| `/doctor/appointments/:appointmentNumber` | Doctor | Appointment detail | appointment detail | Doctor owns appointment |
| `/doctor/patients` | Doctor | My patients | patient search | relationship guard |
| `/doctor/patients/:patientNumber` | Doctor | Patient workspace | clinical workspace | relationship guard |
| `/doctor/consultations/:medicalRecordId` | Doctor | Consultation workspace/deep link | consultation detail | owner/historical guard |
| `/auth/change-password` or existing equivalent | Authenticated user | Password change | existing IAM | authenticated |

Routes must be added to existing `AppRouter` pattern, not a separate React app.

## 20. Security and PHI Controls

Backend must independently enforce:

- Authentication.
- Active hospital context.
- Doctor identity resolution.
- RBAC/role checks.
- Relationship authorization.
- Resource ownership.
- Tenant scoping.
- Expected version.
- PHI-minimized audit metadata.

Frontend may request only:

- Data visible under current Doctor role.
- Patient identifiers by business number.
- Appointment identifiers by appointment number.
- Consultation details through authorized routes.

Frontend route guards are not authorization.

## 21. Testing Strategy

Unit tests:

- Doctor identity.
- Doctor-patient authorization through appointment and clinical artifacts.
- Start consultation duplicate prevention.
- MedicalRecord lifecycle.
- Historical access.
- Prescription consultation linkage.
- Appointment completion guard.

Integration tests:

- Transactional start consultation.
- Duplicate start concurrency.
- Cross-hospital denial.
- Cross-doctor denial.
- Appointment completion with draft rejection.
- Finalization + historical access.

Frontend tests:

- Doctor route guards.
- My Appointments list/detail.
- My Patients list/detail.
- Start/resume consultation states.
- Draft/finalized read-only behavior.
- Unauthorized/forbidden/session-expired states.

## 22. Browser E2E Certification Plan

Mandatory future E2E scenarios:

1. Admin Provisioning: Admin creates Doctor + account; Doctor authenticates.
2. Doctor Isolation: Doctor A sees own appointment; Doctor B cannot access it.
3. Clinical Workflow: checked-in appointment → start consultation → save draft → add diagnosis → add prescription → finalize → complete appointment.
4. Historical Access: finalized record grants bounded access; completed appointment alone does not.
5. Cross-Hospital Isolation: same patient/doctor identifiers across hospitals remain isolated.
6. Concurrency: double-click start does not create duplicate Encounter/MedicalRecord.

## 23. Implementation Phases

| Phase | Objective | Backend | Frontend | Tests | Dependencies | Completion Criteria |
|---|---|---|---|---|---|---|
| Phase 5A | Clinical Backend Foundation | relationship extension, consultation service, encounter/record duplicate prevention, APIs | none | unit/integration | Phase 4 plan approval | backend clinical start/resume/save/finalize contract ready |
| Phase 5B | Clinical Data Features | prescription linkage, historical access, appointment completion guard, audit events | none | unit/integration/security | Phase 5A | clinical data lifecycle and history rules verified |
| Phase 5C | Doctor Portal Frontend | API client/hooks, dashboard, appointments, patients, clinical workspace, diagnosis, prescription | React Query/UI tests | Phase 5B API contract | Doctor UI functional without replacing existing app |
| Phase 6 | Integration and Certification | fixes only if authorized | E2E validation | browser E2E, regression, multi-hospital | Phase 5C | certified Doctor Portal clinical workflow |

## 24. Technical Debt Impact

Existing debt impacted:

| Debt | Impact |
|---|---|
| TD-001 Appointment Number Concurrency Safety | Appointment number remains relevant for Doctor Portal routes |
| TD-002 Shared Number Generator Service | Encounter number currently uses local generation; future shared generator recommended |
| TD-005 Audit Log Immutability & PHI Redaction | Consultation audit must avoid PHI-heavy metadata; compliance-grade hardening remains open |
| TD-006 Authenticated Multi-Tenant Integration Test Harness | Phase 4 requires stronger cross-hospital authenticated tests |
| TD-007 OpenAPI Contract Completeness | New Doctor Portal clinical APIs require contract-complete documentation |

New debt to track after implementation planning approval:

- Clinical relationship uniqueness hardening if database uniqueness is deferred.
- Doctor Portal historical access performance optimization after real usage patterns.
- Structured diagnosis deferred scope.

## 25. Risks and Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Duplicate Encounter under concurrent start | High | Transaction + uniqueness/service idempotency |
| Overbroad historical PHI access | High | Minimum-necessary relationship guard |
| Appointment completed with unfinished draft | High | Completion guard |
| Prescription not linked to consultation context | Medium | Doctor Portal prescription wrapper validation |
| Frontend uses broad patient APIs | High | Doctor-scoped APIs only |
| Audit contains PHI content | High | Metadata redaction rules |
| Existing worktree dirty | Administrative | Isolate future implementation changes and review diffs carefully |

## 26. Files Expected to Change in Future Implementation

Backend:

- `backend/src/modules/doctors/doctor-patient-authorization.service.ts`
- `backend/src/modules/doctors/doctor-workspace.repository.ts`
- `backend/src/modules/doctors/doctor-workspace.service.ts`
- `backend/src/modules/doctors/doctor-workspace.validators.ts`
- Potential new `backend/src/modules/doctors/doctor-consultation.service.ts`
- `backend/src/modules/doctors/doctors.routes.ts`
- `backend/src/modules/doctors/doctors.controller.ts`
- `backend/src/modules/medical-records/medical-records.service.ts`
- `backend/src/modules/medical-records/medical-records.repository.ts`
- `backend/src/modules/prescriptions/prescriptions.service.ts`
- `backend/src/modules/appointments/appointments.service.ts`
- `backend/src/modules/rbac/rbac.constants.ts`
- `backend/src/docs/openapi.ts`

Prisma:

- `backend/prisma/schema.prisma` only if uniqueness/index governance authorizes it.

Migration:

- New Prisma migration only if schema changes are approved.

Frontend:

- `src/app/AppRouter.tsx`
- New `src/features/doctor-portal/**` or existing feature folder following current frontend conventions.
- Shared API client/hook files for Doctor Portal.
- Existing navigation/layout files if a Doctor entry point is required.

Tests:

- `backend/tests/unit/doctor-patient-authorization-service.test.ts`
- `backend/tests/unit/doctor-workspace-service.test.ts`
- New clinical consultation backend unit tests.
- New backend integration/security tests.
- New frontend component/route tests.
- Browser E2E evidence files.

Documentation:

- Future implementation report.
- OpenAPI documentation.
- QA certification reports.

## 27. Recommended Next Authorized Phase

SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5A_CLINICAL_BACKEND_FOUNDATION_IMPLEMENTATION_v1.0

Justification:

All mandatory Phase 4 decisions are closed for implementation planning. The next governed phase should implement only the backend clinical foundation: clinical relationship establishment, Encounter/MedicalRecord start/resume/save/finalize command boundary, duplicate prevention, relationship authorization extension, audit events, and backend tests.

Frontend implementation should not begin until the Phase 5A backend contract is implemented and reviewed.

## 28. Changed Files

Expected and actual changed file for this phase:

- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`

No backend production code changed.

No frontend production code changed.

No Prisma schema changed.

No migration created.

No APIs changed.

No RBAC changed.

No tests changed.

## 29. Final Decision

🟢 IMPLEMENTATION PLAN READY — AUTHORIZATION REQUIRED TO BEGIN CODING

Phase 4 decision closure is complete. Coding must not begin until the next governed implementation phase is explicitly authorized.
