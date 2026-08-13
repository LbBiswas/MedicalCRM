# SPRINT8_1_ENTERPRISE_CLINICAL_CHARGE_SOURCE_INTEGRATION_REPORT

## 1. Executive Summary

Sprint 8.1 reviewed and established the Enterprise Clinical Charge Source Integration foundation following the Architecture Reconciliation Report.

Final decision:

🟢 ENTERPRISE CLINICAL CHARGE SOURCE FOUNDATION COMPLETE – READY FOR DEPARTMENT INTEGRATIONS

Billing Core remains preserved. The current `FinancialChargeIntakeService` remains the approved boundary between clinical/department modules and Billing Core. Appointment consultation automation already follows the intended path:

```text
Appointment
  -> Department Charge Event
  -> Financial Charge Intake
  -> Billing Core
  -> ChargeSheet
  -> PatientCharge
  -> Pending Charge API
  -> Patient Financial Workspace
```

No Billing Core, Charge Intake public contract, Charge Aggregation, Pending Charge API, Patient Financial Workspace, Invoice, Payment, Receipt, Refund, or Ledger redesign was performed.

## 2. Current Charge Ownership Matrix

| Department / Module        | Current Charge Path                                                               | Current Ownership                                                     | Status                                |
| -------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------- |
| Appointment / Consultation | Confirmed appointment invokes consultation automation, then Charge Intake         | Appointment produces source event; Charge Intake/Billing Core process | Integrated foundation exists          |
| Laboratory                 | Lab order creates `LabOrderItem.priceSnapshot`; does not submit to Charge Intake  | Laboratory owns local snapshot only                                   | Boundary required                     |
| Radiology                  | No verified enterprise charge path                                                | Not implemented                                                       | Boundary required                     |
| Pharmacy                   | Prescription/medicine dispensing fields exist; no verified enterprise charge path | Not implemented                                                       | Boundary required                     |
| Procedure                  | Billing source enum exists; no verified enterprise charge path                    | Not implemented                                                       | Boundary required                     |
| Room / IPD                 | Hospital context exposes room/bed placeholders; no verified charge path           | Not implemented                                                       | Strategy required                     |
| Nursing                    | No verified enterprise charge path                                                | Not implemented                                                       | Strategy required                     |
| Billing Manual             | ChargeSheet can create PatientCharge directly                                     | Billing operational exception path                                    | Must remain exception/governance path |

## 3. Department Charge Event Contract

The implementation already has a lean source event contract in `charge-intake.types.ts`:

```text
FinancialChargeIntakeContext
  hospitalId
  actorUserId
  requestId
  correlationId

DepartmentChargeEvent
  patientId
  sourceModule
  sourceDepartmentId
  sourceReference
  items[]

DepartmentChargeEventItem
  serviceVersionId
  quantity
  sourceReference
```

Reconciliation with Sprint 8.1 requested fields:

| Requested Field           | Contract Owner                                             |
| ------------------------- | ---------------------------------------------------------- |
| Hospital                  | `FinancialChargeIntakeContext.hospitalId`                  |
| Patient                   | `DepartmentChargeEvent.patientId`                          |
| PFA                       | Resolved/validated by Charge Intake                        |
| Department                | `DepartmentChargeEvent.sourceDepartmentId`                 |
| Source Module             | `DepartmentChargeEvent.sourceModule`                       |
| Business Source Reference | `DepartmentChargeEvent.sourceReference` / item reference   |
| Charge Type               | Derived from approved service snapshot/category            |
| Service Snapshot          | Created by Charge Intake from `BillingServiceVersion`      |
| Pricing Snapshot          | Created by Charge Intake from approved service version     |
| Tax Snapshot              | Created by Charge Intake from approved service version tax |
| Discount Snapshot         | Created by Charge Intake from approved discount rule       |
| Quantity                  | `DepartmentChargeEventItem.quantity`                       |
| Unit Price                | Created by Charge Intake                                   |
| Net Amount                | Created by Charge Intake                                   |
| Business Timestamp        | Charge/ChargeSheet creation timestamp                      |
| Actor                     | `FinancialChargeIntakeContext.actorUserId`                 |

Design decision:

Departments must not submit arbitrary pricing, tax, discount, or net amount snapshots. Departments submit source event identity and approved service-version references. Charge Intake remains responsible for financial validation and immutable snapshot construction.

## 4. Appointment Integration Report

Appointment is already acting as a Department Charge Event producer.

