# Laboratory Pricing & Versioning Architecture Gap Analysis

## 1. Executive Summary

Laboratory is partially aligned with the enterprise pricing architecture, but it is not yet at Radiology's pricing/versioning maturity.

Current Laboratory has:

- Lab test catalog with direct `price` on `LabTest`.
- Lab order item immutable `priceSnapshot`.
- Charge automation that triggers at `SAMPLE_RECEIVED`.
- A backend mapping resolver that can map lab test code to an approved Billing Service Version.

Current Radiology has:

- Clinical service master without direct price ownership.
- Business identifier based service routing.
- Dedicated billing mapping API/UI.
- Approved Billing Service Version resolution.
- Explicit billing configuration lifecycle and certification behavior.

Final recommendation:

**B - Proceed with partial reuse, but Laboratory requires specific architectural changes.**

Laboratory should reuse Radiology's mapping pattern, Billing Catalog version lifecycle, charge intake, source reference strategy, and UI concepts, but it should not copy Radiology directly because Laboratory has different clinical lifecycle events, sample/item workflow, result lifecycle, and existing lab test catalog semantics.

## 2. Scope and Read-Only Confirmation

This was a read-only architecture gap analysis. No source code, schema, routes, DTOs, UI, tests, docs, or configuration were modified during the analysis phase.

Primary evidence reviewed:

- `backend/prisma/schema.prisma`
- `backend/src/modules/laboratory/laboratory.service.ts`
- `backend/src/modules/laboratory/laboratory-charge.service.ts`
- `backend/src/modules/radiology/radiology-charge.service.ts`
- `backend/src/modules/radiology/radiology-billing-mapping.service.ts`
- `backend/src/modules/billing/catalog-management.service.ts`
- `backend/src/modules/billing/charge-intake.service.ts`
- `src/features/radiology/components/RadiologyBillingMappingPanel.tsx`
- `src/features/laboratory/components/LabTestForm.tsx`

## 3. Current Laboratory Architecture

Laboratory currently owns:

- Lab Test catalog.
- Lab Order creation.
- Lab Order Item lifecycle.
- Result entry and verification.
- Sample status transitions.
- Triggering financial charge creation when item status reaches `SAMPLE_RECEIVED`.

The schema shows `LabTest.price` as a direct field and `LabOrderItem.priceSnapshot` as the order-time snapshot. The service creates lab order items by copying `labTest.price`, `testCode`, name, and category into item snapshots.

This means Laboratory currently behaves as both:

- Clinical test catalog owner.
- A direct price input surface.

The second responsibility is the architectural gap.

## 4. Current Laboratory Pricing and Charge Flow

```mermaid
flowchart TD
  A["Lab Test Created / Updated"] --> B["Price stored directly on LabTest"]
  B --> C["Lab Order Created"]
  C --> D["LabOrderItem.priceSnapshot copied from LabTest.price"]
  D --> E["Item status updated to SAMPLE_RECEIVED"]
  E --> F["LaboratoryChargeAutomationService resolves billing mapping"]
  F --> G["FinancialChargeIntakeService validates approved active Billing Service Version"]
  G --> H["Charge Sheet / PatientCharge created"]
```

Strengths:

- Order item snapshot is immutable after order creation.
- Charge source reference is duplicate-safe: `LAB_ORDER:ITEM:line:LAB`.
- Financial charge intake requires active PFA and approved active Billing Service Version.
- Duplicate charge creation is guarded by `PatientCharge` source uniqueness.

Gaps:

- Lab price can be edited directly on `LabTest`.
- No Lab Billing Mapping management UI equivalent to Radiology.
- No Lab-specific billing mapping API lifecycle.
- No explicit lab price approval/submit/activate lifecycle.
- Lab order UI still selects lab tests from test catalog, not from mapped approved billing prices.

## 5. Current Radiology Reference Architecture

Radiology separates clinical service definition from billing price.

Radiology has:

- `RadiologyService` with `serviceNumber`, clinical metadata, category, department, and status.
- `RadiologyBillingMappingService` that maps a radiology service number to an approved Billing Service Version.
- Billing configuration version conflict handling.
- Effective date validation.
- Approved and active billing version validation.
- UI panel that states prices remain owned by Billing.

Radiology charge automation only creates a charge after result approval and resolves the approved billing service version as of approval time.

## 6. Radiology Pricing / Version Lifecycle

```mermaid
flowchart TD
  A["Billing Service"] --> B["Billing Service Version"]
  B --> C["Draft"]
  C --> D["Submit"]
  D --> E["Approve"]
  E --> F["Activate Billing Service"]
  F --> G["Map Radiology Service Number to Billing Service Version"]
  G --> H["Radiology Result Approved"]
  H --> I["Charge Intake"]
```

