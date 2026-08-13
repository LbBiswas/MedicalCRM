# SPRINT8_3C_6A_RADIOLOGY_ORDER_SERVICE_CHARGE_SNAPSHOT_REMEDIATION_REPORT

## 1. Executive Summary

The Radiology Order Service Charge Snapshot P1 blocker was remediated.

The previous order-item persistence path hardcoded `price_snapshot = 0`. The order creation flow now resolves the Radiology Service Charge from the governed Radiology Billing Mapping service and persists the resolved Billing Service Version amount as the Radiology Order Item `price_snapshot`.

No schema changes, migrations, Charge Intake changes, PatientCharge changes, ChargeSheet changes, Invoice changes, Payment changes, Ledger changes, API changes, DTO changes, RBAC changes, or frontend redesign were introduced.

## 2. Previous P1 Finding

Previous certification finding:

- `backend/src/modules/radiology/radiology.repository.ts` inserted Radiology Order Items with `price_snapshot = 0`.

Impact:

- Radiology Order could not prove the required Service Charge chain.
- The required certification invariant `Billing Service Version -> Mapping -> Resolver -> Radiology Order Item price_snapshot` failed.

## 3. Root Cause

Root cause:

- Radiology order creation did not consume the existing Radiology Billing Mapping resolver.
- The repository insert used a literal zero instead of receiving an authoritative service charge snapshot from the service layer.

## 4. Current Architecture

Current call chain after remediation:

1. Radiology controller receives create order request.
2. `RadiologyService.createRadiologyOrder` validates patient, doctor, department, encounter, and requested Radiology Services.
3. `RadiologyService.createRadiologyOrder` resolves each Radiology Service Number through the existing Radiology Billing Mapping service.
4. The resolved amount is passed to the repository as `priceSnapshot`.
5. `PrismaRadiologyRepository.createRadiologyOrderFromServices` persists the snapshot atomically with the order item.

## 5. Billing Price Source

Authoritative price source remains:

- `BillingServiceVersion`

The remediation does not read or trust a Radiology Service master price, consultation fee, doctor fee, or client-supplied amount.

## 6. Mapping Resolution

The remediation reuses:

- `RadiologyBillingMappingService.getMapping`

The resolver enforces:

- active Radiology Service
- configured Radiology Billing Mapping
- approved Billing Service Version
- active parent Billing Service
- effective period
- hospital scope
- valid price

No duplicate resolver was introduced.

## 7. Order Creation Flow

Updated order creation flow:

Radiology Order request

↓

Validate references and ordered Radiology Services

↓

Resolve Billing Mapping by Radiology Service Number

↓

Require resolved amount

↓

Create Radiology Order in existing transaction

↓

Create Radiology Order Item with resolved `priceSnapshot`

## 8. Price Snapshot Remediation

Modified:

- `backend/src/modules/radiology/radiology.service.ts`
- `backend/src/modules/radiology/radiology.repository.ts`
- `backend/src/modules/radiology/radiology.repository.interface.ts`

The repository no longer inserts a hardcoded zero.

The order item insert now uses:

- `item.priceSnapshot`

The service supplies `priceSnapshot` only after resolver success.

## 9. Currency Handling

The existing Radiology Order Item model has:

- `priceSnapshot`

It does not currently have an order-item currency field.

No migration was created because the sprint explicitly required avoiding schema change where the approved persisted field already exists. The current resolver still returns `currencyCode`, and currency ownership remains documented as a model limitation for future governance.

## 10. Missing Mapping

If mapping resolution returns pending configuration or no amount:

- order creation throws `Radiology billing service version mapping is required`
- no order is created
- no zero-priced order item is persisted

## 11. Draft Safety

Draft Billing Service Versions are rejected by the existing resolver path because `RadiologyBillingMappingService` requires `BillingApprovalStatus.APPROVED`.

## 12. Pending Safety

Pending Billing Service Versions are rejected by the same approved-version requirement.

## 13. Rejected Safety

Rejected Billing Service Versions are rejected by the same approved-version requirement.

## 14. Inactive Safety

Inactive parent Billing Services are rejected by the existing resolver requirement:

- parent Billing Service status must be `ACTIVE`.

## 15. Effective Period

The remediation uses resolver `asOf` behavior.

No new date eligibility algorithm was introduced.

## 16. Hospital Scope

Hospital scope remains enforced by:

- Radiology Service lookup
- Billing Mapping service context
- Billing Service Version validation

No cross-hospital fallback was introduced.

## 17. Manual Price Tampering

Radiology order request DTO does not accept `price`, `amount`, `serviceCharge`, or `priceSnapshot`.

Focused unit test verifies that even if extra client-side fields are force-injected at runtime, the persisted repository input still uses the resolver amount.

## 18. Historical Snapshot

The persisted Radiology Order Item `price_snapshot` remains historical order data.

