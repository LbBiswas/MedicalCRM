# SPRINT_4.1_STABILIZATION_ANALYSIS_REPORT.md

## 1. Executive Summary

Sprint 4.1 stabilization analysis found the codebase is not blocked by a single isolated defect. The observed workflow failures are clustered around legacy frontend modules that were not fully aligned after backend contract hardening.

The strongest common causes are:

- Master dropdown data is seeded and exposed by the backend, but the Patient UI does not receive usable options in the running app.
- Several frontend modules still use stale response-envelope assumptions after `src/services/api.ts` unwraps backend envelopes.
- Several legacy screens still send old enum values, old status values, or incomplete DTOs to strict backend validators.
- Multiple list/detail screens render foreign-key UUIDs because backend DTOs intentionally return IDs only, while frontend UX expects denormalized patient/doctor/department labels.
- Delete actions exist visually in Patient and Doctor modules, but the UI buttons are not wired to mutation handlers.

Browser evidence confirmed PAT-001, PAT-002, and PAT-003: Add Patient renders enabled dropdowns for Gender, Document Type, and Blood Type, but each contains only the placeholder option.

## 2. Architecture Health Assessment

| Area                    | Health                      | Evidence                                                                                                                                               |
| ----------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Backend routing         | Mostly healthy              | Relevant routes exist for patients, appointments, doctors, medical records, prescriptions, laboratory, and masters.                                    |
| Backend validation      | Healthy but strict          | Zod validators require UUIDs and exact enum values, for example appointment statuses in `backend/src/modules/appointments/appointments.validators.ts`. |
| Backend DTO consistency | Partial                     | Some backend DTOs intentionally return IDs only, for example medical records and prescriptions.                                                        |
| Frontend API layer      | Mixed                       | `src/services/api.ts` unwraps `{ success, message, data }`, but legacy UI still reads `res.data.*` in places.                                          |
| Frontend forms          | Unstable                    | Several forms still use legacy values such as `pending`, `no-show`, manual UUIDs, or missing document/degree defaults.                                 |
| Master data             | Backend appears implemented | Seed defines `GENDER`, `DOCUMENT_TYPE`, and `BLOOD_TYPE` in `backend/prisma/seed.ts`; backend exposes `/commons/fetch-by-types/:type`.                 |
| Delete workflows        | Incomplete                  | Patient and Doctor delete buttons are present but not wired to API calls.                                                                              |

## 3. Bug Summary

| Bug ID  | Severity | Summary                                   | Primary Root Cause                                                                                                                               |
| ------- | -------: | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| PAT-001 | Critical | Gender dropdown empty                     | Master options not reaching/rendering in Patient form.                                                                                           |
| PAT-002 | Critical | Document Type dropdown empty              | Same master option failure as PAT-001.                                                                                                           |
| PAT-003 |     High | Blood Group dropdown empty                | Same master option failure as PAT-001.                                                                                                           |
| PAT-004 | Critical | Patient Edit crashes reading `patientDTO` | Frontend reads `res.data.patientDTO` after API wrapper already unwraps to `PatientEnvelopeDto`.                                                  |
| PAT-005 |     High | Patient Delete fails                      | Delete button has no click handler/mutation.                                                                                                     |
| APP-001 |     High | Unable to create appointment              | Frontend submits unsupported status values and likely stale payload values to strict backend validator.                                          |
| APP-002 |     High | Unable to edit appointment                | Same contract drift as create plus legacy status mapping.                                                                                        |
| MR-001  |     High | Medical Record save fails                 | Backend requires valid UUID references and strict payload; frontend depends on patient/doctor option loading and can submit invalid context/IDs. |
| MR-002  |     High | Medical Record lock fails                 | Frontend sends `lockedBy`, but backend contract derives actor and primarily requires `expectedVersion`; possible DTO drift.                      |
| MR-003  |   Medium | Patient UUID displayed                    | Backend medical record mapper returns `patientId` only; frontend renders ID by design.                                                           |
| MR-004  |   Medium | Doctor UUID displayed                     | Backend medical record mapper returns `doctorId` only; frontend renders ID by design.                                                            |
| PRE-001 |   Medium | Patient/Doctor UUID displayed             | Prescription backend mapper returns IDs only; frontend list/detail has no denormalized patient/doctor data.                                      |
| LAB-001 |   Medium | Department UUID displayed                 | Lab test DTO returns `departmentId`; UI renders it directly.                                                                                     |
| DOC-001 |     High | Doctor update fails                       | Strict backend update schema and frontend degree/specialization payload can become invalid/incomplete.                                           |
| DOC-002 |     High | Doctor delete fails                       | Delete button has no click handler/mutation.                                                                                                     |

