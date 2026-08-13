# ENTERPRISE_DEPARTMENT_READINESS_AUDIT_v1.0

## 1. Executive Summary

The current HMS platform is partially ready for continued enterprise financial integration.

The strongest completed foundations are:

- Patient Registration
- Patient Financial Account
- Appointment / OPD consultation flow
- Doctor Management
- Department Management
- Laboratory
- Billing Core
- Patient Financial Workspace

However, several major hospital departments required by the enterprise architecture are not yet implemented as backend-owned enterprise modules:

- Admission / IPD
- Emergency
- Radiology
- Pharmacy
- Procedure
- Operation Theatre
- Nursing
- Room / Bed Management

Because of this, future financial adapters must not be built directly against placeholder UI or enum-only support. Each missing department needs its own foundation sprint before charge automation.

Final decision: **🟡 PARTIALLY READY – FOUNDATION SPRINTS REQUIRED**

---

## 2. Department Readiness Matrix

| Department                  |                                 Status | Readiness          |
| --------------------------- | -------------------------------------: | ------------------ |
| Patient Registration        |                               Complete | 🟢 Ready           |
| Appointment / OPD           |                               Complete | 🟢 Ready           |
| Admission / IPD             |           Not implemented backend-side | 🔴 Not ready       |
| Emergency                   |                        Not implemented | 🔴 Not ready       |
| Laboratory                  |           Complete with charge trigger | 🟢 Ready           |
| Radiology                   |           Adapter stub only, no module | 🔴 Not ready       |
| Pharmacy                    |           No enterprise backend module | 🔴 Not ready       |
| Procedure                   |           No enterprise backend module | 🔴 Not ready       |
| Operation Theatre           |                        Not implemented | 🔴 Not ready       |
| Nursing                     |                        Not implemented | 🔴 Not ready       |
| Room / Bed Management       |    UI fragments only, no backend model | 🔴 Not ready       |
| Doctor Management           |                               Complete | 🟢 Ready           |
| Department Management       |                               Complete | 🟢 Ready           |
| Billing                     |   Complete for current financial scope | 🟢 Ready           |
| Patient Financial Workspace | Functional, depends on missing sources | 🟡 Partially ready |

---

## 3. Backend Module Matrix

| Area                                 | Backend Evidence                                                                    | Assessment        |
| ------------------------------------ | ----------------------------------------------------------------------------------- | ----------------- |
| Patients                             | Prisma `Patient`, backend `patients` module                                         | Enterprise-ready  |
| Appointments                         | Prisma `Appointment`, backend `appointments` module                                 | Enterprise-ready  |
| Doctors                              | Prisma `DoctorProfile`, backend `doctors` module                                    | Enterprise-ready  |
| Departments                          | Prisma `Department`, backend `departments` module                                   | Enterprise-ready  |
| Laboratory                           | Prisma `LabTest`, `LabOrder`, `LabOrderItem`, `LabResult`                           | Enterprise-ready  |
| Billing                              | PFA, ledger, charge sheet, patient charge, invoice, payment, receipt, refund models | Strong foundation |
| Radiology                            | Enum/source adapter placeholder only                                                | Not implemented   |
| Pharmacy                             | Enum/source number support only                                                     | Not implemented   |
| IPD / Admission                      | No admission model                                                                  | Not implemented   |
| Room / Bed                           | Explicitly absent in hospital context service                                       | Not implemented   |
| Procedure / OT / Nursing / Emergency | No backend modules/models                                                           | Not implemented   |

Evidence reviewed:

- `backend/prisma/schema.prisma`
- `backend/src/modules/billing/charge-intake.adapters.ts`
- `backend/src/modules/hospital-context/hospital-context.service.ts`

---

## 4. Frontend Module Matrix

| Area                                                        | Frontend Status               | Assessment                  |
| ----------------------------------------------------------- | ----------------------------- | --------------------------- |
| Patients                                                    | Present                       | Ready                       |
| Appointments                                                | Present                       | Ready                       |
| Doctors                                                     | Present                       | Ready                       |
| Departments                                                 | Present                       | Ready                       |
| Laboratory                                                  | Present                       | Ready                       |
| Billing Workspace                                           | Present                       | Ready for supported sources |
| Payments / Receipts / Refunds / Ledger                      | Present                       | Financial workflows exist   |
| IPD / ICU / NonICU                                          | UI components exist           | Backend foundation missing  |
| Medicine / MedicalTests / Bills                             | Legacy or partial UI          | Not enterprise-ready        |
| Radiology / Pharmacy / Procedure / OT / Nursing / Emergency | No complete enterprise module | Not ready                   |

