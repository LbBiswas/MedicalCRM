# SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_DECISION_CLOSURE_AND_IMPLEMENTATION_PLAN_v1.0

## 1. Executive Summary

This report closes the Sprint 9 Doctor Portal / Clinical Workspace architecture decisions raised by the prior alignment review and converts them into an implementation-ready plan.

The previous report concluded:

**ARCHITECTURE PARTIALLY ALIGNED - DECISIONS REQUIRED**

This decision closure confirms that Sprint 9 can proceed into controlled implementation after authorization, provided implementation follows the frozen decisions in this report. The current HMS has reusable enterprise-grade foundations for authentication, hospital tenancy, RBAC, doctor profiles, appointments, encounters, medical records, prescriptions, laboratory history, radiology history, audit logging, and frontend permission routing.

The implementation must not rely on frontend-only filtering or broad hospital-level patient permissions. The central architectural decision is a backend-enforced Doctor Identity Resolver plus Doctor-Patient Relationship Guard.

Final gate:

**IMPLEMENTATION PLAN READY - AUTHORIZATION REQUIRED TO BEGIN CODING**

## 2. Scope / Non-Scope

In scope:

- Decision closure for doctor identity, access, provisioning, RBAC, consultation, prescription, history, PHI, audit, database impact, backend/API impact, frontend impact, implementation sequence, and testing.
- Planning only.
- One planning report artifact.

Out of scope:

- Source code changes.
- Database schema modification.
- Prisma model changes.
- Migrations.
- API implementation.
- DTO implementation.
- RBAC data/configuration changes.
- Frontend page changes.
- Tests.
- Refactoring.

## 3. Inputs Reviewed

Primary input:

- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`

Repository and architecture inputs:

- `AGENTS.md`
- `docs/ARCHITECTURE_FREEZE_v1.0.md`
- `docs/RELEASE_CHECKPOINT_v1.0.md`
- `docs/TECHNICAL_DEBT.md`
- `backend/prisma/schema.prisma`
- Auth middleware and service.
- Tenant middleware.
- Permission middleware.
- User service and repository.
- Doctor service, repository, routes, and validators.
- RBAC constants.
- Appointment service/routes.
- Patient service/routes.
- Medical record constants, policy, service, and routes.
- Prescription constants, service, and routes.
- Laboratory and radiology patient history routes.
- Audit service/middleware and logger configuration.
- Frontend `AppRouter` and `PermissionRoute`.

## 4. Repository Baseline

Branch:

- `release/v1.0.0...origin/release/v1.0.0`

Working tree:

- Dirty before this planning activity.
- Existing modified files include backend billing/laboratory/patient/RBAC files, frontend billing/laboratory/patient files, tests, and build metadata.
- Existing untracked files include Sprint 8 reports, Sprint 9 architecture alignment report, QA evidence, laboratory billing mapping files, and seed/test artifacts.

Governance note:

- No existing modified source file was changed by this activity.
- This activity creates only this planning report.

## 5. Previous Architecture Findings Revalidated

| Finding | Revalidated Status | Decision Closure |
| --- | --- | --- |
| Current access model is hospital/RBAC scoped, not doctor-patient scoped | Confirmed | Backend relationship guard required |
| DoctorProfile links User to doctor identity but resolution is not formalized | Confirmed | Doctor Identity Resolver required |
| Existing Encounter + MedicalRecord can support consultation | Confirmed | Reuse as backend persistence foundation |
| Prescription module exists but needs doctor relationship hardening | Confirmed | Reuse behind Doctor Portal authorization |
| Lab/radiology history exists but is not doctor-scoped | Confirmed | Expose through doctor-scoped aggregate/facade |
| No medicine master/formulary foundation is currently reliable | Confirmed | Use controlled free text initially; defer medicine master |
| Audit exists but PHI controls must be explicit | Confirmed | Audit access events; do not log sensitive content |
| First-login/must-change-password state is not present | Newly confirmed | Temporary password usable, but first-login enforcement requires schema/API work or deferral |

## 6. Decision Closure Matrix

| Decision | Final Decision | Status |
| --- | --- | --- |
| Doctor identity resolution | Resolve exactly one active DoctorProfile for authenticated user and active hospital | Closed |
| Doctor-to-patient authorization | Same hospital plus governed appointment or clinical relationship | Closed |
| Doctor account provisioning | Admin Doctor creation must provision/link an IAM User through existing auth model | Closed |
| Atomic doctor account + profile provisioning | Use one database transaction where all affected records are in the same database | Closed |
| Password lifecycle | Reuse bcrypt password, change-password, reset-password, and session revocation; first-login enforcement needs explicit implementation impact | Closed with implementation note |
| RBAC strategy | Hybrid: capability permission plus relationship authorization guard | Closed |
| Consultation ownership | UI says Consultation; backend persists via Encounter + MedicalRecord | Closed |
| Consultation lifecycle | Start/create draft, update draft/in-progress, complete, lock/amend through existing lifecycle | Closed |
| Completed record mutability | No silent overwrite; use lock/amendment model | Closed |
| Patient history strategy | Doctor-scoped aggregate/facade | Closed |
| Diagnosis | Free-text MedicalRecord diagnosis for Sprint 9 | Closed |
| Prescription/medicine | Reuse Prescription/PrescriptionItem; controlled free-text medicine | Closed |
| Lab/radiology visibility | Read-only doctor-scoped visibility after patient authorization | Closed |
| PHI/audit | Audit access and mutation events; redact sensitive content | Closed |
| Hospital isolation | Tenant middleware plus service-level hospital filters plus relationship guard | Closed |

## 7. Doctor Identity Resolution Decision

Final rule:

```text
Authenticated User
  -> Active Hospital Context
  -> Active UserHospital Membership
  -> Exactly One Active DoctorProfile in same hospital
  -> Doctor identity resolved