## 4. Critical Bugs

### PAT-001 / PAT-002 / PAT-003: Patient Master Dropdowns Empty

Symptoms:

- Add Patient form opens.
- Gender, Document Type, and Blood Type controls are enabled.
- Each dropdown contains only its placeholder.
- User cannot complete normal patient registration.

Evidence:

- Browser QA confirmed only placeholder options are present.
- `src/components/Patients/PatientForm.tsx` calls `getMasters('GENDER')`, `getMasters('DOCUMENT_TYPE')`, and `getMasters('BLOOD_TYPE')`, then maps returned arrays into `<option>` elements.
- `backend/prisma/seed.ts` defines all three master sets.
- `backend/src/modules/masters/masters.routes.ts` exposes `GET /commons/fetch-by-types/:type` protected by `masters.read`.
- `backend/src/modules/masters/masters.repository.ts` searches by `commonTypeDesc` and optional `hospitalId`.

Execution flow:
Frontend `PatientForm` -> `getMasters` -> `GET /commons/fetch-by-types/:type` -> `MastersController` -> `MastersService` -> `MastersRepository` -> `CommonMaster`.

Actual failure point:

- The browser-visible form state proves option arrays are empty at render time.
- Backend seed/routes exist, so the failure is most likely one of: missing applied seed in current DB, `masters.read` permission failure, hospital context mismatch, or frontend swallowing the failed request through alert/toast handling.

Affected frontend files:

- `src/components/Patients/PatientForm.tsx`
- `src/components/Patients/PatientList.tsx`
- `src/services/api.ts`

Affected backend files:

- `backend/src/modules/masters/masters.routes.ts`
- `backend/src/modules/masters/masters.service.ts`
- `backend/src/modules/masters/masters.repository.ts`
- `backend/prisma/seed.ts`

Database impact:

- Verify `common_master` contains active rows for `GENDER`, `DOCUMENT_TYPE`, and `BLOOD_TYPE`.
- Verify admin role has `masters.read`.

Regression risk:

- High. This blocks patient registration and downstream Appointment, Medical Record, Prescription, and Billing workflows.

Estimated fix complexity:

- Low to Medium, depending whether root is permission/seed or frontend option mapping.

Dependencies:

- Master seed data.
- Admin/user permissions.
- Hospital context.

Recommended fix order:

1. Verify `GET /commons/fetch-by-types/GENDER` live response as logged-in user.
2. If API returns rows, fix Patient form/list option mapping.
3. If API returns empty, fix seed/environment data.
4. If API returns 403, fix seeded role permissions.

### PAT-004: Patient Edit Crash

Symptoms:

- Clicking Edit Patient can crash with `Cannot read properties of undefined (reading 'patientDTO')`.

Evidence:

- `src/services/api.ts` unwraps backend envelopes and returns `response.data.data`.
- `src/components/Patients/PatientList.tsx` edit handler still reads `res.data.patientDTO` and `res.data.patientDocumentDTO`.
- Backend `GET /patients/fetch-by-id/:id` returns success envelope containing a `PatientEnvelopeDto`; the frontend receives the unwrapped envelope data, not an Axios response.

Execution flow:
Patient list edit button -> `getPatient(p.id)` -> API unwrap -> `PatientList` reads stale `res.data.patientDTO` -> crash.

Actual failure point:

- Frontend response-shape mismatch in `PatientList` edit handler.

