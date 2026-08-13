# SPRINT7_8_APPOINTMENT_WORKFLOW_ENHANCEMENT_REPORT

## 1. Executive Summary

Sprint 7.8 Appointment Workflow Enhancement has been implemented as a non-breaking ADR-017 Phase 2 update.

Appointment now owns the visit workflow surface:

- Patient selection
- Department
- Doctor
- Appointment date
- Appointment time
- Visit type
- Chief complaint
- Priority
- Referral source
- Notes
- Visit lifecycle status
- Business visit identifier

No Billing Core, Charge Intake, Charge Aggregation, Pending Charge API, consultation charge automation, smart actions, financial calculations, Prisma schema, database schema, or migrations were modified.

## 2. Appointment Ownership Report

| Area                  | Owner After Sprint 7.8 | Result                                                      |
| --------------------- | ---------------------- | ----------------------------------------------------------- |
| Patient identity      | Patient Registration   | Preserved                                                   |
| Patient demographics  | Patient Registration   | Preserved                                                   |
| Visit scheduling      | Appointment            | Implemented                                                 |
| Doctor assignment     | Appointment            | Implemented                                                 |
| Department assignment | Appointment            | Implemented                                                 |
| Visit status          | Appointment            | Implemented                                                 |
| Chief complaint       | Appointment            | Implemented through existing appointment reason persistence |
| Billing/charges       | Out of scope           | Not implemented                                             |

## 3. Visit Ownership Report

| Field            | Classification    | Sprint 7.8 Handling                                                  |
| ---------------- | ----------------- | -------------------------------------------------------------------- |
| Patient          | PATIENT reference | Selected, not duplicated                                             |
| Department       | VISIT             | Required                                                             |
| Doctor           | VISIT             | Required                                                             |
| Appointment Date | VISIT             | Required                                                             |
| Appointment Time | VISIT             | Required                                                             |
| Visit Type       | VISIT             | Required in UI/API validation, exposed as DTO compatibility metadata |
| Chief Complaint  | VISIT/CLINICAL    | Required, mapped to existing `reason` persistence                    |
| Priority         | VISIT             | Optional UI/API compatibility metadata                               |
| Referral Source  | VISIT             | Optional UI/API compatibility metadata                               |
| Notes            | VISIT/CLINICAL    | Optional                                                             |

## 4. Appointment Lifecycle Report

Implemented lifecycle:

`Draft -> Scheduled -> Confirmed`

Backward-compatible legacy transitions remain available where existing downstream workflows depend on them:

- `Confirmed -> Checked In`
- `Confirmed -> Completed`
- `Checked In -> Completed`
- Cancellation/no-show paths remain supported.

Invalid transitions are rejected by the appointment policy layer.

## 5. Visit Number Report

New appointment/visit records now use the business visit identifier prefix:

`VIS2026000001`

Implementation notes:

- Existing `appointmentNumber` storage is reused.
- DTO now exposes `visitNumber` as an alias.
- Existing historical `APT...` records remain readable.
- New sequence lookup filters by the current `VIS{year}` prefix to avoid collisions with historical `APT...` data.
- UUIDs remain internal and are not exposed as the visible visit identifier.

## 6. Architecture Compliance Summary

| Rule                                                    | Result    |
| ------------------------------------------------------- | --------- |
| No Billing changes                                      | Compliant |
| No Charge Intake changes                                | Compliant |
| No Charge Aggregation changes                           | Compliant |
| No Pending Charge API changes                           | Compliant |
| No consultation charge automation                       | Compliant |
| No Smart Actions                                        | Compliant |
| No schema redesign                                      | Compliant |
| Existing Appointment APIs preserved                     | Compliant |
| Patient Registration remains identity/demographics only | Compliant |

## 7. Backend Compatibility Report

The backend appointment contract remains backward compatible:

- Existing appointment routes are preserved.
- Existing `appointmentNumber` remains present.
- New `visitNumber`, `visitType`, `chiefComplaint`, `priority`, and `referralSource` fields are additive DTO/API compatibility fields.
- Existing historical statuses are still recognized where required.
- Department is now required for registration validation.

## 8. Files Modified

