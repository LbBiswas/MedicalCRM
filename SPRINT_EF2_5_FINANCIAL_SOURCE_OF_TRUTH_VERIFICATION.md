# SPRINT_EF2_5_FINANCIAL_SOURCE_OF_TRUTH_VERIFICATION_v1.1

## 1. Executive Summary

This verification reviewed the current HMS implementation against the approved Enterprise Financial Architecture in `ARCHITECTURE_DECISION_RECORD_FINANCIAL_v1.0.md`.

The current financial architecture is **Hybrid**.

It contains an enterprise-grade billing core for Patient Financial Account, Charge Sheets, Invoices, Payments, Allocations, Receipts, Refunds, and Ledger. However, the approved architecture requires department-originated charges to flow through a centralized Enterprise Financial Service before Billing Review. That service/intake layer does **not** exist in the current implementation.

Current invoice generation is supported only from **posted ChargeSheet records**. ChargeSheet currently creates `PatientCharge` records directly from `BillingServiceVersion` pricing. Laboratory separately owns lab test pricing and creates `LabOrderItem.priceSnapshot`, but laboratory orders do not currently become enterprise pending charges through a central financial intake.

Therefore Enterprise Charge Aggregation is **not safe to implement today** as EF3A without a prerequisite architecture/implementation sprint.

Final recommendation:

**🟡 VERIFIED - PREREQUISITE SPRINT REQUIRED**

Recommended prerequisite sprint:

**EF3A_PREREQUISITE_ENTERPRISE_FINANCIAL_CHARGE_INTAKE_FOUNDATION**

## 2. Enterprise Financial Architecture Overview

### Approved Target Architecture

The ADR defines the target revenue flow as:

```mermaid
flowchart TD
  A["Department Activity"] --> B["Department Charge Event"]
  B --> C["Enterprise Financial Service"]
  C --> D["Validated Pending Charge"]
  D --> E["Billing Review"]
  E --> F["Invoice"]
  F --> G["Payment"]
  G --> H["Allocation"]
  H --> I["Receipt"]
  I --> J["Refund / Settlement / Final Bill"]
  J --> K["Ledger / Audit / Documents"]
```

Evidence:

- `ARCHITECTURE_DECISION_RECORD_FINANCIAL_v1.0.md`, sections 4, 6, 7, 13, 18.

### Current Implementation Flow

Current implemented flow:

```mermaid
flowchart TD
  A["Billing Service Version"] --> B["ChargeSheetService.create"]
  B --> C["ChargeSheet"]
  B --> D["PatientCharge with serviceSnapshot"]
  C --> E["ChargeSheet submit / verify / post"]
  D --> E
  E --> F["InvoicesService.createFromChargeSheet"]
  F --> G["Invoice + InvoiceLine"]
  G --> H["PaymentsService.create / allocate"]
  H --> I["ReceiptsService.create"]
  H --> J["RefundsService.create / process"]
  H --> K["LedgerService"]
  I --> K
  J --> K
```

Evidence:

- `backend/src/modules/billing/charge-sheets.service.ts`
- `backend/src/modules/billing/invoices.service.ts`
- `backend/src/modules/billing/payments.service.ts`
- `backend/src/modules/billing/receipts.service.ts`
- `backend/src/modules/billing/refunds.service.ts`
- `backend/src/modules/billing/ledgers.service.ts`
- `backend/prisma/schema.prisma`

## 3. Financial Source of Truth Verification

Decision: **Hybrid**

Reason:

- `PatientCharge` is the current invoiceable charge source for Billing invoices.
- `ChargeSheet` is the current operational container and lifecycle gate for `PatientCharge`.
- `Invoice` owns invoice totals after generation.
- `Payment` owns payment collection and available allocation amount.
- `Receipt` owns issued receipt documents.
- `Refund` owns refund lifecycle.
- `Ledger` records immutable payment/allocation/receipt/reprint/refund events.
- Laboratory owns separate lab pricing and lab order item snapshots, but does not currently feed a central Enterprise Financial Service.

Evidence:

- `backend/prisma/schema.prisma`: `ChargeSheet`, `PatientCharge`, `Invoice`, `InvoiceLine`, `Payment`, `PaymentAllocation`, `Receipt`, `Refund`, `Ledger`, `LabTest`, `LabOrderItem`.
- `backend/src/modules/billing/invoices.service.ts`: invoice creation requires a posted charge sheet.
- `backend/src/modules/laboratory/laboratory.service.ts`: lab orders snapshot lab test price into `LabOrderItem`, independent of Billing ChargeSheet creation.

## 4. Module-by-Module Financial Analysis