```

Implementation behavior:

- If user is inactive: deny through existing auth behavior.
- If hospital membership is missing/inactive: deny through existing tenant behavior.
- If hospital is inactive: deny according to existing hospital/tenant behavior.
- If no active `DoctorProfile` exists for `userId + hospitalId`: return forbidden.
- If exactly one active, non-deleted `DoctorProfile` exists for `userId + hospitalId`: use it.
- If multiple active, non-deleted `DoctorProfile` rows exist for `userId + hospitalId`: fail closed with conflict/integrity error. Do not silently select one.
- If profile belongs to another hospital: deny.
- If profile is inactive or soft-deleted: deny.

Schema evidence:

- `DoctorProfile.userId` is optional.
- `DoctorProfile` is hospital-scoped.
- `DoctorProfile` has unique hospital/email and hospital/doctorCode constraints.
- There is no visible unique constraint on `[hospitalId, userId]`.

Implementation planning impact:

- Add a Doctor Identity Resolver service.
- Consider a future uniqueness constraint for active doctor profile per user/hospital, or enforce at service level if schema governance defers this.

## 8. Doctor-Patient Authorization Decision

Final authorization model:

```text
ALLOW only when:

Same active hospital
AND
Resolved active DoctorProfile
AND
Target Patient belongs to same hospital
AND
(
  Valid current appointment relationship
  OR
  Existing valid clinical relationship
)
```

Valid current appointment relationship:

- Appointment belongs to same hospital.
- Appointment links target patient and resolved doctor profile.
- Appointment status is one of:
  - `scheduled`
  - `confirmed`
  - `checked_in`
- Appointment is not soft-deleted.

Completed appointment behavior:

- `completed` appointment alone does not create unrestricted permanent access.
- `completed` appointment supports access when tied to an `Encounter` or `MedicalRecord` for the same doctor and patient.

Cancelled/no-show behavior:

- `cancelled` appointment does not grant patient chart access.
- `no_show` appointment does not grant patient chart access.
- Cancelled/no-show may remain visible in the doctor's own appointment history only as appointment history, not as broad patient chart authorization.

Existing valid clinical relationship:

- Encounter in same hospital with same patient and doctor.
- MedicalRecord in same hospital with same patient and doctor.
- Prescription in same hospital with same patient and doctor, for prescription history scope only.

Lab/radiology relationship:

- Lab/radiology orders alone must not grant broad patient chart access.
- Lab/radiology records may be visible after the doctor is already authorized for the patient by appointment, encounter, or medical record relationship.
- If a future governance decision allows lab/radiology order as an access grant, it must be explicit and scope-limited.

Required enforcement:

- Backend service/route boundary.
- Never frontend-only.
- Never based solely on user-entered patient identifier.
- Direct deep links and API calls must perform the same relationship check.

## 9. Doctor Account Provisioning Decision

Final decision:

- Admin doctor creation should support a combined Doctor + Account workflow.
- The workflow must reuse existing IAM/Auth.
- No separate doctor authentication system is allowed.
- The workflow may either create a new `User` or link an existing `User`, but the implementation must make the mode explicit.

Supported modes to plan:

| Mode | Decision |
| --- | --- |
| Create new User + DoctorProfile | Required |
| Link existing User in same hospital to DoctorProfile | Allowed with validation |
| Link existing User from another hospital | Allowed only by creating/activating hospital membership and role assignment in the same transaction |
| DoctorProfile without account | Not allowed for the new Doctor Portal provisioning workflow |
| Account without DoctorProfile | Not allowed for the new Doctor Portal provisioning workflow |

Login identifier:

- Use existing IAM identifiers: username and email.
- Email may be default proposed username only if uniqueness is validated.
- Doctor code remains business identifier, not authentication identity.

Credential delivery:

- Current implementation supports direct password creation/reset but no confirmed activation-token delivery.
- Recommended Sprint 9 path: Admin/system creates a temporary password using existing password hashing, communicates it through governed operational process, and Doctor changes password through existing change-password endpoint.
- Do not store plain-text password after display/communication.
- Do not log temporary password.

Future option:

- Replace temporary password workflow with activation/set-password token after dedicated activation-token governance.

## 10. Atomic Transaction / Rollback Strategy

Final decision:

- Doctor account provisioning must be atomic inside one Prisma transaction because User, UserHospital, UserHospitalRole, and DoctorProfile are in the same database.

Required transaction boundary:

```text
Validate input
Validate hospital scope
Validate user/email/username uniqueness or existing user eligibility
Validate doctor duplicate constraints
Begin transaction
  Create or resolve User
  Create or activate UserHospital membership
  Assign Doctor role/permissions through UserHospitalRole
  Create or link DoctorProfile
  Create degrees/specializations/availability/leaves
  Write transactional audit records if supported by audit infrastructure
