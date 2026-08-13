# SPRINT8_3D_0_RADIOLOGY_WORKSPACE_INTEGRATION_DESIGN

## 1. Executive Summary

This design review confirms that the certified Radiology financial chain can be represented inside the existing Patient Financial Workspace through the current Enterprise Pending Charge API, but the workspace is not yet ready for full Radiology drill-down without a governed API/UI extension.

Current implementation supports Radiology charge visibility as a financial pending charge after `RESULT_APPROVED`. It does not yet expose enough Radiology source metadata in the workspace read model to let a user open the originating Radiology Order, view the full result, or distinguish clinical status from financial status directly from the charge card.

Final decision: 🟡 DESIGN APPROVED WITH OPEN GOVERNANCE QUESTIONS – IMPLEMENTATION PARTIALLY BLOCKED

## 2. Governance Baseline

Reviewed baseline artifacts:

| Artifact                                                                                     | Status                                 |
| -------------------------------------------------------------------------------------------- | -------------------------------------- |
| `SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_FINAL_REPORT_v2.md` | Primary certification source           |
| `SPRINT8_3C_5A_RADIOLOGY_CHARGE_ADAPTER_FINAL_RE_CERTIFICATION_REPORT.md`                    | Radiology charge adapter certification |
| `SPRINT8_3C_6A_RADIOLOGY_ORDER_SERVICE_CHARGE_SNAPSHOT_REMEDIATION_REPORT.md`                | Price snapshot remediation source      |
| Existing Patient Financial Workspace implementation                                          | Current UI source                      |
| Existing Pending Charge API implementation                                                   | Current workspace data source          |
| Existing Charge Intake / PatientCharge / ChargeSheet models                                  | Current financial source of truth      |

No implementation was performed.

## 3. Current Certified Radiology Financial Chain

Certified chain:

`BillingServiceVersion 3500 -> Radiology Billing Mapping 3500 -> Resolver 3500 -> Radiology Order priceSnapshot 3500 -> RESULT_APPROVED -> PatientCharge 3500 -> ChargeSheet CS2026000012`

Certified evidence:

| Item                        | Value                             |
| --------------------------- | --------------------------------- |
| Billing Service             | `BILL-RAD-CERT-2026-02`           |
| Billing Service Version     | `v1`                              |
| Governed Price              | `3500.00`                         |
| Radiology Service           | `RSV2026000005`                   |
| Radiology Order             | `RAD2026000023`                   |
| PatientCharge               | `CHG2026000014`                   |
| ChargeSheet                 | `CS2026000012`                    |
| Duplicate approval behavior | `409`, no duplicate PatientCharge |

## 4. Existing Patient Financial Workspace Architecture

The workspace route is registered as `/billing/workspace`.

The page resolves a selected account through Patient Financial Account search using query parameters:

| Query Parameter | Purpose                               |
| --------------- | ------------------------------------- |
| `pfa`           | PFA business number or identifier     |
| `patient`       | Patient business number or identifier |

The workspace then loads related records through existing hooks for:

| Data Area       | Current Hook        |
| --------------- | ------------------- |
| Pending Charges | `usePendingCharges` |
| Invoices        | `useInvoices`       |
| Payments        | `usePayments`       |
| Receipts        | `useReceipts`       |
| Refunds         | `useRefunds`        |
| Ledger          | `useLedgers`        |

## 5. Current Workspace Capabilities

Current capabilities:

| Capability                            | Current Status                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------ |
| Patient context                       | Available from PFA and patient data                                                        |
| PFA display                           | Uses PFA number                                                                            |
| Pending charge loading                | Available through `/billing/patient-financial-accounts/{pfaId}/pending-charges`            |
| Charge grouping                       | Department/source-module grouping supported                                                |
| Charge search                         | Charge number, business identifier, service name, patient name, patient number, PFA number |
| Charge sorting                        | Department, date, amount, status, service name, charge number                              |
| Charge pagination controls            | Present in UI                                                                              |
| Source module display                 | Present                                                                                    |
| Business identifier display           | Present for charge/PFA/patient                                                             |
| Future invoice/payment/refund buttons | Present but disabled                                                                       |

## 6. Current Workspace Gaps