| Module                       | Purpose                                                                  |                                                     Creates Billable Records |                  Creates Financial Snapshot |                               Owns Pricing |                                  Consumes Pricing |        Produces Invoice Data | Produces Payment Data | Produces Ledger Data | Current Storage                                                       | Current APIs / Services                 | Evidence                                                  |
| ---------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------: | ------------------------------------------: | -----------------------------------------: | ------------------------------------------------: | ---------------------------: | --------------------: | -------------------: | --------------------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------- |
| Registration                 | Patient onboarding                                                       |                                                                           No |                                          No |                                         No |                                                No |                           No |                    No |                   No | `Patient`, PFA provisioned separately                                 | patients service + PFA provisioning     | `patients.service.ts`, PFA files                          |
| Appointment                  | Scheduling                                                               |                                                                  No evidence |                                          No |                                         No |                                                No |                           No |                    No |                   No | `Appointment`                                                         | appointments module                     | `appointments.service.ts`, schema                         |
| Doctor                       | Master / clinical provider                                               |                                                                           No |                                          No |                                No evidence |                                                No |                           No |                    No |                   No | doctor tables                                                         | doctors module                          | `doctors.service.ts`                                      |
| Laboratory                   | Lab tests/orders/results                                                 | Partially; lab order items carry price snapshots but are not Billing charges |                                         Yes |                   Yes, via `LabTest.price` |                                               Yes | No direct invoice feed found |                    No |                   No | `LabTest`, `LabOrder`, `LabOrderItem`                                 | laboratory service/routes               | `laboratory.service.ts`, schema                           |
| Radiology                    | Not found as implemented financial module                                |                                                                      Unknown |                                     Unknown |                                    Unknown |                                           Unknown |                  No evidence |           No evidence |          No evidence | Not verified as active module                                         | None found in inspected financial paths | `rg` financial search                                     |
| Pharmacy / Medicine          | Medicine UI/domain exists, but no enterprise financial charge path found |                                                                  No evidence |                                 No evidence |    Possible catalogue data, not integrated |                                           Unknown |                  No evidence |           No evidence |          No evidence | medicine components                                                   | medicine frontend components            | `src/components/Medicine/*`                               |
| Procedure                    | No dedicated financial owner found                                       |                                                                  No evidence |                                 No evidence |                                    Unknown |                                           Unknown |                  No evidence |           No evidence |          No evidence | Not verified                                                          | Not verified                            | `rg` financial search                                     |
| Admission / IPD / Room / Bed | IPD/ICU UI exists, no central financial integration found                |                                                                  No evidence |                                 No evidence |                                    Unknown |                                           Unknown |                  No evidence |           No evidence |          No evidence | IPD/ICU UI/domain                                                     | frontend components                     | `src/components/IPD`, `src/components/ICU`, schema search |
| Packages                     | No implemented package billing owner found                               |                                                                           No |                                          No |                                         No |                                                No |                           No |                    No |                   No | Not present as billing source                                         | None found                              | `rg` financial search                                     |
| Insurance                    | Future-compatible schema mentions not enough for workflow                |                                                                           No |                                          No |                                         No |                                                No |                           No |                    No |                   No | No active implementation found                                        | None verified                           | ADR future scope                                          |
| Corporate                    | Future-compatible schema mentions not enough for workflow                |                                                                           No |                                          No |                                         No |                                                No |                           No |                    No |                   No | No active implementation found                                        | None verified                           | ADR future scope                                          |
| Billing Service Version      | Approved billing catalogue                                               |                                                          No charge by itself |                        Price version exists |                                        Yes |                                               N/A |                     Indirect |                    No |                   No | `BillingService`, `BillingServiceVersion`, pricing/tax/discount rules | service versions module                 | schema, `service-versions.*`                              |
| ChargeSheet                  | Operational charge container and lifecycle gate                          |                                                 Yes, creates `PatientCharge` |        Yes, `PatientCharge.serviceSnapshot` | No, consumes `BillingServiceVersion.price` |                                               Yes |          Yes, invoice source |                    No |                   No | `ChargeSheet`, `PatientCharge`                                        | charge-sheets service/routes            | `charge-sheets.service.ts`                                |
| PFA                          | Patient financial account/container                                      |                                                                           No | Balance fields, not source charge snapshots |                                         No |                                                No |          Related to invoices |   Related to payments |    Related to ledger | `PatientFinancialAccount`                                             | PFA module                              | schema, PFA services                                      |
| Invoice                      | Legal/financial invoice document                                         |                                                         No, consumes charges |          Yes, `InvoiceLine.serviceSnapshot` |                                         No |                         Consumes charge snapshots |                          Yes |              Indirect |             Indirect | `Invoice`, `InvoiceLine`                                              | invoices service/routes                 | `invoices.service.ts`                                     |
| Payment                      | Collection record                                                        |                                                                           No |                        Payment amount/state |                                         No |                      Consumes invoice outstanding |                           No |                   Yes |                  Yes | `Payment`, `PaymentAllocation`                                        | payments service/routes                 | `payments.service.ts`                                     |
| Receipt                      | Payment receipt document                                                 |                                                                           No |                        Receipt amount/state |                                         No |                                           Payment |                           No |      Consumes payment |                  Yes | `Receipt`                                                             | receipts service/routes                 | `receipts.service.ts`                                     |
| Refund                       | Refund request/process lifecycle                                         |                                                                           No |                 Refund amount/reason/status |                                         No |                                           Payment |                           No |      Consumes payment |    Yes on completion | `Refund`                                                              | refunds service/routes                  | `refunds.service.ts`                                      |
| Ledger                       | Immutable event read model                                               |                                                                           No |                           Ledger event fact |                                         No | Consumes payment/allocation/receipt/refund events |                           No |                    No |                  Yes | `Ledger`                                                              | ledger service/routes                   | `ledgers.service.ts`                                      |

