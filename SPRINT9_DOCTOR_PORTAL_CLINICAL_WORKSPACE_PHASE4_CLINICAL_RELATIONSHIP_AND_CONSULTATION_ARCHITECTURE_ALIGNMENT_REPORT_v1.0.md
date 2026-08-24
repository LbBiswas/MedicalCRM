# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_CLINICAL_RELATIONSHIP_AND_CONSULTATION_ARCHITECTURE_ALIGNMENT_REPORT_v1.0

## 1. Executive Summary

This read-only Phase 4 architecture alignment review confirms that the current HMS codebase has a usable clinical foundation for the Doctor Portal: appointment ownership, doctor identity resolution, appointment-scoped doctor-patient authorization, Encounter persistence, MedicalRecord lifecycle controls, Prescription lifecycle controls, audit middleware, RBAC middleware, and tenant scoping are already present.

The implementation is not yet fully architecture-aligned for consultation execution because the exact point where an appointment becomes a governed clinical relationship has not been formally closed. The repository contains an `Encounter` model and `MedicalRecord` workflow, but there is no dedicated `Consultation` model, no separate `Diagnosis` model, and no Doctor Portal consultation command boundary. Current doctor-patient access is still limited to active appointment statuses: `scheduled`, `confirmed`, and `checked_in`.

Final recommendation: proceed to decision closure and implementation planning before coding Phase 4.

Final decision: 🟡 ARCHITECTURE PARTIALLY ALIGNED — DECISIONS REQUIRED

## 2. Review Scope

This was a read-only architecture review. No backend source code, frontend source code, Prisma schema, database migration, API contract, DTO, RBAC rule, test, Swagger document, or business workflow was modified.

The review focused on the transition from appointment-based doctor access into governed clinical relationship and consultation ownership for the future Doctor Portal clinical workspace.

## 3. Sources Reviewed

