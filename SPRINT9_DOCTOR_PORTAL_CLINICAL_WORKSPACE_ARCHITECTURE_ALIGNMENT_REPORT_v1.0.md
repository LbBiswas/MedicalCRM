# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0

## 1. Executive Summary

Sprint 9 Doctor Portal / Clinical Workspace is architecturally feasible on the current HMS foundation, but it is not ready for direct implementation planning without explicit decisions on doctor-scoped patient access, doctor identity resolution, and consultation ownership.

The repository already contains strong reusable foundations: hospital-scoped authentication and tenancy, role/permission middleware, doctor profiles linked to users, appointment-to-doctor-to-patient relationships, encounters, medical records, prescriptions, laboratory history, radiology history, billing workspace integration, and audit logging. These foundations should be preserved.

However, the current access model is primarily hospital/RBAC scoped. A user with broad patient, appointment, lab, or radiology permissions can access records at hospital scope. That is not equivalent to a Doctor Portal rule such as "a doctor may only access patients assigned to them through appointment or clinical relationship." Sprint 9 must introduce a backend-enforced doctor-to-patient authorization boundary before any doctor-facing workspace is implemented.

Final recommendation: Sprint 9 is partially aligned and requires decisions before implementation planning.

## 2. Scope and Non-Scope

In scope for this alignment:

- Doctor identity architecture review.
- Appointment, patient, encounter, medical record, prescription, laboratory, and radiology relationship review.
- Doctor patient access model recommendation.
- Consultation workspace alignment.
- IAM/RBAC alignment.
- Database and API impact assessment.
- Testing and implementation sequencing guidance.

Out of scope:

- Source code modification.
- Database or Prisma design changes.
- API contract creation.
- DTO design.
- Swagger generation.
- Frontend implementation.
- RBAC implementation.
- Diagnosis master or medicine master implementation.

## 3. Inputs Reviewed

Reviewed artifacts and implementation evidence:

- `AGENTS.md`
- `docs/ARCHITECTURE_FREEZE_v1.0.md`
- `docs/RELEASE_CHECKPOINT_v1.0.md`
- `docs/TECHNICAL_DEBT.md`
- `backend/prisma/schema.prisma`
- Authentication middleware.
- Tenant middleware.
- Permission middleware.
- RBAC constants.
- Appointment routes and service.
- Patient routes and service.
- Medical record routes, constants, policy, and service.
- Prescription routes, constants, and service.
- Laboratory routes and patient history route.
- Radiology routes and patient history route.
- Frontend router and permission route pattern.

## 4. Repository Baseline

Repository branch:

- `release/v1.0.0...origin/release/v1.0.0`

Working tree status:

- Dirty worktree present before this report.
- Existing modified and untracked files include Sprint 8 backend, frontend, QA, seed, and governance artifacts.
- This review did not revert, refactor, or modify any existing source file.

The only intended output of this activity is this architecture alignment report.

## 5. Current Doctor Identity Architecture

Current implementation:

- `User` represents authenticated identity.
- `UserHospital` links a user to a hospital and roles.
- `Role` and `Permission` provide RBAC.
- `DoctorProfile` is hospital-scoped and has an optional `userId`.
- `DoctorProfile` has `doctorCode`, `firstName`, `lastName`, `departmentId`, `consultationCharge`, and `active`.
- A single user can be linked to multiple doctor profiles through `User.doctorProfiles`.
- A doctor can work across multiple hospitals by having separate hospital-scoped doctor profiles.

Alignment assessment:

- The identity model can support a doctor portal.
- Authentication and hospital membership are already separated correctly.
- The missing piece is a deterministic doctor-profile resolution rule for the active hospital.

Required decision:

- Sprint 9 must define how an authenticated doctor user resolves to exactly one active `DoctorProfile` within the selected hospital.
- If no active doctor profile exists, access must be denied.
- If multiple active doctor profiles exist for the same user and hospital, the system must either reject as ambiguous or require an explicit governed selection rule.

## 6. Current Appointment-Doctor-Patient Architecture

Current implementation:

- `Appointment` belongs to a hospital.
- `Appointment` directly links `patientId`, `doctorId`, `departmentId`, and optional specialization.
- Appointment statuses include draft, scheduled, confirmed, checked-in, completed, cancelled, and no-show.
- Appointment update can change doctor assignment.
- Appointment search is hospital-scoped and currently does not enforce "current actor doctor only."
- Appointment detail is protected by `appointments.read`, not by doctor-patient relationship.

