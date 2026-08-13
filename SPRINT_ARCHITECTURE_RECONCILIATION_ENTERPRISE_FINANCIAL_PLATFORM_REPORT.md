# SPRINT_ARCHITECTURE_RECONCILIATION_ENTERPRISE_FINANCIAL_PLATFORM_REPORT

## 1. Executive Summary

This read-only reconciliation reviewed the current HMS implementation against the original approved Enterprise Financial Architecture.

Final verdict:

🔴 MAJOR ARCHITECTURE DRIFT IDENTIFIED – IMPLEMENTATION MUST BE REALIGNED

The current implementation contains several enterprise-grade financial components that should be preserved: PFA, ChargeSheet, PatientCharge, Invoice, Payment, Receipt, Refund, Ledger, Charge Intake, Charge Aggregation, Pending Charge API, and Patient Financial Workspace integration. These are cohesive, hospital-scoped, transaction-aware, and generally aligned with immutable financial history.

However, the current implementation does not fully match the original architecture’s central rule:

Department owns charge creation and pricing.

Current implementation is hybrid:

- Appointment now triggers consultation charge automation through Charge Intake.
- Charge Intake delegates concrete charge creation to Billing `ChargeSheetsService`.
- Billing `ChargeSheetsService` creates `ChargeSheet` and `PatientCharge`.
- Laboratory snapshots lab test prices inside Laboratory, but does not feed Charge Intake.
- Pharmacy, Radiology, Procedure, Room, Nursing, and IPD do not yet show integrated department charge adapters.
- Recently proposed Billing Catalog / Billing Service / Billing Configuration work risks shifting pricing authority back into Billing unless explicitly re-scoped as a department-owned, Main Admin-approved catalog governance mechanism.

`Department.docx` was requested as a source of truth but was not found in the local repository or accessible attachment set during this review. The reconciliation therefore relies on the available architectural truth documents: Financial ADR, Comparison Study, ADR-017, EF2.5, EF3A, EF3B, EF3C, Sprint7.7, Sprint7.8, and Sprint7.9 artifacts.

## 2. Original Architecture Summary

Original approved architecture:

```text
Department Activity
  -> Department Charge Event
  -> Enterprise Financial Service / Charge Intake
  -> Validated Pending Charge / PatientCharge
  -> Billing Review
  -> Invoice
  -> Payment
  -> Receipt
  -> Refund / Settlement / Final Bill
  -> Ledger / Audit / Documents
```

Original ownership principles:

| Principle                | Original Rule                                                                  |
| ------------------------ | ------------------------------------------------------------------------------ |
| Charge ownership         | Department owns billable activity and charge event creation                    |
| Pricing ownership        | Department Admin proposes; Main Admin approves                                 |
| Snapshot ownership       | Approved active price is captured as immutable snapshot at charge creation     |
| Billing responsibility   | Billing reviews, invoices, collects, refunds, settles, issues documents        |
| Ledger responsibility    | Ledger records immutable financial facts; no department bypass                 |
| Workspace responsibility | Patient Financial Workspace consumes financial state; it never creates charges |
| User identity            | Business identifiers shown to users; UUIDs remain internal                     |

ADR-017 refines OPD consultation flow:

```text
Fast Registration
  -> Appointment
  -> Appointment Eligible / Confirmed
  -> Automatic Consultation Charge
  -> Charge Intake
  -> PatientCharge
  -> Charge Aggregation
  -> Pending Charge API
  -> Patient Financial Workspace
```

## 3. Current Architecture Summary

Current implemented flow:

```text
BillingServiceVersion
  -> ChargeSheetService.create
  -> ChargeSheet + PatientCharge
  -> ChargeSheet submit / verify / post
  -> Invoice from posted ChargeSheet
  -> Payment / Allocation
  -> Receipt / Refund
  -> Ledger
```

Current consultation automation flow:

```text
Appointment confirmed
  -> AppointmentConsultationChargeAutomationService
  -> BillingConfiguration resolver
  -> FinancialChargeIntakeService
  -> ChargeSheetsService.create
  -> ChargeSheet + PatientCharge
```

Current lab flow:

```text
LabTest.price
  -> LabOrder
  -> LabOrderItem.priceSnapshot
  -> Lab workflow
  -> no verified Charge Intake / PatientCharge integration
```