Commit
```

Rollback rule:

- Any failure after transaction begins must rollback the full workflow.
- No orphan `User`.
- No orphan `DoctorProfile`.
- No partial role assignment.
- No inconsistent account state.

Current architecture note:

- Existing `UsersRepository.create` and `DoctorsRepository.create` each use Prisma transactions separately.
- Sprint 9 must not compose those existing public service calls as separate transactions for combined provisioning.
- A dedicated provisioning service/repository method should orchestrate the combined transaction.

Audit note:

- If existing audit writes cannot participate in the same transaction, avoid recording success audit before commit.
- Record failure audit outside transaction only after rollback.

## 11. Account Edge Cases and Idempotency Strategy

| Edge Case | Required Behavior |
| --- | --- |
| Login identifier already exists | Reject unless explicit "link existing user" mode is selected |
| Existing user belongs to same hospital | Allow linking only if user is active/eligible and no active doctor profile conflict exists |
| Existing user belongs to another hospital | Allow only if membership creation/role assignment is governed and atomic |
| Duplicate doctor profile request | Reject by hospital/email, hospital/doctorCode, or active user/hospital ambiguity check |
| User creation succeeds then profile creation fails | Rollback user and membership |
| Role assignment fails | Rollback all created/linked changes in current workflow |
| Password/account state creation fails | Rollback profile and membership changes |
| Concurrent duplicate create | Rely on unique constraints plus service duplicate checks; map unique violations to conflict |
| Retry after failed request | Safe because rollback leaves no partial state |
| Admin submits same request twice | Second request returns conflict or existing-link validation result, not duplicate profile |
| Doctor account inactive | Doctor Portal access denied |
| DoctorProfile inactive | Doctor Portal access denied |
| Doctor changes password | Existing endpoint verifies current password, hashes new password, revokes all sessions |
| Password validation fails | Reject using existing password policy |
| Existing sessions after password change | Existing implementation revokes all sessions |

Idempotency decision:

- Do not silently reuse a partially matching doctor profile.
- For create requests, fail closed on duplicates.
- If a formal idempotency key pattern is not already present, do not invent it for Sprint 9 unless implementation governance requires it.

## 12. Password Lifecycle Decision

Current IAM behavior:

- Passwords are hashed with bcrypt.
- Login accepts username/password.
- Change password verifies current password.
- Reset password requires `users.update`.
- Password policy requires minimum length, uppercase, lowercase, and number.
- Password change and reset revoke all user sessions.
- Refresh tokens are persisted as hashes.
- Logger redacts password/token fields.

Current gaps:

- No visible `mustChangePassword` field.
- No visible password expiration field.
- No visible activation-token model.
- No visible first-login enforcement state.

Sprint 9 decision:

- Reuse existing change-password and reset-password mechanisms.
- Initial Doctor account may be provisioned with temporary password.
- Mandatory first-login password change is desirable but requires explicit implementation impact.

Implementation options:

| Option | Decision |
| --- | --- |
| Temporary password without first-login state | Acceptable only as minimum controlled workflow |
| Temporary password with `mustChangePassword` state | Preferred if schema governance authorizes field |
| Activation/set-password token | Future preferred enterprise model, deferred unless infrastructure exists |

Security rules:

- Do not store plain-text passwords.
- Do not expose password hashes.
- Do not write passwords to audit logs.
- Admin may reset password through existing privileged reset flow.
- Admin must not have permanent knowledge of Doctor's private password.

## 13. RBAC + Relationship Authorization Strategy

Final strategy:

Hybrid authorization:

```text
Capability Permission
  + Hospital Scope
  + DoctorProfile Resolution
  + Doctor-Patient Relationship Guard