Alignment assessment:

- Appointment data is sufficient to establish an initial doctor-patient relationship.
- Existing appointment APIs are not sufficient as a Doctor Portal access boundary.
- Doctor Portal must not rely on frontend filtering over hospital-wide appointment data.

## 7. Doctor Patient Access Model Analysis

Candidate access models:

| Model | Description | Strength | Risk | Recommendation |
| --- | --- | --- | --- | --- |
| Current appointment only | Doctor can access patients only with current/upcoming appointment assignment | Strong privacy boundary | Too narrow for follow-up and history | Use for active operational access |
| Historical appointment | Any past appointment grants access | Good continuity | Can become permanent overexposure | Use only with status/time guardrails |
| Consultation relationship | Completed clinical encounter or medical record grants access | Strong clinical basis | Does not cover pre-consult appointment prep | Use for longitudinal clinical history |
| Combined model | Appointment assignment plus clinical relationship | Best balance | Requires clear policy | Recommended |

Recommended model:

- A doctor may access a patient when an active, scheduled, confirmed, checked-in, or clinically relevant completed appointment links the doctor and patient in the same hospital.
- A doctor may access historical clinical data when an encounter, medical record, prescription, lab order, or radiology order links the doctor and patient in the same hospital.
- Cancelled and no-show appointments must not grant permanent clinical access by themselves.
- Cross-hospital access must always be denied.

Open decision:

- Define exact retention/time-window policy for completed, cancelled, and no-show appointment-derived access.

## 8. Patient Details and History Inventory

Available current capabilities:

- Patient demographic and document data.
- Appointment history.
- Medical records.
- Encounter-linked clinical records.
- Prescriptions and prescription items.
- Laboratory orders and verified/published lab result history.
- Radiology orders and radiology result history.
- Billing and Patient Financial Workspace data.

Risk:

- Existing patient and history endpoints are hospital/RBAC scoped. They do not independently enforce doctor-patient assignment.

Recommendation:

- Sprint 9 should expose patient detail/history through a doctor-scoped clinical workspace API or aggregate service.
- The frontend should not stitch together unrestricted hospital-wide APIs for doctor users.

## 9. Consultation Domain Analysis

Current implementation:

- There is no dedicated `Consultation` model.
- `Encounter` exists with patient, optional doctor, optional appointment, type, status, chief complaint, started date, and closed date.
- `MedicalRecord` exists with patient, doctor, optional appointment, optional encounter, diagnosis, treatment, notes, record type, record date, status, versioning, lock, amendment, and audit ownership fields.
- Medical record lifecycle supports draft, in-progress, completed, locked, and amended.
- Encounter lifecycle supports open, closed, and cancelled.

Alignment assessment:

- Existing `Encounter` plus `MedicalRecord` is a credible consultation foundation.
- A new `Consultation` aggregate is not strictly required before Sprint 9 if the product accepts consultation as a workflow over encounter and medical record.
- Appointment must not become the clinical record.

Open decision:

- Decide whether Sprint 9 names the workflow "Consultation" while persisting through `Encounter` and `MedicalRecord`, or whether a future dedicated `Consultation` aggregate is required.

## 10. Consultation Content Recommendation

Recommended Sprint 9 consultation content, using current models:

- Chief complaint: `Encounter.chiefComplaint`.
- Diagnosis: `MedicalRecord.diagnosis`.
- Treatment/advice: `MedicalRecord.treatment`.
- Clinical notes: `MedicalRecord.notes`.
- Record type: `MedicalRecord.recordType`.
- Status lifecycle: medical record draft, in-progress, completed, locked, amended.

Do not implement in Sprint 9 without further governance:

- Full SOAP note model.
- ICD coding.
- Multi-diagnosis structured model.
- Clinical templates.
- Discharge summary.
- Dedicated consultation aggregate.

## 11. Diagnosis Architecture Analysis

Current implementation:

- Diagnosis is stored as free text in `MedicalRecord.diagnosis`.
- No diagnosis master, ICD catalog, or structured diagnosis table was identified.

Recommendation:

- Use free-text diagnosis for the first Doctor Portal workspace only if clinical governance accepts it.
- Defer coded diagnosis, multiple diagnosis rows, ICD mapping, and diagnosis master management to a future clinical terminology sprint.

## 12. Prescription and Medicine Architecture Analysis

Current implementation:

- Prescription domain exists.
- `Prescription` links hospital, patient, doctor, optional encounter, and optional medical record.
- `PrescriptionItem` supports `medicineName`, dosage, frequency, duration, quantity, instructions, and optional `medicineId`.
- No implemented medicine master was identified as a reliable source of truth.
- Prescription status lifecycle supports draft, active, and cancelled.

Risks:

- Prescription creation validates hospital, patient, doctor, encounter, and medical record existence, but current evidence does not show complete ownership validation that encounter and medical record belong to the same patient and doctor.
- Existing prescription APIs are permission-scoped, not doctor-relationship-scoped.

Recommendation:

- Reuse the existing prescription module for Sprint 9 only behind doctor-scoped access guards.
- Use controlled free-text medicine entry initially if no governed medicine master exists.
- Defer medicine catalog, stock integration, pharmacy fulfillment, substitutions, and drug interaction rules.

## 13. Laboratory/Radiology History Integration Analysis

Current implementation:

- Laboratory exposes patient lab result history at `/patients/:patientId/lab-results`.
- Radiology exposes patient radiology result history at `/patients/:patientId/radiology-results`.
- Both are protected by authentication, tenant middleware, module permissions, and audit middleware.
- Lab and radiology orders/results link to patient and optional doctor/encounter.

Alignment assessment:

- The clinical data required by the Doctor Portal exists.
- Existing history endpoints are not sufficient as direct Doctor Portal APIs unless wrapped or hardened with doctor-patient relationship authorization.

Recommendation:

- Create or expose a doctor-scoped patient clinical history aggregate in Sprint 9 planning.
- Enforce that a doctor can only see lab/radiology history for an authorized patient in the selected hospital.
- Audit every result/history access.

## 14. IAM/RBAC Alignment

Current implementation:

- Authentication middleware validates session and active user.
- Tenant middleware validates active hospital membership and recomputes permissions for the selected hospital.
- Permission middleware checks broad permission strings, with super admin bypass.
- `DOCTOR` role exists.
- Existing permissions include patients, appointments, medical records, prescriptions, lab, radiology, and billing permissions.

Gap:

- Existing permissions are module-level permissions, not doctor-scoped clinical workspace permissions.

Required decision:

- Define whether Doctor Portal uses new doctor-scoped permissions such as doctor workspace read/write permissions, or whether existing permissions are reused with additional relationship guards.

Recommendation:

- Preserve existing RBAC middleware.
- Add doctor-scoped policy enforcement at service/query level.
- Do not grant doctors broad `patients.read`, `lab_results.read`, or `radiology_results.read` without relationship constraints.

## 15. Doctor-to-Patient Authorization Model

Required backend rule:

An authenticated doctor may access patient clinical workspace data only when all conditions are true:

- User is authenticated.
- User has active membership in the selected hospital.
- User resolves to an active `DoctorProfile` in the selected hospital.
- Patient belongs to the selected hospital.
- A valid doctor-patient relationship exists through appointment assignment or clinical relationship.
- Requested data belongs to the same hospital and patient.

Relationship sources:

- Appointment assigned to the doctor.
- Encounter linked to the doctor and patient.
- Medical record linked to the doctor and patient.
- Prescription linked to the doctor and patient.
- Lab/radiology order linked to the doctor and patient, where clinically appropriate.

Rejected model:

- Frontend-only filtering.
- Broad hospital-wide patient access for doctor role.
- Permanent patient access from cancelled/no-show appointment alone.

## 16. Hospital Isolation and PHI Controls

Existing strengths:

- Tenant middleware requires hospital context.
- User membership is checked against selected hospital.
- Services commonly query by `hospitalId`.
- Audit middleware is present on major routes.

PHI risks:

- Doctor Portal will expose concentrated patient clinical history.
- Existing broad module permissions can overexpose PHI if reused directly.
- Technical debt already identifies audit immutability and PHI redaction as high-priority debt.

Requirements:

- Doctor Portal APIs must enforce hospital isolation and relationship access.
- Audit must record patient chart open, consultation open, lab/radiology result open, prescription create/update, and medical record create/update/lock/amend.
- Logs must not include full clinical notes, diagnosis content, lab result values, or other PHI unless explicitly governed.

## 17. Audit and Data Integrity Requirements

Required audit events for Sprint 9 planning:

- Doctor workspace opened.
- Patient clinical chart viewed.
- Appointment opened from doctor workspace.
- Consultation/encounter started.
- Consultation/medical record saved.
- Consultation/medical record completed.
- Medical record locked.
- Medical record amended.
- Prescription created, updated, activated, or cancelled.
- Lab history viewed.
- Radiology history viewed.
- Unauthorized patient access attempt.

Data integrity requirements:

- Preserve optimistic locking/version checks where existing.
- Do not allow locked medical records to be overwritten.
- Preserve amendment behavior instead of mutable post-lock edits.
- Ensure encounter, medical record, and prescription references belong to the same patient, doctor, and hospital.

## 18. Frontend Workspace Alignment

Current frontend:

- Existing routes use `PermissionRoute`.
- Existing patient detail page has expanded tabs such as overview, medical records, appointments, lab tests, medications, admissions, and bills.
- Lab and radiology history pages exist.
- Billing workspace exists separately.

Recommendation:

- Implement a separate Doctor Portal / Clinical Workspace entry point instead of granting doctors unrestricted access to existing hospital-wide patient pages.
- Reuse shared components, but render them through doctor-scoped data sources.
- Suggested route family: `/doctor`, `/doctor/appointments`, `/doctor/patients`, `/doctor/patients/:patientNumber`, and `/doctor/consultations/:encounterNumber` or governed equivalent.
- Use business identifiers in visible routes and breadcrumbs.

## 19. Database Impact Assessment

| Candidate | Impact | Assessment | Recommendation |
| --- | --- | --- | --- |
| `DoctorProfile` reuse | None if existing profile resolution is sufficient | Existing model supports hospital-scoped doctor identity | Reuse |
| Doctor-profile uniqueness per user/hospital | Possible constraint or service policy | Current schema allows potential ambiguity | Decision required |
| `DoctorPatientAccess` | New table | Useful for explicit grants and time windows, but may be avoidable initially | Defer unless governance requires explicit access ledger |
| `Consultation` | New aggregate | Existing Encounter + MedicalRecord can support initial workflow | Avoid for Sprint 9 unless product rejects current model |
| `Encounter` | Existing | Good consultation session foundation | Reuse |
| `MedicalRecord` | Existing | Good consultation note foundation with lifecycle/versioning | Reuse |
| `ConsultationDiagnosis` | New table | Required only for structured diagnosis | Defer |
| `Prescription` | Existing | Suitable with relationship hardening | Reuse |
| `PrescriptionItem` | Existing | Suitable for free-text medicine entry | Reuse |
| `MedicineMaster` | Not clearly implemented | Needed for enterprise formulary/pharmacy integration | Future sprint |
| Lab/radiology patient history | Existing | Requires doctor-scoped wrapper/hardening | Reuse behind guard |

## 20. API Impact Assessment

| Candidate API Capability | Impact | Reason | Recommendation |
| --- | --- | --- | --- |
| Doctor identity endpoint | New or internal service | Resolve authenticated user to hospital doctor profile | Required |
| My appointments | New doctor-scoped query or hardened existing query | Existing appointment search is hospital-scoped | Required |
| Authorized patient list | New doctor-scoped query | Existing patient search is hospital-scoped | Required |
| Patient clinical workspace aggregate | New aggregate endpoint | Avoid unsafe frontend composition of broad APIs | Required |
| Consultation create/update/complete | New workflow API over Encounter/MedicalRecord or governed equivalent | Existing medical record APIs are generic | Required |
| Prescription create/update/read | Harden existing or expose doctor-scoped facade | Existing prescription APIs are broad permission-scoped | Required |
| Lab history for doctor workspace | Wrapper/hardened query | Existing patient history endpoint is broad permission-scoped | Required |
| Radiology history for doctor workspace | Wrapper/hardened query | Existing patient history endpoint is broad permission-scoped | Required |
| Billing data in doctor portal | Read-only summary only if clinically justified | Billing remains financial domain | Optional/limited |

## 21. Testing Scope

