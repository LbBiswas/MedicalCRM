# SPRINT8_3C_3B_RADIOLOGY_BILLING_MAPPING_CERTIFICATION_FIXTURE_IMPLEMENTATION_REPORT

## 1. Executive Summary

Sprint8_3C_3B remediated the browser certification blocker from Sprint8_3C_3A by adding an idempotent governed Radiology Billing Mapping fixture.

The fixture maps `RSV2026000001` to an explicit Billing-owned service/version:

- Billing Service: `RAD-QA-FIXTURE`
- Billing Service Name: `Radiology Service Billing QA Fixture`
- Billing Service Version: `v1`
- Approval State: `APPROVED`
- Catalog State: `ACTIVE`
- Effective From: `2026-01-01`
- Effective To: `null`
- Price: `2500.00`
- Currency: `INR`
- Unit: `EACH`

Final Decision: 🟢 GOVERNED RADIOLOGY BILLING FIXTURE READY – READY FOR 8.3C.3A RE-RUN

## 2. Original Certification Blocker

Reference: `SPRINT8_3C_3A_RADIOLOGY_SERVICE_CHARGE_BROWSER_QA_CERTIFICATION_REPORT.md`

Original blocker:

`S8C3A-BLOCKER-001`

No existing Radiology Service had a configured active Billing Mapping. Browser QA could not certify resolved Service Charge amount, Billing Service Version display, backend/browser price cross-check, or mapped-service order workflow.

## 3. Fixture Objective

Provide at least one deterministic Radiology Service capable of resolving:

Radiology Service → Billing Mapping → Explicit Billing Service Version → Approved + Active + Effective → Known Billing Price → Service Charge UI.

## 4. Existing Data Audit

Existing environment contained Radiology services including `RSV2026000001`, but browser certification found they resolved to `Billing configuration required`.

The approved architecture already supported JSON-backed `BillingConfiguration` mappings using configuration code:

`RADIOLOGY_SERVICE_MAPPING`

No schema change was required.

## 5. Selected Radiology Service

Selected service:

`RSV2026000001`

Existing service name observed after fixture resolution:

`QATest`

The fixture reuses this existing active Radiology Service when present. If absent in a new development database, seed creates a QA-only Radiology Service using the same deterministic service number.

## 6. Billing Service

Created/reused Billing-owned fixture service:

- Service Code: `RAD-QA-FIXTURE`
- Service Name: `Radiology Service Billing QA Fixture`
- Category: `RADIOLOGY`
- Status: `ACTIVE`

This is not a Consultation service and is not the unrelated Charge Sheet QA validation service.

## 7. Billing Service Version

Created/reused explicit Billing Service Version:

- Version Number: `1`
- Approval Status: `APPROVED`
- Effective From: `2026-01-01`
- Effective To: `null`
- Price: `2500.00`
- Unit: `EACH`

The Radiology mapping points directly to this explicit version ID. No latest-version fallback was introduced.

## 8. Billing Mapping

Mapping mechanism:

`BillingConfiguration.configurationValue.mappings[]`

Mapping fields:

- `configurationKey`: `RSV2026000001`
- `radiologyServiceNumber`: `RSV2026000001`
- `billingServiceId`: internal Billing Service UUID
- `billingServiceVersionId`: internal Billing Service Version UUID
- `serviceVersionId`: same explicit Billing Service Version UUID
- `businessIdentifier`: `RAD-QA-FIXTURE`
- `status`: `ACTIVE`
- `effectiveFrom`: `2026-01-01`
- `effectiveTo`: `null`
- `priority`: `0`
- `fixturePurpose`: `Sprint8_3C_3A Radiology Service Charge browser QA certification`

## 9. Price

Governed test price:

`2500.00`

The price is owned by `BillingServiceVersion`, not Radiology Service Master.

## 10. Currency

Currency resolves using existing Radiology Billing Mapping response behavior:

`INR`

No new currency mechanism was introduced.

## 11. Effective Dates

- Effective From: `2026-01-01`
- Effective To: `null`

Runtime `asOf` validation on `2026-08-11T00:00:00.000Z` resolved successfully.

Historical `asOf` validation before the effective date returned pending configuration with no amount:

- `resolutionStatus`: `PENDING_CONFIGURATION`
- `mappingState`: `PENDING_CONFIGURATION`
- `amount`: `null`

## 12. Approval State

Billing Service Version approval state:

`APPROVED`

Billing Service catalog state:

`ACTIVE`

The resolver was not changed and still requires approved/effective versions.

## 13. Hospital Scope

The fixture is seeded under hospital `HOSP1`.

The selected Radiology Service, Billing Service, Billing Service Version, and `BillingConfiguration` belong to the same hospital scope.

## 14. Business Identifiers

Browser-certifiable identifiers:

- Radiology Service: `RSV2026000001`
- Billing Service: `RAD-QA-FIXTURE`

Internal UUIDs remain database identifiers only.

## 15. Fixture Mechanism

Implemented through the existing Prisma seed mechanism:

`npm run prisma:seed`