```

Capability permission answers:

- Can this actor perform this category of action?

Relationship authorization answers:

- Can this doctor perform this action for this specific patient/appointment/consultation?

Planned permission posture:

- Preserve existing RBAC middleware.
- Reuse current role and permission model.
- Add Doctor Portal capability permissions only if implementation governance approves new permission constants.
- Regardless of permission naming, relationship guard is mandatory.

Actions requiring permission and relationship checks:

- Doctor dashboard access.
- View assigned appointments.
- View authorized patient list.
- View authorized patient detail/history.
- Start consultation.
- Save/update own draft.
- Complete consultation.
- View prior consultations.
- Create/view/update prescription.
- View lab history.
- View radiology history.

Rejected:

- Broad `patients.read` alone as sufficient authorization.
- Broad `lab_results.read` alone as sufficient authorization.
- Broad `radiology_results.read` alone as sufficient authorization.

## 14. Consultation Domain Ownership Decision

Final decision:

- Do not introduce a new `Consultation` table for Sprint 9.
- Doctor UI may use the term "Consultation."
- Backend persistence must reuse `Encounter` + `MedicalRecord`.

Ownership:

| Concept | Owner |
| --- | --- |
| Appointment scheduling | Appointment module |
| Consultation session | Encounter |
| Clinical notes/diagnosis/treatment | MedicalRecord |
| Prescription | Prescription module |
| Lab/radiology history | Laboratory/Radiology modules |
| Patient demographics | Patient module |

Cardinality decision:

- Sprint 9 should treat one appointment as resolving to one active consultation workflow for that appointment.
- Since schema does not visibly enforce unique appointment-to-encounter, implementation must enforce reuse at service level unless database governance later adds a constraint.

## 15. Consultation Lifecycle Decision

Actual existing states:

- Encounter: `open`, `closed`, `cancelled`.
- MedicalRecord: `draft`, `in_progress`, `completed`, `locked`, `amended`.

Sprint 9 workflow:

```text
Authorized appointment/patient
  -> Start Consultation
  -> Create or reuse Encounter(open)
  -> Create or reuse MedicalRecord(draft)
  -> Save draft / mark in_progress
  -> Record clinical details
  -> Optional prescription
  -> Complete MedicalRecord(completed)
  -> Close Encounter(closed) where supported
  -> Lock MedicalRecord(locked) when clinically finalized
  -> Amend instead of overwrite after lock