## 5. Financial Snapshot Verification

| Snapshot                | Current State                                            | Storage                                                                                     | Creation Point                       | Used By           |  Missing? | Risk                                                         |
| ----------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------- | --------: | ------------------------------------------------------------ |
| Doctor Consultation Fee | Not found as financial snapshot                          | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Medicine Price          | Not found in enterprise financial snapshot               | Medicine domain may have data, not Billing snapshot                                         | None verified                        | None              |       Yes | High                                                         |
| Lab Test Price          | Exists inside Laboratory                                 | `LabOrderItem.priceSnapshot`; also `LabTest.price`                                          | `LaboratoryService.createLabOrder`   | Lab order/history | Partially | Medium: not integrated into Billing pending charges          |
| Radiology Price         | Not found                                                | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Procedure Price         | Not found                                                | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Room Charge             | Not found as financial snapshot                          | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Bed Charge              | Not found as financial snapshot                          | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Package Price           | Not found                                                | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Discount                | Exists as rule reference and invoice line amount default | `DiscountRule`, `BillingServiceVersion.discountRuleId`, `InvoiceLine.discountAmount`        | Billing catalogue / invoice creation | Invoice lines     | Partially | Medium: invoice service currently sets invoice discount to 0 |
| GST / Tax               | Exists as tax reference and snapshot subobject           | `BillingServiceVersion.taxId`, `PatientCharge.serviceSnapshot.tax`, `InvoiceLine.taxAmount` | Charge sheet creation                | Invoice lines     | Partially | Medium: invoice service currently sets tax to 0              |
| Corporate Pricing       | Not implemented as active financial path                 | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |
| Insurance Pricing       | Not implemented as active financial path                 | None verified                                                                               | None verified                        | None              |       Yes | High                                                         |

Evidence:

- `backend/prisma/schema.prisma`: `LabOrderItem.priceSnapshot`, `BillingServiceVersion.price`, `PatientCharge.serviceSnapshot`, `InvoiceLine.serviceSnapshot`.
- `backend/src/modules/laboratory/laboratory.service.ts`: copies lab test price into lab order item snapshot.
- `backend/src/modules/billing/charge-sheets.service.ts`: builds service snapshot from `BillingServiceVersion`.
- `backend/src/modules/billing/invoices.service.ts`: copies charge snapshot into invoice lines but sets discount/tax amounts to `0`.

## 6. Charge Ownership Matrix