---

## 5. Workflow Readiness Matrix

| Workflow                      |       Status | Notes                                     |
| ----------------------------- | -----------: | ----------------------------------------- |
| Patient registration          |     🟢 Ready | Patient creation and PFA foundation exist |
| Appointment creation          |     🟢 Ready | OPD workflow available                    |
| Consultation charge           |     🟢 Ready | Appointment charge automation exists      |
| Laboratory order to charge    |     🟢 Ready | Lab charge automation exists              |
| Radiology order to charge     | 🔴 Not ready | Radiology lifecycle missing               |
| Pharmacy sale to charge       | 🔴 Not ready | Pharmacy lifecycle missing                |
| IPD admission to charges      | 🔴 Not ready | Admission/room/bed foundation missing     |
| Procedure/OT charges          | 🔴 Not ready | Clinical ownership missing                |
| Nursing charges               | 🔴 Not ready | Nursing module missing                    |
| Billing review to invoice     |     🟢 Ready | Billing core exists                       |
| Payment/receipt/refund/ledger |     🟢 Ready | Financial modules present                 |

---

## 6. Financial Readiness Matrix

| Source            | Can Generate Charge? | Financial Readiness |
| ----------------- | -------------------: | ------------------- |
| Appointment / OPD |                  Yes | 🟢 Ready            |
| Laboratory        |                  Yes | 🟢 Ready            |
| Radiology         |                   No | 🔴 Needs foundation |
| Pharmacy          |                   No | 🔴 Needs foundation |
| IPD / Room        |                   No | 🔴 Needs foundation |
| Procedure         |                   No | 🔴 Needs foundation |
| OT                |                   No | 🔴 Needs foundation |
| Nursing           |                   No | 🔴 Needs foundation |
| Emergency         |                   No | 🔴 Needs foundation |

---

## 7. Charge Source Readiness Matrix

| Charge Source      | Status    |
| ------------------ | --------- |
| Consultation / OPD | Ready     |
| Laboratory         | Ready     |
| Radiology          | Not ready |
| Pharmacy           | Not ready |
| Procedure          | Not ready |
| Room / Bed         | Not ready |
| Nursing            | Not ready |
| Emergency          | Not ready |
| OT                 | Not ready |

Only Appointment/Consultation and Laboratory should currently be treated as enterprise charge producers.

---

## 8. Business Identifier Readiness

| Entity                               | Business Identifier Readiness |
| ------------------------------------ | ----------------------------- |
| Patient                              | Ready                         |
| Appointment                          | Ready                         |
| PFA                                  | Ready                         |
| Laboratory Order                     | Ready                         |
| Charge Sheet                         | Ready                         |
| Patient Charge                       | Ready                         |
| Invoice                              | Ready                         |
| Payment                              | Ready                         |
| Receipt                              | Ready                         |
| Refund                               | Ready                         |
| Radiology                            | Missing                       |
| Pharmacy                             | Missing                       |
| Admission / IPD                      | Missing                       |
| Room / Bed                           | Missing                       |
| Procedure / OT / Nursing / Emergency | Missing                       |

---

## 9. Integration Dependency Graph

```mermaid
flowchart TD
  A["Patient Registration"] --> B["Patient Financial Account"]
  B --> C["Appointment / OPD"]
  B --> D["Laboratory"]
  C --> E["Consultation Charge Event"]
  D --> F["Laboratory Charge Event"]
  E --> G["Financial Charge Intake"]
  F --> G
  G --> H["Billing Core"]
  H --> I["Patient Financial Workspace"]
  I --> J["Charge Review"]
  J --> K["Invoice"]
  K --> L["Payment / Receipt / Refund / Ledger"]

  M["Radiology"] -. missing .-> G
  N["Pharmacy"] -. missing .-> G
  O["IPD / Room / Nursing"] -. missing .-> G
  P["Procedure / OT / Emergency"] -. missing .-> G
```