| Gap                                                   | Evidence                                                                                         | Impact                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| No source reference in pending-charge DTO             | `PendingChargeReadModel` excludes `sourceReference`                                              | Cannot derive `RAD2026000023:ITEM:1:RADIOLOGY` from workspace row   |
| No Radiology order number in pending-charge DTO       | DTO exposes `chargeNumber`, not clinical source identifier                                       | Cannot display direct `RAD...` trace                                |
| No radiology result summary in workspace              | Workspace consumes financial read models only                                                    | Cannot show result findings/impression from Charge Review           |
| No drill-down route from charge to Radiology Order    | Charge card renders static article, no source action                                             | User cannot open Radiology detail from workspace                    |
| Radiology journey indicator remains generic           | Current journey hardcodes Radiology as pending                                                   | Radiology completion is not reflected from source-module data       |
| No cancellation/reversal financial design implemented | Existing charge models have cancellation fields, but no radiology reversal workflow in workspace | Post-charge cancellation behavior needs governance before UI action |

## 7. Ownership Model

| Domain                           | Ownership                                                |
| -------------------------------- | -------------------------------------------------------- |
| Radiology Service                | Radiology module                                         |
| Radiology Order lifecycle        | Radiology module                                         |
| Radiology Result approval        | Radiology module                                         |
| Price approval                   | Billing Catalog / Billing Service Version governance     |
| Price snapshot on order          | Radiology order item stores resolved historical snapshot |
| Charge creation trigger          | Radiology approval through Radiology Charge Automation   |
| Financial charge source of truth | PatientCharge                                            |
| Charge sheet source of truth     | ChargeSheet                                              |
| Workspace representation         | Billing workspace read-only aggregation                  |

The Patient Financial Workspace must not create, approve, cancel, or mutate Radiology orders or Radiology results.

## 8. Target Data Flow

```mermaid
flowchart TD
  A["Radiology Service RSV..."] --> B["Billing Mapping"]
  B --> C["Approved Billing Service Version"]
  C --> D["Radiology Order Item Price Snapshot"]
  D --> E["Radiology Result Approved"]
  E --> F["Radiology Charge Adapter"]
  F --> G["Charge Intake"]
  G --> H["PatientCharge CHG..."]
  G --> I["ChargeSheet CS..."]
  H --> J["Pending Charge API"]
  I --> J
  J --> K["Patient Financial Workspace"]
```

## 9. Financial Source of Truth

Financial truth remains in:

| Artifact                           | Role                                     |
| ---------------------------------- | ---------------------------------------- |
| `PatientCharge`                    | Line-level financial charge truth        |
| `ChargeSheet`                      | Grouped posted charge sheet truth        |
| `BillingServiceVersion`            | Approved price/version truth             |
| `RadiologyOrderItem.priceSnapshot` | Clinical-order historical price snapshot |

Radiology Order is not the financial source of truth after charge posting. It remains the clinical source record.

## 10. Workspace Representation

The workspace should represent Radiology charges as financial records sourced from Radiology, not as editable Radiology records.

Required future representation:

| UI Element        | Display                                       |
| ----------------- | --------------------------------------------- |
| Charge Number     | `CHG...`                                      |
| Source            | `Radiology`                                   |
| Radiology Order   | `RAD...` when exposed by API                  |
| Radiology Service | `RSV...` and service name when exposed by API |
| ChargeSheet       | `CS...` when exposed by API                   |
| Price             | immutable snapshot amount                     |
| Status            | financial status, not clinical result status  |

## 11. Identifier Strategy

User-facing UI must use business identifiers only:

| Entity                    | UI Identifier |
| ------------------------- | ------------- |
| Patient                   | `PAT...`      |
| Patient Financial Account | `PFA...`      |
| Radiology Service         | `RSV...`      |
| Radiology Order           | `RAD...`      |
| Patient Charge            | `CHG...`      |
| ChargeSheet               | `CS...`       |

UUIDs may remain internal for API/database joins but must not be visible in workspace tables, filters, breadcrumbs, detail links, or dialogs.

## 12. Source Reference Strategy

Current Radiology charge source reference format:

`{orderNumber}:ITEM:{lineNumber}:RADIOLOGY`

