# SPRINT8_3C_0A Radiology Billing Mapping Governance Decision

## 1. Executive Summary

This document converts the open governance questions from `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md` into formal architecture decisions for Radiology Service -> Billing Mapping.

This is a governance-only decision artifact. No backend source, frontend source, Prisma schema, database data, migrations, BillingConfiguration rows, Billing Service rows, Billing Service Version rows, pricing rows, Charge Intake behavior, PatientCharge behavior, ChargeSheet behavior, Invoice, Payment, Receipt, Refund, Ledger, Radiology Charge Adapter, Radiology Order workflow, or Service Charge UI was modified.

Several decisions are now approved because current implementation and enterprise standards provide enough evidence. Some decisions remain proposed or open because the current repository does not yet contain a complete Radiology mapping contract, mapping persistence lifecycle, price-preview API, or explicit overlap governance for Billing Service Versions.

Final decision: 🟡 GOVERNANCE PARTIALLY APPROVED - IMPLEMENTATION BLOCKED BY OPEN DECISIONS

## 2. Source Artifacts

| Artifact / Source                                                              | Purpose                                                                                                                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`                                  | Primary standard for clinical ownership, financial ownership, Charge Intake boundary, and Radiology Result Approved trigger.                            |
| `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`                     | Financial mapping design and open governance questions.                                                                                                 |
| `backend/prisma/schema.prisma`                                                 | Evidence for `BillingSourceModule.RADIOLOGY`, Billing Service, Billing Service Version, Billing Configuration, Charge Sheet, and Patient Charge models. |
| `backend/src/modules/billing/charge-intake.service.ts`                         | Evidence for Billing-owned Charge Intake validation and price/tax/discount snapshot construction.                                                       |
| `backend/src/modules/billing/charge-intake.types.ts`                           | Evidence for Department Charge Event contract shape.                                                                                                    |
| `backend/src/modules/billing/charge-intake.validators.ts`                      | Evidence for supported source module and basic event validation.                                                                                        |
| `backend/src/modules/billing/billing-configuration-mapping.ts`                 | Evidence for existing JSON mapping resolver behavior.                                                                                                   |
| `backend/src/modules/appointments/appointments-consultation-charge.service.ts` | Evidence for appointment charge automation pattern.                                                                                                     |
| `backend/src/modules/laboratory/laboratory-charge.service.ts`                  | Evidence for department charge automation using mapping -> approved service version -> Charge Intake.                                                   |
| `backend/src/modules/billing/charge-intake.adapters.ts`                        | Evidence that Radiology adapter exists only as unsupported placeholder.                                                                                 |
| `backend/src/modules/radiology/*`                                              | Evidence for Radiology Service Master, Radiology Order, lifecycle, result entry, approval, and business identifiers.                                    |

## 3. Current Evidence

| Evidence Area              | Finding                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Billing Source Module      | Prisma enum includes `RADIOLOGY`.                                                                                                                                                     |
| Billing Service            | Existing model includes hospital, service code, service name, category, status, and versions.                                                                                         |
| Billing Service Version    | Existing model includes version number, effective dates, price, unit, approval status, tax, and discount rule.                                                                        |
| Billing Configuration      | Existing model includes status, effective dates, configuration code/category/value, hospital scope, and version.                                                                      |
| Configuration statuses     | Existing enum includes `DRAFT`, `APPROVED`, `ACTIVE`, `SUPERSEDED`, `RETIRED`.                                                                                                        |
| Billing approval statuses  | Existing enum includes `DRAFT`, `PENDING`, `APPROVED`, `REJECTED`, `EXPIRED`, `SUPERSEDED`.                                                                                           |
| Mapping resolver           | Supports JSON mappings, active status, effective dates, priority, exact configuration key, doctor/department/hospital scopes.                                                         |
| Service version lookup     | Existing appointment/lab repository methods require approved service version, active billing service, hospital scope, effective start, and non-expired date.                          |
| Charge Intake              | Requires hospital and actor context, active PFA, patient, department if supplied, approved service version, active billing service, valid price snapshot.                             |
| Charge snapshot            | Existing Charge Intake builds service snapshot with service code/name/category, version, unit price, tax, and discount rule.                                                          |
| Idempotency pattern        | Appointment and Laboratory check existing PatientCharge by hospital and sourceReference before creation. PatientCharge has unique hospital/source module/source reference constraint. |
| Radiology workflow         | Supports `ORDERED`, `SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `RESULT_PENDING`, `RESULT_APPROVED`.                                                                                     |
| Radiology trigger standard | Enterprise Clinical Master Standard defines Radiology financial trigger as Result Approved.                                                                                           |
| Radiology adapter          | Placeholder exists but is unsupported; no financial implementation exists yet.                                                                                                        |

## 4. Governance Decision Matrix

| #   | Decision                                                                                                           | Status      |
| --- | ------------------------------------------------------------------------------------------------------------------ | ----------- |
| 1   | Missing Billing Mapping -> `PENDING_CONFIGURATION`                                                                 | 🟢 APPROVED |
| 2   | Price preview at order creation is optional                                                                        | 🟡 PROPOSED |
| 3   | Final price snapshot created at Charge Intake execution after Result Approved                                      | 🟢 APPROVED |
| 4   | Multiple effective Billing Service Versions require explicit selected version; overlap prevention remains open     | 🔴 OPEN     |
| 5   | Existing BillingConfiguration lifecycle is sufficient for initial mapping; dedicated lifecycle may be needed later | 🟡 PROPOSED |
| 6   | Tax snapshot resolved by Billing at Charge Intake                                                                  | 🟢 APPROVED |
| 7   | Discount rule captured by Billing at Charge Intake; final discount application remains Billing-owned               | 🟡 PROPOSED |
| 8   | Future insurance/package/corporate pricing must be Billing extension, not Radiology logic                          | 🟢 APPROVED |
| 9   | Hybrid mapping storage: start with BillingConfiguration JSON, migrate to dedicated table if thresholds are met     | 🟡 PROPOSED |
| 10  | Financial trigger is `RESULT_APPROVED`                                                                             | 🟢 APPROVED |
| 11  | Source reference `{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`                                                       | 🟢 APPROVED |
| 12  | UI terminology is `Service Charge`; consultation fee forbidden in Radiology                                        | 🟢 APPROVED |
| 13  | Price visibility requires governed permission decision                                                             | 🔴 OPEN     |
| 14  | Missing/expired price shows unavailable/configuration-required state; no zero/default price                        | 🟢 APPROVED |
| 15  | Financial failure must not roll back clinical result approval                                                      | 🟢 APPROVED |
| 16  | Retry/idempotency uses stable source reference                                                                     | 🟢 APPROVED |
| 17  | Price changes after order creation apply only until charge snapshot exists                                         | 🟡 PROPOSED |
| 18  | Historical Patient Charges remain immutable snapshots                                                              | 🟢 APPROVED |
| 19  | Legacy Radiology Test references are historical compatibility/deprecated for new work                              | 🟢 APPROVED |
| 20  | Approval ownership matrix                                                                                          | 🟡 PROPOSED |
| 21  | Final enterprise flow through Charge Intake only                                                                   | 🟢 APPROVED |

## 5. Missing Mapping Decision

Status: 🟢 APPROVED

Decision: canonical missing mapping state is `PENDING_CONFIGURATION`.

Current evidence:

- Existing consultation and laboratory automations throw business-rule failures when active mappings are absent.
- Charge Intake requires a service version and cannot create a Patient Charge without one.
- Enterprise standard prohibits silent direct billing or default pricing from clinical modules.

Why:

`PENDING_CONFIGURATION` is more precise than generic `BLOCKED` or `ERROR`. It indicates the clinical event is complete, but financial configuration is missing.

Consequences:

- Radiology result approval remains clinically valid.
- No Patient Charge is created.
- No payable fake charge is shown.
- Billing/Admin must complete mapping before charge generation can be retried.

Implementation implications:

- Future Radiology adapter must return or persist a financially pending/configuration-required state without corrupting Radiology workflow.
- Future UI must display `Service charge pending billing configuration`.

## 6. Price Preview Decision

Status: 🟡 PROPOSED

Decision: price preview at Radiology Order creation is optional.

Current evidence:

- Billing Service Version contains price, tax, discount, effective dates, and approval status.
- Current Radiology Order creation does not depend on Billing mapping.
- No existing Radiology price-preview API exists.

Why proposed:

Optional preview improves operator visibility but must not block clinical order creation or become the immutable financial snapshot.

Consequence:

- If approved mapping exists, UI may display `Service Charge`.
- If mapping is unavailable, UI shows configuration-required/unavailable state.
- Clinical order creation proceeds independently.

Must be confirmed before implementation:

- Whether Radiology users are allowed to see price previews.
- Whether price-preview API is part of mapping foundation or later UI sprint.

## 7. Price Snapshot Decision

Status: 🟢 APPROVED

Decision: final immutable financial price snapshot is created by Billing at Charge Intake execution after Radiology result approval.

Current evidence:

- Charge Intake builds `FinancialChargeServiceSnapshot`.
- Billing Core/Patient Charge stores service snapshot and amount.
- Enterprise standard sets Radiology financial eligibility after Result Approved.

Why:

This preserves Billing ownership and prevents Radiology from freezing financial prices.

Consequences:

- Order-time price previews are informational only.
- Patient Charge snapshot is immutable after creation.
- Radiology does not own price snapshots.

Implementation implications:

- Radiology adapter passes mapped service version to Charge Intake.
- Charge Intake/Billing Core owns snapshot persistence.

## 8. Version Overlap Decision

Status: 🔴 OPEN

Decision: no final enterprise rule is fully supported by current implementation for multiple overlapping effective Billing Service Versions when mappings do not explicitly point to one selected version.

Current evidence:

- Billing Service Version has effective dates and approval status.
- Existing mapping resolver returns an explicit `serviceVersionId`.
- Existing repository lookup validates that the selected service version is approved, effective, non-expired, and belongs to an active hospital-scoped Billing Service.
- Current evidence does not show a unique constraint or complete governance rule preventing overlapping approved versions for the same Billing Service.

Why evidence is insufficient:

The implementation validates a selected version but does not prove an enterprise-wide overlap prevention rule.

Who should decide:

Billing Architecture Board and Finance Governance.

Implementation blocked:

- Any automatic version selection without explicit mapping.
- Any mapping UI that allows ambiguous effective version windows.

Safest recommendation:

Mapping must explicitly select one approved Billing Service Version. Overlapping approved effective versions for the same Billing Service should be prohibited by future governance or validation.

## 9. BillingConfiguration Lifecycle Decision

Status: 🟡 PROPOSED

Decision: existing `BillingConfiguration.status` is sufficient for initial Radiology mapping foundation, but a dedicated mapping approval lifecycle may be required if mapping audit/reporting requirements expand.

Current evidence:

- `ConfigurationStatus` includes `DRAFT`, `APPROVED`, `ACTIVE`, `SUPERSEDED`, `RETIRED`.
- Existing repositories only consume `ACTIVE` configurations with effective dates.
- No `REJECTED` status or dedicated mapping approval actor fields are present in the current model.

Why proposed:

Existing status supports draft/approved/active/superseded/retired states, enough for initial configuration use. It is not a full approval workflow record by itself.

Consequences:

- Initial implementation can reuse active BillingConfiguration.
- Rejection, approval notes, approver metadata, and dedicated mapping audit may need future enhancement.

Must be confirmed before implementation:

- Whether Finance requires explicit mapping approval records beyond BillingConfiguration status.

## 10. Tax Decision

Status: 🟢 APPROVED

Decision: final tax snapshot is resolved by Billing at Charge Intake / Patient Charge creation.

Current evidence:

- Billing Service Version can reference tax.
- Charge Intake builds tax snapshot from the service version.
- Radiology has no tax calculation responsibility.

Consequences:

- Price preview may show tax only if Billing exposes it.
- Radiology must not calculate tax.
- Patient Charge snapshot carries Billing-resolved tax data.

## 11. Discount Decision

Status: 🟡 PROPOSED

Decision: discount rule reference is captured by Billing at Charge Intake, while final discount application remains Billing-owned and may occur during Patient Financial Workspace or Invoice processing depending on existing Billing policy.

Current evidence:

- Billing Service Version can reference `discountRule`.
- Charge Intake snapshots `discountRule` metadata.
- Current evidence does not prove actual discount amount calculation at Charge Intake.

Why proposed:

This matches current snapshot behavior without inventing discount calculation.

Must be confirmed before implementation:

- Whether discount amount is applied at Patient Charge, Charge Review, or Invoice.

## 12. Future Pricing Context Decision

Status: 🟢 APPROVED

Decision: future insurance, package, corporate, contract, membership, and negotiated pricing must be handled as Billing-owned context-aware pricing extensions.

Current evidence:

- Enterprise standard assigns financial mapping and pricing to Billing.
- Radiology Service Master is clinical.

Consequences:

- Radiology must not contain insurance/corporate/package price logic.
- Billing pricing resolver may evolve to include patient/payment context.
- Radiology charge event remains source facts plus mapped Billing service version or mapping reference.

## 13. Mapping Storage Decision

Status: 🟡 PROPOSED

Decision: use a hybrid strategy. Start with existing `BillingConfiguration.configurationValue` JSON for initial Radiology mapping if it satisfies contract needs; migrate to a dedicated mapping table when governance thresholds are met.

Current evidence:

- Existing configuration JSON already supports mappings.
- Consultation and Laboratory use Billing Configuration.
- A dedicated Radiology mapping table does not exist.

Why proposed:

JSON reuse avoids unnecessary schema changes now, but has limits for reporting, row-level approval, uniqueness, and auditability.

Migration threshold:

- Need for mapping search/reporting by `RSV...`.
- Need for row-level approval/rejection.
- Need for uniqueness constraints across hospital/source service/effective dates.
- Need for detailed audit history.
- Need for high-volume finance operations.

Must be confirmed before implementation:

- Whether initial 8.3C.1 may use JSON configuration or must plan a dedicated table first.

## 14. Financial Trigger Decision

Status: 🟢 APPROVED

Decision: Radiology financial trigger is `RESULT_APPROVED`.

Current evidence:

- Enterprise Clinical Master Standard defines Radiology financial trigger as Result Approved.
- Current lifecycle supports `ORDERED`, `SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `RESULT_PENDING`, and `RESULT_APPROVED`.
- Result approval is the first clinically approved completion state.

Rejected triggers:

- `ORDERED`
- `SCHEDULED`
- `IN_PROGRESS`
- `COMPLETED`
- `RESULT_PENDING`

Implementation implications:

- Radiology adapter must not create Patient Charges before result approval.

## 15. Source Reference Decision

Status: 🟢 APPROVED

Decision: deterministic source reference is:

`{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`

Example:

`RAD2026000010:ITEM:1:RAD`

Current evidence:

- Existing Laboratory source reference pattern is `{LAB_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:LAB`.
- PatientCharge uniqueness includes hospital/source module/source reference.
- Source reference max length is compatible with this format.

Why:

It is deterministic, idempotent, hospital-scoped with PatientCharge uniqueness, traceable, unique per order item, and retry safe.

## 16. Service Charge Terminology Decision

Status: 🟢 APPROVED

Decision: Radiology UI terminology must be `Service Charge`.

Forbidden Radiology financial labels:

- Consultation Fee
- OPD Consultation Fee
- Doctor Consultation Fee

Required example:

```text
Radiology Service
MRI Brain

Service Charge
₹2,500
```

The amount is Billing-owned and read-only for Radiology users.

## 17. Price Visibility Decision

Status: 🔴 OPEN

Decision: price visibility requires a dedicated permission/product decision before implementation.

Current evidence:

- Current RBAC has Radiology and Billing permissions but no explicit Radiology service-charge preview permission.
- The design requires price visibility review for Radiology staff, Doctors, Billing users, Admin, Patient, and patient portal.

Why evidence is insufficient:

Existing implementation does not define who may view Radiology service charge previews.

Who should decide:

Product Owner, Finance Governance, Security Architect, and RBAC Governance.

Implementation blocked:

- Any Service Charge preview UI visible to non-Billing users.

Safest recommendation:

Billing/Admin users may view and manage prices. Radiology staff may see preview only if an explicit permission or role policy is approved.

## 18. Missing Price Decision

Status: 🟢 APPROVED

Decision: missing/unapproved/inactive/expired price must show unavailable/configuration-required behavior. Silent zero pricing is prohibited.

Current evidence:

- Charge Intake rejects invalid price snapshot, unapproved pricing, and inactive Billing Service.
- Existing service version lookup checks approval/effective date in Appointment and Laboratory repositories.

Approved user-facing states:

- `Service Charge Unavailable`
- `Billing Configuration Required`
- `Approved billing service version is required`

Forbidden:

- default zero price
- unrelated fallback Billing Service
- hidden fake payable charge

## 19. Clinical vs Financial Failure Decision

Status: 🟢 APPROVED

Decision: financial charge creation failure must not roll back Radiology clinical completion/result approval.

Current evidence:

- Enterprise standard separates clinical completion from financial processing.
- Missing mapping should become `PENDING_CONFIGURATION`, not clinical failure.

Consequences:

- Clinical result remains approved.
- Financial event can be retried.
- Billing failure must not corrupt or remove clinical result data.

Implementation implications:

- Radiology adapter failures must be observable and retryable.
- Patient Financial Workspace must not show a payable charge until Charge Intake succeeds.

## 20. Retry/Idempotency Decision

Status: 🟢 APPROVED

Decision:

| Scenario                        | Result                                              |
| ------------------------------- | --------------------------------------------------- |
| First valid attempt             | `created`                                           |
| Duplicate attempt               | `existing`                                          |
| Missing mapping                 | `pending_configuration`                             |
| Transient Charge Intake failure | retryable                                           |
| Permanent validation failure    | non-retryable until configuration/data is corrected |

The source reference remains unchanged across retries.

Current evidence:

- Appointment and Laboratory implementations reuse existing PatientCharge by sourceReference.
- PatientCharge unique constraint protects hospital/source module/source reference uniqueness.

## 21. Price Change Decision

Status: 🟡 PROPOSED

Decision: if price changes after Radiology order creation but before Patient Charge creation, the price effective at Charge Intake execution applies. Once Patient Charge exists, its snapshot remains immutable.

Current evidence:

- Final snapshot is created by Charge Intake/Billing Core.
- Radiology order has no governed financial snapshot.
- Service version lookup validates effective dates at lookup time.

Why proposed:

This follows existing Billing ownership and avoids stale Radiology-owned prices.

Must be confirmed before implementation:

- Whether effective date should be result approval timestamp or actual Charge Intake execution timestamp.

## 22. Historical Charge Decision

Status: 🟢 APPROVED

Decision: historical Patient Charges are immutable financial snapshots and are not retroactively changed by Radiology Service changes, Billing mapping changes, Billing Service Version changes, or price changes.

Current evidence:

- PatientCharge stores `serviceSnapshot` and amount.
- Enterprise financial architecture treats charges as auditable snapshots.

Consequences:

- New charges use new governed configuration.
- Existing charges remain traceable and stable.

## 23. Migration Decision

Status: 🟢 APPROVED

Decision:

| Item                             | Status                                         |
| -------------------------------- | ---------------------------------------------- |
| Existing Radiology Orders        | Valid clinical records.                        |
| Legacy `radiologyTestId`         | Historical compatibility only.                 |
| New Radiology order-entry source | Radiology Service Master using `RSV...`.       |
| Existing Billing Configuration   | Reusable if mapping format is frozen.          |
| Historical financial backfill    | Not authorized.                                |
| Existing Laboratory pattern      | Reference pattern, not a Radiology substitute. |

Implementation implications:

- No historical backfill may occur without separate migration governance.
- Legacy Radiology Test must not become the new mapping source.

## 24. Approval Matrix

Status: 🟡 PROPOSED

| Action                                  | Proposed Owner                                                           |
| --------------------------------------- | ------------------------------------------------------------------------ |
| Create Radiology Service                | Radiology Admin                                                          |
| Modify Radiology Service                | Radiology Admin                                                          |
| Deactivate/Reactivate Radiology Service | Radiology Admin / Main Admin according to existing Radiology permissions |
| Create Billing Mapping                  | Billing Admin                                                            |
| Approve Billing Mapping                 | Main Admin / Finance Governance                                          |
| Activate Billing Service Version        | Billing Admin / Finance                                                  |
| Change Price                            | Billing Admin / Finance                                                  |
| Approve Price                           | Finance / Main Admin                                                     |
| Trigger automatic financial charge      | System after `RESULT_APPROVED`                                           |
| Retry failed financial charge           | Billing Admin / authorized financial operations user                     |
| View financial amount                   | Open permission decision                                                 |
| Review financial failure                | Billing Admin / Finance / System Admin                                   |

Why proposed:

Current ownership principles support the boundary, but final RBAC permission names are not frozen.

Must be confirmed before implementation:

- Exact permission names and roles for mapping management, price visibility, retry, and failure review.

## 25. Final Enterprise Flow

Status: 🟢 APPROVED

Frozen flow:

```mermaid
flowchart TD
  A["Radiology Service RSV"] --> B["Billing Mapping"]
  B --> C["Approved Billing Service Version"]
  C --> D["Optional Price Preview"]
  D --> E["Radiology Order RAD"]
  E --> F["Clinical Workflow"]
  F --> G["RESULT_APPROVED"]
  G --> H["Radiology Department Charge Event"]
  H --> I["Charge Intake"]
  I --> J["Patient Charge"]
  J --> K["Patient Financial Workspace"]
  K --> L["Invoice"]
  L --> M["Payment"]
  M --> N["Receipt"]
  N --> O["Ledger"]
```

Radiology must not bypass Charge Intake.

## 26. Implementation Constraints

Implementation may proceed only within the approved governance baseline and must not:

- create Radiology-owned price logic
- create charges before `RESULT_APPROVED`
- use UUIDs as visible business references
- silently default missing prices to zero
- reuse consultation fee configuration as Radiology service charge
- create invoices directly from Radiology
- bypass Charge Intake
- backfill historical charges without migration governance
- expose price preview before price visibility governance is resolved

Recommended future sequence:

1. `SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_FOUNDATION_v1.0`
2. `SPRINT8_3C_2_RADIOLOGY_BILLING_MAPPING_RESOLUTION_v1.0`
3. `SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_v1.0`
4. `SPRINT8_3C_4_RADIOLOGY_CHARGE_ADAPTER_IMPLEMENTATION_v1.0`
5. `SPRINT8_3C_5_RADIOLOGY_CHARGE_INTAKE_INTEGRATION_v1.0`
6. `SPRINT8_3C_6_RADIOLOGY_FINANCIAL_E2E_VALIDATION_v1.0`

## 27. Remaining Open Questions

| Question                                                                                         | Owner                                     | Blocks                                                                   |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------ |
| How are overlapping effective Billing Service Versions prohibited or resolved?                   | Billing Architecture / Finance Governance | Automatic version selection and mapping approval validation.             |
| Which roles/permissions may view Service Charge previews?                                        | Product / Security / Finance Governance   | Service Charge UI for Radiology users.                                   |
| Is price effective date based on Result Approved timestamp or Charge Intake execution timestamp? | Finance Governance                        | Price change edge-case implementation.                                   |
| Does initial implementation use BillingConfiguration JSON or require dedicated table first?      | Architecture / Finance Governance         | Mapping persistence implementation if reporting/audit needs exceed JSON. |
| Where is final discount amount applied if not at Charge Intake?                                  | Billing Product / Finance Governance      | Discount calculation implementation.                                     |

## 28. Risks

| Risk                                                            | Severity | Governance Response                                              |
| --------------------------------------------------------------- | -------- | ---------------------------------------------------------------- |
| Implementing Service Charge UI before price visibility approval | High     | Block UI exposure until permission decision.                     |
| Overlapping price versions causing ambiguous charges            | High     | Require explicit selected version and future overlap governance. |
| Missing mapping silently skipping billing                       | High     | Use approved `PENDING_CONFIGURATION` state.                      |
| Financial failure rolling back result approval                  | High     | Keep clinical and financial failure boundaries separate.         |
| Radiology calculating tax/discount                              | High     | Billing owns tax/discount.                                       |
| JSON mapping becoming unreportable                              | Medium   | Define migration threshold for dedicated table.                  |
| Historical charge mutation                                      | High     | Immutable snapshot decision approved.                            |

## 29. Final Recommendation

Governance decisions are partially approved. Implementation of foundational mapping may begin only for decisions marked 🟢 APPROVED or 🟡 PROPOSED where the implementation plan explicitly contains the required confirmation gates.

Implementation remains blocked for:

- price visibility UI exposure
- automatic handling of overlapping Billing Service Versions
- final effective-date rule for price changes
- discount amount application behavior

Final decision:

🟡 GOVERNANCE PARTIALLY APPROVED - IMPLEMENTATION BLOCKED BY OPEN DECISIONS

Recommended next activity:

`SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_FOUNDATION_v1.0`

This report does not authorize source code changes, database changes, migrations, seed data, BillingConfiguration data creation, Billing Service data creation, pricing data creation, Charge Intake changes, PatientCharge changes, ChargeSheet changes, Invoice, Payment, Receipt, Refund, Ledger, Radiology Charge Adapter implementation, Radiology Order workflow changes, or Service Charge UI implementation.
