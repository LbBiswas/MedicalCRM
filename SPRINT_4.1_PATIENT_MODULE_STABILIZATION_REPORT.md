# SPRINT_4.1_PATIENT_MODULE_STABILIZATION_REPORT.md

## 1. Executive Summary

Sprint 4.1 Patient Module Stabilization has been completed for the approved patient-only bug scope.

Implemented fixes restore:

- Gender dropdown loading.
- Document Type dropdown loading.
- Blood Group dropdown loading.
- Patient Edit modal opening without the `patientDTO` crash.
- Patient Delete frontend wiring to the existing backend soft-delete API.

No backend route, API contract, DTO contract, permission name, Prisma schema, database migration, authentication, or authorization changes were introduced.

Final Decision:

🟢 Patient Module Stabilized

## 2. Bugs Fixed

| Bug ID  | Status | Resolution                                                                                                                      |
| ------- | ------ | ------------------------------------------------------------------------------------------------------------------------------- |
| PAT-001 | Fixed  | Gender masters now load with hospital context and render as selectable options.                                                 |
| PAT-002 | Fixed  | Document Type masters now load with hospital context and render as selectable options.                                          |
| PAT-003 | Fixed  | Blood Type masters now load with hospital context and render as selectable options.                                             |
| PAT-004 | Fixed  | Patient Edit now uses the unwrapped `PatientEnvelopeDto` response shape.                                                        |
| PAT-005 | Fixed  | Patient Delete button is wired to the existing `DELETE /patients/:id` soft-delete endpoint with confirmation and cache refresh. |

## 3. Root Cause Verification

### PAT-001 / PAT-002 / PAT-003

Live API verification:

- `GET /commons/fetch-by-types/GENDER` returned `200 OK` with `data: []` when called without `hospitalId`.
- `GET /commons/fetch-by-types/DOCUMENT_TYPE` returned `200 OK` with `data: []` when called without `hospitalId`.
- `GET /commons/fetch-by-types/BLOOD_TYPE` returned `200 OK` with `data: []` when called without `hospitalId`.

Live API verification with hospital scope:

- `GET /commons/fetch-by-types/GENDER?hospitalId=<hospitalId>` returned Female, Male, Other.
- `GET /commons/fetch-by-types/DOCUMENT_TYPE?hospitalId=<hospitalId>` returned Aadhaar, PAN, Passport.
- `GET /commons/fetch-by-types/BLOOD_TYPE?hospitalId=<hospitalId>` returned A-, A+, AB-, AB+, B-, B+, O-, O+.

Actual root cause:

- Patient frontend calls did not pass the supported `hospitalId` query parameter to the master API.
- The master repository is hospital-aware and seed data is hospital-scoped.
- Therefore the UI received empty arrays even though data existed.

Additional patient creation blocker found during QA:

- Aadhaar frontend validation normalized `AADHAAR` to `aadhar`, but the existing validator expects `aadhaar`.
- This rejected a valid 12-digit Aadhaar number after dropdowns were restored.

### PAT-004

Actual root cause:

- `src/services/api.ts` unwraps `{ success, message, data }`.
- `PatientList` edit flow still accessed `res.data.patientDTO`.
- The real value returned by `getPatient` is already `PatientEnvelopeDto`, so `res.data` is undefined.

### PAT-005

Actual root cause:

- Backend delete route and API helper existed.
- Patient list rendered a Delete button without any click handler, mutation, confirmation, or query invalidation.

## 4. Files Modified

- `src/services/api.ts`
- `src/components/Patients/PatientForm.tsx`
- `src/components/Patients/PatientList.tsx`

Report added:

- `SPRINT_4.1_PATIENT_MODULE_STABILIZATION_REPORT.md`

## 5. Backend Changes

No backend source code was modified.

Backend verification confirmed:

- Master API supports hospital-scoped retrieval through `hospitalId`.
- Patient register API works with existing DTO contract.
- Patient delete API works through existing soft-delete route.
- Existing authentication, authorization, tenant header, and response wrappers were preserved.

## 6. Frontend Changes

Implemented only patient-module/frontend contract stabilization:

- Added optional query params support to `getMasterByType`.
- Passed current hospital ID and `active: true` from Patient form/list master calls.
- Rendered Gender dropdown values using `commonCode` instead of master row UUID.
- Removed invalid `parseInt` conversion for Gender.
- Fixed Aadhaar normalization to match existing validator.
- Fixed Patient Edit response access from `res.data.patientDTO` to `res.patientDTO`.
- Added Patient Delete mutation using existing `deletePatient`.
- Added browser confirmation before delete.
- Invalidated `patients` React Query cache after successful delete.

## 7. Regression Verification

| Check                                                   | Result                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| Master APIs without hospitalId reproduce empty response | PASS                                                                       |
| Master APIs with hospitalId return data                 | PASS                                                                       |
| Gender dropdown displays active values                  | PASS                                                                       |
| Document Type dropdown displays active values           | PASS                                                                       |
| Blood Type dropdown displays active values              | PASS                                                                       |
| Patient Edit opens without `patientDTO` crash           | PASS                                                                       |
| Patient Delete button triggers delete workflow          | PASS                                                                       |
| Patient list refreshes after delete                     | PASS                                                                       |
| Browser console errors during patient QA                | PASS: none observed                                                        |
| `npm run lint`                                          | PASS                                                                       |
| `npm run build`                                         | PASS                                                                       |
| Focused strict TypeScript check for patient-owned files | PASS                                                                       |
| Full `npm run typecheck`                                | FAIL due unrelated legacy modules already outside Sprint 4.1 patient scope |

## 8. Manual QA Results

Browser QA was performed in the in-app browser at `http://localhost:5173`.

Results:

- Login succeeded using the seeded admin account.
- Patients page loaded.
- Add Patient modal opened.
- Gender dropdown displayed Female, Male, Other.
- Document Type dropdown displayed Aadhaar, PAN, Passport.
- Blood Type dropdown displayed all active blood groups.
- Patient Edit modal opened without React crash.
- Edit form rendered populated master dropdowns.
- A throwaway QA patient was created through the verified backend contract.
- Delete action was triggered from the Patient UI.
- Fresh browser verification with the QA patient search showed `Total: 0`, confirming the patient was removed from active list results.
- No browser console errors were observed during the verified patient flows.

## 9. Remaining Risks

- Full project typecheck still fails because of unrelated legacy modules including Appointments, Doctors, Bills, Medicine, Laboratory, shared component typings, and others. These were explicitly out of scope and were not modified.
- Patient form still uses legacy `window.confirm` for delete confirmation. This is acceptable for a stabilization bug fix and avoids UI redesign.
- Master API behavior still depends on callers passing `hospitalId`; no backend fallback to tenant context was added because backend contract changes were out of scope.

## 10. Recommendations

1. Schedule a separate stabilization sprint for Appointments, Doctors, Medical Records, Prescriptions, and Laboratory issues identified in the Sprint 4.1 analysis report.
2. Consider a future backend-safe enhancement for Masters API to default to authenticated tenant hospital when `hospitalId` is not supplied.
3. Add patient module regression tests for master dropdown loading, edit response shape, and delete mutation.
4. Track unrelated full-project TypeScript failures in the Technical Debt Register rather than mixing them into patient stabilization.

Final Decision:

🟢 Patient Module Stabilized
