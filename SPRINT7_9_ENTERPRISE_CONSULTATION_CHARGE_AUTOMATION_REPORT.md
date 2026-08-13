# SPRINT7_9_ENTERPRISE_CONSULTATION_CHARGE_AUTOMATION_REPORT

## 1. Executive Summary

Sprint 7.9 implemented ADR-017 Phase 3 consultation charge automation for the Appointment -> Billing integration path.

When an Appointment transitions to `confirmed`, the backend now attempts to create one standard consultation charge through the existing Enterprise Charge Intake service. The implementation does not create `PatientCharge` directly, does not change Billing Core, does not change Prisma schema, does not add routes, does not change DTOs, and does not modify frontend billing workflows.

Final status is implementation-complete with environment observations because the local QA database does not currently contain an active consultation service mapping configuration required for browser E2E charge creation.

## 2. Architecture Compliance Summary

| Rule                           | Result    |
| ------------------------------ | --------- |
| Reuse Appointment              | Compliant |
| Reuse Charge Intake            | Compliant |
| Reuse Billing Core             | Compliant |
| No direct PatientCharge writes | Compliant |
| No Billing redesign            | Compliant |
| No database redesign           | Compliant |
| No Prisma schema changes       | Compliant |
| No API/DTO changes             | Compliant |
| Configuration-driven pricing   | Compliant |
| No Doctor profile fee usage    | Compliant |

## 3. Consultation Automation Report

Automation trigger:

`Appointment status transition -> confirmed`

Implementation behavior:

1. Appointment update validates the lifecycle transition.
2. Confirmed transition invokes the consultation charge automation service.
3. Automation validates hospital, actor, patient, doctor, department, active appointment state, and business visit identifier.
4. Automation checks for an existing consultation charge using a deterministic source reference.
5. Automation resolves the configured consultation `serviceVersionId`.
6. Automation submits the charge request to `FinancialChargeIntakeService.submitToBillingCore`.

The deterministic source reference is:

`{visitNumber}:CONSULTATION`

Example:

`VIS2026000001:CONSULTATION`

## 4. Service Resolution Report

Consultation service resolution uses active hospital-scoped `BillingConfiguration` records.

Supported configuration codes:

- `OPD_CONSULTATION_SERVICE_MAPPING`
- `CONSULTATION_SERVICE_MAPPING`

Supported configuration value shape:

```json
{
  "defaultServiceVersionId": "approved-service-version-uuid",
  "doctorMappings": {
    "doctor-uuid": "approved-service-version-uuid"
  },
  "departmentMappings": {
    "department-uuid": "approved-service-version-uuid"
  }
}
```

Resolution precedence:

1. Doctor-specific mapping
2. Department-specific mapping
3. Default service version mapping
4. Legacy-compatible `serviceVersionId`

If no active mapping exists, the confirmation path fails with a business-rule error instead of falling back to Doctor consultation fee.

## 5. Charge Intake Integration Report

The automation delegates to:

`FinancialChargeIntakeService.submitToBillingCore`

Submitted charge event:

- `sourceModule`: `APPOINTMENT`
- `sourceDepartmentId`: Appointment department
- `sourceReference`: `{visitNumber}:CONSULTATION`
- `quantity`: `1`
- `serviceVersionId`: resolved from Billing Configuration

Charge Intake remains responsible for:

- Patient validation
- Active PFA validation
- Department validation
- Approved pricing validation
- Active service validation
- Billing Core delegation

## 6. PatientCharge Verification

PatientCharge creation remains owned by existing Billing Core through `ChargeSheetsService.create`.

Verified by code path:

`Appointment -> Consultation Automation -> Charge Intake -> ChargeSheetsService -> PatientCharge`

PatientCharge idempotency is supported by:

- Pre-check for existing `PatientCharge` by source reference.
- Existing Prisma uniqueness: `(hospitalId, sourceModule, sourceReference)`.

## 7. Charge Aggregation Verification

No charge aggregation code was changed.

