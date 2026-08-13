# SPRINT8_3C_0B Radiology Billing Mapping Open Decision Closure

## 1. Executive Summary

This document formally closes the remaining governance questions from `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md` for Radiology Service to Billing Mapping.

This is a governance-only closure artifact. No backend source, frontend source, Prisma schema, database data, migration, API, DTO, Billing Configuration row, Billing Service row, Charge Intake behavior, Radiology workflow, Charge Adapter implementation, or UI was modified.

The review confirms that the current HMS architecture supports Radiology financial mapping through the established enterprise pattern:

Radiology Service Master -> Radiology Order -> Result Approved -> Radiology Charge Event -> Charge Intake -> Patient Charge -> Patient Financial Workspace -> Invoice.

The remaining decisions are closed with implementation constraints. The closure preserves the enterprise standard that Radiology owns clinical workflow and Billing owns pricing, mapping, tax, discount policy, charge intake, invoice, payment, receipt, refund, settlement, and ledger.

Final governance decision: 🟡 GOVERNANCE CLOSED WITH NON-BLOCKING OBSERVATIONS – READY FOR SPRINT8_3C_1

## 2. Previous Governance Status

`SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md` reached partial approval and blocked implementation until the following items were closed:

| Previous Item                                        | Previous Status | Closure Status |
| ---------------------------------------------------- | --------------- | -------------- |
| Billing Service Version overlap                      | 🔴 OPEN         | 🟢 APPROVED    |
| Service Charge price visibility                      | 🔴 OPEN         | 🟢 APPROVED    |
| Price-change effective timestamp                     | 🟡 PROPOSED     | 🟢 APPROVED    |
| Discount application point                           | 🟡 PROPOSED     | 🟢 APPROVED    |
| BillingConfiguration JSON vs dedicated mapping table | 🟡 PROPOSED     | 🟢 APPROVED    |
| Approval / ownership matrix                          | 🟡 PROPOSED     | 🟢 APPROVED    |

## 3. Current Evidence

| Evidence Area                  | Finding                                                                                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Enterprise clinical standard   | Clinical departments own clinical workflow; Billing owns financial mapping, pricing, tax, discount, invoice, payment, receipt, refund, settlement, and ledger.     |
| Radiology trigger              | Enterprise standard defines Radiology financial eligibility at Result Approved.                                                                                    |
| Billing source module          | `BillingSourceModule.RADIOLOGY` exists in Prisma.                                                                                                                  |
| Billing configuration resolver | Existing resolver supports active mappings, effective dates, priority, exact configuration keys, and doctor/department/hospital scopes.                            |
| Billing service version        | Existing model supports price, unit, effective dates, approval status, tax, discount rule, and service relationship.                                               |
| Charge Intake                  | Existing service validates patient, active PFA, department, approved pricing snapshot, active billing service, and builds immutable service/tax/discount metadata. |
| Idempotency                    | PatientCharge has unique hospital/source module/source reference protection. Existing appointment and laboratory flows already use stable source references.       |
| Radiology adapter              | Adapter placeholder exists but remains unsupported; implementation is not yet active.                                                                              |

## 4. Decision Closure Matrix