| Module      |     Creates Charge |       Owns Price |       Creates Snapshot |                                           Updates Snapshot |   Consumes Snapshot | Invoice Dependency                 | Payment Dependency | Ledger Dependency           | Business Identifier                 | UUID Exposure         | Risk                            |
| ----------- | -----------------: | ---------------: | ---------------------: | ---------------------------------------------------------: | ------------------: | ---------------------------------- | ------------------ | --------------------------- | ----------------------------------- | --------------------- | ------------------------------- |
| ChargeSheet |                Yes |               No |                    Yes |                               Recreates while draft update |                 Yes | Direct source for invoice          | None               | None                        | `chargeSheetNumber`, `chargeNumber` | DTO includes UUID ids | Medium                          |
| Laboratory  | Not Billing charge | Yes for lab test | Yes for lab order item | Updates lab test price, not historical order item snapshot |         Lab history | No direct dependency               | None               | None                        | `orderNumber`, `testCode`           | DTO includes UUID ids | High for enterprise aggregation |
| Invoice     |                 No |               No |                    Yes |                                                         No |                 Yes | Owns invoice data after generation | Payment consumes   | Ledger related indirectly   | `invoiceNumber`                     | DTO includes UUID ids | Low/Medium                      |
| Payment     |                 No |               No |          Amount record |                             Status/available amount update | Invoice outstanding | Optional invoice link              | Owns payment       | Records ledger              | `paymentNumber`                     | DTO includes UUID ids | Low                             |
| Receipt     |                 No |               No |         Receipt record |                                       Reprint creates copy |             Payment | Optional invoice link              | Payment required   | Records ledger              | `receiptNumber`                     | DTO includes UUID ids | Low                             |
| Refund      |                 No |               No |          Refund record |                                           Status lifecycle |             Payment | Optional invoice link              | Payment required   | Records ledger on completed | `refundNumber`                      | DTO includes UUID ids | Medium                          |
| Ledger      |                 No |               No |      Ledger event fact |                           Should be immutable by principle |                 N/A | Optional                           | Payment-related    | Owns ledger event           | None obvious in model               | UUID ids              | Medium                          |

## 7. Financial Lifecycle Analysis

### OPD / Billing ChargeSheet Supported Flow

```mermaid
flowchart TD
  A["Patient Registration"] --> B["PFA Provision"]
  B --> C["Billing ChargeSheet"]
  C --> D["PatientCharge serviceSnapshot"]
  D --> E["Submit / Verify / Post ChargeSheet"]
  E --> F["Invoice from posted ChargeSheet"]
  F --> G["Payment"]
  G --> H["Allocation"]
  G --> I["Receipt"]
  G --> J["Refund"]
  G --> K["Ledger"]
  H --> K
  I --> K
  J --> K
```

Current support: implemented for billing-created charge sheets.

### Laboratory Current Flow

```mermaid
flowchart TD
  A["LabTest price"] --> B["LabOrder"]
  B --> C["LabOrderItem priceSnapshot"]
  C --> D["Lab workflow and result"]
  D --> E["No verified central financial charge intake found"]
```

Current support: laboratory has its own snapshot, but no code evidence that lab order items automatically become `PatientCharge` or Enterprise pending charges.

### IPD / Room / Package / Insurance / Corporate

No complete financial lifecycle evidence was found in current implementation. These remain future or partial modules relative to the approved architecture.

## 8. ChargeSheet Analysis

ChargeSheet is currently:

- A financial charge container.
- A review/lifecycle layer.
- The current invoice source.
- The current creator of `PatientCharge`.

ChargeSheet is **not**:

- A pure read model.
- A temporary UI-only container.
- The approved Enterprise Financial Service.
- A universal department charge intake.

Evidence:

- `ChargeSheetsService.create` creates `ChargeSheet` and nested `PatientCharge` records.
- `ChargeSheetsService.transition` drives draft/submitted/verified/posted lifecycle.
- `InvoicesService.createFromChargeSheet` requires a posted charge sheet and builds invoice lines from its charges.

## 9. Invoice Engine Analysis

Current invoice source:

- `InvoicesService.createFromChargeSheet` accepts `chargeSheetId`.
- It requires `ChargeSheetStatus.POSTED`.
- It rejects non-posted, deleted, or fully invoiced charges.
- It creates `Invoice` and `InvoiceLine` from `PatientCharge`.
- It copies `PatientCharge.serviceSnapshot` into `InvoiceLine.serviceSnapshot`.

Evidence:

- `backend/src/modules/billing/invoices.service.ts`
- `backend/src/modules/billing/invoices.repository.ts`
- `backend/prisma/schema.prisma`

Risk:

- Invoice engine is stable for posted charge sheets but not yet compatible with direct department charge events unless those events first become `PatientCharge` through a governed intake.

## 10. Payment Engine Analysis

Current payment source:

- `PaymentsService.create` creates completed payments against PFA, optionally linked to invoice.
- It validates active PFA.
- It validates invoice belongs to the PFA and amount does not exceed outstanding balance when invoice is supplied.
- It records a ledger event for payment creation.
- Allocation updates payment available amount and invoice paid/outstanding/status.

Evidence:

- `backend/src/modules/billing/payments.service.ts`
- `backend/prisma/schema.prisma`

Assessment:

- Payment core is enterprise-grade and should be preserved.

## 11. Refund Engine Analysis

Current refund source:

- Refunds are tied to payment, optionally invoice.
- Refund creation validates completed/partially refunded payment and duplicate requested refunds.
- Ledger event is recorded when refund reaches completed status.

Evidence:

- `backend/src/modules/billing/refunds.service.ts`
- `backend/prisma/schema.prisma`

