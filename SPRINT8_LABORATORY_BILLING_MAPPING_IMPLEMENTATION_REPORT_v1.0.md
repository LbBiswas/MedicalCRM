# SPRINT8 Laboratory Billing Mapping Implementation Report v1.0

## 1. Executive Summary

Sprint8 Laboratory Billing Mapping implementation is complete.

The Laboratory module now supports governed Billing Service Version mapping for Lab Tests using the existing BillingConfiguration storage model. Laboratory financial charge creation no longer relies on the deprecated LabTest price as the authoritative billing price. When a lab order item reaches SAMPLE_RECEIVED, charge automation requires a valid active approved Billing Service Version mapping and blocks financial charge creation when configuration is missing or invalid.

Final decision: 🟢 LABORATORY BILLING MAPPING IMPLEMENTATION COMPLETE

## 2. Scope Implemented

- Laboratory billing mapping backend foundation.
- Business identifier mapping route using Lab Test Code.
- Mapping read, preview, upsert, and deactivate operations.
- Dedicated RBAC permission constants.
- Audit events for mapping lifecycle.
- Charge automation hardening for missing or invalid billing configuration.
- Retry-safe SAMPLE_RECEIVED charge automation path.
- Laboratory UI billing mapping panel on Lab Test edit page.
- Legacy price labeling to prevent source-of-truth confusion.
- Focused backend unit tests.

## 3. Backend Changes

Added:

- `backend/src/modules/laboratory/laboratory-billing-mapping.dto.ts`
- `backend/src/modules/laboratory/laboratory-billing-mapping.repository.ts`
- `backend/src/modules/laboratory/laboratory-billing-mapping.service.ts`
- `backend/src/modules/laboratory/laboratory-billing-mapping.validators.ts`
- `backend/tests/unit/laboratory-billing-mapping-service.test.ts`

Modified:

- `backend/src/modules/laboratory/laboratory.controller.ts`
- `backend/src/modules/laboratory/laboratory.routes.ts`
- `backend/src/modules/laboratory/laboratory.service.ts`
- `backend/src/modules/laboratory/laboratory-charge.service.ts`
- `backend/src/modules/rbac/rbac.constants.ts`

## 4. Frontend Changes

Added:

- `src/features/laboratory/components/LabTestBillingMappingPanel.tsx`

Modified:

- `src/features/laboratory/api/labTestsApi.ts`
- `src/features/laboratory/hooks/useLabTests.ts`
- `src/features/laboratory/queryKeys/laboratory.queryKeys.ts`
- `src/features/laboratory/types/api.ts`
- `src/features/laboratory/permissions/laboratory.permissions.ts`
- `src/features/laboratory/components/index.ts`
- `src/features/laboratory/pages/LabTestEditPage.tsx`
- `src/features/laboratory/components/LabTestForm.tsx`
- `src/features/laboratory/components/LabTestTable.tsx`
- `src/features/laboratory/components/LabTestDetailsCard.tsx`

## 5. APIs Added

- `GET /lab-tests/code/:testCode/billing-mapping`
- `POST /lab-tests/code/:testCode/billing-mapping/preview`
- `PUT /lab-tests/code/:testCode/billing-mapping`
- `PATCH /lab-tests/code/:testCode/billing-mapping/deactivate`

These routes use Lab Test Code as the visible business identifier. UUIDs remain internal for backend relationships.

## 6. Permissions Added

- `lab_tests.billing_mapping.read`
- `lab_tests.billing_mapping.update`
- `lab_tests.billing_mapping.deactivate`

## 7. Audit Events Implemented

- `laboratory.billing_mapping.created`
- `laboratory.billing_mapping.updated`
- `laboratory.billing_mapping.deactivated`
- `laboratory.billing_mapping.resolution_failed`
- `laboratory.charge.blocked.invalid_billing_configuration`

## 8. Charge Automation Behavior

The SAMPLE_RECEIVED trigger remains unchanged.

Financial charge creation now resolves the approved Billing Service Version through the governed mapping. If the mapping is missing, inactive, ambiguous, expired, unapproved, or otherwise invalid, the charge is blocked and the failure is logged/audited. No fallback to deprecated LabTest price is used.

Retry behavior was added for already SAMPLE_RECEIVED items so operational remediation can re-run charge automation safely through the existing idempotency key.

## 9. Legacy Price Compatibility

`LabTest.price` remains available for backward compatibility only.

UI labels now display it as Legacy Price where touched by this sprint. Authoritative governed financial pricing is the Billing Service Version price.

## 10. Validation Results

Backend:

- Typecheck: Passed
- Lint: Passed
- Build: Passed
- Existing full backend test suite before the new focused test: Passed, 80 suites, 509 tests
- Focused Laboratory Billing Mapping test: Passed, 1 suite, 6 tests

Frontend:

- Lint: Passed with existing warnings outside this sprint
- Production build: Passed
- Project-wide TypeScript check: Failed due to pre-existing legacy frontend type errors in AppRouter, Medicine, Bills, shared component typings, and older Laboratory form utilities. No reported typecheck failure was introduced by the new Lab Billing Mapping panel or API hooks.

## 11. Dependency Impact

- No new npm dependencies.
- No Prisma schema change.
- No database migration.
- No new Billing table.
- No charge trigger change.
- No controller or route behavior outside Laboratory billing mapping endpoints.

## 12. Manual Verification Checklist

- Open Lab Test Catalog.
- Edit a Lab Test by business test code context.
- Confirm Billing Configuration panel is visible when user has read permission.
- Search approved Billing Service Versions.
- Configure mapping.
- Confirm mapping displays Billing Service code, version, amount, currency, effective dates, and status.
- Deactivate mapping.
- Create a lab order using the mapped Lab Test.
- Move item to SAMPLE_RECEIVED.
- Confirm charge automation succeeds only when mapping is valid.
- Remove or invalidate mapping and retry SAMPLE_RECEIVED.
- Confirm charge is blocked with an actionable billing configuration message.

## 13. Known Observations

- Swagger/OpenAPI documentation was not expanded in this implementation pass.
- Frontend project-wide typecheck remains blocked by legacy issues unrelated to this sprint.
- Full browser QA was not executed in this pass.

## 14. Final Decision

🟢 LABORATORY BILLING MAPPING IMPLEMENTATION COMPLETE