Mandatory tests for Sprint 9 implementation planning:

- Authenticated doctor resolves to correct active doctor profile.
- Doctor without profile receives forbidden response.
- Doctor with multiple ambiguous profiles is handled by governed rule.
- Doctor can view own assigned upcoming appointment.
- Doctor cannot view another doctor's appointment in same hospital.
- Doctor can view authorized patient workspace.
- Doctor cannot view arbitrary patient in same hospital.
- Doctor cannot access patient from another hospital.
- Cancelled/no-show appointment does not grant unintended permanent access.
- Consultation creation requires doctor-patient relationship.
- Medical record references must match patient, doctor, appointment, and encounter.
- Prescription references must match patient, doctor, encounter, and medical record.
- Lab and radiology history are visible only for authorized patient.
- Unauthorized access attempts are audited.
- Existing admin workflows remain unchanged.

## 22. Risks, Gaps, and Open Decisions

Critical gaps:

- No explicit backend doctor-to-patient authorization policy is currently visible.
- Existing patient, appointment, prescription, lab, and radiology APIs are hospital/RBAC scoped.
- Doctor identity resolution from authenticated user to active hospital doctor profile is not yet formalized.

High risks:

- Reusing existing patient pages directly could expose PHI beyond doctor assignment.
- Existing appointment search lacks doctor-scoped actor filtering.
- Appointment reassignment rules need clear impact on historical access.
- Encounter-to-appointment cardinality is not visibly enforced at database level.
- Prescription validation needs explicit same-patient/same-doctor ownership checks for encounter and medical record references.

Medium risks:

- No medicine master/formulary is available for controlled medication selection.
- Diagnosis remains free text.
- Audit immutability and PHI redaction remain known technical debt.

Open decisions:

- Exact doctor-patient access duration after completed appointments.
- Access rule for cancelled and no-show appointments.
- Whether consultation is a named workflow over Encounter/MedicalRecord or a new aggregate.
- Whether new doctor-scoped permissions are introduced or existing permissions are combined with relationship guards.

## 23. Recommended Sprint 9 Implementation Sequence

1. Freeze doctor identity resolution and doctor-patient access policy.
2. Implement doctor profile resolver for selected hospital.
3. Implement doctor-patient relationship guard.
4. Add doctor-scoped appointment query.
5. Add doctor-scoped authorized patient workspace aggregate.
6. Implement consultation workflow over Encounter and MedicalRecord, unless governance chooses a new aggregate.
7. Harden prescription creation/read/update behind doctor relationship checks.
8. Integrate lab and radiology history through doctor-scoped access.
9. Add audit events and PHI-safe logging.
10. Implement Doctor Portal frontend routes and workspace UI.
11. Execute security, cross-hospital, PHI, regression, and browser QA.

## 24. Explicit Non-Recommendations

Do not:

- Implement Doctor Portal as frontend-only filtering.
- Grant doctors broad hospital-wide patient access as the primary control.
- Reuse existing patient detail APIs directly without doctor relationship enforcement.
- Make appointment notes the clinical consultation record.
- Treat cancelled/no-show appointments as permanent access grants.
- Introduce ICD diagnosis coding in Sprint 9 without separate governance.
- Introduce medicine master/pharmacy inventory in Sprint 9 without separate governance.
- Merge billing workspace ownership into the doctor workspace.
- Allow cross-hospital patient visibility.

## 25. Final Architecture Alignment Decision

Decision:

🟡 ARCHITECTURE PARTIALLY ALIGNED — DECISIONS REQUIRED

Rationale:

The current HMS architecture contains strong enterprise-grade clinical foundations that can support Sprint 9: authenticated users, hospital tenancy, doctor profiles, appointments, encounters, medical records, prescriptions, laboratory history, radiology history, audit middleware, and permission middleware. These should be preserved and extended carefully.

The architecture is not yet fully aligned for implementation planning because the Doctor Portal requires a stricter doctor-to-patient authorization boundary than the current hospital/RBAC-scoped APIs provide. Before implementation begins, governance must freeze doctor identity resolution, doctor-patient access rules, consultation ownership, and permission strategy.

Authorized next activity:

- Sprint 9 Doctor Portal Clinical Workspace Decision Closure / Implementation Planning only after the listed access and ownership decisions are resolved.