- `AGENTS.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE2_DOCTOR_PASSWORD_LIFECYCLE_AND_IDENTITY_RESOLUTION_REPORT_v1.0.md`
- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE3_DOCTOR_PATIENT_AUTHORIZATION_AND_APPOINTMENT_WORKSPACE_REPORT_v1.0.md`
- `backend/prisma/schema.prisma`
- `backend/src/modules/appointments`
- `backend/src/modules/doctors`
- `backend/src/modules/medical-records`
- `backend/src/modules/prescriptions`
- `backend/src/modules/audit`
- `backend/src/modules/rbac`
- Related unit tests for appointment validation, doctor workspace authorization, medical records, and prescriptions

## 4. Repository Baseline

- Branch reviewed: `release/v1.0.0`
- Repository state: dirty before this Phase 4 review began.
- Relevant pre-existing Sprint 9 artifacts and implementation files were already present, including doctor identity, doctor-patient authorization, doctor workspace service/repository/validators, medical record services, encounter repositories, and prescription services.
- This review created only this governance report.

## 5. Current Architecture Discovery

### Appointment

The `Appointment` model exists and includes hospital, patient, doctor, department, specialization, appointment date/time, appointment number, status, cancellation metadata, and relations to `Encounter`, `MedicalRecord`, and `RadiologyOrder`.

The governed appointment lifecycle currently supports:

| Current Status | Allowed Next Status |
|---|---|
| `draft` | `scheduled`, `cancelled` |
| `scheduled` | `confirmed`, `cancelled`, `no_show` |
| `confirmed` | `checked_in`, `completed`, `cancelled`, `no_show` |
| `checked_in` | `completed`, `cancelled` |
| `completed` | none |
| `cancelled` | none |
| `no_show` | none |

Current doctor-patient access for the Doctor Portal is based only on appointments in `scheduled`, `confirmed`, or `checked_in`.

### Patient

The `Patient` model exists with hospital scoping, patient number, demographic information, status, appointments, encounters, medical records, prescriptions, laboratory orders, radiology orders, financial account, and billing relationships. It is a stable anchor for clinical and financial workflows.

### Doctor

The `DoctorProfile` model exists and links a doctor profile to a user account, hospital, department, and specialization. Phase 2 introduced doctor identity resolution from the authenticated user and hospital context. Phase 3 uses that identity to scope Doctor Portal appointment and patient access.

### Encounter

The `Encounter` model exists with hospital, encounter number, patient, doctor, appointment, encounter type, status, chief complaint, started date, and closed date. Encounter statuses are currently `open`, `closed`, and `cancelled`.

The medical records service can create an encounter automatically when a medical record is registered with an appointment that does not yet have one. The repository can find an encounter by appointment, but the schema does not enforce one encounter per appointment.

### MedicalRecord

The `MedicalRecord` model exists with patient, doctor, appointment, encounter, record type, diagnosis, treatment, notes, record date, status, version, parent record, locked timestamp, creator, and amendment relationships.

The lifecycle supports:

`draft` → `in_progress` → `completed` → `locked` → `amended`

The current service supports registration, update, lock, and amend. Locked records cannot be modified directly; amendments are created as new versions linked to the locked parent.

### Consultation

No dedicated `Consultation` model or consultation module was found. The closest implemented concepts are `Encounter` and `MedicalRecord`.

Architecture implication: Phase 4 must decide whether consultation is represented by a distinct future `Consultation` aggregate, by an `Encounter` plus one governed `MedicalRecord`, or by a service-level consultation command boundary over the existing Encounter/MedicalRecord models.

### Diagnosis

No separate `Diagnosis` model was found. Diagnosis currently exists as a free-text `diagnosis` field on `MedicalRecord`.

Architecture implication: current implementation supports simple diagnosis documentation, but not structured diagnosis lists, primary/secondary diagnosis classification, coding, diagnosis lifecycle, or diagnosis-specific audit.

### Prescription

The `Prescription` and `PrescriptionItem` models exist. Prescriptions are hospital-scoped, patient-scoped, doctor-scoped, versioned, cancellable, and may optionally link to an `Encounter` and/or `MedicalRecord`.

Prescription statuses are `DRAFT`, `ACTIVE`, and `CANCELLED`. Prescription creation validates patient, doctor, hospital, optional encounter, optional medical record, item count, duplicate line numbers, medicine name, quantity, and lifecycle transitions.

### Audit

Audit infrastructure exists through middleware and the `AuditLog` model. Medical record create, read, update, lock, and amend actions write audit records. Doctor workspace appointment and patient read operations also record audit events.

## 6. Phase3 → Phase4 Transition Analysis

Phase 3 correctly limited doctor access to active appointment relationships. That was appropriate for appointment workspace, but it is insufficient for consultation and historical clinical access.

Phase 3 current authorization rule:

| Appointment Status | Phase 3 Access |
|---|---|
| `draft` | denied |
| `scheduled` | allowed |
| `confirmed` | allowed |
| `checked_in` | allowed |
| `completed` | denied |
| `cancelled` | denied |
| `no_show` | denied |

Phase 4 must add a clinical relationship source beyond active appointment status. Completed appointments alone should not create permanent doctor access. A completed appointment should create historical clinical access only when a governed clinical artifact exists, such as an encounter, medical record, prescription, or other authorized clinical record.

## 7. Clinical Relationship Transition Decision

Recommended alignment decision:

An appointment becomes a governed clinical relationship when the doctor starts or records the consultation by creating or reusing an Encounter for the patient, doctor, hospital, and appointment.

The appointment itself is a scheduling relationship. The Encounter is the clinical relationship boundary. The MedicalRecord is the clinical documentation artifact within that boundary.

Recommended transition:

`Appointment scheduled/confirmed/checked_in` → `Encounter open` → `MedicalRecord draft/in_progress` → `MedicalRecord completed` → `MedicalRecord locked` → historical clinical access

Decision still required: whether the official clinical start may occur from `confirmed` appointments or must require `checked_in`. For ordinary OPD workflows, `checked_in` is the safer default.

## 8. Appointment-to-Clinical Lifecycle

Recommended governed lifecycle:

| Step | Business Meaning | Current Support | Alignment Decision |
|---|---|---|---|
| Appointment created | Scheduling intent | Supported | Not clinical access beyond appointment workspace |
| Appointment confirmed | Patient expected to attend | Supported | May permit preparation access |
| Appointment checked in | Patient present / visit active | Supported | Preferred point to start consultation |
| Encounter opened | Clinical relationship begins | Supported by model/service | Should become clinical relationship source |
| Medical record drafted | Consultation documentation begins | Supported | Draft clinical artifact |
| Medical record completed | Clinical note completed | Supported | Read-only candidate before lock |
| Medical record locked | Clinical note finalized | Supported | Immutable historical access anchor |
| Appointment completed | Visit scheduling closed | Supported | Not sufficient alone for future access |

## 9. Clinical Ownership Model Analysis

Recommended ownership:

| Domain Object | Primary Owner | Notes |
|---|---|---|
| Appointment | Appointment module | Scheduling, status, visit timing |
| Doctor identity | Doctor module | Resolves authenticated actor to doctor profile |
| Doctor-patient current access | Doctor workspace authorization | Active appointment relationship |
| Encounter | Clinical/medical record domain | Clinical relationship boundary |
| MedicalRecord | Clinical/medical record domain | Consultation documentation and amendments |
| Diagnosis | Future clinical diagnosis domain or MedicalRecord subdomain | Currently free text only |
| Prescription | Prescription domain | Medication orders linked to encounter/medical record |
| Audit | Audit domain | Cross-cutting immutable activity trail |

Billing, laboratory, radiology, and patient registration should not own consultation lifecycle.

## 10. One Appointment / Consultation Cardinality

Current schema permits:

- One appointment to many encounters.
- One appointment to many medical records.
- One encounter to many medical records.

Recommended governance rule:

- One appointment should have at most one active OPD consultation encounter.
- One consultation should have one primary consultation medical record.
- Amendments should be versioned records, not parallel independent consultation records.
- Follow-up consultations should be separate appointments/encounters unless explicitly governed otherwise.

Implementation gap: the current schema does not enforce appointment-to-encounter uniqueness. The current repository reuses the first encounter found by appointment, which is helpful but not a complete enterprise uniqueness guarantee.

## 11. Consultation Lifecycle and Immutability

The existing MedicalRecord lifecycle supports an enterprise-appropriate immutability direction:

`draft` → `in_progress` → `completed` → `locked` → `amended`

Recommended consultation lifecycle alignment:

| Consultation Stage | Existing Artifact | Expected Rule |
|---|---|---|
| Started | Encounter `open` | Creates clinical relationship |
| Drafting | MedicalRecord `draft` / `in_progress` | Editable by authorized doctor |
| Completed | MedicalRecord `completed` | Ready for lock |
| Finalized | MedicalRecord `locked` | Must not be edited directly |
| Corrected | MedicalRecord `amended` child record | Creates new version, parent remains unchanged |

No implementation change should occur until the consultation command boundary is formally decided.

## 12. Historical Doctor-to-Patient Access Model

Recommended historical access model:

| Access Source | Access Type | Recommendation |
|---|---|---|
| Active scheduled/confirmed/checked_in appointment | Current workspace access | Already supported |
| Completed appointment only | Historical access | Should not be sufficient |
| Encounter authored by doctor | Historical clinical relationship | Should allow bounded access |
| MedicalRecord authored by doctor | Historical record access | Should allow access to authored record and clinically required context |
| Prescription authored by doctor | Historical prescription access | Should allow access to authored prescription context |
| Hospital-wide clinical role | Broader access | Requires separate RBAC and audit governance |

Current gap: `DoctorPatientAuthorizationService` only checks active appointment status and does not yet recognize encounters, medical records, prescriptions, or other historical clinical artifacts.

## 13. Multiple Doctor / Care Continuity Analysis

Multiple doctors may validly interact with the same patient over time. The architecture must distinguish:

- Current appointment access for the assigned doctor.
- Authored historical access for prior treating doctors.
- Care-team or hospital-role access for broader clinical continuity.
- Emergency override or break-glass access, if ever introduced.

Recommended default: each doctor gets current access through assigned active appointments and historical access through records they authored or encounters in which they participated. Broader patient history visibility must be governed by RBAC, hospital policy, and audit.

## 14. Diagnosis Architecture

Current state:

- Diagnosis is a string field on `MedicalRecord`.
- No separate `Diagnosis` model exists.
- No diagnosis code system, primary/secondary flag, onset/resolution lifecycle, or diagnosis audit boundary was found.

Recommendation:

- For Phase 4 implementation planning, treat diagnosis as part of the MedicalRecord consultation note unless decision closure requires structured diagnosis.
- For future enterprise clinical maturity, introduce a governed Diagnosis design before implementing coded diagnoses, problem lists, or multi-diagnosis workflows.

## 15. Prescription Architecture

Current state:

- Prescription has its own model, service, repository, validators, routes, and lifecycle.
- It can link to `Encounter` and `MedicalRecord`.
- It supports version conflicts and cancellation.

Recommended alignment:

- Doctor Portal prescription creation during consultation should require the active clinical context.
- Prescriptions created during consultation should link to the Encounter.
- If the prescription is part of a finalized consultation note, it should also link to the MedicalRecord.
- Prescription history access should follow authored record, active relationship, or governed broader RBAC rules.

## 16. Authorization Matrix

| Operation | Required Identity | Required Relationship | Required RBAC | Current Support | Gap |
|---|---|---|---|---|---|
| View doctor workspace appointments | Authenticated doctor | Doctor owns appointment | Doctor workspace permission | Supported | None material |
| View active patient workspace | Authenticated doctor | `scheduled`, `confirmed`, or `checked_in` appointment | Doctor workspace permission | Supported | Completed/historical excluded |
| Start consultation | Authenticated doctor | Recommended `checked_in` appointment | Future consultation permission | Partially supported by Encounter/MedicalRecord foundation | No Doctor Portal command boundary |
| Create medical record | Authenticated user | Patient/doctor/hospital references | `MEDICAL_RECORDS_CREATE` | Supported generally | Not restricted to Doctor Portal relationship service |
| Lock medical record | Authenticated user | Record ownership/context | `MEDICAL_RECORDS_LOCK` | Supported generally | Doctor Portal ownership rule not closed |
| Amend medical record | Authenticated user | Locked parent record | `MEDICAL_RECORDS_AMEND` | Supported generally | Doctor Portal amendment rule not closed |
| Create prescription | Authenticated user | Patient/doctor/hospital references | `PRESCRIPTIONS_CREATE` | Supported generally | Consultation context optional |
| Historical patient access | Authenticated doctor | Authored encounter/record/prescription or policy | Future decision | Not supported in DoctorPatientAuthorizationService | Decision required |

## 17. Transaction and Consistency Boundaries

Current support:

- Medical record registration runs in a transaction.
- Encounter resolution and medical record creation can occur atomically.
- Medical record lock and amendment write audit inside transactions.
- Prescription creation runs in a transaction.

Recommended boundary:

- Starting a consultation should atomically create or reuse the Encounter and create the draft consultation MedicalRecord.
- Completing/locking a consultation should preserve optimistic version checks.
- Prescription creation should not silently create consultation context; it should attach to an already authorized Encounter/MedicalRecord or follow a governed command path.

Gap: there is no explicit Doctor Portal consultation transaction orchestrator yet.

## 18. Audit and Clinical Integrity

Current support:

- MedicalRecord create/read/update/lock/amend audit events exist.
- Doctor workspace patient and appointment reads are audited.
- Route-level audit middleware exists for medical records and prescriptions.

Required future audit events:

- Consultation started.
- Consultation saved.
- Consultation completed.
- Consultation locked/finalized.
- Consultation amended.
- Doctor historical patient access.
- Prescription created from consultation.
- Prescription cancelled from consultation.

Audit should avoid exposing sensitive diagnosis/treatment text in metadata unless explicitly approved.

## 19. Data Model Gap Analysis

| Requirement | Current State | Classification | Decision |
|---|---|---|---|
| Appointment lifecycle | Implemented | Aligned | Preserve |
| Doctor identity resolution | Implemented | Aligned | Preserve |
| Active doctor-patient authorization | Implemented via appointment statuses | Aligned for Phase 3 | Extend in Phase 4 |
| Clinical relationship boundary | Encounter exists | Partially aligned | Freeze Encounter as boundary or choose Consultation aggregate |
| Dedicated Consultation entity | Not present | Decision gap | Decision closure required |
| One consultation per appointment | Not schema-enforced | Architecture gap | Decide service vs schema enforcement |
| Medical record lifecycle | Implemented | Aligned | Preserve |
| Medical record immutability | Lock/amend implemented | Aligned | Preserve |
| Structured diagnosis | Not present | Future design gap | Do not implement without governance |
| Prescription linked to consultation | Optional Encounter/MedicalRecord links exist | Partially aligned | Make consultation linkage mandatory for Doctor Portal prescriptions |
| Historical doctor access | Not implemented in DoctorPatientAuthorizationService | Phase 4 gap | Decision closure required |
| Care continuity access | Not explicitly modeled | Future governance gap | Define policy before implementation |
| Consultation-specific audit events | Not present | Implementation planning gap | Define in next phase |

## 20. Future API / Frontend Boundaries

Future APIs should not expose raw UUIDs as primary user-facing identifiers. Internal UUIDs may remain in API payloads where required by existing backend contracts, but Doctor Portal URLs and visible UI should prefer appointment number, patient number, encounter number, medical record number if introduced, and prescription number.

Recommended future boundaries:

- Doctor Portal should call Doctor Portal-specific consultation commands.
- Generic medical record APIs should remain available for administrative/clinical records workflows.
- Patient history screens should consume governed read models, not bypass doctor-patient authorization.
- Frontend should not infer authorization from visible appointment cards.

## 21. Future Testing Strategy

Required future test coverage:

- Start consultation from checked-in appointment.
- Reject consultation start for draft, cancelled, no-show, and completed appointment without clinical artifact.
- Reuse existing encounter for same appointment.
- Prevent duplicate active consultation for one appointment.
- Create draft medical record atomically with encounter.
- Complete and lock medical record with version checks.
- Deny unauthorized doctor access to another doctor's patient.
- Allow bounded historical access through authored medical record.
- Deny historical access from completed appointment alone.
- Create prescription linked to encounter/medical record.
- Audit all consultation lifecycle events.
- Validate hospital isolation and tenant scope.

## 22. Architecture Decisions Resolved

- Appointment remains the scheduling relationship, not the clinical record.
- Doctor identity is resolved through the authenticated user and hospital context.
- Current Doctor Portal patient access is appointment-scoped.
- Encounter is the strongest existing candidate for the clinical relationship boundary.
- MedicalRecord is the strongest existing candidate for the consultation documentation artifact.
- Completed appointment alone should not grant permanent patient access.
- Locked MedicalRecords must remain immutable and amendments must be versioned.
- Prescription remains its own domain and should collaborate with, not own, consultation.

## 23. Decisions Still Required

1. Is consultation formally represented by `Encounter + MedicalRecord`, or does Sprint 9 require a separate `Consultation` aggregate?
2. Must consultation start require `checked_in`, or may `confirmed` also start consultation for specific workflows?
3. Should one appointment allow exactly one encounter at the database level, service level, or both?
4. Should one encounter allow multiple medical records, or exactly one primary consultation note plus amendments?
5. What is the exact historical access rule after appointment completion?
6. Should prescriptions created inside consultation require `encounterId`, `medicalRecordId`, or both?
7. Is free-text diagnosis sufficient for Sprint 9, or must structured diagnosis be deferred to a separate sprint?
8. What audit events and metadata are mandatory for consultation lifecycle?
9. What RBAC permission names will govern consultation start, save, complete, lock, amend, and prescription actions?

## 24. Recommended Next Phase

Recommended option: Option A — `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_DECISION_CLOSURE_AND_IMPLEMENTATION_PLANNING_v1.0`

Reason:

The architecture is close enough to proceed, but implementation should not begin until the bounded decisions above are formally closed. The current codebase provides enough foundation to avoid redesign, but the consultation command boundary and historical access policy are governance-critical.

## 25. Changed Files

Created:

- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE4_CLINICAL_RELATIONSHIP_AND_CONSULTATION_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`

No source code, frontend code, backend code, Prisma schema, migrations, DTOs, APIs, Swagger, tests, RBAC rules, or business logic were modified as part of this Phase 4 architecture alignment review.

## 26. Final Decision

🟡 ARCHITECTURE PARTIALLY ALIGNED — DECISIONS REQUIRED

The current implementation contains strong enterprise-grade foundations that should be preserved: appointment lifecycle governance, doctor identity resolution, appointment-scoped authorization, Encounter persistence, MedicalRecord lifecycle and immutability, Prescription lifecycle, audit infrastructure, RBAC middleware, and tenant scoping.

However, Phase 4 is not ready for implementation until the consultation representation, clinical relationship transition point, historical access rule, consultation cardinality, consultation prescription linkage, and consultation RBAC/audit contract are formally closed.