Current workspace flow:

```text
Pending Charge API
  -> React Query
  -> Patient Financial Workspace
  -> Charge Review / Summary / Timeline / Documents
```

## 4. Architecture Alignment Matrix

| Area                        | Original Architecture                                        | Current Implementation                                                                                   | Alignment          |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------ |
| Patient Registration        | Patient identity only                                        | Fast registration implemented                                                                            | Aligned            |
| Appointment                 | Owns visit context and triggers eligible consultation charge | Appointment triggers Charge Intake on confirmed status                                                   | Mostly aligned     |
| Department Charge Ownership | Departments create charge events                             | Appointment partially does; Lab/Pharmacy/Radiology/Room/Nursing not integrated                           | Major drift        |
| Pricing Ownership           | Department Admin proposes, Main Admin approves               | BillingServiceVersion/BillingConfiguration are Billing-owned structures; no department approval workflow | Major drift        |
| Charge Intake               | Central validation/intake layer                              | Exists and validates patient/PFA/department/service version                                              | Aligned foundation |
| Billing Core                | Processor after intake                                       | Still concrete creator of ChargeSheet/PatientCharge                                                      | Partial drift      |
| Charge Aggregation          | Unified read model over PatientCharge                        | Exists over ChargeSheet/PatientCharge                                                                    | Aligned foundation |
| Pending Charge API          | Authoritative read API                                       | Exists and workspace consumes it                                                                         | Aligned            |
| Workspace                   | Consumer, not creator                                        | Consumer, no charge creation found                                                                       | Aligned            |
| Billing Catalog             | Should support department-owned pricing governance           | Recent design makes Billing Catalog Manager central unless corrected                                     | Drift risk         |

## 5. Charge Ownership Matrix

| Module      | Expected Charge Owner                               | Current Implementation                                                 | Reconciliation                     |
| ----------- | --------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------- |
| Appointment | Appointment/OPD department event owner              | Confirmed appointment calls Charge Intake                              | Mostly aligned                     |
| Doctor      | Clinical provider metadata, not direct charge owner | Doctor has `consultationCharge`; not used by Charge Intake             | Safe if kept out of pricing source |
| Laboratory  | Laboratory department creates charge event          | Lab creates `LabOrderItem.priceSnapshot`; no Charge Intake integration | Drift / incomplete                 |
| Pharmacy    | Pharmacy creates dispense charge event              | No verified Charge Intake path                                         | Missing                            |
| Radiology   | Radiology creates imaging charge event              | No verified Charge Intake path                                         | Missing                            |
| Procedure   | Procedure owner creates charge event                | No verified Charge Intake path                                         | Missing                            |
| Room        | IPD/ward creates room/bed charge event              | No verified Charge Intake path                                         | Missing                            |
| Nursing     | Nursing creates care charge event                   | No verified Charge Intake path                                         | Missing                            |
| IPD         | Admission/IPD creates stay/service charge events    | No verified Charge Intake path                                         | Missing                            |
| Billing     | Reviews and processes charges                       | Billing `ChargeSheetsService` creates ChargeSheet/PatientCharge        | Drift from ideal boundary          |

## 6. Pricing Ownership Matrix

| Pricing Area    | Expected Owner                                           | Current State                                                     | Alignment                                               |
| --------------- | -------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| Consultation    | Department Admin proposes, Main Admin approves           | No governed consultation catalog price; doctor profile fees exist | Not aligned                                             |
| Laboratory      | Laboratory department owns proposed price                | `LabTest.price` exists and snapshots to lab order                 | Partially aligned locally, not enterprise-integrated    |
| Pharmacy        | Pharmacy owns proposed price                             | No verified enterprise integration                                | Missing                                                 |
| Radiology       | Radiology owns proposed price                            | No verified enterprise integration                                | Missing                                                 |
| Procedure       | Procedure department owns proposed price                 | No verified enterprise integration                                | Missing                                                 |
| Room / Bed      | Ward/IPD owns proposed price                             | No verified enterprise integration                                | Missing                                                 |
| Billing Catalog | Should store approved department prices after governance | Proposed as Billing Service / Version / Configuration             | Optional only if governed by departments and Main Admin |

Current implementation does not yet implement:

- Department Admin price proposal.
- Main Admin approval workflow.
- Approved immutable department price version as explicit governance flow.

## 7. Billing Responsibility Matrix

| Billing Responsibility | Expected    | Current                                                         | Assessment                                               |
| ---------------------- | ----------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| Review                 | Yes         | ChargeSheet lifecycle supports draft/submit/verify/post         | Aligned, but verifier ownership needs department clarity |
| Invoice                | Yes         | Invoice from posted ChargeSheet                                 | Aligned                                                  |
| Payment                | Yes         | Payment service implemented                                     | Aligned                                                  |
| Receipt                | Yes         | Receipt service implemented                                     | Aligned                                                  |
| Refund                 | Yes         | Refund lifecycle implemented                                    | Aligned                                                  |
| Settlement             | Yes         | Partially represented through payments/outstanding/refunds      | Partial                                                  |
| Final Bill             | Yes future  | Document framework exists; final bill separate template planned | Partial/future                                           |
| Outstanding            | Yes         | Invoice outstanding and payment allocation exist                | Aligned                                                  |
| Ledger                 | Yes/Finance | Ledger service implemented                                      | Aligned                                                  |
| Documents              | Yes         | Document framework implemented                                  | Aligned                                                  |
| Charge creation        | No          | Billing `ChargeSheetsService.create` creates PatientCharge      | Drift                                                    |

## 8. Financial Source of Truth Review

Current financial source of truth is hybrid.

| Artifact          | Current Role                                       | Ownership Finding                                                                    |
| ----------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| PatientCharge     | Invoiceable charge fact                            | Current primary charge source for invoices                                           |
| ChargeSheet       | Operational charge group and lifecycle gate        | Billing-owned implementation, should represent department-originated source document |
| Financial Ledger  | Immutable event fact for payments/receipts/refunds | Strong and should be preserved                                                       |
| Department Charge | Expected source event                              | Not consistently implemented                                                         |
| Aggregation       | Read model over PatientCharge                      | Correct read-side foundation                                                         |

Reconciliation:

- `PatientCharge` should remain the normalized financial charge truth after intake.
- `ChargeSheet` should remain the review/lifecycle document.
- Department-owned charge events/adapters must become the upstream source.
- Billing must not be the originator of departmental billable activity.

## 9. Workspace Review

Patient Financial Workspace currently represents financial processing and financial visibility, not charge creation.

Evidence:

- Workspace consumes PFA, invoices, payments, receipts, refunds, ledger, and pending charges.
- Pending charges come from the Pending Charge API.
- No workspace charge creation ownership was found.

Assessment:

Aligned. Preserve this boundary.

## 10. Billing Catalog Review

Recently proposed Billing Catalog / Billing Service / Billing Version / Billing Configuration is not inherently wrong, but it is dangerous if owned by Billing as a pricing authority.

| Catalog Concept                    | Reconciliation                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| Billing Service                    | Required as approved price/service registry only                             |
| Billing Service Version            | Required as immutable approved price version                                 |
| Billing Configuration              | Required for mapping department/doctor/hospital context to approved versions |
| Billing as catalog owner           | Wrong direction if it replaces Department Admin / Main Admin governance      |
| Department-owned catalog proposals | Required                                                                     |
| Main Admin approval                | Required                                                                     |

Architecture decision:

Billing Catalog should be renamed/re-scoped conceptually as an Enterprise Approved Service Catalog. Billing may consume it, but departments must own pricing proposals and Main Admin must approve activation.

## 11. Architecture Drift Report