The remediation does not make existing order items dynamically follow future Billing Service Version changes.

## 19. Transactional Integrity

The existing transaction boundary was preserved:

- order number generation
- Radiology Order insert
- Radiology Order Item insert

Mapping resolution occurs before the write transaction. If mapping fails, no order transaction is started and no partial order is created.

## 20. Concurrency

The order creation flow resolves one deterministic amount before persistence.

The remediation does not introduce:

- zero fallback
- undefined amount fallback
- arbitrary version selection
- client override

## 21. Charge Adapter Boundary

The existing `RESULT_APPROVED` Radiology Charge Adapter behavior was not changed.

Order creation now stores the order-time snapshot. Result approval continues to perform financial posting through the existing adapter and Charge Intake flow.

## 22. Charge Intake Boundary

No changes were made to:

- Charge Intake
- PatientCharge
- ChargeSheet
- Invoice
- Payment
- Receipt
- Refund
- Ledger

## 23. Test Matrix

Covered by focused tests:

| Scenario                                         | Result |
| ------------------------------------------------ | ------ |
| Valid mapping resolves amount                    | Passed |
| Repository create input receives resolved amount | Passed |
| Repository persistence call uses `priceSnapshot` | Passed |
| Missing mapping rejects order creation           | Passed |
| Client price tampering ignored                   | Passed |
| Existing charge adapter tests remain passing     | Passed |
| Existing mapping resolver tests remain passing   | Passed |

Deferred to re-certification:

- Full browser workflow
- Live `₹3,500` certification data chain
- Draft/Pending/Rejected/Inactive live mapping paths
- Historical snapshot with later Version 2

## 24. Unit Tests

Updated:

- `backend/tests/unit/radiology-service.test.ts`
- `backend/tests/unit/radiology-charge-service.test.ts`

Added:

- `backend/tests/unit/radiology-repository.test.ts`

Unit tests prove:

- resolver result flows into repository create input
- missing mapping prevents persistence
- client-provided price-like fields do not override the resolved amount
- repository insert receives `3500` as the persisted snapshot value

## 25. Integration Tests

No new live database integration test was added in this remediation sprint.

Reason:

- The next governed certification sprint owns the full live browser/API/database workflow with new `₹3,500` certification data.
- This remediation stayed focused on source correction and unit-level persistence proof without creating certification business records.

## 26. Database Verification

Schema verification:

- `RadiologyOrderItem.priceSnapshot` already exists.
- No currency field exists on `RadiologyOrderItem`.
- No schema change or migration was created.

Persistence behavior verification:

- Repository unit test proves `price_snapshot` receives `3500` from repository input.
- Production source scan confirms the hardcoded `price_snapshot = 0` insert path was removed.

## 27. Frontend Impact

No frontend changes were required.

The existing UI reads Radiology Order Item `priceSnapshot`; once backend order creation persists the resolved amount, the UI should display the corrected Service Charge without redesign.

## 28. Browser QA

Browser QA was not executed in this remediation sprint.

Reason:

- The brief explicitly says not to run the full Sprint8_3C_6A certification inside this sprint.
- Browser validation is deferred to the authorized re-certification activity.

## 29. Screenshots

No screenshots were generated.

Screenshots are deferred to the governed browser re-certification sprint.

## 30. Regression Testing

Validation executed:

- Backend typecheck: Passed
- Backend lint: Passed
- Backend build: Passed
- Focused Radiology tests: Passed

Focused test suites:

- `radiology-service.test.ts`
- `radiology-repository.test.ts`
- `radiology-billing-mapping-service.test.ts`
- `radiology-charge-service.test.ts`

Result:

- 4 test suites passed
- 32 tests passed

## 31. Known Limitations

Known limitations:

- Radiology Order Item currently has no currency snapshot field.
- Full browser QA was not executed in this remediation sprint.
- Live `₹3,500` workflow certification remains pending.
- Draft/Pending/Rejected/Inactive live negative workflow evidence remains pending certification.

None of these required schema or business-flow changes inside this remediation sprint.

## 32. Financial Invariants

After remediation:

Billing Service Version

↓

Radiology Billing Mapping

↓

Existing resolver

↓

Resolved amount

↓

Radiology Order Item `price_snapshot`

The order creation path no longer allows:

- hardcoded zero
- null amount
- undefined amount
- negative amount
- arbitrary client amount
- consultation fee substitution

## 33. Final Decision

🟡 REMEDIATION COMPLETE WITH MINOR OBSERVATIONS – READY FOR RE-CERTIFICATION

Minor observations:

- Currency is returned by the resolver but not persisted on Radiology Order Item because the current schema has no currency snapshot field.
- Browser QA and live `₹3,500` database evidence remain part of the next certification activity.

## 34. Next Authorized Governance Step

Authorize only:

SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_v1.0

Do not begin any downstream financial phase until re-certification passes.
