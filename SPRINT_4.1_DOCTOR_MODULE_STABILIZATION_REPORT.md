# SPRINT_4.1_DOCTOR_MODULE_STABILIZATION_REPORT.md

## 1. Executive Summary

Sprint 4.1 Doctor Module Stabilization has been completed for the approved doctor-only bug scope.

Implemented fixes restore:

- Doctor update from the UI.
- Doctor delete frontend wiring to the existing backend soft-delete API.
- Doctor list refresh after delete.
- Doctor stats rendering against the current backend stats contract.

No backend route, API contract, DTO contract, permission name, Prisma schema, database migration, authentication, authorization, patient, appointment, medical record, billing, laboratory, or prescription changes were introduced.

Final Decision:

🟢 Doctor Module Stabilized

## 2. Root Cause Verification

### DOC-001: Doctor Update Fails

Reproduction evidence:

- Live API update using the frontend-style payload returned `400 Bad Request`.
- The failing payload included `hospitalId`.
- Backend `doctorUpdateSchema` is `doctorWriteSchema.partial().omit({ hospitalId: true })`.
- The same update payload succeeded after removing `hospitalId`.

Actual root cause:

- Doctor create and update shared the same frontend payload.
- Create requires `hospitalId`.
- Update intentionally omits `hospitalId` and derives hospital scope from authenticated tenant context.

Backend validation was correct and was not relaxed.

### DOC-002: Doctor Delete Fails

Reproduction evidence:

- Backend route `DELETE /doctor/:id` exists and performs soft delete.
- Live API verification created and deleted a temporary QA doctor successfully.
- After delete, fetching the temporary doctor returned `404`.
- Frontend `DoctorList` rendered Delete buttons without any click handler, mutation, confirmation, or cache invalidation.

Actual root cause:

- Frontend delete integration was missing.
- Backend soft delete was already functional.

## 3. Bugs Fixed

| Bug ID  | Status | Resolution                                                                                                        |
| ------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| DOC-001 | Fixed  | Doctor update payload now omits `hospitalId` while create payload still includes it.                              |
| DOC-002 | Fixed  | Doctor delete button now calls the existing soft-delete API with confirmation, toast feedback, and cache refresh. |

## 4. Backend Changes

No backend source code was modified.

Backend verification confirmed:

- `PUT /doctor/update/:id` rejects update payloads containing `hospitalId`.
- `PUT /doctor/update/:id` succeeds with the frozen update contract.
- `DELETE /doctor/:id` soft-deletes a doctor and excludes it from subsequent active reads.
- Existing authentication, authorization, hospital scoping, validation, transaction behavior, and audit flow were preserved.

## 5. Frontend Changes

Implemented doctor-module/frontend contract stabilization:

- Added `deleteDoctor` API helper for the existing `DELETE /doctor/:id` route.
- Split Doctor form create/update payload handling:
  - Create sends `hospitalId`.
  - Update omits `hospitalId`.
- Updated Doctor mutation success handlers to match the unwrapped API client.
- Wired Delete Doctor action to a mutation with browser confirmation.
- Invalidated Doctor list and stats queries after delete.
- Aligned Doctor stats UI with the current backend stats response and existing list-derived fallback values.

## 6. Files Modified

- `src/services/api.ts`
- `src/components/Doctors/DoctorForm.tsx`
- `src/components/Doctors/DoctorList.tsx`

Report added:

- `SPRINT_4.1_DOCTOR_MODULE_STABILIZATION_REPORT.md`

## 7. Regression Verification

| Check                                                  | Result                                   |
| ------------------------------------------------------ | ---------------------------------------- |
| Reproduce update with stale `hospitalId` payload       | PASS: backend returned `400 Bad Request` |
| Update with corrected payload                          | PASS                                     |
| Backend delete temporary doctor                        | PASS                                     |
| Deleted doctor no longer fetchable                     | PASS: `404`                              |
| Doctor list loads in browser                           | PASS                                     |
| Edit Doctor buttons visible                            | PASS                                     |
| Delete Doctor buttons visible                          | PASS                                     |
| View Details buttons visible                           | PASS                                     |
| Browser console errors during Doctor page load         | PASS: none observed                      |
| Focused strict TypeScript check for doctor-owned files | PASS                                     |
| `npm run lint`                                         | PASS                                     |
| `npm run build`                                        | PASS                                     |

## 8. Manual QA Results

Browser QA was performed in the in-app browser at `http://localhost:5173`.

Verified:

- Login succeeded with the seeded admin account.
- Doctors page loaded.
- Doctor stats rendered.
- Doctor cards rendered with department, specialization, degree/license, contact, experience, and consultation charge.
- View Details buttons rendered for all doctors.
- Edit Doctor buttons rendered for all doctors.
- Delete Doctor buttons rendered for all doctors.
- No browser console errors were observed during the verified Doctor page load.

Live API verification:

- `PUT /doctor/update/:id` with stale frontend payload reproduced the update failure.
- `PUT /doctor/update/:id` without `hospitalId` succeeded.
- Temporary QA doctor creation succeeded.
- `DELETE /doctor/:id` succeeded for the temporary QA doctor.
- Fetching the deleted temporary QA doctor returned `404`.

## 9. Remaining Risks

- Full project typecheck was not used as the stabilization gate because previous Sprint 4.1 reports document unrelated legacy TypeScript debt outside the Doctor module. Focused doctor-owned strict checks pass.
- Delete uses `window.confirm`, matching the minimal stabilization approach used in previous Sprint 4.1 work and avoiding UI redesign.
- Backend Doctor delete does not currently perform explicit linked-resource business blocking in the reviewed service; it soft-deletes the doctor record. No backend behavior was changed.

## 10. Recommendations

1. Add focused frontend tests for Doctor update payload generation and delete mutation.
2. Consider a future backend-safe enhancement for Doctor stats to include average experience, average consultation, and specialization count if those are desired as authoritative backend values.
3. Continue tracking unrelated legacy full-project TypeScript findings in the Technical Debt Register.

Final Decision:

🟢 Doctor Module Stabilized