| Drift                                                                   | Reason                                                                     | Risk                                               | Recommendation                                                                                            | Priority |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------- |
| Billing still creates concrete PatientCharge through ChargeSheetService | Legacy Billing core preserved as implementation shortcut                   | Billing remains charge originator                  | Introduce department charge event/adapters as upstream owners; keep Billing Core as persistence processor | Critical |
| No Department Admin pricing proposal workflow                           | Not implemented yet                                                        | Pricing centralizes in Billing catalog by accident | Implement department pricing proposal and Main Admin approval before catalog activation                   | Critical |
| Consultation catalog work blocked by no approved price                  | Governance correctly stopped implementation                                | Pipeline cannot certify                            | Approve OPD consultation price through original governance, not Billing-only catalog                      | High     |
| Laboratory has local price snapshot but no Charge Intake integration    | Lab module predates enterprise intake                                      | Lab charges invisible to Billing pending charges   | Build Lab Charge Adapter to Charge Intake                                                                 | High     |
| Pharmacy/Radiology/Procedure/Room/Nursing/IPD missing adapters          | Future scope not integrated                                                | Enterprise financial platform incomplete           | Implement module adapters in roadmap order                                                                | High     |
| Aggregation department label uses `sourceModule` humanization           | Read model lacks true department display in mapping                        | Department accountability is weakened in workspace | Enrich aggregation from `sourceDepartmentId` / department lookup                                          | Medium   |
| Billing Catalog design centralizes catalog management language          | Newer design drifted from department-owned pricing language                | Governance ownership ambiguity                     | Reconcile catalog governance wording before implementation                                                | High     |
| ChargeSheet verification owner unclear                                  | Service supports `verifiedBy`, but department verifier policy not explicit | Billing may verify department charges              | Enforce department verification policy and RBAC                                                           | Medium   |

## 12. Recommended Corrections

1. Freeze the original ownership rule again:
   Department creates charge events. Billing processes financial records.

2. Re-scope Billing Catalog:
   Catalog is an approved service/price registry, not Billing-owned pricing authority.

3. Create Department Price Governance:
   Department Admin proposes price -> Main Admin approves -> immutable approved price/version.

4. Add Department Charge Adapters:
   Appointment, Lab, Pharmacy, Radiology, Procedure, Room, Nursing, and IPD should each emit department charge events into Charge Intake.

5. Preserve Charge Intake:
   It should validate, normalize, snapshot, and delegate to Billing Core.

6. Preserve Billing Core:
   ChargeSheet, PatientCharge, Invoice, Payment, Receipt, Refund, Ledger are enterprise-grade and should not be rewritten.

7. Correct Pending Charge Department Fidelity:
   Use actual source department data where available.

8. Prevent Billing Manual Charge Creation From Becoming Default:
   Billing-created manual charge sheets should be exception/governance workflows, not department charge origin.

## 13. Updated Enterprise Roadmap

### Next Sprint

Architecture realignment freeze:

- Reconcile Billing Catalog with Department-owned pricing.
- Define Department Price Proposal and Main Admin Approval contract.
- Define Department Charge Event contract.
- Define which current Billing Core components are preserved exactly.

### Next 5 Sprints

1. Department Pricing Governance foundation:
   Department Admin proposal, Main Admin approval, immutable price version.

2. OPD Consultation Department Charge Adapter:
   Appointment -> Charge Intake using approved OPD consultation price.

3. Laboratory Charge Adapter:
   LabOrderItem -> Charge Intake, preserving lab price snapshot rules.

4. Department Fidelity in Pending Charge API:
   Source department name/id/business identifier visible in aggregation.

5. Billing Review Boundary Hardening:
   Ensure Billing reviews/posts/invoices but does not originate standard department charges.

### Next 10 Sprints

6. Pharmacy Charge Adapter.
7. Radiology Charge Adapter.
8. Procedure Charge Adapter.
9. Room/Bed/IPD recurring charge adapter.
10. Nursing/Consumables charge adapter.
11. Package pricing and package charge adapter.
12. Insurance/corporate price policy layer.
13. Final Bill settlement workflow.
14. Financial analytics/reporting over ledger and patient financial history.
15. Department Admin and Main Admin catalog governance UI.

## 14. Final Verdict

The current implementation does not fully align with the original Enterprise Financial Architecture.

Preserve:

- PFA
- Charge Intake foundation
- ChargeSheet/PatientCharge persistence and lifecycle as Billing Core
- Invoice
- Payment
- Receipt
- Refund
- Ledger
- Charge Aggregation
- Pending Charge API
- Patient Financial Workspace as consumer
- Business identifier direction
- Hospital-scoped validation and transaction patterns

Realign:

- Department charge ownership
- Department pricing ownership
- Main Admin approval
- Billing Catalog governance
- Module charge adapters
- Department fidelity in aggregation/workspace

Final decision:

🔴 MAJOR ARCHITECTURE DRIFT IDENTIFIED – IMPLEMENTATION MUST BE REALIGNED