| File                                                          | Summary                                                                                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `backend/src/modules/appointments/appointments.validators.ts` | Added Draft/Scheduled/Confirmed lifecycle values, visit type validation, mandatory department, chief complaint/priority/referral compatibility fields. |
| `backend/src/modules/appointments/appointments.policy.ts`     | Added Draft -> Scheduled -> Confirmed lifecycle transition validation.                                                                                 |
| `backend/src/modules/appointments/appointments.service.ts`    | Changed new business identifier prefix to `VIS`, mapped chief complaint to existing reason field, scoped sequence lookup by `VIS{year}`.               |
| `backend/src/modules/appointments/appointments.repository.ts` | Added prefix-aware latest visit number lookup.                                                                                                         |
| `backend/src/modules/appointments/appointments.mapper.ts`     | Added visit DTO aliases and compatibility fields.                                                                                                      |
| `backend/tests/unit/appointments-validation.test.ts`          | Updated validation/lifecycle tests.                                                                                                                    |
| `backend/tests/unit/appointments-mapper.test.ts`              | Added visit number/chief complaint mapping assertions.                                                                                                 |
| `src/components/Appointments/AppointmentForm.tsx`             | Added visit-owned UI fields and required department/chief complaint controls.                                                                          |
| `src/components/Appointments/AppointmentPage.tsx`             | Displayed Visit/Patient column, visit identifiers, new lifecycle filters/status formatting.                                                            |
| `src/types/api.ts`                                            | Added appointment DTO visit compatibility fields/status values.                                                                                        |
| `src/types/index.ts`                                          | Added appointment visit fields/status values.                                                                                                          |

## 9. Browser QA Report

Browser QA was performed against:

`http://localhost:5173/appointments`

Results:

| Scenario                                             | Result |
| ---------------------------------------------------- | ------ |
| Login                                                | Passed |
| Appointment list load                                | Passed |
| New lifecycle filters visible                        | Passed |
| Visit/Patient table column visible                   | Passed |
| Appointment form opens                               | Passed |
| Visit Type visible                                   | Passed |
| Priority visible                                     | Passed |
| Referral Source visible                              | Passed |
| Department required field visible                    | Passed |
| Department dropdown loads backend departments        | Passed |
| Doctor dropdown disabled before department selection | Passed |
| Doctor dropdown filters by selected department       | Passed |
| Appointment Date/Time visible                        | Passed |
| Visit Status visible with Draft/Scheduled/Confirmed  | Passed |
| Chief Complaint visible and required                 | Passed |
| UUID hidden from visible form                        | Passed |
| Required validation messages                         | Passed |

Department and doctor runtime QA was re-run after correcting the department search request. The form now uses the backend-approved `POST /department/search` contract with `hospitalId`, `page`, `size`, `sortBy`, and `sortDirection`. After a department is selected, the Doctor dropdown uses the existing doctor search contract with the selected `departmentId`. No `GET /departments?...hospitalId...` or malformed department fallback request is fired by the Appointment form.

## 10. Screenshot Index

Screenshots are archived in:

`qa-screenshots/sprint7_8_appointment_workflow`

| Screenshot                             | Purpose                                  |
| -------------------------------------- | ---------------------------------------- |
| `01_appointments_route.png`            | Initial route load                       |
| `02_appointments_after_login.png`      | Appointment list after login             |
| `03_appointment_form_visit_fields.png` | Appointment form with visit-owned fields |
| `04_required_validation.png`           | Required validation behavior             |

## 11. Validation Results

| Validation                                     | Result                                                                                                                 |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Backend appointment unit tests                 | Passed                                                                                                                 |
| Backend typecheck                              | Passed                                                                                                                 |
| Backend lint                                   | Passed                                                                                                                 |
| Backend build                                  | Passed                                                                                                                 |
| Focused frontend ESLint for Appointment files  | Passed                                                                                                                 |
| Frontend build                                 | Passed with existing Vite chunk-size warning                                                                           |
| Full frontend typecheck                        | Failed due existing unrelated legacy TypeScript issues; no remaining AppointmentForm/Page errors after this sprint fix |
| Browser department dropdown QA                 | Passed                                                                                                                 |
| Browser department-filtered doctor dropdown QA | Passed                                                                                                                 |

## 12. Regression Report

| Area                                 | Result                    |
| ------------------------------------ | ------------------------- |
| Patient Registration                 | Not modified              |
| Billing Core                         | Not modified              |
| Charge Intake                        | Not modified              |
| Charge Aggregation                   | Not modified              |
| Pending Charge API                   | Not modified              |
| Medical Records                      | No implementation changes |
| Existing Appointment Search/List     | Preserved                 |
| Existing historical appointment data | Preserved and readable    |

## 13. Known Limitations

1. Existing historical records retain their `APT...` identifiers. New records use `VIS...`.
2. `visitType`, `priority`, and `referralSource` are exposed as compatibility metadata without new persistence columns because schema/migration changes were avoided.
3. Chief complaint uses the existing `reason` persistence field to avoid schema changes.
4. Full browser create-flow QA still depends on selecting governed patient/date/time data, but Department and Doctor dropdown runtime behavior is now verified.
5. Full frontend typecheck remains blocked by unrelated legacy TypeScript debt outside this appointment sprint.

## 14. Ready for Sprint7_9 Assessment

Sprint 7.8 prepares Appointment as the authoritative OPD visit owner for the next governed assessment. Sprint7_9 may evaluate consultation charge automation readiness, but no financial workflow has been implemented in this sprint.

## Final Decision

🟡 IMPLEMENTED WITH MINOR OBSERVATIONS