Example:

`RAD2026000018:ITEM:1:RADIOLOGY`

Design requirement:

The workspace must not parse this string in the frontend as the primary integration method. A future read model should expose structured source metadata:

| Field                 | Example                          |
| --------------------- | -------------------------------- |
| `sourceModule`        | `RADIOLOGY`                      |
| `sourceReference`     | `RAD2026000018:ITEM:1:RADIOLOGY` |
| `sourceOrderNumber`   | `RAD2026000018`                  |
| `sourceLineNumber`    | `1`                              |
| `sourceServiceNumber` | `RSV2026000001`                  |

## 13. Drill-Down Design

Target drill-down:

```mermaid
flowchart LR
  A["Workspace Charge CHG..."] --> B["Charge Detail Drawer"]
  B --> C["Radiology Order RAD..."]
  C --> D["Radiology Order Detail"]
  C --> E["Patient Radiology History"]
```

Current blocker:

The workspace pending-charge DTO does not expose Radiology order number or structured source metadata. Drill-down requires a governed read-model/API extension.

## 14. Radiology Traceability

Traceability target:

| Layer                | Trace Key                        |
| -------------------- | -------------------------------- |
| Radiology Order      | `orderNumber`                    |
| Radiology Order Item | `lineNumber`                     |
| Radiology Service    | `serviceNumberSnapshot`          |
| Charge Intake        | `sourceReference`                |
| PatientCharge        | `sourceModule + sourceReference` |
| ChargeSheet          | `sourceModule + sourceReference` |
| Workspace            | structured source metadata       |

## 15. Price Ownership

Price ownership remains:

`Billing Service Version -> Radiology Billing Mapping -> Radiology Order Item Snapshot -> Charge Intake -> PatientCharge`

The workspace must display the final immutable financial snapshot. It must not calculate price and must not fetch current catalog price to override historical charges.

## 16. Historical Immutability

Historical data must remain immutable:

| Record               | Immutable Snapshot                      |
| -------------------- | --------------------------------------- |
| Radiology Order Item | `priceSnapshot`, service/test snapshots |
| PatientCharge        | `serviceSnapshot`, amount, quantity     |
| ChargeSheet          | posted charge composition               |

Future catalog changes must not alter existing workspace charges.

## 17. Clinical vs Financial Status

Clinical and financial statuses must remain separate:

| Status Type | Owner     | Examples                                                               |
| ----------- | --------- | ---------------------------------------------------------------------- |
| Clinical    | Radiology | `ORDERED`, `RESULT_PENDING`, `RESULT_APPROVED`, `CANCELLED`            |
| Financial   | Billing   | `NOT_INVOICED`, `PARTIALLY_INVOICED`, `FULLY_INVOICED`, posting status |

Workspace Charge Review should display financial status as primary. Clinical status may be shown only as source context when explicitly provided by a future read model.

## 18. Filtering

Current supported filters:

| Filter                     | Current Availability                  |
| -------------------------- | ------------------------------------- |
| Source module / department | Available                             |
| Financial status           | Available                             |
| Date                       | Available                             |
| Charge number              | Available                             |
| PFA/patient context        | Available through workspace selection |

Future Radiology-specific filters:

| Filter                   | Status  |
| ------------------------ | ------- |
| Radiology order number   | API gap |
| Radiology service number | API gap |
| Modality/body part       | API gap |
| Result-approved date     | API gap |

## 19. Search

Current search supports business identifiers and readable text already loaded on-screen. It does not support source order search unless the backend returns `RAD...` values.

Search must never require UUIDs.

## 20. RBAC

Existing workspace is read-oriented. Future Radiology workspace integration requires permission alignment:

| Action                               | Recommended Permission Source                     |
| ------------------------------------ | ------------------------------------------------- |
| View financial charge                | Billing/PFA read permission                       |
| View Radiology order from workspace  | Radiology read permission                         |
| View Radiology result from workspace | Radiology result/history read permission          |
| Create invoice/payment/refund        | Existing billing permissions, outside this design |

Open governance question: whether a billing user may view clinical Radiology results from a financial workspace, or only open limited financial source context.

## 21. Hospital/Tenant Scoping

