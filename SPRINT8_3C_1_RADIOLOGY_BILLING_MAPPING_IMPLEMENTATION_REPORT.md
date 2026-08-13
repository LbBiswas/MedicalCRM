# SPRINT8_3C_1 Radiology Billing Mapping Implementation Report

## 1. Executive Summary

Sprint8_3C_1 implemented the Radiology Service to Billing Mapping foundation.

The implementation connects Radiology Service Master records to explicit approved Billing Service Versions through the existing `BillingConfiguration` JSON mechanism. It does not implement Radiology Charge Adapter automation, Charge Intake submission, PatientCharge creation, invoice generation, payment, receipt, refund, ledger posting, or Patient Financial Workspace financial posting.

Final decision: 🟡 IMPLEMENTED WITH MINOR OBSERVATIONS – NO P0/P1 BLOCKERS

## 2. Governance References

- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`
- `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md`
- `SPRINT8_3C_0B_RADIOLOGY_BILLING_MAPPING_OPEN_DECISION_CLOSURE.md`

## 3. Current Architecture

Radiology owns clinical service master and clinical order/result lifecycle.

Billing owns financial service versions, prices, tax, discount metadata, BillingConfiguration, Charge Intake, PatientCharge, invoice, payment, receipt, refund, settlement, and ledger.

## 4. Implemented Architecture

Implemented flow:

Radiology Service Number -> BillingConfiguration JSON mapping -> explicit Billing Service Version -> approved/effective mapping resolution.

Not implemented in this sprint:

Radiology result approval -> Radiology Charge Adapter -> Charge Intake -> PatientCharge.

## 5. Mapping Model

The mapping is stored in the existing BillingConfiguration mechanism under:

- Configuration code: `RADIOLOGY_SERVICE_MAPPING`
- Configuration category: `RADIOLOGY`
- Mapping key: Radiology Service Number, for example `RSV2026000001`
- Target: explicit `billingServiceVersionId` / `serviceVersionId`

## 6. BillingConfiguration Structure

The configuration value uses the existing enterprise `mappings` array pattern:

```json
{
  "mappings": [
    {
      "configurationKey": "RSV2026000001",
      "radiologyServiceNumber": "RSV2026000001",
      "billingServiceId": "...",
      "billingServiceVersionId": "...",
      "serviceVersionId": "...",
      "businessIdentifier": "RAD-CXR",
      "status": "ACTIVE",
      "effectiveFrom": "2026-08-01",
      "effectiveTo": null,
      "priority": 0
    }
  ]
}
```

No dedicated mapping table was introduced.

## 7. Billing Service Version Resolution

Resolution validates:

- Radiology Service exists.
- Radiology Service is active.
- Billing Service Version exists.
- Billing Service Version belongs to the same hospital.
- Billing Service is active.
- Billing Service Version is approved.
- Billing Service Version is effective for the supplied `asOf` timestamp.
- Price is present and non-negative.
- No fallback to latest/highest/arbitrary version occurs.

## 8. Effective Date Resolution

The GET mapping endpoint accepts `asOf`.

Future charge automation must pass Radiology `resultApprovedAt` as the pricing eligibility timestamp. This sprint exposes reusable resolution behavior but does not create charges.

## 9. Hospital/Tenant Isolation

Hospital isolation is enforced by:

- Radiology Service lookup scoped by hospital.
- BillingConfiguration lookup scoped by hospital.
- Billing Service Version lookup scoped by hospital through the owning Billing Service.
- Cross-hospital Billing Service Versions rejected.

Tenant behavior follows existing request context and middleware conventions.

## 10. Business Identifier Handling

Routes use Radiology Service Number:

- `GET /radiology/services/:id/billing-mapping`
- `PUT /radiology/services/:id/billing-mapping`
- `PATCH /radiology/services/:id/billing-mapping/deactivate`

The route validator accepts `RSV...` service identifiers for this mapping surface. Responses expose business-safe Billing Service code/name/version and Radiology Service number/name. UUIDs remain internal.

## 11. RBAC

Existing IAM/RBAC is reused:

- Mapping read: `billing.service-version.search`
- Mapping create/update/deactivate: `masters.update`

No new permission constants were introduced in this sprint.

## 12. Audit

Existing audit architecture is reused:

- Route-level audit middleware records mapping requests.
- Service-level audit records mapping upsert/deactivate with old/new configuration values, hospital, actor, requestId, and correlationId where available.

No second audit framework was introduced.

## 13. APIs

Added backend endpoints:

- `GET /radiology/services/:id/billing-mapping`
- `PUT /radiology/services/:id/billing-mapping`
- `PATCH /radiology/services/:id/billing-mapping/deactivate`

No Billing API, DTO, Swagger, Prisma schema, database table, or migration was changed.

## 14. Frontend Changes

No frontend changes were implemented.

The complete Radiology Order Service Charge UI remains out of scope.

## 15. Database Changes

No database schema changes.

No Prisma schema changes.

No migrations.

The implementation reuses existing `BillingConfiguration`.

## 16. Validation Rules

Implemented validation:

- Radiology Service Number route parameter required.
- Billing Service Version UUID required for mapping upsert.
- Effective dates must be valid.
- EffectiveTo must be greater than or equal to EffectiveFrom.
- Active Radiology Service required.
- Approved active effective Billing Service Version required.
- Cross-hospital mapping rejected.
- Missing mapping returns `PENDING_CONFIGURATION`.
- Duplicate active mapping state guarded.

## 17. Error Handling

Implemented governed errors:

- Unknown Radiology Service -> Not Found.
- Unknown Billing Service Version -> Not Found.
- Inactive Radiology Service -> Business Rule Error.
- Inactive Billing Service -> Business Rule Error.
- Unapproved Billing Service Version -> Business Rule Error.
- Expired/not-yet-effective version -> Business Rule Error.
- Configuration version mismatch -> Conflict.
- Missing mapping -> `PENDING_CONFIGURATION`.

## 18. Test Results

Commands executed:

- `cmd /c npm run typecheck` -> Passed
- `cmd /c npm run lint` -> Passed
- `cmd /c npm run build` -> Passed
- `cmd /c npx jest tests/unit/radiology-billing-mapping-service.test.ts --runInBand` -> Passed, 8 tests
- `cmd /c npx jest tests/unit/radiology-billing-mapping-service.test.ts tests/unit/radiology-service-master-service.test.ts tests/unit/radiology-service-master-validation.test.ts tests/unit/radiology-service.test.ts --runInBand` -> Passed, 27 tests
- `cmd /c npx jest tests/unit/appointments-consultation-charge-service.test.ts tests/unit/laboratory-charge-service.test.ts tests/unit/service-versions-service.test.ts tests/unit/service-versions-validation.test.ts tests/unit/charge-intake-service.test.ts --runInBand` -> Passed, 31 tests

## 19. Browser QA

Browser QA was not performed because no frontend mapping UI was implemented in this sprint.

## 20. Regression Results

Regression checks passed for:

- Radiology Service Master
- Radiology Service validation
- Radiology core service unit flow
- Appointment consultation charge mapping
- Laboratory charge mapping
- Billing Service Version service and validators
- Charge Intake service

## 21. Security Validation

Security validation confirms:

- Existing auth middleware remains in place.
- Existing tenant middleware remains in place.
- Existing permission middleware is used.
- Cross-hospital Billing Service Version mapping is rejected.
- No price edit path is exposed through Radiology.
- No Radiology financial administration privilege escalation was introduced.

## 22. Data Validation

Data validation confirms:

- Radiology Service maps through BillingConfiguration only.
- Billing Service Version remains the financial source.
- BillingConfiguration status remains Billing-owned.
- Existing appointment and laboratory mapping mechanisms were not modified.

## 23. Out of Scope

The following remain out of scope and were not implemented:

- Radiology Charge Adapter
- Charge Intake automation
- PatientCharge creation
- Charge Sheet creation
- Patient Financial Workspace posting
- Invoice
- Payment
- Receipt
- Refund
- Ledger
- Service Charge final UI
- Insurance
- Corporate billing
- Package billing
- Discount calculation
- Tax calculation

## 24. Known Limitations

- No frontend mapping UI was implemented.
- Swagger/OpenAPI documentation was not updated in this sprint.
- Mapping management currently reuses `masters.update`; a future IAM cleanup may introduce more granular Billing Mapping permissions.
- Dedicated normalized mapping table remains a future option if audit/reporting scale exceeds BillingConfiguration JSON.

## 25. Future Integration Boundary

Next sprint may implement Radiology Charge Adapter / Charge Intake integration using:

- Trigger: Result Approved
- Pricing timestamp: `resultApprovedAt`
- Source reference format: `{RAD_ORDER_NUMBER}:ITEM:{LINE_NUMBER}:RAD`
- Mapping resolution: explicit approved Billing Service Version
- Financial entry point: Charge Intake only

## 26. Final Decision

🟡 IMPLEMENTED WITH MINOR OBSERVATIONS – NO P0/P1 BLOCKERS

Authorized next activity:

SPRINT8_3C_2_RADIOLOGY_CHARGE_ADAPTER_IMPLEMENTATION_v1.0