Current path:

```text
Appointment status -> confirmed
  -> AppointmentConsultationChargeAutomationService
  -> resolve configured consultation service version
  -> FinancialChargeIntakeService.submitToBillingCore
  -> ChargeSheetsService.create
  -> ChargeSheet + PatientCharge
```

Compliance:

| Requirement                                       | Status                             |
| ------------------------------------------------- | ---------------------------------- |
| Appointment owns visit event                      | Compliant                          |
| Charge Intake used                                | Compliant                          |
| Billing Core preserved                            | Compliant                          |
| Direct PatientCharge write avoided by Appointment | Compliant                          |
| Duplicate source reference strategy               | Compliant                          |
| Business source reference                         | `{appointmentNumber}:CONSULTATION` |
| Configuration-driven service resolution           | Compliant, but data missing        |

Known blocker:

The runtime OPD consultation charge path still requires active approved consultation catalog/configuration data.

## 5. Laboratory Integration Report

Current Laboratory behavior:

- `createLabOrder` validates lab order input.
- Active lab tests are loaded by hospital.
- Each lab order item stores:
  - `priceSnapshot`
  - `testCodeSnapshot`
  - `testNameSnapshot`
  - `categorySnapshot`
- Laboratory does not submit a `DepartmentChargeEvent` to Charge Intake.
- Laboratory charges do not become `PatientCharge` through Enterprise Charge Intake today.

Required integration boundary:

```text
LabOrder / LabOrderItem eligible financial state
  -> Laboratory Department Charge Adapter
  -> DepartmentChargeEvent(sourceModule = LABORATORY)
  -> FinancialChargeIntake
```

Boundary rules:

- Lab remains owner of clinical order lifecycle.
- Billing Core remains unchanged.
- Lab adapter must not calculate invoices.
- Lab adapter must map approved service versions, not raw local prices.
- Existing lab snapshots must be preserved for lab history.

## 6. Radiology Integration Report

Current state:

- No verified Radiology backend financial module was found in the current charge path.
- `BillingSourceModule.RADIOLOGY` exists and can support future source events.

Required integration boundary:

```text
Radiology Order eligible financial state
  -> Radiology Department Charge Adapter
  -> DepartmentChargeEvent(sourceModule = RADIOLOGY)
  -> FinancialChargeIntake
```

Boundary rules:

- Radiology owns imaging order and report lifecycle.
- Approved radiology service/version mapping must exist before charges are emitted.
- Charge Intake owns validation and financial snapshots.

## 7. Pharmacy Integration Report

Current state:

- Prescription/medicine-related fields exist, including dispensed quantity.
- No verified Pharmacy Charge Intake integration was found.
- `BillingSourceModule.PHARMACY` exists.

Required integration boundary:

```text
Medicine dispense financial event
  -> Pharmacy Department Charge Adapter
  -> DepartmentChargeEvent(sourceModule = PHARMACY)
  -> FinancialChargeIntake
```

Boundary rules:

- Pharmacy owns medicine dispense/return workflow.
- Catalog and approved price/version mapping must exist.
- Charge Intake must build immutable financial snapshots.
- No payment, receipt, invoice, or refund logic belongs in Pharmacy.

## 8. IPD Daily Charge Strategy

Current state:

- `BillingSourceModule.IPD` and `BillingSourceModule.PROCEDURE` exist.
- Hospital context exposes room/bed placeholders.
- No verified Room, Bed, Procedure, or Nursing Charge Intake integration was found.

Required strategy:

```text
IPD daily charge scheduler / event
  -> IPD Department Charge Adapter
  -> DepartmentChargeEvent(sourceModule = IPD)
  -> FinancialChargeIntake
```

Sub-source strategies:

| Source    | Strategy                                                                |
| --------- | ----------------------------------------------------------------------- |
| Room      | Daily/periodic room rent event mapped to approved room service version  |
| Bed       | Bed-class or bed-occupancy event mapped to approved bed service version |
| Procedure | Completed procedure event mapped to approved procedure service version  |
| Nursing   | Nursing service/acuity event mapped to approved nursing service version |

Out of scope:

- Discharge billing
- Final bill
- Recurring charge scheduler implementation
- Insurance/corporate pricing

## 9. Charge Intake Verification

Current Charge Intake behavior:

- Validates hospital context.
- Validates actor context.
- Validates patient.
- Requires active PFA.
- Validates source department when provided.
- Loads service versions through Billing Core repository.
- Requires approved pricing.
- Requires active billing service.
- Builds immutable service, pricing, tax, and discount snapshots.
- Delegates to `ChargeSheetsService.create`.