| #   | Decision                                           | Final Status | Governance Closure                                                                                                                          |
| --- | -------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Missing Billing Mapping -> `PENDING_CONFIGURATION` | 🟢 APPROVED  | Preserved from prior decision.                                                                                                              |
| 2   | Price preview at order creation                    | 🟢 APPROVED  | Allowed as optional read-only Service Charge preview when authorized; not required for clinical order creation.                             |
| 3   | Final price snapshot                               | 🟢 APPROVED  | Billing creates immutable snapshot at Charge Intake after Result Approved.                                                                  |
| 4   | Billing Service Version overlap                    | 🟢 APPROVED  | Mapping must explicitly select one approved effective Billing Service Version; ambiguous overlap must be rejected by governance validation. |
| 5   | BillingConfiguration lifecycle                     | 🟢 APPROVED  | JSON configuration is approved for initial mapping; dedicated table is future governance trigger, not Sprint8_3C_1 prerequisite.            |
| 6   | Tax snapshot                                       | 🟢 APPROVED  | Billing resolves tax at Charge Intake.                                                                                                      |
| 7   | Discount application                               | 🟢 APPROVED  | Radiology never calculates discount; Billing owns discount rule snapshot and final discount policy.                                         |
| 8   | Future payer/package pricing                       | 🟢 APPROVED  | Future Billing-owned extension only.                                                                                                        |
| 9   | Mapping storage                                    | 🟢 APPROVED  | Start with BillingConfiguration JSON; migrate only if reporting/audit/scale thresholds require it.                                          |
| 10  | Financial trigger                                  | 🟢 APPROVED  | Result Approved.                                                                                                                            |
| 11  | Source reference                                   | 🟢 APPROVED  | `{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`.                                                                                                |
| 12  | UI terminology                                     | 🟢 APPROVED  | Use Service Charge; do not use consultation fee in Radiology.                                                                               |
| 13  | Price visibility                                   | 🟢 APPROVED  | Governed by Billing/Radiology role rules below.                                                                                             |
| 14  | Missing/expired price behavior                     | 🟢 APPROVED  | No zero/default price; show unavailable/configuration-required.                                                                             |
| 15  | Clinical rollback behavior                         | 🟢 APPROVED  | Financial failure must not roll back clinical result approval.                                                                              |
| 16  | Retry/idempotency                                  | 🟢 APPROVED  | Stable source reference prevents duplicate Patient Charges.                                                                                 |
| 17  | Price-change timestamp                             | 🟢 APPROVED  | Result Approved timestamp is the pricing eligibility timestamp; Charge Intake timestamp is the snapshot persistence timestamp.              |
| 18  | Historical charge immutability                     | 🟢 APPROVED  | Patient Charge snapshot remains immutable.                                                                                                  |
| 19  | Legacy Radiology Test                              | 🟢 APPROVED  | Historical compatibility only; new mapping uses Radiology Service Master.                                                                   |
| 20  | Approval ownership                                 | 🟢 APPROVED  | Matrix approved in this report.                                                                                                             |
| 21  | Charge Intake boundary                             | 🟢 APPROVED  | Radiology must not bypass Charge Intake.                                                                                                    |

## 5. Billing Service Version Overlap

Final status: 🟢 APPROVED

Decision:

Radiology mapping must explicitly resolve to exactly one approved and effective Billing Service Version. The Radiology adapter must not perform automatic latest-version selection when multiple effective versions overlap.

Governance rule:

- A mapping is valid only when it points to a single explicit Billing Service Version.
- If multiple active mappings with equal priority resolve for the same radiology service, hospital, scope, and effective date, the mapping is invalid.
- Overlapping approved Billing Service Versions for the same Billing Service are a Billing Catalog governance defect.
- Sprint8_3C_1 may proceed only by consuming explicit serviceVersionId mappings.
- Any future automatic version resolution must require separate Billing Catalog governance.

Rationale:

The current mapping resolver already returns an explicit `serviceVersionId` and rejects duplicate highest-priority mappings. That is sufficient for Radiology mapping implementation when configuration points to one selected version. Enterprise overlap prevention remains a Billing Catalog governance responsibility, not Radiology-owned logic.

## 6. Price Visibility

Final status: 🟢 APPROVED

Decision:

Service Charge visibility is approved as governed read-only financial visibility. It must not imply that Radiology owns pricing.

Visibility matrix:

| Actor / Role Area             | May View Service Charge | May Edit Price                              | Notes                                                                              |
| ----------------------------- | ----------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| Radiology ordering user       | 🟡 PROPOSED             | No                                          | May see read-only unavailable/preview state if authorized by existing IAM.         |
| Radiologist approving result  | 🟡 PROPOSED             | No                                          | Clinical result approval must not depend on price visibility.                      |
| Billing user                  | 🟢 APPROVED             | No direct edit from Radiology               | May view mapped Service Charge and pending configuration state.                    |
| Billing admin / Finance admin | 🟢 APPROVED             | Through Billing Catalog governance only     | Owns pricing and mapping setup.                                                    |
| Main admin                    | 🟢 APPROVED             | Through governed Billing configuration only | May approve or maintain enterprise configuration where existing permissions allow. |
| Patient-facing document       | 🟢 APPROVED             | No                                          | Shows final charge only after Billing snapshot/invoice generation.                 |

Implementation constraint:

No new hardcoded permission names are approved by this report. Sprint8_3C_1 must reuse existing IAM/RBAC patterns and define any missing exact permission constants through the implementation sprint if required by current code conventions.

## 7. Price Effective Timestamp

Final status: 🟢 APPROVED

Decision:

The Result Approved timestamp is the pricing eligibility timestamp. The Charge Intake execution timestamp is the financial snapshot persistence timestamp.

Rules:

- Radiology order creation does not freeze price.
- Radiology result approval establishes financial eligibility.
- Mapping and service version resolution should use the result approval time as the `asOf` business timestamp.
- Charge Intake persists the immutable snapshot when the charge event is accepted by Billing.
- If Charge Intake is retried later, it must use the same stable source reference and preserve the intended result-approved pricing context.

Rationale:

This prevents a later pricing change from unexpectedly altering a clinically approved radiology charge during retry while still keeping the final immutable snapshot in Billing.

## 8. Discount Application

Final status: 🟢 APPROVED

Decision:

Radiology must not calculate discounts. Billing owns both discount rule snapshot and final discount application policy.

Rules:

- Billing Service Version may carry a discount rule reference.
- Charge Intake may snapshot discount rule metadata.
- Discount amount calculation, approval, override, package logic, insurance logic, and corporate pricing remain Billing-owned.
- Radiology adapter must not apply discount amounts.
- If current Billing Core does not yet calculate discount amounts, that remains Billing feature scope and does not block Radiology mapping foundation.

Rationale:

The existing Charge Intake snapshot already includes discount rule metadata but does not make Radiology responsible for discount calculation. This preserves the enterprise ownership boundary.

## 9. Mapping Storage

Final status: 🟢 APPROVED

Decision:

Use BillingConfiguration JSON for Sprint8_3C_1 Radiology mapping foundation. A dedicated mapping table is not required before implementation.

Future dedicated table trigger conditions:

| Trigger                                                              | Required Action                          |
| -------------------------------------------------------------------- | ---------------------------------------- |
| Mapping volume becomes difficult to audit in JSON                    | Propose dedicated table governance.      |
| Row-level approval is required                                       | Propose dedicated mapping lifecycle.     |
| Mapping reporting requires normalized joins                          | Propose dedicated table.                 |
| Mapping history must be queried independently                        | Propose dedicated table.                 |
| Multiple payer/package/corporate mappings require complex precedence | Propose Billing-owned pricing extension. |

Implementation constraint:

The JSON mapping structure must remain Billing-owned and must not be managed directly by Radiology workflow code.

## 10. Approval Matrix

Final status: 🟢 APPROVED

| Domain / Action                                      | Owner                                  | Approver                                   | Implementing Boundary |
| ---------------------------------------------------- | -------------------------------------- | ------------------------------------------ | --------------------- |
| Radiology Service Master clinical definition         | Radiology                              | Radiology Lead / Hospital Admin            | Radiology module      |
| Radiology Order lifecycle                            | Radiology                              | Radiologist / Radiology workflow owner     | Radiology module      |
| Radiology Result Approval                            | Radiology                              | Radiologist                                | Radiology module      |
| Billing Service                                      | Billing / Finance                      | Billing Admin / Finance Admin / Main Admin | Billing Catalog       |
| Billing Service Version price                        | Billing / Finance                      | Finance Admin / Main Admin                 | Billing Catalog       |
| Radiology Service -> Billing Service Version mapping | Billing / Finance with Radiology input | Billing Admin / Finance Admin / Main Admin | Billing Configuration |
| Tax rule                                             | Billing / Finance                      | Finance Admin / Main Admin                 | Billing               |
| Discount rule                                        | Billing / Finance                      | Finance Admin / Main Admin                 | Billing               |
| Charge Intake acceptance                             | Billing                                | Billing system rules                       | Charge Intake         |
| Patient Charge snapshot                              | Billing                                | Billing system rules                       | Billing Core          |
| Invoice                                              | Billing                                | Billing user / Billing workflow            | Billing               |

## 11. Previous Decision Revalidation

| Previous Decision                           | Revalidated | Notes                                                                                    |
| ------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- |
| Clinical ownership remains Radiology        | Yes         | Radiology Service Master and Order remain clinical.                                      |
| Billing owns financial mapping              | Yes         | BillingConfiguration and Billing Service Version remain Billing-owned.                   |
| Result Approved trigger                     | Yes         | Matches Enterprise Clinical Master Standard.                                             |
| Charge Intake boundary                      | Yes         | No direct invoice creation is approved.                                                  |
| Patient Charge source reference idempotency | Yes         | Stable source reference and unique PatientCharge constraint remain the approved pattern. |
| No UUID in user-facing workflow             | Yes         | Business identifiers remain mandatory for UI and source reference composition.           |
| Missing mapping behavior                    | Yes         | `PENDING_CONFIGURATION` remains correct.                                                 |
| Historical snapshots immutable              | Yes         | Patient Charge snapshot is the financial source after creation.                          |

## 12. Edge Case Matrix