Billing Catalog supports:

- Create version.
- Submit version.
- Approve version.
- Reject version.
- Activate/deactivate service version lifecycle.
- Audit events.
- No self-approval by creator.
- Overlap validation for approved effective ranges.

## 7. Laboratory vs Radiology Gap Matrix

| Area                   | Laboratory Current                        | Radiology Current                         | Gap                                                                 |
| ---------------------- | ----------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------- |
| Clinical catalog       | `LabTest`                                 | `RadiologyService`                        | Both exist                                                          |
| Business identifier    | `testCode`, `orderNumber`                 | `serviceNumber`, `orderNumber`            | Lab lacks service-number style billing mapping UI                   |
| Price source           | Direct `LabTest.price`                    | Billing Service Version                   | Major gap                                                           |
| Price versioning       | None on lab price                         | Billing Catalog version lifecycle         | Major gap                                                           |
| Mapping management     | Backend resolver exists, no mature UI/API | Dedicated mapping service/UI              | Major gap                                                           |
| Charge trigger         | Sample received                           | Result approved                           | Different by domain, expected                                       |
| Snapshot               | `priceSnapshot` on order item             | Order item snapshots plus billing mapping | Lab snapshot is from direct lab price, not governed billing version |
| Effective date pricing | Not explicit at lab test level            | Explicit mapping/version effective dates  | Gap                                                                 |
| Audit                  | Routes and charge logs exist              | Mapping audit plus charge logs            | Lab mapping audit lifecycle missing                                 |
| UI                     | Direct price input                        | Billing mapping panel                     | Major UI gap                                                        |

## 8. Exact Changes Required in Laboratory

### Database / Prisma

- Do not remove UUIDs or existing `LabTest.price` immediately.
- Add or formalize lab billing mapping storage using the existing `BillingConfiguration` pattern, or create a dedicated mapping model only if governance rejects JSON configuration.
- Consider deprecating direct `LabTest.price` as authoritative billing price.
- Preserve `LabOrderItem.priceSnapshot` for backward compatibility, but future snapshots should reflect resolved approved Billing Service Version pricing.

### Backend

- Add Laboratory Billing Mapping service equivalent to Radiology's mapping service.
- Add lookup by `labTest.testCode`.
- Validate mapped Billing Service Version is approved, active, effective, and hospital-scoped.
- Keep existing `LaboratoryChargeAutomationService`, but make mapping resolution explicit and certifiable.
- Preserve trigger at `SAMPLE_RECEIVED` unless governance changes the lab trigger.

### API

Add governed endpoints only if approved:

- Get lab test billing mapping.
- Upsert lab test billing mapping.
- Deactivate lab test billing mapping.

Do not alter existing lab order APIs. Preserve current Lab Test and Lab Order response contracts unless a governed version is approved.

### Frontend

- Replace direct price ownership UX with billing mapping UX.
- Lab Test detail should show Billing Configuration similar to Radiology.
- Lab Test create/edit should not imply price is owned by Laboratory.
- Add Billing Service Version search/select panel for Lab Tests.
- Show resolved service charge from Billing, not editable Lab price.

### RBAC / Audit

Add permissions only through governance, for example:

- `lab_tests.billing_mapping.read`
- `lab_tests.billing_mapping.update`
- `lab_tests.billing_mapping.deactivate`

Add audit events for mapping create/update/deactivate. Preserve existing lab order/result permissions.

## 9. Advantages

- Aligns Laboratory with enterprise department-owned clinical service and Billing-owned price/version architecture.
- Prevents silent price edits on lab tests from bypassing approval.
- Reuses existing Billing Catalog lifecycle.
- Reduces duplicate pricing implementations.
- Improves auditability and financial certification.
- Keeps existing lab order/result workflow stable.

## 10. Disadvantages and Trade-Offs

- More setup is required before lab charges can be created.
- Existing lab tests with direct prices need migration or mapping.
- UI becomes more complex for lab admins.
- QA must validate legacy price snapshots and new billing-version snapshots.
- Short-term operational friction: "Billing configuration required" states will appear until mappings exist.

## 11. Migration and Backward Compatibility Risks

High risk:

- Existing `LabTest.price` values may conflict with Billing Service Version prices.
- Existing orders already contain `priceSnapshot` copied from lab tests.
- Existing unmapped lab tests may fail charge automation once strict mapping is enforced.

Mitigation:

- Preserve existing snapshots for historical orders.
- Create a one-time governed mapping inventory.
- Support transitional reporting showing Lab Test price vs mapped Billing price.
- Do not retroactively mutate historical order item snapshots.

