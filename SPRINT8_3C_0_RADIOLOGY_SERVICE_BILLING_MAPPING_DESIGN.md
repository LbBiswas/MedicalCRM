# SPRINT8_3C_0 Radiology Service Billing Mapping Design

## 1. Executive Summary

This document defines the enterprise design for mapping Radiology Service Master records to Billing-owned service versions and governed pricing. It is a design-only governance artifact. No source code, Prisma schema, database records, migrations, DTOs, APIs, Billing Core behavior, Charge Intake behavior, Radiology workflow, or financial automation were modified.

The approved direction is:

```mermaid
flowchart TD
  A["Radiology Service Master RSV"] --> B["Billing Mapping"]
  B --> C["Approved Billing Service Version"]
  C --> D["Approved Price Snapshot"]
  D --> E["Radiology Order RAD"]
  E --> F["Result Approved"]
  F --> G["Radiology Department Charge Event"]
  G --> H["Charge Intake"]
  H --> I["Billing Core / Patient Charge"]
  I --> J["Patient Financial Workspace"]
  J --> K["Invoice"]
```

Radiology remains the clinical owner. Billing remains the financial owner. Radiology must not own final patient pricing, invoice creation, payment, receipt, refund, settlement, or ledger posting.

Final decision: 🟡 DESIGN APPROVED WITH OPEN GOVERNANCE QUESTIONS

## 2. Current Architecture

Current implementation evidence:

| Area                         | Current State                                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Radiology Service Master     | Implemented as enterprise clinical master with `RSV...` service number, service name, category, clinical description, preparation, duration, default priority, status, and lifecycle. |
| Radiology Service Number     | User-facing business identifier, verified in list/detail/edit/order create selectors.                                                                                                 |
| Radiology Order              | Implemented with `RAD...` order number and clinical lifecycle.                                                                                                                        |
| Radiology Order Item         | Supports service-backed order items through `radiologyServiceId` internally and service snapshot fields externally. Legacy test fields remain nullable fallback.                      |
| Billing Source Module        | Prisma enum already includes `RADIOLOGY`.                                                                                                                                             |
| Billing Service Master       | Existing Billing-owned `BillingService` model with service code, service name, category, status, and versions.                                                                        |
| Billing Service Version      | Existing Billing-owned version model with effective dates, price, unit, approval status, tax, discount rule, and versioning.                                                          |
| Billing Configuration        | Existing hospital-scoped JSON configuration model with code/category/value/status/effective dates.                                                                                    |
| Charge Intake                | Existing `FinancialChargeIntakeService` validates patient, active PFA, department, service versions, approved pricing snapshot, active billing service, and submits to Billing Core.  |
| Patient Charge               | Existing Billing-owned financial charge record with service snapshot, amount, source module, and source reference.                                                                    |
| Pending Charges              | Existing Billing/Workspace concept based on Patient Charge/Charge Sheet flow.                                                                                                         |
| Consultation Automation      | Existing appointment-specific automation resolves Billing Configuration and submits an appointment charge to Charge Intake.                                                           |
| Laboratory Charge Automation | Existing department-charge pattern resolves mapping and emits a Laboratory charge event through Charge Intake.                                                                        |

No current Radiology financial adapter implementation exists. `RadiologyChargeAdapter` exists as an unsupported placeholder.

## 3. Enterprise Principles

| Principle                  | Standard                                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Clinical ownership         | Radiology owns clinical service definition, order workflow, imaging completion, result entry, result approval, and clinical identifiers.        |
| Financial ownership        | Billing owns mapping, billing service versions, price, tax, discount, charge intake, invoice, payment, receipt, refund, settlement, and ledger. |
| Completion before finance  | Radiology financial eligibility starts only after the approved clinical completion event.                                                       |
| Charge Intake boundary     | Radiology must enter finance only through Department Charge Event -> Charge Intake.                                                             |
| No direct invoice creation | Radiology must not create invoices directly.                                                                                                    |
| Business identifiers       | UI, traceability, audit narratives, and workflow navigation must use `RSV...`, `RAD...`, `PAT...`, and Billing business IDs.                    |
| UUID boundary              | UUIDs remain internal API/database keys only.                                                                                                   |