Assessment:

- Refund foundation is present, but settlement/final bill semantics are not fully implemented in the reviewed source.

## 12. Ledger Analysis

Ledger is an event record service for:

- Payment created.
- Payment allocated.
- Receipt issued.
- Receipt reprinted.
- Refund processed.

Evidence:

- `backend/src/modules/billing/ledgers.service.ts`
- `backend/prisma/schema.prisma`, `Ledger` model.

Risk:

- Ledger currently records downstream financial events, not the full department charge lifecycle.

## 13. PFA Analysis

PFA is currently:

- A patient-scoped financial account.
- A billing container and aggregation anchor.
- A link target for invoices, payments, and ledger events.
- Auto-provisioned during patient registration based on previous sprint implementation.

PFA is not currently:

- The source of billable charges.
- The Enterprise Financial Service.
- A universal charge event intake.

Evidence:

- `backend/prisma/schema.prisma`, `PatientFinancialAccount`.
- `backend/src/modules/billing/patient-financial-accounts.*`
- `backend/tests/unit/patients-registration-pfa-integration.test.ts`

## 14. Financial Event Flow

One supported financial journey from actual implementation:

```mermaid
sequenceDiagram
  participant Patient
  participant PFA
  participant ChargeSheet
  participant Invoice
  participant Payment
  participant Receipt
  participant Ledger

  Patient->>PFA: registration provisions/reuses active account
  PFA->>ChargeSheet: billing creates charge sheet for patient
  ChargeSheet->>ChargeSheet: creates PatientCharge snapshots
  ChargeSheet->>ChargeSheet: submit/verify/post
  ChargeSheet->>Invoice: invoice generated from posted charge sheet
  Invoice->>Payment: payment created/allocated
  Payment->>Receipt: receipt generated
  Payment->>Ledger: payment and allocation events
  Receipt->>Ledger: receipt event
```

Unsupported in current implementation:

- Department activity to Enterprise Financial Service to validated pending charge.

## 15. Financial Touch Point Inventory

### Tables / Models

- `PatientFinancialAccount`
- `PatientFinancialLedgerEntry`
- `FinancialTransaction`
- `BillingService`
- `BillingServiceVersion`
- `PricingRule`
- `DiscountRule`
- `Tax`
- `ChargeSheet`
- `PatientCharge`
- `Invoice`
- `InvoiceLine`
- `Payment`
- `PaymentAllocation`
- `Receipt`
- `Refund`
- `Ledger`
- `Adjustment`
- `LabTest`
- `LabOrder`
- `LabOrderItem`
- `FinancialHold`
- `FinancialPeriod`
- `BillingConfiguration`
- `FinancialAuditEvidence`

### Backend Services / Repositories / Controllers / Routes

- `charge-sheets.*`
- `invoices.*`
- `payments.*`
- `receipts.*`
- `refunds.*`
- `ledgers.*`
- `allocations.*`
- `adjustments.*`
- `patient-financial-accounts.*`
- `service-versions.*`
- `laboratory.*`
- `patients.*`
- `appointments.*`
- `doctors.*`

### Frontend Hooks / APIs / Pages

- `src/features/billing/api/*`
- `src/features/billing/hooks/*`
- `src/features/billing/pages/*`
- `src/features/billing/components/PatientFinancialWorkspace.tsx`
- `src/features/laboratory/api/*`
- `src/features/laboratory/hooks/*`
- `src/features/laboratory/pages/*`

## 16. Data Ownership Matrix