Affected frontend files:

- `src/components/Patients/PatientList.tsx`
- `src/services/api.ts`

Database impact:

- None.

Regression risk:

- Medium. Fixing response access may expose PatientForm master issues.

Estimated fix complexity:

- Low.

Recommended fix order:

- Fix immediately after master dropdown root is identified.

## 5. High Priority Bugs

### PAT-005: Patient Delete Fails

Symptoms:

- Delete icon is visible.
- No delete behavior is wired.

Evidence:

- `src/components/Patients/PatientList.tsx` renders a `Delete Patient` button with no `onClick`.
- `src/services/api.ts` defines `deletePatient`.
- Backend route `DELETE /patients/:id` exists and soft-deletes.

Actual failure point:

- Frontend delete flow missing.

Affected files:

- `src/components/Patients/PatientList.tsx`
- `src/services/api.ts`
- `backend/src/modules/patients/patients.routes.ts`
- `backend/src/modules/patients/patients.service.ts`

Database impact:

- Backend uses soft delete.

Regression risk:

- Medium; patient deletion can impact linked appointments, medical records, billing records.

Estimated fix complexity:

- Low to Medium, depending confirmation and dependency error handling.

### APP-001 / APP-002: Appointment Create/Edit Fails

Symptoms:

- Create and edit workflows fail.

Evidence:

- Frontend default status is `pending` and UI includes `no-show`.
- Backend validator accepts only `scheduled`, `checked_in`, `completed`, `cancelled`, `no_show`.
- Frontend sends `appointmentStatusCode` directly.

Execution flow:
Appointment form -> `createAppointment` / `updateAppointment` -> strict Zod validator -> rejected payload.

Actual failure point:

- Frontend/backend enum contract drift.

Affected frontend files:

- `src/components/Appointments/AppointmentForm.tsx`
- `src/components/Appointments/AppointmentPage.tsx`
- `src/services/api.ts`

Affected backend files:

- `backend/src/modules/appointments/appointments.validators.ts`
- `backend/src/modules/appointments/appointments.service.ts`

Database impact:

- None expected.

Regression risk:

- High. Appointments feed Dashboard, Medical Records, and patient workflows.

Estimated fix complexity:

- Medium.

### MR-001 / MR-002: Medical Record Save and Lock Fail

Symptoms:

- Save fails.
- Lock fails.

Evidence:

- Frontend creates records using selected patient and doctor UUIDs loaded from search APIs.
- Backend validates patient, doctor, appointment, encounter consistency and hospital ownership.
- Frontend lock payload sends `lockedBy` with `expectedVersion`.
- Backend lock behavior should be revalidated against `medical-records.validators.ts` and service contract; actor should generally be derived from auth context.

Execution flow:
MedicalRecordForm -> `createMedicalRecord` / `updateMedicalRecord` / `lockMedicalRecord` -> backend validators/service reference checks -> validation or business-rule failure.

Actual failure point:

- Contract strictness plus frontend reliance on valid UUID reference loading.
- Lock payload likely contains stale client-owned actor field.

Affected frontend files:

- `src/components/MedicalRecords/MedicalRecordForm.tsx`
- `src/components/MedicalRecords/MedicalRecordsList.tsx`
- `src/services/api.ts`

Affected backend files:

- `backend/src/modules/medical-records/medical-records.validators.ts`
- `backend/src/modules/medical-records/medical-records.service.ts`
- `backend/src/modules/medical-records/medical-records.repository.ts`

Database impact:

- None expected unless reference data is missing.

Regression risk:

- High for clinical record workflows.

Estimated fix complexity:

- Medium.

### DOC-001 / DOC-002: Doctor Update/Delete Fail

Symptoms:

- Doctor update fails.
- Doctor delete fails.

Evidence:

- Backend update route is `PUT /doctor/update/:id` with strict partial `doctorWriteSchema`.
- Doctor form filters out blank degree rows, but backend `degrees` requires at least one complete degree when provided.
- Delete button in `src/components/Doctors/DoctorList.tsx` has no mutation handler.
- `src/services/api.ts` has no exported `deleteDoctor`, despite backend route existing.