---

## 10. Architecture Compliance Review

The current implementation still preserves the most important enterprise rule:

**Billing is the financial processor, not the clinical charge owner.**

The architecture is aligned where:

- Patient owns patient identity.
- PFA owns patient financial account context.
- Appointment owns OPD visit activity.
- Laboratory owns lab activity and charge trigger.
- Billing owns review, invoice, payment, receipt, refund, settlement, ledger, and documents.
- Patient Financial Workspace displays and coordinates financial review, but does not create clinical charges.

Architecture risk exists where future modules are represented by enums, filters, dashboard cards, or placeholder UI before full department ownership exists.

---

## 11. Architecture Drift Report

| Drift                                                          | Risk                                       | Priority | Recommendation                                             |
| -------------------------------------------------------------- | ------------------------------------------ | -------: | ---------------------------------------------------------- |
| Radiology adapter exists as unsupported stub without module    | Premature financial integration            |     High | Build Radiology foundation before adapter                  |
| Pharmacy enum/number support exists without module             | False readiness signal                     |     High | Build Pharmacy foundation before charge integration        |
| IPD UI exists without backend admission/room model             | Workflow confusion                         |     High | Build Admission/IPD and Room/Bed foundations               |
| Billing filters include future source modules                  | Users may expect unavailable workflows     |   Medium | Keep disabled or clearly marked until source modules exist |
| Patient Financial Workspace references future clinical sources | Workspace appears ahead of backend reality |   Medium | Continue read-only/future-state labeling                   |

---

## 12. Missing Foundation Report

The following foundations are required before financial integration:

1. Radiology module foundation
2. Pharmacy module foundation
3. Admission / IPD foundation
4. Room / Bed Management foundation
5. Procedure module foundation
6. Operation Theatre foundation
7. Nursing module foundation
8. Emergency module foundation
9. Shared department charge adapter abstraction
10. Cross-department lifecycle and cancellation standards

---

## 13. Implementation Priority Recommendation

Recommended order:

1. Radiology Foundation
2. Radiology Charge Adapter
3. Pharmacy Foundation
4. Pharmacy Charge Adapter
5. Admission / IPD Foundation
6. Room / Bed Management Foundation
7. IPD Daily Charge Adapter
8. Procedure Foundation
9. Procedure Charge Adapter
10. Operation Theatre Foundation
11. OT Charge Adapter
12. Nursing Foundation
13. Nursing Charge Adapter
14. Emergency Foundation
15. Emergency Charge Adapter and shared adapter hardening

---

## 14. Enterprise Roadmap Recommendation

Next 5 sprints should focus on department foundations, not billing redesign:

1. Radiology enterprise module
2. Radiology financial trigger and adapter
3. Pharmacy enterprise module
4. Pharmacy financial trigger and adapter
5. IPD admission and room/bed foundation

Next 10 sprints should add:

6. IPD daily charge automation
7. Procedure module
8. Procedure charge automation
9. OT module
10. OT charge automation

Next 15 sprints should add:

11. Nursing module
12. Nursing charge automation
13. Emergency module
14. Emergency charge automation
15. Shared department charge adapter abstraction and cross-department QA hardening

---

## 15. Overall Readiness Score

**52 / 100**

Reasoning:

- Core financial platform is strong.
- Patient, Appointment, Laboratory, Doctor, Department, Billing, and Workspace foundations are usable.
- Most future clinical charge-producing departments are not yet implemented.
- Financial integration should continue only after each missing department receives its own enterprise foundation.

---

## 16. Recommended Next Sprint

Recommended next sprint:

**Radiology Enterprise Module Foundation**

Reason:

- Radiology is already represented in billing source enums and UI planning.
- Radiology adapter currently exists only as unsupported infrastructure.
- It is the closest next clinical charge-producing department after Laboratory.
- It should be implemented before attempting radiology financial automation.

---

## 17. Final Decision

**🟡 PARTIALLY READY – FOUNDATION SPRINTS REQUIRED**

The platform is not blocked overall, but it is not ready for broad department financial integration yet. Proceed department-by-department, starting with full clinical foundation ownership before charge adapter implementation.