## 4. Ownership Matrix

| Domain Object / Behavior              | Owner                                | Notes                                                                      |
| ------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------- |
| Radiology Service Master              | Radiology                            | Clinical service definition only.                                          |
| Radiology Service Number `RSV...`     | Radiology                            | User-facing source service identifier.                                     |
| Radiology Order `RAD...`              | Radiology                            | Clinical workflow and result status.                                       |
| Radiology Order Item                  | Radiology                            | Clinical item snapshot and lifecycle.                                      |
| Billing Mapping                       | Billing                              | Maps `RSV...`/service source to approved Billing Service Version.          |
| Billing Service                       | Billing                              | Financial catalog service.                                                 |
| Billing Service Version               | Billing                              | Approved price, unit, tax, discount, effective dates.                      |
| Price Snapshot                        | Billing                              | Captured by Billing Core/Charge Intake from approved service version.      |
| Department Charge Event               | Source department + Billing contract | Radiology emits clinical source facts; Billing resolves/validates finance. |
| Patient Charge                        | Billing                              | Financial source for pending billing.                                      |
| Patient Financial Workspace           | Billing                              | Review/process pending charges; not charge owner.                          |
| Invoice/Payment/Receipt/Refund/Ledger | Billing                              | Downstream financial lifecycle.                                            |

## 5. Target Architecture

Target flow:

1. Radiology Admin maintains Radiology Service Master.
2. Billing Admin maps active Radiology Service `RSV...` to an approved Billing Service Version.
3. Billing Service Version owns price, unit, tax, discount, approval, and effective dates.
4. Radiology Order is created against the Radiology Service Master.
5. Radiology workflow proceeds clinically.
6. Result approval marks the order/item financially eligible.
7. Radiology Charge Adapter creates a Department Charge Event.
8. Charge Intake validates patient, active PFA, source module, department, mapping result, approved service version, active billing service, and idempotency.
9. Billing Core creates/reuses Patient Charge/Charge Sheet.
10. Patient Financial Workspace displays pending Radiology Service Charge.
11. Billing creates invoice only from approved financial charges.

## 6. Mapping Model

Proposed mapping concept:

| Field                                          | Purpose                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `sourceModule`                                 | `RADIOLOGY`                                                                    |
| `sourceServiceId`                              | Internal Radiology Service UUID, if needed internally.                         |
| `sourceBusinessIdentifier`                     | `RSV...` service number.                                                       |
| `sourceServiceName`                            | Radiology service display name for audit/readability.                          |
| `billingServiceId`                             | Internal Billing Service UUID.                                                 |
| `serviceVersionId` / `billingServiceVersionId` | Approved Billing Service Version used by Charge Intake.                        |
| `mappingStatus`                                | Draft/active/inactive/superseded or equivalent existing status.                |
| `effectiveFrom`                                | Start date for mapping.                                                        |
| `effectiveTo`                                  | Optional expiry.                                                               |
| `hospitalId`                                   | Hospital scope.                                                                |
| `tenantId`                                     | Tenant scope where supported.                                                  |
| `approvalStatus`                               | Mapping approval state if not already covered by Billing Configuration status. |
| `createdBy` / `approvedBy`                     | Audit actors.                                                                  |
| `createdAt` / `updatedAt` / `approvedAt`       | Audit timestamps.                                                              |
| `version`                                      | Optimistic locking / mapping version.                                          |

Compatibility note: current `BillingConfiguration.configurationValue` can represent mappings through JSON entries and `resolveEnterpriseBillingMapping`. A dedicated mapping table is not required by current evidence, but may become necessary if finance needs stronger reporting, approval workflow, or history over configuration JSON.

## 7. Business Identifier Model