Hospital scoping is present across Radiology, PatientCharge, ChargeSheet, Pending Charges, and PFA resolution.

Future workspace source drill-down must preserve hospital scoping at both layers:

1. Workspace charge fetch.
2. Radiology source detail fetch.

No cross-hospital fallback is allowed.

## 22. PHI

The workspace currently displays patient name, patient business number, phone, DOB/gender where available, and financial records. Radiology result content can include clinical PHI.

Design decision:

Radiology result text/findings/impression should not be embedded directly in financial charge cards unless clinical-result viewing is explicitly authorized and audited.

## 23. Audit

Current workspace displays audit-like information from existing record fields for invoices, payments, receipts, and refunds. It does not yet show Radiology charge-source audit events.

Future requirement:

Opening Radiology clinical detail from the financial workspace should be auditable as a clinical-data access event if result content is displayed.

## 24. UX Design

Recommended UX:

| Area               | Design                                                             |
| ------------------ | ------------------------------------------------------------------ |
| Charge Review card | Show `CHG...`, Radiology, service name, amount, financial status   |
| Source details     | Secondary row: `RAD...`, `RSV...`, line item when available        |
| Primary action     | `View Source` only if source metadata and permission are available |
| Result details     | Open Radiology module/history, not inline by default               |
| Empty state        | No radiology charges yet                                           |
| Error state        | Financial charge load failed; do not fabricate source data         |

## 25. Charge Detail

Charge detail should be a read-only drawer or panel showing:

| Field               | Source                            |
| ------------------- | --------------------------------- |
| Charge Number       | PatientCharge                     |
| ChargeSheet Number  | ChargeSheet                       |
| Source Module       | PatientCharge/ChargeSheet         |
| Source Order Number | Future structured source metadata |
| Service Snapshot    | PatientCharge service snapshot    |
| Quantity            | PatientCharge                     |
| Unit Price          | PatientCharge service snapshot    |
| Net Amount          | PatientCharge                     |
| Financial Status    | PatientCharge                     |

## 26. ChargeSheet

ChargeSheet remains the grouping document for posted charges. The workspace may link to `CS...` only through existing charge sheet routes when the API exposes `chargeSheetNumber`.

Current pending-charge read model does not expose `chargeSheetNumber`.

## 27. Multi-Item Charges

Radiology supports multi-item orders. Each item should generate a distinct source reference:

`RAD...:ITEM:1:RADIOLOGY`

`RAD...:ITEM:2:RADIOLOGY`

Workspace must display each financial charge line independently and may group lines by Radiology order only if structured metadata is added.

## 28. Duplicate Visibility

Duplicate prevention is enforced by:

| Control                                  | Evidence                                                |
| ---------------------------------------- | ------------------------------------------------------- |
| PatientCharge unique key                 | `hospitalId + sourceModule + sourceReference`           |
| Radiology adapter existing-charge lookup | Returns existing charge for repeated approved source    |
| Certification evidence                   | Duplicate approval retry returned conflict/no duplicate |

Workspace should show one financial charge for one Radiology source item.

## 29. Cancellation/Reversal

Current design status: open governance question.

Known facts:

| Scenario                                        | Current Design Position                          |
| ----------------------------------------------- | ------------------------------------------------ |
| Cancel before result approval                   | No financial charge should exist                 |
| Cancel after result approval but before invoice | Requires governed reversal/cancellation behavior |
| Cancel after invoice                            | Requires invoice/credit/reversal governance      |
| Cancel after payment/receipt                    | Requires refund/ledger governance                |

This must not be solved inside workspace UI.

## 30. Invoice Boundary

Workspace integration does not generate invoices. Invoice generation remains a Billing boundary and future action enablement must use existing invoice governance.

## 31. Payment Boundary

Workspace integration does not collect payments. Payments remain separate financial workflows.

## 32. Receipt Boundary

Workspace integration does not generate receipts. Receipts remain payment-driven financial documents.

## 33. Ledger Boundary

Workspace integration does not post ledger entries. Ledger remains downstream immutable financial recordkeeping.

## 34. Data Sources

Current data sources:

| Data                     | Source                                                  |
| ------------------------ | ------------------------------------------------------- |
| Patient/PFA context      | PFA search                                              |
| Pending charges          | Enterprise Pending Charge API                           |
| Charge amount/snapshot   | PatientCharge through ChargeSheet aggregation           |
| Radiology source order   | Radiology APIs, not currently joined into workspace DTO |
| Radiology result history | Patient Radiology History API, separate module          |

## 35. API Gap Analysis

| API Gap                                                       | Required For                         | Blocking Level |
| ------------------------------------------------------------- | ------------------------------------ | -------------- |
| Pending-charge DTO lacks `sourceReference`                    | Source traceability                  | High           |
| Pending-charge DTO lacks `chargeSheetNumber`                  | ChargeSheet drill-down               | Medium         |
| Pending-charge DTO lacks structured Radiology source metadata | `RAD...` link/display                | High           |
| Pending-charge DTO lacks clinical status                      | Clinical/financial status separation | Medium         |
| Pending-charge DTO lacks result-approved timestamp            | Radiology timeline accuracy          | Medium         |

## 36. Frontend Route Gap Analysis

| Route/Navigation                         | Current Status                                | Gap                                         |
| ---------------------------------------- | --------------------------------------------- | ------------------------------------------- |
| `/billing/workspace`                     | Present                                       | Works as generic workspace                  |
| `/patients/:patientId/radiology-history` | Previously introduced                         | Should be target for patient-level history  |
| Radiology order detail route             | Existing radiology module capability required | Workspace needs source metadata to navigate |
| Charge detail route/drawer               | Not implemented as dedicated charge detail    | Needed for polished workspace experience    |

## 37. Performance

Current aggregation loads charge sheets and then PFA data per patient. This is acceptable for small pages but may need optimization before large enterprise use.

Recommendations:

| Area                 | Recommendation                                           |
| -------------------- | -------------------------------------------------------- |
| PFA lookup           | Batch/optimized query rather than per-patient calls      |
| Source metadata      | Include in read model without extra frontend round trips |
| Radiology drill-down | Lazy-load only when user opens details                   |

## 38. Indexing

Existing useful indexes:

| Model            | Index                                                |
| ---------------- | ---------------------------------------------------- |
| `PatientCharge`  | `[hospitalId, sourceModule, sourceReference]` unique |
| `PatientCharge`  | `[hospitalId, patientId]`                            |
| `PatientCharge`  | `[hospitalId, postingStatus, invoiceCoverageStatus]` |
| `ChargeSheet`    | `[hospitalId, patientId]`                            |
| `ChargeSheet`    | `[hospitalId, sourceModule]`                         |
| `RadiologyOrder` | `[hospitalId, patientId, orderDate]`                 |
| `RadiologyOrder` | `[hospitalId, patientId, status]`                    |
| `RadiologyOrder` | `[hospitalId, status, orderDate]`                    |

Future source drill-down should use `hospitalId + orderNumber` or parsed structured metadata, not UUID in browser URLs.

## 39. Security

Security principles:

| Principle                               | Design Position               |
| --------------------------------------- | ----------------------------- |
| No UUID display                         | Required                      |
| Hospital isolation                      | Required at every fetch       |
| Clinical result access                  | Must be separately authorized |
| No frontend price calculation           | Required                      |
| No workspace mutation of source records | Required                      |
| No bypass of Radiology permissions      | Required                      |

## 40. Observability

Existing Radiology charge automation logs:

| Event                      | Purpose                        |
| -------------------------- | ------------------------------ |
| `RADIOLOGY_CHARGE_CREATED` | Approved result created charge |
| `RADIOLOGY_CHARGE_REUSED`  | Duplicate-safe reuse path      |

Future workspace source drill-down should log clinical-result access when PHI is exposed.

## 41. Failure States

| Failure                                  | Workspace Behavior                             |
| ---------------------------------------- | ---------------------------------------------- |
| Pending charges fail to load             | Show existing error state                      |
| Radiology source metadata unavailable    | Show financial charge only                     |
| Source order missing/deleted             | Show unavailable source state, preserve charge |
| User lacks radiology permission          | Hide/disable source detail action              |
| Mapping inactive after historical charge | Continue showing historical charge snapshot    |

## 42. Certified Example