Actual failure points:

- Update: frontend payload may not satisfy strict nested degree/specialization schema.
- Delete: frontend flow missing.

Affected frontend files:

- `src/components/Doctors/DoctorForm.tsx`
- `src/components/Doctors/DoctorList.tsx`
- `src/services/api.ts`

Affected backend files:

- `backend/src/modules/doctors/doctors.routes.ts`
- `backend/src/modules/doctors/doctors.validators.ts`
- `backend/src/modules/doctors/doctors.service.ts`
- `backend/src/modules/doctors/doctors.repository.ts`

Database impact:

- Backend soft-deletes doctors.

Regression risk:

- High because doctors are used by appointments, medical records, prescriptions, and lab orders.

Estimated fix complexity:

- Medium.

## 6. Medium Priority Bugs

### MR-003 / MR-004: Medical Records Show UUIDs

Root cause:

- `backend/src/modules/medical-records/medical-records.mapper.ts` maps only `patientId` and `doctorId`.
- `src/components/MedicalRecords/MedicalRecordsList.tsx` explicitly renders “Patient ID” and “Doctor ID”.

Failure point:

- DTO does not include patient/doctor display objects; frontend has no label data.

Recommended fix:

- Governance decision needed: either enrich backend DTOs or perform frontend lookup/cache joins.

### PRE-001: Prescriptions Show Patient/Doctor UUIDs

Root cause:

- `backend/src/modules/prescriptions/prescriptions.mapper.ts` returns `patientId` and `doctorId`, not patient/doctor DTOs.
- Frontend filters and detail pages are UUID-oriented.

Failure point:

- Missing display DTOs or lookup integration.

Recommended fix:

- Use existing patient/doctor search/display components or approve backend DTO expansion.

### LAB-001: Lab Department UUID Displayed

Root cause:

- `backend/src/modules/laboratory/laboratory.mapper.ts` maps `departmentId` only.
- `src/features/laboratory/components/LabTestDetailsCard.tsx` renders `labTest.departmentId`.

Failure point:

- Backend does not include department display name in Lab Test DTO.

Recommended fix:

- Either include department relation in backend lab test DTO or use frontend department lookup.

## 7. Common Root Causes

1. Stale API wrapper assumptions:
   - `src/services/api.ts` unwraps responses.
   - Some UI code still reads `res.data.*`.

2. Master-data access gap:
   - Seed definitions exist.
   - Running UI receives empty arrays for master dropdowns.

3. Strict backend validators vs legacy frontend values:
   - Appointment frontend sends `pending` / `no-show`.
   - Backend accepts `scheduled` / `no_show`.

4. Missing denormalized display data:
   - Medical Records, Prescriptions, and Laboratory mappers often return UUIDs only.

5. Incomplete frontend delete workflows:
   - Patient and Doctor delete buttons are not connected to mutations.

6. Mixed legacy and hardened module architecture:
   - Billing modules follow newer contract-first patterns.
   - Patients, Doctors, Appointments, Medical Records, and Prescriptions still show legacy assumptions.

## 8. Shared Components Impact

Impacted shared surfaces:

- `src/services/api.ts`: central unwrap behavior; high impact.
- `src/utils/hospitalManager.ts`: hospital context source for many legacy forms.
- Patient search and doctor search patterns: used by appointments, medical records, prescriptions, billing.
- Master dropdown loading: affects Patient registration and filters.
- Permission handling: master reads and CRUD permissions affect UI data availability.

## 9. Regression Risk Assessment

| Area                    |   Risk | Reason                                                             |
| ----------------------- | -----: | ------------------------------------------------------------------ |
| Patient registration    |   High | Central dependency for most workflows.                             |
| Appointment scheduling  |   High | Depends on patient/doctor references and status lifecycle.         |
| Medical records         |   High | Depends on valid patient/doctor/appointment references.            |
| Doctor updates          |   High | Doctor records are referenced across clinical workflows.           |
| Display-label fixes     | Medium | Could require backend DTO expansion or frontend joins.             |
| Delete flows            | Medium | Must respect existing soft-delete and linked-resource constraints. |
| Master seed/permissions | Medium | Changes can affect all users and hospitals.                        |