The existing Pending Charge aggregation reads `PatientCharge` records created by Billing Core. Consultation charges created with `sourceModule = APPOINTMENT` participate in the same aggregation path as other pending charges.

## 8. Pending Charge API Verification

No Pending Charge API code was changed.

The Pending Charge API remains the consumer of Charge Aggregation and will expose consultation charges once the configured charge is created by Billing Core.

## 9. Workspace Verification Report

No Patient Financial Workspace code was changed.

The workspace already consumes Pending Charge API data. Consultation charges will appear through the existing refresh/query strategy once the backend creates the charge.

Browser E2E workspace verification was not completed because the local QA database does not contain an active consultation mapping configuration.

## 10. Duplicate Protection Report

Duplicate strategy:

- Source reference is deterministic per appointment.
- Automation checks for existing `PatientCharge` before creating.
- Database uniqueness prevents duplicate `PatientCharge` records if a repeated confirmation race occurs.

Repeated confirmation behavior:

- If the consultation charge already exists, automation returns `existing`.
- No second Charge Intake submission is performed.

## 11. Browser QA Report

Browser QA was not executed to completion for charge creation because required governed QA configuration is missing.

Read-only local database evidence:

- Active `OPD_CONSULTATION_SERVICE_MAPPING`: not found
- Active `CONSULTATION_SERVICE_MAPPING`: not found
- Approved active Billing Service Version exists, but is not mapped to consultation automation configuration

Classification:

`QA ENVIRONMENT / CONFIGURATION BLOCKER`

Not classified as an implementation defect.

## 12. Screenshot Index

No screenshots were generated for Sprint 7.9 because full browser E2E charge creation is blocked by missing governed consultation mapping configuration.

## 13. Validation Results

| Validation                            | Result                                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| Backend typecheck                     | Passed                                                        |
| Backend lint                          | Passed                                                        |
| Backend build                         | Passed                                                        |
| Focused backend tests                 | Passed: 42 tests                                              |
| Frontend lint                         | Passed                                                        |
| Frontend build                        | Passed with existing Vite chunk-size warning                  |
| Frontend focused AppointmentForm lint | Passed                                                        |
| Frontend typecheck                    | Failed due existing unrelated legacy frontend TypeScript debt |
| Browser QA                            | Blocked by missing active consultation mapping configuration  |

Focused backend test suites:

- `appointments-consultation-charge-service.test.ts`
- `charge-intake-service.test.ts`
- `charge-sheets-service.test.ts`
- `appointments-validation.test.ts`
- `appointments-mapper.test.ts`

## 14. Regression Report

| Area                          | Result       |
| ----------------------------- | ------------ |
| Registration                  | Not modified |
| Appointment API routes        | Not modified |
| Appointment DTOs              | Not modified |
| Doctor module                 | Not modified |
| Billing Core                  | Not modified |
| Charge Intake                 | Reused       |
| Charge Aggregation            | Not modified |
| Pending Charge API            | Not modified |
| Patient Financial Workspace   | Not modified |
| Prisma schema/database schema | Not modified |
| Frontend billing workflows    | Not modified |

## 15. Known Limitations

1. Full browser E2E verification requires governed QA setup for active consultation service mapping configuration.
2. Appointment status update and charge intake use existing module transaction boundaries; no cross-module transaction redesign was introduced.
3. Cancellation after consultation charge creation was reviewed but not redesigned. Future governance should define whether cancellation reverses, cancels, or retains the consultation charge.
4. Full frontend typecheck remains blocked by unrelated legacy TypeScript debt.

## 16. Ready for Sprint8.0 Assessment

Sprint 7.9 is ready for Sprint8.0 assessment after governed QA configuration is added:

- Active Billing Configuration for consultation mapping
- Approved active consultation Billing Service Version
- Active Patient Financial Account for the test patient
- Confirmable Appointment with Department and Doctor

## Final Decision

🟡 IMPLEMENTED WITH MINOR OBSERVATIONS
