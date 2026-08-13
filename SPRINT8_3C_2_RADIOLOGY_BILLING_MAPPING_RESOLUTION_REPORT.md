# SPRINT8_3C_2 Radiology Billing Mapping Resolution Report

## 1. Executive Summary

Sprint8_3C_2 completed the Radiology Billing Mapping runtime resolution layer.

The implementation now deterministically resolves:

Radiology Service Number -> BillingConfiguration mapping -> explicit Billing Service Version -> approved/effective financial configuration -> price metadata.

No Radiology Charge Adapter, Charge Intake submission, PatientCharge, ChargeSheet, Invoice, Payment, Receipt, Refund, Ledger, Patient Financial Workspace posting, or Service Charge UI was implemented.

Final decision: 🟢 RADIOLOGY BILLING MAPPING RESOLUTION COMPLETE – READY FOR SPRINT8_3C_3

## 2. Governance References

- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`
- `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md`
- `SPRINT8_3C_0B_RADIOLOGY_BILLING_MAPPING_OPEN_DECISION_CLOSURE.md`
- `SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_IMPLEMENTATION_REPORT.md`

## 3. Sprint8_3C_1 Audit

8.3C_1 already implemented:

- JSON-backed Radiology Service -> Billing Service Version mapping.
- Business identifier route using `RSV...`.
- Explicit Billing Service Version validation.
- Hospital-scoped Radiology Service lookup.
- Hospital-scoped BillingConfiguration lookup.
- Hospital-scoped Billing Service Version lookup.
- No Prisma/schema/migration changes.
- No financial posting.

8.3C_2 refined:

- Runtime resolution result semantics.
- Clean `PENDING_CONFIGURATION` response for absent mappings.
- Explicit `asOf` result fields.
- `RESOLVED` / `PENDING_CONFIGURATION` resolution status.
- Amount/currency metadata for downstream read-only consumption.
- Ambiguous mapping rejection.
- Expanded focused tests.

## 4. Resolution Architecture

Resolution flow:

1. Validate Radiology Service Number.
2. Resolve active Radiology Service inside current hospital.
3. Load hospital-scoped `RADIOLOGY_SERVICE_MAPPING` BillingConfiguration.
4. Resolve exact mapping by Radiology Service Number.
5. Validate explicit Billing Service Version.
6. Validate approval, active service, effective date, hospital ownership, and price.
7. Return governed resolution result.

## 5. Business Identifier Resolution

Input uses Radiology Service Number only, for example:

`RSV2026000001`

Internal UUID lookup remains available only inside repositories and Prisma. Browser/UI callers do not need to provide internal UUIDs for resolution.

## 6. Mapping Resolution

Mapping resolution uses the existing enterprise BillingConfiguration resolver and exact `configurationKey`.

The resolver does not:

- Select latest version.
- Select highest version.
- Select arbitrary active version.
- Fall back to consultation services.
- Fall back to QA services.
- Invent a price.
- Return zero price.

## 7. Billing Service Version Validation

Validation confirms:

- Version exists.
- Parent Billing Service exists.
- Parent Billing Service belongs to current hospital.
- Parent Billing Service is active.
- Version approval status is `APPROVED`.
- Version is effective at `asOf`.
- Version is not expired before `asOf`.
- Price is finite and non-negative.

## 8. `asOf` Timestamp Resolution

The resolver accepts `asOf` and returns it in the response.

If supplied, `asOf` is used as the business timestamp. If omitted, current server time is used as the existing default read behavior.

Future result-approval automation must pass:

`asOf = resultApprovedAt`

## 9. Price Resolution

Price is resolved from Billing Service Version only.

Returned fields include:

- `price`
- `amount`
- `currencyCode`
- `unit`
- Billing Service code/name
- Billing Service Version number
- Effective period
- Approval-backed resolved status

Currency currently defaults to `INR`, matching existing billing/payment defaults.

## 10. Effective Date Behavior

Effective date rule:

`effectiveFrom <= asOf`

and:

`effectiveTo IS NULL OR asOf <= effectiveTo`

Test coverage confirms:

- Expired before `asOf` is rejected.
- Future effective version is rejected.
- Version expiring exactly at `asOf` is accepted.

## 11. Version Overlap Behavior

The resolver honors explicit mapped `serviceVersionId`.

If equal-priority active mappings make the Radiology mapping ambiguous, resolution rejects the configuration instead of choosing a fallback.

## 12. Missing Mapping Behavior

If no BillingConfiguration exists, or no mapping exists for the requested `RSV...`, response returns:

`PENDING_CONFIGURATION`

No PatientCharge is created.

No Charge Intake call is made.

No zero price is returned.

## 13. Error Contract

Handled outcomes:

- Invalid Radiology Service Number -> validation error from route validator.
- Unknown Radiology Service -> not found.
- Inactive Radiology Service -> business rule error.
- Missing mapping -> `PENDING_CONFIGURATION`.
- Missing Billing Service Version -> not found.
- Unapproved version -> business rule error.
- Inactive parent Billing Service -> business rule error.
- Expired/future version -> business rule error.
- Cross-hospital Billing Service Version -> business rule error.
- Ambiguous mapping -> conflict.

No SQL errors, stack traces, or uncontrolled 500 behavior are expected for governed resolution paths.

## 14. Hospital/Tenant Isolation

Hospital isolation is enforced across:

- Radiology Service lookup.
- BillingConfiguration lookup.
- Billing Service Version lookup.
- Parent Billing Service ownership.

Tenant isolation follows existing middleware/context conventions.

## 15. RBAC

Existing RBAC remains unchanged.

Runtime read endpoint uses:

`billing.service-version.search`

No new permission constants were introduced.

## 16. API Changes

The existing 8.3C_1 endpoint was refined:

`GET /radiology/services/:id/billing-mapping?asOf=...`

Route remains business identifier based and accepts `RSV...`.

No new charge, invoice, payment, receipt, refund, or ledger API was introduced.

## 17. Frontend Changes

No frontend changes were made.

The dedicated Service Charge UI remains future scope:

`SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_v1.0`

## 18. Tests

Focused test coverage added/updated for:

- Valid RSV resolution.
- Valid explicit approved service version.
- Correct price/amount/currency.
- Correct `asOf`.
- Missing configuration.
- Configuration without requested RSV.
- Unknown Radiology Service.
- Unapproved version.
- Expired version.
- Future version.
- Exact expiry boundary.
- Cross-hospital version.
- Ambiguous mapping.
- No financial charge creation collaborators.

## 19. Integration Tests

No new database-backed integration test was added. Repository behavior remains covered indirectly by existing module regression tests and compile-time Prisma contracts.

## 20. Regression Tests

Regression suite executed:

- Radiology billing mapping service
- Radiology service master service
- Radiology service master validation
- Radiology service
- Appointment consultation charge service
- Laboratory charge service
- Billing service versions service
- Billing service versions validation
- Charge Intake service
- Business identifier resolver
- RBAC middleware

Result: 11 test suites passed, 75 tests passed.

## 21. Browser QA

Browser QA was not performed because no frontend UI was implemented in this sprint.

## 22. Financial Boundary Verification

Verified by implementation scope and tests:

- No Charge Intake call.
- No PatientCharge creation.
- No ChargeSheet creation.
- No Invoice creation.
- No Payment creation.
- No Receipt creation.
- No Refund creation.
- No Ledger creation.

## 23. Performance

Resolution uses bounded lookups:

- One Radiology Service lookup.
- One BillingConfiguration lookup.
- One explicit Billing Service Version lookup only when a mapping exists.

No N+1 pattern was introduced.

## 24. Observability

No noisy audit record was added for read-only resolution.

Existing route-level audit behavior remains in place.

Mutation audit from 8.3C_1 remains unchanged.

## 25. Known Limitations

- Runtime response defaults currency to `INR` because Billing Service Version does not currently expose a dedicated currency field.
- Swagger/OpenAPI documentation was not updated in this sprint.
- Frontend Service Charge UI is not implemented.
- Database-backed integration test coverage can be added when governed test fixtures exist.

## 26. Future Charge Intake Contract

Future Radiology Charge Adapter / Charge Intake sprint must use:

- Trigger: `RESULT_APPROVED`
- Business timestamp: `resultApprovedAt`
- Resolution input: `radiologyServiceNumber`, `hospitalId`, `asOf = resultApprovedAt`
- Source reference: `{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`
- Financial entry: Charge Intake only
- Duplicate protection: stable source reference

Retry rule:

Retries must use the original `resultApprovedAt`, not current time, unless a governed repricing/correction workflow is approved.

## 27. Final Decision

🟢 RADIOLOGY BILLING MAPPING RESOLUTION COMPLETE – READY FOR SPRINT8_3C_3

Authorized next activity:

SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_v1.0