## 10. Recommended Fix Sequence

1. Stabilize master data access:
   - Verify live API response for `GENDER`, `DOCUMENT_TYPE`, and `BLOOD_TYPE`.
   - Confirm seed rows and `masters.read` permission.
   - Restore Patient form/list dropdown options.

2. Fix stale patient response handling:
   - Replace `res.data.patientDTO` usage with the unwrapped `res.patientDTO` shape.
   - Re-test Patient View/Edit.

3. Wire Patient delete:
   - Use existing `deletePatient` API and backend soft-delete route.
   - Add confirmation and query invalidation.

4. Align Appointment status values:
   - Remove `pending` and `no-show` from payload-producing controls.
   - Use backend enum values exactly.

5. Stabilize Medical Record save/lock:
   - Verify backend lock DTO.
   - Remove stale actor fields if backend derives actor.
   - Confirm patient/doctor option loading and UUID selection.

6. Stabilize Doctor update/delete:
   - Ensure update payload satisfies strict nested degree and specialization constraints.
   - Add `deleteDoctor` API wrapper and mutation flow.

7. Address UUID display issues:
   - Decide between DTO enrichment and frontend lookup joins for Medical Records, Prescriptions, and Lab Department display.

## 11. Estimated Development Effort

| Work Package                                    |  Estimate |
| ----------------------------------------------- | --------: |
| Master dropdown root-cause verification and fix | 0.5-1 day |
| Patient edit response-shape fix                 |  0.25 day |
| Patient delete workflow                         |   0.5 day |
| Appointment enum/payload alignment              | 0.5-1 day |
| Medical Record save/lock alignment              |  1-2 days |
| Doctor update/delete stabilization              |  1-2 days |
| UUID display strategy and implementation        |  1-3 days |
| Regression QA                                   |  1-2 days |

Total estimated stabilization effort: 5-10 engineering days, depending on whether display DTO enrichment requires backend contract governance.

## 12. Manual QA Checklist

Patient:

- Verify Gender dropdown loads Male/Female/Other.
- Verify Document Type dropdown loads Aadhaar/PAN/Passport.
- Verify Blood Type dropdown loads all seeded blood groups.
- Create patient with one valid document.
- Edit patient and save.
- Delete patient with confirmation.
- Refresh list after create/edit/delete.

Appointments:

- Create appointment with selected patient and doctor.
- Verify only backend-supported statuses are submitted.
- Edit appointment time/reason/status.
- Verify conflict message for duplicate doctor slot.

Medical Records:

- Create record with patient and doctor selection.
- Edit draft record.
- Lock record with expected version.
- Verify locked record is read-only.
- Verify patient/doctor display labels if display fix is approved.

Prescriptions:

- List prescriptions.
- Create prescription if in scope of stabilization.
- Verify patient/doctor labels or documented UUID behavior.

Laboratory:

- Open lab test details.
- Verify department display behavior.
- Confirm lab order workflows still pass.

Doctors:

- Update doctor with valid department, specialization, and degree.
- Delete doctor with confirmation.
- Verify linked-resource errors are user-visible.

Regression:

- Login/logout.
- Dashboard load.
- Billing Sprint 4 invoice screens.
- Charge Sheet lifecycle.
- Patient search and billing service search.

## 13. Go / No-Go Recommendation

Final Decision:

🟡 Codebase Stable - Production Stabilization Required

Rationale:

- Core architecture is not fundamentally broken.
- Backend modules and routes generally exist.
- Several failures are real and workflow-blocking, but they are concentrated in legacy frontend/backend contract alignment, master-data access, and missing UI wiring.
- Stabilization should occur before Sprint 5 planning or implementation because patient, doctor, appointment, and medical-record workflows are foundational dependencies for future HMS delivery.