| Use Case                   | Identifier                                                                 |
| -------------------------- | -------------------------------------------------------------------------- |
| Radiology Service UI       | `RSV...`                                                                   |
| Radiology Order UI         | `RAD...`                                                                   |
| Patient UI                 | `PAT...`                                                                   |
| Billing Service UI         | Existing Billing service code/name conventions                             |
| Billing Service Version UI | Existing Billing version number/business display                           |
| Charge source reference    | Deterministic `RAD...:ITEM:n:RAD`                                          |
| Audit narrative            | `RAD...`, `RSV...`, `PAT...`, Billing service code/version                 |
| API internals              | UUIDs may be used internally, never as primary user-facing identifiers.    |
| Traceability               | Business IDs plus internal IDs retained in persistence/audit where needed. |

## 8. Price Ownership

Approved principle:

Radiology Service Master does not own final patient price.

Radiology Service Master may describe:

- clinical service name
- category
- clinical description
- preparation instructions
- duration
- modality/body-part style clinical attributes where applicable
- status and clinical availability

Billing owns:

- billing service/version
- final price
- unit
- tax
- discount rule
- approval status
- effective/expiry date
- financial policy
- financial snapshot

## 9. Price Resolution

| Question                                              | Design Decision                                                                                                                                                                        |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is price resolved at Order Creation?                  | Proposed: display-only price preview may be resolved at order creation for operator visibility, but it must not become the financial snapshot unless Charge Intake creates the charge. |
| Is price resolved at Clinical Completion?             | Approved: financial eligibility occurs after result approval. Proposed: final charge snapshot should be resolved at charge event/Charge Intake time.                                   |
| What happens if mapping is missing?                   | Open governance question: recommended behavior is blocked financial event with `PENDING CONFIGURATION`, no silent charge creation.                                                     |
| What happens if service version is inactive?          | Approved: no charge may be created. Existing Charge Intake rejects inactive Billing Service and unapproved pricing.                                                                    |
| What happens if price is expired?                     | Open governance question: existing service version has effective dates, but current Charge Intake evidence does not conclusively show date-window enforcement during version lookup.   |
| What happens if multiple effective prices exist?      | Open governance question: current mapping resolver blocks duplicate same-priority mappings, but price-version overlap handling needs explicit governance.                              |
| What happens when price changes after order creation? | Proposed: if no charge has been created, the approved price at result approval/charge intake applies; once Patient Charge exists, its snapshot is immutable.                           |
| Which price becomes the financial snapshot?           | Approved in principle: the approved Billing Service Version price resolved by Charge Intake becomes the Patient Charge service snapshot.                                               |

## 10. Service Charge UI Design

Future Radiology Order UI should display:

```text
Radiology Service
MRI Brain

Service Charge
₹2,500
```

Design rules:

- Label must be **Service Charge**, not **Consultation Fee**.
- Display must use Billing-owned resolved price preview.
- UI must show missing/inactive/unavailable mapping states without exposing UUIDs.
- Price preview must be read-only.
- UI must clearly separate clinical service details from financial price.

## 11. Consultation Fee Separation

Radiology Order must not display OPD Consultation Fee as its own financial concept.

If a consultation occurs separately:

- Consultation Charge source: Appointment/OPD
- Radiology Service Charge source: Radiology Order Item

Both charges must remain independently traceable, independently mapped, independently billed, and independently auditable.

## 12. Price Snapshot

When the financial amount becomes eligible and Charge Intake accepts the event, the snapshot should include:

| Snapshot Field                    | Owner                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------- |
| Source module `RADIOLOGY`         | Radiology/Billing contract                                                                  |
| Source order `RAD...`             | Radiology                                                                                   |
| Source service `RSV...`           | Radiology                                                                                   |
| Source item line number           | Radiology                                                                                   |
| Billing service ID/code/name      | Billing                                                                                     |
| Billing service version ID/number | Billing                                                                                     |
| Unit price                        | Billing                                                                                     |
| Quantity                          | Charge event                                                                                |
| Currency                          | Billing configuration/pricing governance, open if not currently explicit in service version |
| Tax                               | Billing                                                                                     |
| Discount rule                     | Billing                                                                                     |
| Effective date                    | Billing                                                                                     |
| Mapping version                   | Billing configuration/mapping                                                               |
| Source reference                  | Shared contract                                                                             |
| Timestamp                         | Audit/Charge Intake                                                                         |