| Edge Case                                                                    | Decision                                                                                                       | Status      |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------- |
| No Radiology Service -> Billing mapping exists                               | Mark financial state as `PENDING_CONFIGURATION`; do not create charge.                                         | 🟢 APPROVED |
| Mapping exists but selected Billing Service Version is inactive              | Reject charge creation with configuration-required/business-rule failure.                                      | 🟢 APPROVED |
| Mapping exists but selected Billing Service Version is not approved          | Reject charge creation; do not create Patient Charge.                                                          | 🟢 APPROVED |
| Mapping exists but selected version is not effective at result-approved time | Reject charge creation; require Billing configuration correction.                                              | 🟢 APPROVED |
| Multiple active equal-priority mappings match the same context               | Reject as duplicate active mapping configuration.                                                              | 🟢 APPROVED |
| Radiology result approval succeeds but charge creation fails                 | Preserve clinical approval; record financial pending/failure state for retry.                                  | 🟢 APPROVED |
| Retry after configuration is fixed                                           | Use stable source reference and result-approved pricing context; create one Patient Charge only.               | 🟢 APPROVED |
| Duplicate retry after charge already exists                                  | Reuse/skip existing Patient Charge; do not duplicate.                                                          | 🟢 APPROVED |
| Price changes after Patient Charge snapshot                                  | Do not mutate historical Patient Charge snapshot.                                                              | 🟢 APPROVED |
| Price changes before result approval                                         | New effective price may be selected if mapping/version is valid at result-approved timestamp.                  | 🟢 APPROVED |
| Price changes after result approval but before delayed retry                 | Use result-approved timestamp for resolution where available; avoid surprise repricing.                        | 🟢 APPROVED |
| Radiology order cancelled before result approval                             | No financial charge.                                                                                           | 🟢 APPROVED |
| Radiology order cancelled after charge snapshot                              | Billing-owned reversal/refund/adjustment workflow required; Radiology must not mutate Patient Charge directly. | 🟢 APPROVED |
| Multi-item radiology order                                                   | One item-level source reference per billable radiology item.                                                   | 🟢 APPROVED |
| Legacy Radiology Test order                                                  | Historical compatibility only; new enterprise mapping uses Radiology Service Master.                           | 🟢 APPROVED |

## 13. Security Governance

Security decisions:

- Hospital isolation is mandatory for Radiology orders, Radiology services, Billing configurations, Billing service versions, and Patient Charges.
- Tenant isolation must follow existing application conventions wherever tenant context is available.
- Radiology users must not gain Billing pricing write access through this mapping.
- Billing configuration changes must remain governed by Billing/Admin permissions.
- Service Charge preview visibility must be permission-governed and read-only.
- User-facing screens must display business identifiers only; UUIDs remain internal API/database identifiers.
- Financial failure messages must not expose internal UUIDs, database details, stack traces, or Prisma errors.

## 14. Implementation Constraints

Sprint8_3C_1 may implement only within these constraints:

- Implement Radiology mapping through Billing-owned configuration.
- Use Radiology Service business identifier as clinical mapping key where applicable.
- Resolve an explicit Billing Service Version from mapping.
- Use Result Approved as the financial trigger.
- Route the charge event through Charge Intake only.
- Use stable source reference format `{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`.
- Prevent duplicate Patient Charges through source reference idempotency.
- Preserve clinical result approval even if financial charge creation fails.
- Do not create invoices directly from Radiology.
- Do not move pricing, tax, discount, refund, settlement, or ledger ownership into Radiology.
- Do not introduce a dedicated mapping table in Sprint8_3C_1 unless formally reauthorized.
- Do not expose UUIDs as user-facing identifiers.

## 15. Remaining Open Questions

No critical governance question remains open for Sprint8_3C_1 implementation.

Non-blocking observations:

| Observation                                                                                                                       | Classification                         | Required Timing                                         |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------- |
| Exact IAM permission names for Service Charge preview may need code-level confirmation.                                           | Administrative / implementation detail | During Sprint8_3C_1 implementation.                     |
| Dedicated normalized mapping table may be needed later if JSON configuration becomes hard to audit/report.                        | Future governance                      | Future Billing Catalog sprint.                          |
| Full discount amount calculation remains Billing-owned and may require a future Billing policy sprint if not already implemented. | Future Billing enhancement             | Not a Radiology mapping blocker.                        |
| Billing Service Version overlap prevention should be strengthened in Billing Catalog governance.                                  | Recommended hardening                  | Future Billing Catalog governance or validation sprint. |

## 16. Final Governance Decision

Final decision:

🟡 GOVERNANCE CLOSED WITH NON-BLOCKING OBSERVATIONS – READY FOR SPRINT8_3C_1

Rationale:

All decisions required to begin Radiology Billing Mapping implementation are now closed. The remaining items are implementation details, future Billing Catalog hardening, or future Billing policy enhancements. None require Radiology to own pricing, discounting, invoice creation, refund handling, ledger posting, or Billing Catalog lifecycle.

Authorized next activity:

SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_IMPLEMENTATION_v1.0

No implementation is performed by this report.