| Entity                | Owner                      | Creator                    | Updater                           | Reader                | Consumer                      | Invoice Dependency            | Payment Dependency            | Ledger Dependency           | DB Table                     |
| --------------------- | -------------------------- | -------------------------- | --------------------------------- | --------------------- | ----------------------------- | ----------------------------- | ----------------------------- | --------------------------- | ---------------------------- |
| PFA                   | Billing/PFA module         | PFA provisioning           | PFA service                       | Billing/PFA/workspace | Invoice/Payment/Ledger        | Invoice requires PFA          | Payment requires PFA          | Ledger requires PFA         | `patient_financial_accounts` |
| BillingServiceVersion | Billing catalogue          | service version service    | service version service           | ChargeSheet           | PatientCharge                 | Indirect                      | None                          | None                        | `billing_service_versions`   |
| ChargeSheet           | Billing ChargeSheet module | ChargeSheet service        | ChargeSheet service               | ChargeSheet/workspace | Invoice                       | Direct source                 | None                          | None                        | `charge_sheets`              |
| PatientCharge         | ChargeSheet module         | ChargeSheet service        | ChargeSheet lifecycle             | ChargeSheet/invoice   | InvoiceLine                   | Direct                        | None                          | No direct                   | `patient_charges`            |
| Invoice               | Invoice module             | Invoice service            | Invoice/payment allocation/cancel | Frontend/API          | Payment/Receipt/Refund/Ledger | Owns invoice state            | Payment validates outstanding | Ledger links optional       | `invoices`                   |
| Payment               | Payment module             | Payment service            | Payment service/allocation        | Frontend/API          | Receipt/Refund/Ledger         | Optional invoice              | Owns payment state            | Ledger records              | `payments`                   |
| Allocation            | Payment module             | Payment allocation service | Payment service                   | Payment detail        | Invoice balance               | Updates invoice               | Updates payment               | Ledger records              | `payment_allocations`        |
| Receipt               | Receipt module             | Receipt service            | Reprint creates copy              | Frontend/API          | Documents/Ledger              | Optional invoice              | Requires payment              | Ledger records              | `receipts`                   |
| Refund                | Refund module              | Refund service             | Refund lifecycle                  | Frontend/API          | Ledger                        | Optional invoice              | Requires payment              | Ledger records completed    | `refunds`                    |
| Ledger                | Ledger module              | Ledger service             | Append-only expected              | Frontend/API          | Audit/reporting               | Optional invoice              | Payment-related               | Source of ledger read model | `ledgers`                    |
| LabOrderItem          | Laboratory                 | Laboratory service         | Lab item workflow                 | Laboratory            | Lab result/history            | No current invoice dependency | None                          | None                        | `lab_order_items`            |

## 17. Current Weaknesses

1. No Enterprise Financial Service implementation.
   - Evidence: search for `EnterpriseFinancial`, `FinancialService`, `ChargeEvent`, `PendingCharge`, and intake terms found no backend service matching the ADR.
   - Impact: department-originated charges cannot safely flow through the approved architecture.

2. ChargeSheet currently owns charge creation.
   - Evidence: `ChargeSheetsService.create` creates nested `PatientCharge` records.
   - Impact: contradicts ADR principle that departments create source activity/charge events and Enterprise Financial Service validates intake.

3. Laboratory has an independent financial snapshot not connected to Billing charges.
   - Evidence: `LabOrderItem.priceSnapshot` is created from `LabTest.price`; no central pending-charge creation is present.
   - Impact: Multiple financial origins exist without a unified charge event model.

4. Invoice engine depends on posted ChargeSheet.
   - Evidence: `InvoicesService.requirePostedChargeSheet`.
   - Impact: Enterprise Charge Aggregation cannot bypass ChargeSheet without redesign or governed integration.

5. Tax/discount snapshot is incomplete in invoice calculation.
   - Evidence: invoice creation sets `discountAmount` and `taxAmount` to `0` even when charge snapshots may contain tax/discount metadata.
   - Impact: financial correctness risk for advanced pricing.

6. Many modules have no financial lifecycle integration evidence.
   - Evidence: no verified enterprise charge path for appointment, doctor consultation, medicine, room, package, insurance, corporate.
   - Impact: future OPD/IPD/corporate/insurance compatibility is partial at best.

## 18. Gap Analysis

| Current State                                                                  | Expected State                                                    | Gap                                | Impact                                             | Risk        | Recommended Sprint                         | Priority |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------- | ----------- | ------------------------------------------ | -------- |
| ChargeSheet creates PatientCharge directly                                     | Departments emit charge events to Enterprise Financial Service    | Missing intake/orchestration layer | EF3A aggregation lacks authoritative source        | Critical    | EF3A prerequisite charge intake foundation | P0       |
| Lab orders snapshot lab prices but do not create Billing pending charges       | Lab charge events become validated pending charges                | Laboratory is financially isolated | Lab charges cannot be safely aggregated            | High        | Lab-to-financial-intake alignment          | P1       |
| Invoice generated only from posted ChargeSheet                                 | Invoice consumes validated reviewed charges                       | ChargeSheet hard dependency        | Aggregation may be forced through legacy container | High        | Invoice source contract alignment          | P1       |
| No universal pending-charge API                                                | Workspace requires source-of-truth pending charges                | Read model missing                 | EF workspace uses temporary search                 | High        | Pending charge read model contract         | P1       |
| Invoice tax/discount amounts default to 0                                      | Immutable snapshots include approved tax/discount applied amounts | Calculation/snapshot gap           | Billing inaccuracies for tax/discount              | High        | Pricing snapshot enforcement               | P1       |
| No visible module financial contracts for IPD/room/package/insurance/corporate | All charge-producing modules integrate through EFS                | Future module gap                  | Roadmap expansion blocked                          | Medium/High | Department charge adapter planning         | P2       |