```

Rules:

- Doctor can start consultation only for an authorized patient.
- Starting without appointment is deferred unless emergency/walk-in workflow is separately governed.
- Draft ownership belongs to the resolved doctor profile.
- Another doctor cannot edit the draft unless future handover/team-care governance exists.
- Completed records must not be silently overwritten.
- Locked records must use amendment/versioning.

## 16. Patient History Strategy

Final decision:

- Use a Doctor-scoped Patient Clinical Workspace aggregate/facade.
- Do not have frontend directly compose unrestricted patient, appointment, lab, radiology, prescription, and medical record APIs.
- The aggregate must call/reuse module services or repositories without taking ownership of their domains.

Sprint 9 patient workspace data classification:

| Category | Status |
| --- | --- |
| Patient overview demographics | Required |
| Appointment context/history for resolved doctor | Required |
| Current consultation context | Required |
| Medical records authored/visible under policy | Required |
| Prescription history | Required |
| Laboratory verified/published history | Required, read-only |
| Radiology approved/published history | Required, read-only |
| Billing/Bills | Deferred or read-only summary only if clinically justified |
| Admissions/IPD | Optional/deferred unless existing data is safely available |
| Full financial workspace | Not in Doctor Portal scope |

## 17. Diagnosis Decision

Final decision:

- Sprint 9 uses existing free-text `MedicalRecord.diagnosis`.
- No ICD, diagnosis master, or structured diagnosis table will be introduced in Sprint 9.

Future governance:

- Diagnosis coding.
- Multi-diagnosis model.
- Primary/secondary diagnosis classification.
- Clinical terminology integration.

## 18. Prescription and Medicine Decision

Final decision:

- Reuse existing `Prescription` and `PrescriptionItem`.
- Use controlled free-text `medicineName` for Sprint 9.
- Do not introduce Medicine Master in Sprint 9.

Supported fields:

- Medicine name.
- Dosage.
- Frequency.
- Duration.
- Quantity.
- Instructions.
- Notes.

Lifecycle:

- Draft.
- Active.
- Cancelled.

Mandatory consistency checks:

```text
Prescription.patient = Encounter.patient = MedicalRecord.patient
Prescription.doctor = Encounter.doctor = MedicalRecord.doctor
Prescription.hospital = Encounter.hospital = MedicalRecord.hospital
```

Implementation note:

- Existing prescription create validation confirms existence of referenced patient, doctor, encounter, and medical record, but Sprint 9 must explicitly harden same-patient/same-doctor/same-hospital consistency.

## 19. Laboratory/Radiology Visibility Decision

Laboratory:

| Data | Decision |
| --- | --- |
| Lab orders | Visible only after doctor-patient authorization |
| Lab results | Visible only after doctor-patient authorization |
| Lab reports/history | Visible read-only after authorization |
| Lab result editing | Out of scope for Doctor Portal |

Radiology:

| Data | Decision |
| --- | --- |
| Radiology orders | Visible only after doctor-patient authorization |
| Radiology results | Visible only after doctor-patient authorization |
| Radiology reports/history | Visible read-only after authorization |
| Radiology result editing/approval | Out of Doctor Portal scope unless doctor-radiologist workflow is separately governed |

Access principle:

- First authorize doctor-to-patient relationship.
- Then authorize category-specific read capability.
- Lab/radiology order alone does not grant broad patient chart access.

## 20. PHI and Audit Strategy

Audit events required:

- Doctor account provisioned.
- Doctor account linked to existing user.
- Doctor account activation/deactivation.
- Password changed.
- Admin password reset.
- Doctor Portal opened.
- Patient chart access allowed.
- Patient chart access denied.
- Consultation created.
- Consultation draft updated.
- Consultation completed.
- Medical record locked.
- Medical record amended.
- Prescription created.
- Prescription updated.
- Prescription cancelled.
- Lab history viewed.
- Radiology history viewed.

PHI rules:

- Do not log plain-text passwords.
- Do not log password hashes.
- Do not log full clinical notes.
- Do not log full diagnosis/treatment content.
- Do not log full lab/radiology result values unless explicitly governed.
- Prefer identifiers, event type, actor, hospital, patient business identifier, doctor business identifier, and correlation metadata.

Transaction consistency:

- Avoid success audit events before primary transaction commit.
- Record failure audit after rollback.
- If audit cannot be transaction-bound, clearly classify it as best-effort operational audit.

## 21. Database Impact Plan

| Area | Existing/Reused/New | Required Change | Reason | Risk |
| --- | --- | --- | --- | --- |
| User | Reused | None required for base provisioning | Existing IAM user supports login/password/session | Low |
| User password state | Existing plus possible new | Optional `mustChangePassword` or equivalent if first-login enforcement is mandated | Current schema lacks first-login state | Medium |
| UserHospital | Reused | None | Hospital membership and role scope already exist | Low |
| UserHospitalRole | Reused | None | Role assignment already exists | Low |
| StaffProfile | Reused/optional | No mandatory change | DoctorProfile can link directly to User; staff profile only if hospital HR governance requires it | Low |
| DoctorProfile | Reused | Service-level uniqueness for active user/hospital; future unique constraint may be considered | Current schema does not visibly prevent multiple doctor profiles per user/hospital | High |
| Role/Permission | Reused plus possible constants | Add Doctor Portal permissions only through governed RBAC update | Existing permissions are broad module permissions | Medium |
| Encounter | Reused | No mandatory schema change | Consultation session foundation exists | Low |
| MedicalRecord | Reused | No mandatory schema change | Clinical content/lifecycle foundation exists | Low |
| Diagnosis | Reused as text | No change | MVP free-text diagnosis | Low |
| Prescription | Reused | No schema change | Existing prescription lifecycle | Low |
| PrescriptionItem | Reused | No schema change | Existing free-text medicine fields | Low |
| MedicineMaster | New future | Deferred | No reliable implemented master found | Medium future |
| DoctorPatientAccess | New possible | Not recommended for Sprint 9 | Relationship can derive from appointments/encounters/medical records | Low |
| Appointment indexes | Existing plus possible future | Consider doctor/date/status query optimization later | Doctor Portal will query my appointments | Medium |

## 22. Backend Module Impact Plan

| Module | Planned Responsibility | Reuse/New | Authorization Boundary | Transaction | Audit |
| --- | --- | --- | --- | --- | --- |
| Auth | Login, change password, reset password | Reuse | Existing auth middleware | Existing | Existing plus Doctor events |
| Users | User creation/linking for doctor account | Reuse inside new orchestrator | Admin permission | Yes | Yes |
| Doctors | Doctor profile creation/linking | Reuse plus new provisioning flow | Admin permission | Yes | Yes |
| RBAC | Doctor role assignment | Reuse | Admin permission | Yes | Yes |
| Tenant | Hospital scope | Reuse | Tenant middleware | N/A | N/A |
| Doctor Identity | Resolve active doctor profile | New service | Authenticated doctor | N/A | Denial events |
| Doctor Access Guard | Patient relationship authorization | New policy/service | Relationship-level | N/A | Denial/access events |
| Appointments | My appointments | Reuse repository/service with doctor filter | Doctor relationship | Read-only | Access audit |
| Patient Workspace | Aggregate clinical workspace | New facade/aggregate | Doctor relationship | Read-only | Access audit |
| Medical Records | Consultation record persistence | Reuse/harden | Doctor owns record | Yes for mutations | Yes |
| Prescriptions | Prescription create/update/view | Reuse/harden | Doctor owns patient context | Yes for mutations | Yes |
| Laboratory | Patient lab history | Reuse behind facade | Authorized patient only | Read-only | Yes |
| Radiology | Patient radiology history | Reuse behind facade | Authorized patient only | Read-only | Yes |

## 23. API Contract Matrix

Proposed implementation-ready API matrix:

| Capability | Actor | Method | Route/Pattern | Authorization | Hospital Scope | Relationship Check | Transaction |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Create Doctor with account | Admin | POST | `/doctor/register-with-account` or governed equivalent | `doctors.create` + user/role capability | Required | N/A | Required |
| Link existing user to doctor | Admin | POST/PUT | Governed doctor account link route | `doctors.update` + user/role capability | Required | N/A | Required |
| Doctor profile self context | Doctor | GET | `/doctor-workspace/me` | Doctor portal read capability | Required | Active DoctorProfile | No |
| My appointments | Doctor | POST/GET | `/doctor-workspace/appointments/search` | Doctor appointment read capability | Required | Resolved doctor profile | No |
| My authorized patients | Doctor | POST/GET | `/doctor-workspace/patients/search` | Doctor patient read capability | Required | Relationship guard | No |
| Patient clinical workspace | Doctor | GET | `/doctor-workspace/patients/:patientNumber` | Doctor patient read capability | Required | Relationship guard | No |
| Start consultation | Doctor | POST | `/doctor-workspace/consultations` | Consultation create capability | Required | Relationship guard | Required |
| Get consultation | Doctor | GET | `/doctor-workspace/consultations/:identifier` | Consultation read capability | Required | Own/authorized relationship | No |
| Update draft | Doctor | PUT/PATCH | `/doctor-workspace/consultations/:identifier` | Consultation update capability | Required | Own draft guard | Required |
| Complete consultation | Doctor | POST/PATCH | `/doctor-workspace/consultations/:identifier/complete` | Consultation complete capability | Required | Own consultation guard | Required |
| Create prescription | Doctor | POST | `/doctor-workspace/prescriptions` | Prescription create capability | Required | Authorized patient/consultation | Required |
| View prescription history | Doctor | GET/POST | `/doctor-workspace/patients/:patientNumber/prescriptions` | Prescription read capability | Required | Relationship guard | No |
| Lab history | Doctor | GET | `/doctor-workspace/patients/:patientNumber/lab-results` | Lab history read capability | Required | Relationship guard | No |
| Radiology history | Doctor | GET | `/doctor-workspace/patients/:patientNumber/radiology-results` | Radiology history read capability | Required | Relationship guard | No |
| Change own password | Doctor | POST | Existing `/auth/change-password` | Authenticated user | N/A | N/A | Existing |

Route naming note:

- Exact route names must be frozen during API contract review.
- Business identifiers should be preferred in visible/frontend route parameters.

## 24. Frontend Impact Plan

Route namespace:

- Use a distinct Doctor Portal namespace, such as `/doctor` or `/doctor-workspace`.
- Do not expose existing hospital-wide patient pages as the Doctor Portal workspace.

Doctor Dashboard:

- Today's appointments.
- My appointments.
- My patients.
- Recent consultations.
- Relevant pending clinical work.

Patient Workspace:

- Overview.
- Appointment context.
- History.
- Consultations.
- Prescriptions.
- Laboratory.
- Radiology.

Consultation Workspace:

- Clinical details.
- Diagnosis.
- Treatment/advice.
- Prescription.
- Complete action.

Frontend rules:

- Frontend permission guards are UX gates only.
- Backend remains the security authority.
- Deep links must show loading, not-found, forbidden, and error states.
- Use patient/doctor/appointment/encounter business identifiers in visible UI.
- Do not display UUIDs to users.
- Draft saves must show clear success/failure states.
- Completion must require confirmation.
- Password change UX should reuse existing auth flow where possible.

## 25. Implementation Sequence

Phase 1 - IAM and Doctor Provisioning Foundation:

- Add governed Doctor + Account provisioning orchestration.
- Support create-new-user and link-existing-user modes.
- Assign Doctor role within hospital.
- Reuse existing password hashing.
- Plan first-login password behavior according to approved schema impact.

Phase 2 - Doctor Identity + Authorization Guard:

- Implement Doctor Identity Resolver.
- Implement Doctor-Patient Relationship Guard.
- Add same-hospital and active-profile enforcement.
- Add denial audit events.

Phase 3 - Doctor Appointment and Patient Workspace:

- Add my appointments query.
- Add authorized patient list.
- Add patient clinical workspace aggregate.

Phase 4 - Consultation Workflow:

- Reuse Encounter + MedicalRecord.
- Start consultation.
- Save/update draft.
- Complete consultation.
- Lock/amend according to existing lifecycle.

Phase 5 - Diagnosis + Prescription:

- Use free-text diagnosis.
- Harden prescription ownership.
- Create/update/view prescriptions inside authorized consultation context.

Phase 6 - Laboratory/Radiology History:

- Add doctor-scoped read-only lab history.
- Add doctor-scoped read-only radiology history.
- Audit access.

Phase 7 - Frontend:

- Admin Doctor account UI.
- Doctor portal dashboard.
- Doctor appointment list.
- Doctor patient workspace.
- Consultation workspace.
- Prescription UI.
- Password change path if needed.

Phase 8 - Security, Testing, and Certification:

- Unit tests.
- Integration tests.
- Authorization tests.
- Transaction rollback tests.
- Browser E2E tests.
- PHI/audit verification.
- Regression tests.

## 26. Testing Plan

IAM / Provisioning:

- Admin creates Doctor successfully.
- User, membership, role, and DoctorProfile are created.
- Existing user can be linked when allowed.
- Existing login identifier is rejected in create mode.
- Duplicate DoctorProfile is rejected.
- Forced failure rolls back all records.
- Concurrent duplicate request does not create duplicates.
- No plain password persistence.
- Password fields are not logged.

Password:

- Doctor can change own password.
- Invalid current password is rejected.
- Weak password is rejected by existing policy.
- Password change revokes sessions.
- Reset password requires privileged permission.
- First-login behavior is tested if implemented.

Authorization:

- Doctor without DoctorProfile is denied.
- Inactive DoctorProfile is denied.
- Ambiguous DoctorProfile is denied.
- Same-hospital authorized patient is allowed.
- Arbitrary hospital patient is denied.
- Other doctor's patient is denied.
- Cross-hospital patient is denied.
- Scheduled/confirmed/checked-in appointment grants access.
- Cancelled/no-show appointment does not grant chart access.
- Completed appointment grants chart access only through clinical relationship.

Clinical workflow:

- Valid appointment starts consultation.
- Invalid relationship cannot start consultation.
- One active consultation is reused for same appointment where required.
- Draft owner can update.
- Another doctor cannot update.
- Completion follows lifecycle.
- Completed/locked record cannot be silently overwritten.
- Amendment behavior works if used.

Prescription:

- Prescription patient/doctor/hospital matches consultation.
- Cross-patient prescription linkage is denied.
- Unauthorized prescription access is denied.
- Prescription lifecycle transitions are enforced.

Lab/Radiology:

- Authorized doctor can view lab history.
- Unauthorized doctor cannot view lab history.
- Authorized doctor can view radiology history.
- Unauthorized doctor cannot view radiology history.
- Lab/radiology access is audited.

Browser E2E:

```text
Admin Login
  -> Create Doctor with account
  -> Account provisioned
  -> Doctor login
  -> Mandatory password change if implemented
  -> Doctor Dashboard
  -> My Appointment
  -> Authorized Patient
  -> Patient History
  -> Start Consultation
  -> Save Draft
  -> Add Prescription
  -> Complete Consultation
  -> Verify History