Verification:

| Rule                                                      | Status                                |
| --------------------------------------------------------- | ------------------------------------- |
| Departments use DepartmentChargeEvent before Billing Core | Appointment compliant; others pending |
| No department directly writes PatientCharge               | No direct non-Billing writes found    |
| Charge Intake public contract preserved                   | Compliant                             |
| Billing Core unchanged                                    | Compliant                             |
| PatientCharge remains financial truth                     | Compliant                             |

## 10. Patient Financial Workspace Verification

Workspace status:

- Patient Financial Workspace remains a consumer.
- Pending Charge API remains the authoritative source for pending charges.
- No workspace charge creation behavior was introduced.
- No frontend redesign was performed.

Verification:

```text
PatientCharge
  -> Charge Aggregation
  -> Pending Charge API
  -> React Query
  -> Workspace
```

Status: compliant.

## 11. Files Created

- `SPRINT8_1_ENTERPRISE_CLINICAL_CHARGE_SOURCE_INTEGRATION_REPORT.md`

## 12. Files Modified

No backend, frontend, Prisma, API, DTO, Billing Core, Charge Intake, Charge Aggregation, Pending Charge API, Workspace, Invoice, Payment, Receipt, Refund, or Ledger source files were modified.

## 13. Validation Results

Read-only source validation completed.

Reviewed:

- `backend/src/modules/billing/charge-intake.types.ts`
- `backend/src/modules/billing/charge-intake.validators.ts`
- `backend/src/modules/billing/charge-intake.service.ts`
- `backend/src/modules/appointments/appointments-consultation-charge.service.ts`
- `backend/src/modules/laboratory/laboratory.service.ts`
- `backend/src/modules/billing/charge-aggregation.service.ts`
- `backend/src/modules/billing/pending-charges.service.ts`
- `backend/prisma/schema.prisma`
- `src/features/billing/components/PatientFinancialWorkspace.tsx`

No automated test run was required because no implementation code changed.

## 14. Regression Report

No runtime behavior was changed.

Confirmed unchanged:

- Billing Core
- Charge Intake public contract
- Charge Aggregation
- Pending Charge API
- Patient Financial Workspace
- Invoice
- Payment
- Receipt
- Refund
- Ledger

Regression risk: none from this report-only foundation.

## 15. Known Limitations

- Appointment integration is functionally present but blocked by missing approved consultation catalog/configuration data.
- Laboratory does not yet emit Department Charge Events.
- Radiology does not yet emit Department Charge Events.
- Pharmacy does not yet emit Department Charge Events.
- IPD, Room, Procedure, and Nursing do not yet emit Department Charge Events.
- Department pricing governance remains unresolved from prior reconciliation.
- Billing manual ChargeSheet creation still exists and must be governed as an exception path.

## 16. Updated Workflow Status Matrix

| Workflow Step                        | Status                            |
| ------------------------------------ | --------------------------------- |
| Patient Registration                 | Complete                          |
| PFA Auto-created/reused              | Complete                          |
| Appointment clinical activity        | Complete                          |
| Appointment charge source event      | Foundation complete, data blocked |
| Laboratory charge source event       | Boundary defined                  |
| Radiology charge source event        | Boundary defined                  |
| Pharmacy charge source event         | Boundary defined                  |
| IPD daily charge event               | Strategy defined                  |
| Charge Intake                        | Complete and preserved            |
| Billing Core / PatientCharge         | Complete and preserved            |
| Pending Charge API                   | Complete and preserved            |
| Patient Financial Workspace          | Complete and preserved            |
| Invoice / Payment / Receipt / Ledger | Complete and preserved            |
| Final Bill / Discharge Billing       | Future scope                      |

## 17. Ready for Sprint8.2

Ready for governed Sprint8.2 planning/implementation focused on the first real department adapter.

Recommended Sprint8.2:

`SPRINT8_2_LABORATORY_CHARGE_ADAPTER_IMPLEMENTATION_v1.0`

Rationale:

Laboratory already has the strongest department-side pricing snapshot and order lifecycle. It is the best next module to integrate into Charge Intake without redesigning Billing Core.

## Final Decision

🟢 ENTERPRISE CLINICAL CHARGE SOURCE FOUNDATION COMPLETE – READY FOR DEPARTMENT INTEGRATIONS