## 12. Reuse vs Copy vs Generic Abstraction Analysis

Reuse:

- `resolveEnterpriseBillingMapping`
- Billing Catalog Version lifecycle
- Financial Charge Intake
- Source reference duplicate prevention
- Approved active Billing Service Version validation
- Radiology Billing Mapping UI pattern

Do not copy blindly:

- Radiology trigger logic, because Lab trigger is `SAMPLE_RECEIVED`, not `RESULT_APPROVED`.
- Radiology clinical fields, because lab has sample/result-specific workflow.
- Radiology service master shape, unless a governed Lab Service Master redesign is approved.

Generic abstraction candidate:

- Shared Department Charge Mapping service.
- Shared Department Charge Adapter base.
- Shared Billing Mapping Panel UI with department-specific labels.
- Shared mapping validation rules.

## 13. Current vs Proposed Laboratory Workflow

Current:

```mermaid
flowchart TD
  A["Create Lab Test with Price"] --> B["Create Lab Order"]
  B --> C["Copy LabTest.price to Item priceSnapshot"]
  C --> D["Sample Received"]
  D --> E["Resolve Optional Billing Mapping"]
  E --> F["Charge Intake"]
```

Proposed:

```mermaid
flowchart TD
  A["Create Lab Test Clinical Definition"] --> B["Create Billing Service Version"]
  B --> C["Submit / Approve / Activate Billing Version"]
  C --> D["Map Lab Test Code to Billing Service Version"]
  D --> E["Create Lab Order"]
  E --> F["Snapshot clinical test details"]
  F --> G["Sample Received"]
  G --> H["Resolve approved effective Billing Version"]
  H --> I["Charge Intake"]
```

## 14. Testing and Certification Requirements

Required tests:

- Lab test without billing mapping blocks charge creation with clear error.
- Active lab test with approved active mapped Billing Service Version creates charge.
- Inactive mapping blocks charge creation.
- Draft/pending/rejected billing version cannot be used.
- Effective date mismatch blocks charge creation.
- Duplicate sample-received status does not duplicate PatientCharge.
- Historical lab order item snapshots remain unchanged.
- Existing lab order/result workflows do not regress.
- RBAC denies unauthorized mapping changes.
- Audit events are written for mapping lifecycle.

## 15. Implementation Effort / Complexity Assessment

Complexity:

**Medium to High**

Backend effort:

**Medium**

Frontend effort:

**Medium**

Data migration effort:

**High if many existing lab tests already have prices**

QA effort:

**High because financial correctness and backward compatibility matter**

Recommended implementation style:

- Controlled sprint.
- No opportunistic schema rewrite.
- First implement mapping visibility and inventory.
- Then enforce mapping for new charge generation.

## 16. Dependencies and Blockers

Dependencies:

- Billing Catalog must contain approved active Billing Service Versions for lab tests.
- Lab test catalog must have stable business identifiers.
- Admin users need governed permissions for mapping.
- QA data must include active PFA, lab test, approved billing service version, and lab order.

Blockers before enforcement:

- Missing lab billing mapping management UI/API.
- Existing direct lab prices have no approval/version lifecycle.
- Need governance decision on whether `LabTest.price` becomes deprecated or remains informational.

## 17. Explicit Non-Goals

Do not:

- Redesign Laboratory clinical workflow.
- Change charge trigger from `SAMPLE_RECEIVED` without separate governance.
- Remove existing `LabTest.price` abruptly.
- Rewrite Billing Catalog.
- Rewrite Charge Intake.
- Merge Laboratory and Radiology models.
- Modify historical order item snapshots.

## 18. Final Recommendation

**B - Proceed with partial reuse, but Laboratory requires specific architectural changes.**

Reason:

Radiology provides the correct enterprise reference for Billing-owned price/version resolution, but Laboratory should adapt the pattern, not copy the module. Laboratory already has its own clinical lifecycle and sample/result workflow. The right direction is to introduce a Lab Billing Mapping layer and de-authorize direct `LabTest.price` as the financial source of truth.

## 19. Proposed Next Governed Sprint - Do Not Implement

Recommended next sprint:

`SPRINT8_LABORATORY_BILLING_MAPPING_ARCHITECTURE_ALIGNMENT_v1.0`

Objectives:

- Freeze whether Laboratory uses existing `BillingConfiguration` mapping or a dedicated mapping model.
- Define Lab Test price deprecation strategy.
- Define Lab Billing Mapping API contract.
- Define Lab Billing Mapping UI.
- Define migration plan from `LabTest.price` to Billing Service Version.
- Define certification tests for charge creation and backward compatibility.

No implementation should begin until that alignment is approved.