```

Negative browser E2E:

- Doctor attempts direct URL to unrelated patient.
- Doctor attempts cross-hospital patient.
- Doctor attempts cancelled/no-show-only patient.
- Doctor attempts to edit another doctor's draft.
- Doctor attempts to overwrite completed/locked record.

## 27. Risks / Technical Debt / Deferred Items

High risks:

- Current broad module permissions can overexpose PHI if reused directly.
- DoctorProfile ambiguity exists unless service or schema prevents multiple active profiles per user/hospital.
- First-login/must-change-password is not currently represented in schema.
- Audit immutability and PHI redaction remain known technical debt.

Medium risks:

- Appointment reassignment may affect doctor access semantics.
- Encounter-to-appointment cardinality is not visibly database-enforced.
- Prescription ownership validation requires hardening.
- Doctor workspace aggregate can become a god service if it owns module logic instead of composing read models.

Deferred:

- Medicine master/formulary.
- ICD/structured diagnosis.
- Clinical templates/SOAP notes.
- Emergency/walk-in consultation without appointment.
- Team-based care, doctor handoff, and delegated access.
- Explicit `DoctorPatientAccess` table.
- Activation-token based account setup.

## 28. Explicit Non-Recommendations

Do not:

- Implement frontend-only Doctor patient filtering.
- Give doctors unrestricted access to all hospital patients.
- Permit cross-hospital patient access.
- Authorize access based on guessed patient IDs.
- Create a separate doctor authentication system.
- Store plain-text passwords.
- Log plain-text passwords or password hashes.
- Allow permanent admin access to Doctor passwords.
- Silently select one of multiple active DoctorProfiles.
- Create partial User records without corresponding DoctorProfile in the combined workflow.
- Create partial DoctorProfile records without valid account linkage in the combined workflow.
- Silently overwrite completed clinical records.
- Make lab/radiology order presence an automatic broad patient chart grant.
- Introduce a new Consultation table merely because the UI says "Consultation."

## 29. Implementation Readiness Gate

Gate result:

**IMPLEMENTATION PLAN READY - AUTHORIZATION REQUIRED TO BEGIN CODING**

Rationale:

- All P0 decisions from the prior architecture alignment report are now closed.
- The selected approach preserves current enterprise foundations.
- The plan introduces required security boundaries without redesigning the entire clinical architecture.
- Known implementation impacts are identified and bounded.
- Remaining items are implementation details, future governance items, or deferred scope rather than planning blockers.

Conditions before coding:

- Implementation must follow this report.
- API route names and permission names must be frozen in contract review before coding if governance requires contract freeze.
- Any schema change for first-login enforcement or doctor-profile uniqueness must pass database governance before implementation.

## 30. Final Decision

🟢 IMPLEMENTATION PLAN READY — AUTHORIZATION REQUIRED TO BEGIN CODING

This phase does not authorize coding by itself. It authorizes only the next governed activity required to approve controlled implementation.