Files changed:

- `backend/prisma/seed.ts`
- `backend/src/modules/radiology/radiology-billing-certification-fixture.ts`
- `backend/tests/unit/radiology-billing-certification-fixture.test.ts`

No Prisma migration was created.

## 16. Idempotency

The fixture is idempotent:

- Billing Service count for `RAD-QA-FIXTURE`: `1`
- Billing Service Version count for `RAD-QA-FIXTURE`: `1`
- Radiology mapping count in `RADIOLOGY_SERVICE_MAPPING`: `1`

Final idempotency check:

- Before seed config version: `4`
- After seed config version: `4`

The seed uses structural JSON comparison so PostgreSQL JSON key ordering does not trigger unnecessary updates.

## 17. Runtime Resolution Validation

Runtime resolver output for:

`RSV2026000001`

with:

`asOf = 2026-08-11T00:00:00.000Z`

Result:

- `resolutionStatus`: `RESOLVED`
- `mappingState`: `CONFIGURED`
- `billingServiceCode`: `RAD-QA-FIXTURE`
- `billingServiceName`: `Radiology Service Billing QA Fixture`
- `billingServiceVersion`: `v1`
- `billingServiceVersionNumber`: `1`
- `amount`: `2500`
- `price`: `2500`
- `currencyCode`: `INR`
- `unit`: `EACH`
- `configurationStatus`: `ACTIVE`

## 18. asOf Validation

Valid `asOf`:

- `2026-08-11T00:00:00.000Z`
- Result: `RESOLVED`

Historical `asOf` before effective date:

- `2025-12-31T00:00:00.000Z`
- Result: `PENDING_CONFIGURATION`
- Amount: `null`

## 19. Browser Smoke Test

Limited browser smoke test executed:

URL:

`http://localhost:5173/radiology/services/RSV2026000001`

Observed:

- Service Charge visible.
- Amount visible as `₹2,500.00`.
- Preview text visible: `Read-only preview from RAD-QA-FIXTURE v1`.
- No pending configuration state.
- No UUID visible.
- No Consultation Fee terminology visible.
- No captured console errors/warnings.

Screenshot:

`qa-screenshots/sprint8_3c_3b_radiology_billing_mapping_fixture/01_mapped_radiology_service_charge_smoke.png`

## 20. Financial Boundary Verification

The fixture did not invoke or create:

- Charge Intake
- PatientCharge
- ChargeSheet
- Invoice
- Payment
- Receipt
- Refund
- Ledger

Read-only count snapshot after fixture:

- PatientCharge: `6`
- ChargeSheet: `6`
- Invoice: `5`
- Payment: `2`
- Receipt: `2`
- Refund: `1`
- Ledger: `4`

These are existing environment records; the fixture added no financial posting workflow.

## 21. Regression Tests

Validation executed:

- `npm run typecheck`: PASS
- `npm run lint`: PASS
- `npm run build`: PASS
- `npx jest tests/unit/radiology-billing-mapping-service.test.ts tests/unit/radiology-billing-certification-fixture.test.ts --runInBand`: PASS, 18 tests

Regression suite executed:

- `service-versions-service.test.ts`: PASS
- `service-versions-validation.test.ts`: PASS
- `appointments-consultation-charge-service.test.ts`: PASS
- `laboratory-charge-service.test.ts`: PASS
- `charge-intake-service.test.ts`: PASS

Regression result:

31 tests passed across 5 suites.

## 22. Known Limitations

- This sprint creates a QA certification fixture only.
- It does not authorize Radiology Charge Adapter implementation.
- It does not create a PatientCharge, ChargeSheet, Invoice, Payment, Receipt, Refund, or Ledger entry.
- Restricted-permission browser certification still requires a governed RBAC fixture if that path is mandatory.
- Full browser certification remains required before financial integration.

## 23. Certification Rerun Instructions

After this fixture sprint, run:

`SPRINT8_3C_3A_RADIOLOGY_SERVICE_CHARGE_BROWSER_QA_CERTIFICATION_v1.0 — RE-RUN`

The rerun must verify:

- Resolved Service Charge.
- Backend/browser price cross-check.
- Explicit Billing Service Version.
- Mapped-service order flow.
- Permission behavior where fixture exists.
- Financial boundary.
- Screenshots.

Use:

- Radiology Service: `RSV2026000001`
- Expected browser amount: `₹2,500.00`
- Expected backend amount: `2500`
- Expected currency: `INR`
- Expected Billing Service Version: `RAD-QA-FIXTURE v1`

## 24. Final Decision

🟢 GOVERNED RADIOLOGY BILLING FIXTURE READY – READY FOR 8.3C.3A RE-RUN

Authorized next activity only:

`SPRINT8_3C_3A_RADIOLOGY_SERVICE_CHARGE_BROWSER_QA_CERTIFICATION_v1.0 — RE-RUN`

Do not authorize `SPRINT8_3C_4_RADIOLOGY_CHARGE_ADAPTER_IMPLEMENTATION_v1.0` until browser re-certification passes.