Certified example expected in workspace after integration:

| Workspace Field   | Expected Value                              |
| ----------------- | ------------------------------------------- |
| Charge            | `CHG2026000014`                             |
| Source            | `Radiology`                                 |
| Radiology Order   | `RAD2026000023` when source metadata exists |
| Radiology Service | `RSV2026000005` when source metadata exists |
| ChargeSheet       | `CS2026000012` when exposed                 |
| Amount            | `3500.00`                                   |
| Financial Status  | Not invoiced / pending coverage status      |

## 43. RAD-QA Fixture Regression

The fixture `RSV2026000001 -> RAD-QA-FIXTURE -> 2500` remains a required regression path.

Future 8.3D validation should verify:

1. Existing fixture creates a Radiology charge at `2500`.
2. The workspace shows the charge with `Radiology` as source.
3. No UUID appears in the workspace.
4. The charge is not duplicated after repeat approval attempts.

## 44. Design Decisions

| Decision                                                                    | Result   |
| --------------------------------------------------------------------------- | -------- |
| Workspace remains read-only for Radiology charges                           | Approved |
| PatientCharge remains financial source of truth                             | Approved |
| Radiology remains clinical source owner                                     | Approved |
| Frontend must not parse source reference as sole contract                   | Approved |
| Structured source metadata requires governed API extension                  | Approved |
| Result content must not be displayed without clinical permission governance | Approved |

## 45. Open Governance Questions

| Question                                                                                           | Blocking Level |
| -------------------------------------------------------------------------------------------------- | -------------- |
| May billing users open full Radiology result content from the financial workspace?                 | High           |
| Should pending-charge API expose structured source metadata for all departments or Radiology only? | High           |
| What is the official financial behavior for Radiology cancellation after charge creation?          | High           |
| Should ChargeSheet number be exposed in pending-charge read model?                                 | Medium         |
| Should clinical status be exposed beside financial status?                                         | Medium         |

## 46. Out of Scope

Out of scope for this design:

- Backend implementation.
- Frontend implementation.
- API modification.
- DTO modification.
- Prisma/database changes.
- Migrations.
- RBAC changes.
- Radiology charge adapter changes.
- Billing catalog changes.
- Invoice generation.
- Payment, receipt, refund, ledger logic.
- Cancellation/reversal implementation.

## 47. Implementation Readiness

| Area                              | Readiness                            |
| --------------------------------- | ------------------------------------ |
| Basic Radiology charge visibility | Ready                                |
| Business identifier compliance    | Ready with verification              |
| Full Radiology drill-down         | Partially blocked                    |
| Result-content display            | Blocked pending RBAC/PHI decision    |
| Cancellation/reversal display     | Blocked pending financial governance |
| Multi-item source grouping        | Requires source metadata             |

Implementation may proceed only for read-only display of available financial charge data. It must not include source drill-down or result detail display until the open governance questions are resolved.

## 48. Future 8.3D Acceptance Criteria

Future implementation should pass:

| Criterion                 | Acceptance                                                    |
| ------------------------- | ------------------------------------------------------------- |
| Radiology charge visible  | `CHG...` appears in workspace Charge Review                   |
| Source shown              | `Radiology` displayed as source                               |
| Business identifiers only | No UUID visible                                               |
| Historical price          | Amount matches PatientCharge snapshot                         |
| Duplicate-safe display    | One source item shows one charge                              |
| PFA context               | Workspace selected through `PFA...` or `PAT...`               |
| Drill-down gated          | Source action only appears when metadata and permission exist |
| PHI safe                  | Result content hidden unless explicitly authorized            |
| Regression                | `RAD-QA-FIXTURE` path remains valid                           |

## 49. Final Governance Decision

🟡 DESIGN APPROVED WITH OPEN GOVERNANCE QUESTIONS – IMPLEMENTATION PARTIALLY BLOCKED

Rationale:

The certified Radiology financial chain is compatible with the Patient Financial Workspace at the financial charge visibility layer. However, full enterprise integration requires governed additions to source metadata, drill-down behavior, clinical-result access permission, and cancellation/reversal policy. These are not implementation defects; they are design decisions that must be resolved before full Radiology workspace integration can be certified.