## 19. Future Compatibility

| Module / Capability           | Compatibility        | Reason                                                                              |
| ----------------------------- | -------------------- | ----------------------------------------------------------------------------------- |
| Insurance                     | Not Compatible Today | No verified claim/payer responsibility charge/invoice/settlement workflow.          |
| Corporate                     | Not Compatible Today | No verified corporate payer pricing/settlement workflow.                            |
| Package Billing               | Not Compatible Today | No package component snapshot/charge flow found.                                    |
| IPD                           | Partially Compatible | UI/domain exists, but no charge-intake integration verified.                        |
| OPD                           | Partially Compatible | Billing ChargeSheet flow works; department event intake missing.                    |
| Multi Hospital                | Partially Compatible | Billing schema is hospital scoped; workflow compatibility depends on future intake. |
| Department Admin              | Partially Compatible | Department relation exists; pricing proposal/approval workflow not fully active.    |
| Pricing Approval              | Partially Compatible | Billing approval status/rules exist; no end-to-end governance workflow verified.    |
| Financial Workspace           | Partially Compatible | Workspace exists, but uses temporary ChargeSheet search for pending charges.        |
| Enterprise Charge Aggregation | Not Compatible Today | No authoritative Enterprise Financial Service or pending charge read model.         |

## 20. Migration Difficulty

| Module                          | Difficulty  | Reason                                                                           |
| ------------------------------- | ----------- | -------------------------------------------------------------------------------- |
| Billing ChargeSheet             | Medium      | Existing structure can be adapted, but ownership must shift.                     |
| Invoice                         | Medium/High | Strong implementation exists, but source dependency is ChargeSheet.              |
| Payment                         | Low         | Payment core is cohesive and should be preserved.                                |
| Receipt                         | Low         | Receipt core is cohesive and should be preserved.                                |
| Refund                          | Medium      | Refund lifecycle exists; settlement implications need strengthening.             |
| Ledger                          | Medium      | Event model exists; needs broader lifecycle coverage and immutability hardening. |
| Laboratory                      | High        | Has independent snapshots; needs governed adapter to financial intake.           |
| Appointment/Doctor Consultation | High        | No verified charge snapshot path.                                                |
| Pharmacy/Medicine               | High        | No verified charge snapshot path.                                                |
| IPD/Room/Bed                    | High        | No verified charge snapshot path.                                                |
| Packages/Insurance/Corporate    | Critical    | Future capabilities lack implemented financial ownership contracts.              |

## 21. Architecture Readiness

Can Enterprise Charge Aggregation be safely implemented today?

**NO**

Evidence:

- No Enterprise Financial Service/intake exists.
- No universal pending-charge API exists.
- ChargeSheet is currently the creator and lifecycle owner of invoiceable charges.
- Laboratory has independent snapshots that do not feed Billing pending charges.
- Invoice creation depends on posted ChargeSheet.

## 22. Architect Recommendation

Would I approve EF3A implementation today?

**NO**

Required prerequisite:

**EF3A_PREREQUISITE_ENTERPRISE_FINANCIAL_CHARGE_INTAKE_FOUNDATION**

Minimum scope:

- Define and implement the Enterprise Financial Service boundary.
- Define charge event input ownership for department modules.
- Introduce a validated pending charge intake path.
- Preserve `PatientCharge` and existing billing core where possible.
- Provide a read-only pending charge source API for workspace aggregation.
- Define adapter strategy for Laboratory first.
- Do not alter payment/receipt/refund engines unless required by contract review.

## 23. Files Inspected

### Governance / Architecture

- `ARCHITECTURE_DECISION_RECORD_FINANCIAL_v1.0.md`
- `SPRINT6_ARCHITECTURE_PLAN.md`
- `SPRINT6_ARCHITECTURE_REVIEW.md`
- `SPRINT6_ARCHITECTURE_ALIGNMENT.md`
- `SPRINT6_ARCHITECTURE_FREEZE_v1.0.md`

### Database

- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/20260723231451_financial_billing_module/migration.sql`
- `backend/prisma/migrations/20260728120000_sprint_6_financial_schema/migration.sql`
- `backend/prisma/migrations/20260721162928_sprint_5b1_laboratory_database/migration.sql`

### Backend Billing

- `backend/src/modules/billing/charge-sheets.service.ts`
- `backend/src/modules/billing/charge-sheets.dto.ts`
- `backend/src/modules/billing/charge-sheets.routes.ts`
- `backend/src/modules/billing/charge-sheets.repository.ts`
- `backend/src/modules/billing/invoices.service.ts`
- `backend/src/modules/billing/invoices.repository.ts`
- `backend/src/modules/billing/payments.service.ts`
- `backend/src/modules/billing/receipts.service.ts`
- `backend/src/modules/billing/refunds.service.ts`
- `backend/src/modules/billing/ledgers.service.ts`
- `backend/src/modules/billing/patient-financial-accounts.service.ts`
- `backend/src/modules/billing/service-versions.service.ts`
- `backend/src/modules/billing/allocations.service.ts`
- `backend/src/modules/billing/adjustments.service.ts`

### Backend Clinical / Department Modules

- `backend/src/modules/laboratory/laboratory.service.ts`
- `backend/src/modules/laboratory/laboratory.repository.ts`
- `backend/src/modules/laboratory/laboratory.dto.ts`
- `backend/src/modules/laboratory/laboratory.routes.ts`
- `backend/src/modules/patients/patients.service.ts`
- `backend/src/modules/appointments/appointments.service.ts`
- `backend/src/modules/doctors/doctors.service.ts`

### Frontend Billing

- `src/features/billing/api/chargeSheetsApi.ts`
- `src/features/billing/api/invoicesApi.ts`
- `src/features/billing/api/paymentsApi.ts`
- `src/features/billing/api/receiptsApi.ts`
- `src/features/billing/api/refundsApi.ts`
- `src/features/billing/api/ledgersApi.ts`
- `src/features/billing/hooks/useChargeSheets.ts`
- `src/features/billing/hooks/useInvoices.ts`
- `src/features/billing/hooks/usePayments.ts`
- `src/features/billing/hooks/useReceipts.ts`
- `src/features/billing/hooks/useRefunds.ts`
- `src/features/billing/hooks/useLedgers.ts`
- `src/features/billing/components/PatientFinancialWorkspace.tsx`
- `src/features/billing/pages/PatientFinancialWorkspacePage.tsx`
- `src/features/billing/pages/ChargeSheetsPage.tsx`
- `src/features/billing/pages/InvoicesPage.tsx`
- `src/features/billing/pages/PaymentsPage.tsx`
- `src/features/billing/pages/ReceiptsPage.tsx`
- `src/features/billing/pages/RefundsPage.tsx`
- `src/features/billing/pages/LedgersPage.tsx`

### Frontend Laboratory / Shared

- `src/features/laboratory/api/*`
- `src/features/laboratory/hooks/*`
- `src/features/laboratory/pages/*`
- `src/features/laboratory/components/*`
- `src/app/AppRouter.tsx`

## 24. Evidence

| Conclusion                                             | Evidence                                                                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Current source of truth is Hybrid                      | Schema has separate authoritative records for charges, invoices, payments, receipts, refunds, ledger; lab has independent snapshots. |
| ChargeSheet is current invoice source                  | `InvoicesService.createFromChargeSheet` requires posted charge sheet.                                                                |
| ChargeSheet creates current invoiceable charges        | `ChargeSheetsService.create` builds nested `PatientCharge` records.                                                                  |
| Central Enterprise Financial Service is missing        | Code search found no `EnterpriseFinancial`, `ChargeEvent`, `PendingCharge`, or financial intake service matching ADR.                |
| Laboratory pricing exists outside Billing charges      | `LaboratoryService.createLabOrder` snapshots `LabTest.price` into `LabOrderItem.priceSnapshot`.                                      |
| Payment/receipt/refund/ledger core should be preserved | Services are cohesive, hospital scoped, transaction aware, and ledger-integrated.                                                    |
| Enterprise Charge Aggregation is not ready             | No dedicated pending charge API/read model or intake service; EF2 workspace reuses ChargeSheet search.                               |

## 25. Final Decision

**🟡 VERIFIED - PREREQUISITE SPRINT REQUIRED**

The current implementation does **not** contradict the entire approved Enterprise Financial Architecture, but it does contradict the planned immediate assumption that Enterprise Charge Aggregation can proceed directly after EF2.

The current billing core is enterprise-grade in several areas and should be preserved:

- PFA foundation.
- Business number sequences.
- ChargeSheet and PatientCharge persistence, with ownership realignment.
- Invoice engine, with source contract evolution.
- Payment and allocation engine.
- Receipt engine.
- Refund foundation.
- Ledger foundation.
- Repository/service/controller layering.
- Validators and DTO boundaries.
- React Query frontend pattern.
- Enterprise Document Framework.

However, the approved architecture requires a missing prerequisite:

**Enterprise Financial Charge Intake Foundation**

EF3A should not proceed until that prerequisite establishes the authoritative charge event intake, validated pending charge source, and department adapter strategy.