Do not create a separate Radiology pricing snapshot system.

## 13. Clinical Completion Trigger

Approved trigger: **Radiology Result Approved**.

Evidence:

- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md` defines Radiology financial trigger as Result Approved.
- Current Radiology lifecycle supports `RESULT_APPROVED`.
- Result approval updates order/item state after result entry.
- Patient Radiology History displays approved/published results only.

Rejected triggers:

| Candidate        | Reason Rejected                               |
| ---------------- | --------------------------------------------- |
| `ORDERED`        | Too early; high cancellation/no-show risk.    |
| `SCHEDULED`      | Imaging not performed.                        |
| `IN_PROGRESS`    | Clinical service incomplete.                  |
| `COMPLETED`      | Imaging complete but result not approved.     |
| `RESULT_PENDING` | Result exists but is not clinically approved. |

## 14. Department Charge Event

Radiology Department Charge Event should contain:

| Field                         | Required             | Notes                                                                   |
| ----------------------------- | -------------------- | ----------------------------------------------------------------------- |
| `hospitalId`                  | Yes                  | From authenticated context.                                             |
| `tenantId`                    | Where supported      | Must preserve tenant isolation.                                         |
| `patientId`                   | Yes                  | Internal ID for Charge Intake; UI/audit includes `PAT...`.              |
| `patientNumber`               | Audit/display        | `PAT...`.                                                               |
| `sourceModule`                | Yes                  | `RADIOLOGY`.                                                            |
| `sourceDepartmentId`          | Optional/conditional | Radiology department if available.                                      |
| `sourceReference`             | Yes                  | Deterministic event reference.                                          |
| `businessDocumentNumber`      | Yes                  | `RAD...`.                                                               |
| `sourceServiceNumber`         | Yes                  | `RSV...`.                                                               |
| `serviceVersionId`            | Yes after mapping    | Billing-owned approved service version.                                 |
| `quantity`                    | Yes                  | Default 1 per order item unless future package/quantity rules alter it. |
| `clinicalCompletionReference` | Yes                  | Result approval timestamp/result ID where available.                    |
| `actorUserId`                 | Yes                  | Approving/triggering actor.                                             |
| `requestId`                   | Optional             | For observability.                                                      |
| `correlationId`               | Optional             | For end-to-end traceability.                                            |

## 15. Source Reference

Proposed deterministic format:

`{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`

Example:

`RAD2026000010:ITEM:1:RAD`

Rules:

- Deterministic
- Hospital-scoped
- Unique per Radiology order item
- Traceable to the clinical source
- Reusable for idempotent retry
- Stable across repeated charge attempts
- Does not expose UUIDs

This mirrors the existing Laboratory pattern:

`{LAB_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:LAB`

## 16. Idempotency

| Scenario                                             | Behavior                                                  |
| ---------------------------------------------------- | --------------------------------------------------------- |
| First valid charge event                             | Create Patient Charge/Charge Sheet through Charge Intake. |
| Duplicate source reference                           | Return/reuse existing charge; do not create duplicate.    |
| Retry after transient failure before charge creation | Retry with same source reference.                         |
| Retry after successful creation                      | Existing charge reused.                                   |
| Missing mapping                                      | Do not create charge; return configured blocking state.   |
| Invalid service version                              | Do not create charge.                                     |
| Cross-hospital reference                             | Reject.                                                   |

Transaction boundary should cover mapping resolution, duplicate lookup, Charge Intake validation, and Billing Core charge creation where implementation allows.

## 17. Missing Mapping Behavior

Recommended policy: **PENDING CONFIGURATION / BLOCKED FINANCIAL EVENT**.

No Patient Charge should be created when a Radiology Service has no approved Billing mapping.

User-facing behavior:

- Radiology workflow remains clinical.
- Patient Financial Workspace should not show a false charge.
- Billing/Admin should see a configuration-required state.
- UI must not expose UUIDs.

Open governance question: decide exact operational status naming between `PENDING CONFIGURATION`, `BLOCKED`, or `ERROR`.

## 18. Inactive Version Behavior

No charge may be created when the mapped Billing Service Version is:

- inactive
- unapproved
- expired
- superseded without active replacement
- linked to inactive Billing Service
- outside hospital/tenant scope

Existing Charge Intake already rejects unapproved pricing and inactive Billing Service. Expiry and superseded-version behavior must be explicitly validated during implementation planning.

## 19. Hospital/Tenant Isolation

Mapping must be scoped by:

- hospital
- tenant where supported
- source module
- source service
- department where applicable
- Billing configuration ownership

No hospital may resolve another hospital's Radiology mapping, Billing Service Version, or Patient Charge.

## 20. Auditability

Required audit events:

| Event                         | Audit Content                                                            |
| ----------------------------- | ------------------------------------------------------------------------ |
| Mapping created               | `RSV...`, Billing service/version, hospital, actor, timestamp            |
| Mapping approved              | approver, approval timestamp, version                                    |
| Mapping activated/deactivated | status transition, reason, actor                                         |
| Price/version changed         | old/new version, effective dates, actor                                  |
| Charge generation             | `RAD...`, `RSV...`, source reference, charge number, charge sheet number |
| Duplicate reuse               | source reference, existing charge number                                 |
| Failed mapping                | reason, `RAD...`, `RSV...`, hospital, actor                              |
| Charge Intake failure         | error code, source reference, correlation/request ID                     |

## 21. Patient Financial Workspace Boundary

Future workspace display:

| Field              | Display                                                 |
| ------------------ | ------------------------------------------------------- |
| Department         | Radiology                                               |
| Source             | Radiology Order                                         |
| Source Number      | `RAD...`                                                |
| Service            | Radiology service name                                  |
| Service Identifier | `RSV...`                                                |
| Financial Label    | Service Charge                                          |
| Amount             | Billing-owned price snapshot                            |
| Status             | Pending/approved/rejected according to Billing workflow |

Workspace must not create Radiology charges directly or override clinical completion.

## 22. Invoice Boundary

Radiology must not create invoice records.

Approved future flow:

`Radiology Result Approved -> Radiology Charge Event -> Charge Intake -> Patient Charge -> Pending Charge -> Patient Financial Workspace -> Invoice`

Invoice generation remains Billing-owned.

## 23. Billing Configuration Compatibility

Current Billing Configuration can represent Radiology mapping in principle because:

- `ENTERPRISE_FUTURE_CONFIGURATION_TYPES` includes `RADIOLOGY`.
- `resolveEnterpriseBillingMapping` supports `configurationKey`, hospital filtering, status filtering, effective dates, priority, and `serviceVersionId`.
- Existing Consultation and Laboratory automation already use Billing Configuration to resolve service versions.

Required future validation:

- Define Radiology configuration code, for example `RADIOLOGY_SERVICE_MAPPING`.
- Confirm `configurationKey` should be `RSV...`.
- Confirm mapping approval workflow if `BillingConfiguration.status` is insufficient.
- Confirm effective-date collision handling.

## 24. Existing Consultation Automation Reuse Review

| Area                                          | Reuse Classification                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------ |
| Context validation                            | Reusable: hospital and actor required.                                   |
| Billing Configuration lookup                  | Reusable pattern.                                                        |
| Mapping resolver                              | Reusable with Radiology `configurationKey = RSV...`.                     |
| Approved Billing Service Version lookup       | Reusable.                                                                |
| Patient Charge duplicate source lookup        | Reusable.                                                                |
| Charge Intake submission                      | Reusable.                                                                |
| Source reference builder                      | Radiology-specific format required.                                      |
| Appointment confirmed trigger                 | Not reusable. Radiology trigger is Result Approved.                      |
| Doctor/department consultation scope priority | Not directly reusable; Radiology should prefer service-specific mapping. |
| Logging event names                           | Radiology-specific.                                                      |

Recommendation: later extract a shared Department Charge Automation base pattern only after Radiology implementation proves the second concrete department adapter.

## 25. Shared Department Charge Pattern

Shared pattern for Radiology, Laboratory, Appointment, future Pharmacy, IPD, Procedure, OT, Nursing:

1. Department workflow reaches approved completion trigger.
2. Department adapter validates clinical source and source business identifier.
3. Adapter builds deterministic source reference.
4. Adapter resolves Billing-owned mapping.
5. Adapter checks duplicate Patient Charge by hospital/source reference.
6. Adapter submits Department Charge Event to Charge Intake.
7. Charge Intake validates approved Billing Service Version and pricing snapshot.
8. Billing Core creates/reuses financial charge.

Do not duplicate pricing logic in department modules.

## 26. UI Design

Future Radiology UI states:

| State                   | UI Behavior                                                            |
| ----------------------- | ---------------------------------------------------------------------- |
| Price loading           | Show `Loading service charge...` in service summary.                   |
| Mapping available       | Show `Service Charge ₹X,XXX` with Billing-owned price source.          |
| Missing mapping         | Show `Service charge pending billing configuration`.                   |
| Inactive price/version  | Show `Service charge unavailable - billing configuration inactive`.    |
| Price unavailable       | Show `Service charge unavailable`.                                     |
| Charge created          | Show Patient Charge/Charge Sheet business identifier where applicable. |
| Duplicate/reused charge | Show existing charge reference, not a new duplicate.                   |

UI must remain read-only for price; Radiology staff must not edit Billing price.

## 27. Error States

| Error                       | User-Facing Behavior                                               |
| --------------------------- | ------------------------------------------------------------------ |
| No Billing Mapping          | `Service charge pending billing configuration.`                    |
| No Approved Service Version | `Approved billing service version is required.`                    |
| No Active Price             | `Active approved price is unavailable.`                            |
| Expired Price               | `Configured service charge has expired.`                           |
| Inactive Service            | `Radiology service is inactive.`                                   |
| Cross-Hospital Mapping      | `Service charge configuration is not available for this hospital.` |
| Invalid Service             | `Radiology service is unavailable.`                                |
| Duplicate Financial Event   | Show existing charge reference; do not create duplicate.           |
| Charge Intake Failure       | `Unable to create service charge. Billing review required.`        |

No error should expose UUIDs, stack traces, or internal table names.

## 28. Security

Security design:

- Radiology clinical users may view service charge preview if authorized by future price visibility rules.
- Billing users manage mappings and financial price/version approval.
- Mapping write access must be Billing/Admin governed, not ordinary Radiology order-entry permission.
- Charge event execution must use authenticated actor context.
- Hospital context is mandatory.
- Tenant context must be preserved where supported.
- Audit access must be restricted to authorized users.
- No RBAC changes are authorized by this design sprint.

## 29. Traceability

Required traceability chain:

```mermaid
flowchart TD
  A["Patient PAT"] --> B["Radiology Order RAD"]
  B --> C["Radiology Service RSV"]
  C --> D["Billing Mapping"]
  D --> E["Billing Service Version"]
  E --> F["Price Snapshot"]
  F --> G["Department Charge Event"]
  G --> H["Patient Charge CHG"]
  H --> I["Invoice INV"]
  I --> J["Payment PAY"]
  J --> K["Receipt REC"]
  K --> L["Ledger LED"]
```

Every financial record must retain enough source reference to trace back to the Radiology Order and Radiology Service.

## 30. Architecture Decision Table

| Decision                          | Proposed Standard                                                                    | Status                                             |
| --------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Radiology owns price?             | No                                                                                   | Approved                                           |
| Billing owns price?               | Yes                                                                                  | Approved                                           |
| Order financial label             | Service Charge                                                                       | Proposed                                           |
| Consultation Fee in Radiology     | No                                                                                   | Proposed                                           |
| Billing mapping owner             | Billing                                                                              | Proposed                                           |
| Price resolution point            | Preview may occur at order creation; snapshot at charge intake after result approval | Proposed                                           |
| Financial trigger                 | Result Approved                                                                      | Approved by Enterprise Clinical Master Standard    |
| Source reference                  | `{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`                                          | Proposed                                           |
| Missing mapping behavior          | Pending Configuration / Blocked financial event                                      | Governance                                         |
| Price snapshot timing             | Charge Intake / Patient Charge creation                                              | Proposed                                           |
| Mapping storage                   | Reuse Billing Configuration if sufficient                                            | Proposed                                           |
| Dedicated Radiology mapping table | Not required by current evidence                                                     | Future governance if reporting/history requires it |

## 31. Open Governance Questions

1. Exact missing mapping status label: `PENDING CONFIGURATION`, `BLOCKED`, or `ERROR`.
2. Whether price preview at order creation is mandatory or optional.
3. Whether final snapshot always uses result-approval date or Charge Intake execution date.
4. How overlapping effective Billing Service Versions are prevented or resolved.
5. Whether `BillingConfiguration.status` is enough for approval, or whether mapping approval needs a dedicated lifecycle.
6. Whether tax is resolved at price preview or only at final charge snapshot.
7. Whether discount rule eligibility is applied at Patient Charge creation or later invoice review.
8. Whether future insurance/corporate/package pricing requires a separate pricing resolver.
9. Whether Radiology service-to-billing mapping should remain JSON configuration or move to a dedicated table.

## 32. Future Implementation Plan

| Phase  | Objective                                                               |
| ------ | ----------------------------------------------------------------------- |
| 8.3C.1 | Radiology Billing Mapping Foundation design freeze / contract planning. |
| 8.3C.2 | Radiology mapping read contract and configuration resolution.           |
| 8.3C.3 | Radiology Service Charge preview UI design/implementation.              |
| 8.3C.4 | Radiology Charge Adapter implementation.                                |
| 8.3C.5 | Radiology Charge Intake integration.                                    |
| 8.3C.6 | Radiology financial end-to-end validation.                              |
| 8.3C.7 | Patient Financial Workspace Radiology charge display validation.        |
| 8.3C.8 | Invoice traceability validation.                                        |

## 33. Risks

| Risk                                    | Severity | Mitigation                                                  |
| --------------------------------------- | -------- | ----------------------------------------------------------- |
| Radiology accidentally owns price       | High     | Enforce Billing-owned mapping and price.                    |
| Charge generated before result approval | High     | Trigger only on `RESULT_APPROVED`.                          |
| Missing mapping silently skips charge   | High     | Define governed blocked/pending state.                      |
| Duplicate charge for same order item    | High     | Use deterministic hospital-scoped source reference.         |
| Overlapping price versions              | Medium   | Freeze price version selection rules before implementation. |
| JSON mapping becomes hard to audit      | Medium   | Consider dedicated table in future if governance requires.  |
| UUID leaks in mapping UI                | Medium   | Use business identifier display policy.                     |
| Consultation fee reused for Radiology   | High     | Use Service Charge label and Radiology mapping.             |

## 34. Migration Considerations

- Existing Radiology Service Master records remain clinical source records.
- Existing Radiology Orders remain valid clinical records.
- Legacy Radiology Test references remain backward compatible only.
- No historical charges should be backfilled without separate migration governance.
- Existing Billing Configuration can be reused if mapping value structure is formally frozen.
- Existing Laboratory pattern should guide but not dictate Radiology implementation.
- Patient Financial Workspace should display Radiology charges only after Charge Intake creates Patient Charges.

## 35. Final Recommendation

Proceed to the next governed implementation planning phase only after open governance questions are resolved or explicitly accepted.

Recommended next activity:

`SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_FOUNDATION_v1.0`

Final decision:

🟡 DESIGN APPROVED WITH OPEN GOVERNANCE QUESTIONS

This document does not authorize implementation, database changes, seed data, Billing Configuration rows, Billing Service rows, pricing rows, Charge Intake changes, PatientCharge changes, Invoice changes, Payment changes, Receipt changes, Refund changes, Ledger changes, or Radiology Charge Adapter implementation.
