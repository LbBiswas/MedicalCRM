# SPRINT8 Laboratory Billing Mapping Certification and Billing Approval UI Report v1.0

## 1. Executive Summary

Laboratory Billing Mapping was revalidated and the approved Billing Approval UI improvements were implemented for Radiology and Laboratory entry points.

The shared Billing Catalog remains the single backend domain for Billing Services and Billing Service Versions. Radiology Billing and Laboratory Billing are now department-specific UI entry points into the same shared workflow, filtered by the existing `BillingService.category` discriminator. Pending approval counts are provided by a new hospital-scoped Billing Catalog summary endpoint.

Final certification is partial because full browser/manual workflow certification could not be completed from the in-app browser binding in this session.

## 2. Sprint Scope

- Certify current Laboratory Billing Mapping implementation.
- Add Radiology Billing and Laboratory Billing UI entry points.
- Add pending approval count indicators.
- Preserve generic `/billing/services` compatibility.
- Reuse existing Billing Service Version approval lifecycle.
- Avoid duplicate Billing/Laboratory/Radiology pricing backend domains.

## 3. Inputs Reviewed

- `AGENTS.md`
- `SPRINT8_LABORATORY_BILLING_MAPPING_ARCHITECTURE_ALIGNMENT_REPORT_v1.0.md`
- `SPRINT8_LABORATORY_BILLING_MAPPING_IMPLEMENTATION_PLAN_v1.0.md`
- `SPRINT8_LABORATORY_BILLING_MAPPING_IMPLEMENTATION_REPORT_v1.0.md`
- Existing Billing Catalog backend routes, validators, repository, service, DTOs, and tests.
- Existing Billing Services frontend page, hooks, API client, constants, and Billing Home page.
- Existing RBAC permission constants.
- Existing Laboratory Billing Mapping implementation.
- Existing Radiology Billing Mapping implementation.

## 4. Baseline Repository State

Initial working tree already contained uncommitted Laboratory Billing Mapping implementation files from the previous sprint and generated `tsconfig.app.tsbuildinfo`.

`tsconfig.app.tsbuildinfo` is generated TypeScript build metadata. It remained modified because it was already present in the baseline and should be handled according to repository cleanup policy, not silently reverted during this sprint.

## 5. Laboratory Billing Mapping Certification Results

Automated certification passed for the focused Laboratory Billing Mapping unit tests.

Verified by tests:

- Valid Lab Test Code mapping resolves to approved Billing Service Version price.
- Missing configuration returns pending configuration state.
- Mapping creation stores data through `BillingConfiguration`.
- Mapping creation audits lifecycle change.
- Unknown Lab Tests are rejected.
- Unapproved Billing Service Versions are rejected.
- Configuration version conflict is rejected.

Browser/manual certification was not completed.

## 6. Browser / Manual Verification Results

Status: Blocked.

Reason: the in-app browser runtime connected, but page state/documentation output was not inspectable from the available browser binding in this session. No reliable click/type/read workflow could be performed, so no browser PASS claim is made.

Required flows still needing manual/browser certification:

- Laboratory mapping create/update/deactivate/restore.
- Valid SAMPLE_RECEIVED charge creation.
- Missing mapping charge block.
- Invalid mapping/version charge block.
- Retry/remediation duplicate protection.
- Radiology Billing card navigation.
- Laboratory Billing card navigation.
- Pending count updates after submit/approve/reject.
- Unauthorized and cross-hospital behavior.

## 7. Radiology Billing Quick Action Implementation

Implemented a Radiology Billing entry on the Billing workspace.

Navigation:

- `/billing/services?category=RADIOLOGY`

The route preserves the shared `/billing/services` page and initializes its category filter to `RADIOLOGY`.

## 8. Laboratory Billing Quick Action Implementation

Implemented a Laboratory Billing entry on the Billing workspace.

Navigation:

- `/billing/services?category=LABORATORY`

The route preserves the shared `/billing/services` page and initializes its category filter to `LABORATORY`.

## 9. Department Classification / Filtering Architecture

Repository evidence confirms `BillingService.category` exists and is already supported by Billing Service search.

Decision:

- Radiology Billing uses `category = RADIOLOGY`.
- Laboratory Billing uses `category = LABORATORY`.
- No new department discriminator was created.
- No duplicate Billing backend was created.

## 10. Pending Approval Count Architecture

Added a small shared Billing Catalog summary endpoint:

- `GET /billing/services/pending-approval-summary?categories=RADIOLOGY,LABORATORY`

The endpoint counts `BillingServiceVersion` records where:

- `approvalStatus = PENDING`
- parent `BillingService.category` matches the requested category
- parent `BillingService.hospitalId` matches the authenticated hospital context
- parent `BillingService.deletedAt = null`

Count badges are shown only when count is greater than zero.

## 11. Approval Workflow Integration

Existing Billing Service Version approval lifecycle remains unchanged:

- Create version
- Submit version
- Approve version
- Reject version
- Activate/deactivate approved versions

Existing approve/reject backend permissions remain authoritative. The new UI only links users into the filtered shared workflow.

## 12. RBAC Review and Enforcement

Reused existing permissions:

- View Billing Services: `billing.service.read`
- View pending approval counts: `billing.service-version.read`
- Create Billing Service: `billing.service.create`
- Create Billing Service Version: `billing.service-version.create`
- Submit Version: `billing.service-version.submit`
- Approve Version: `billing.service-version.approve`
- Reject Version: `billing.service-version.reject`

No new approval permission was added. Viewer permission was not upgraded into approval authority.

## 13. Hospital Isolation Verification

Backend repository implementation scopes pending counts by `hospitalId`.

Automated service test verifies the service passes hospital scope into the repository. Direct browser/manual cross-hospital certification remains blocked.

## 14. API Changes

Added:

- `GET /billing/services/pending-approval-summary`

Validation:

- `categories` query parameter is required.
- Allowed categories are only `RADIOLOGY` and `LABORATORY`.

Response shape:

```json
{
  "items": [
    { "category": "RADIOLOGY", "pendingApprovalCount": 0 },
    { "category": "LABORATORY", "pendingApprovalCount": 0 }
  ]
}
```

## 15. Frontend Changes

- Billing Home now shows Radiology Billing and Laboratory Billing work entries.
- Department entries link to `/billing/services` with category query filters.
- Pending approval badges show when counts are greater than zero.
- Billing Services page now initializes its category filter from `?category=...`.
- Billing Catalog API/hook/types support pending approval summaries.

## 16. Backend Changes

- Billing Catalog DTOs include pending approval summary response types.
- Billing Catalog repository counts pending versions by category and hospital scope.
- Billing Catalog service exposes normalized pending approval summary.
- Billing Catalog controller exposes the summary response.
- Billing Catalog routes expose the summary endpoint with authentication, tenant middleware, permission check, validation, and audit middleware.

## 17. Exact Files Changed

Backend:

- `backend/src/modules/billing/catalog-management.controller.ts`
- `backend/src/modules/billing/catalog-management.dto.ts`
- `backend/src/modules/billing/catalog-management.repository.ts`
- `backend/src/modules/billing/catalog-management.repository.interface.ts`
- `backend/src/modules/billing/catalog-management.routes.ts`
- `backend/src/modules/billing/catalog-management.service.ts`
- `backend/src/modules/billing/catalog-management.validators.ts`
- `backend/tests/unit/billing-catalog-management-service.test.ts`

Frontend:

- `src/features/billing/__tests__/billing-home-page.test.tsx`
- `src/features/billing/api/billingCatalogApi.ts`
- `src/features/billing/constants/billingCatalog.constants.ts`
- `src/features/billing/hooks/useBillingCatalog.ts`
- `src/features/billing/pages/BillingHomePage.tsx`
- `src/features/billing/pages/BillingServicesPage.tsx`
- `src/features/billing/types/billingCatalog.types.ts`

Report:

- `SPRINT8_LABORATORY_BILLING_MAPPING_CERTIFICATION_AND_BILLING_APPROVAL_UI_REPORT_v1.0.md`

## 18. Regression Results

Backend:

- Typecheck: Passed
- Lint: Passed
- Build: Passed
- Full backend tests: Passed, 81 suites, 516 tests, 7 todo
- Focused tests: Passed, 2 suites, 15 tests

Frontend:

- Lint: Passed with existing warnings from backend files included by root lint
- Production build: Passed
- Focused Billing Home test: Passed after rerun outside sandbox due `spawn EPERM`
- Project-wide typecheck: Failed due known legacy TypeScript issues outside this sprint

## 19. Known Pre-existing Issues

- Project-wide frontend typecheck remains blocked by legacy errors in AppRouter, Bills, Medicine, shared component typings, older Laboratory forms, and related legacy modules.
- Root lint reports warnings for existing unused ESLint-disable comments in backend Radiology/Laboratory files.
- Full browser/manual certification remains unavailable from this session.

## 20. New Issues Introduced

No new automated backend, build, lint, or focused frontend test failures were introduced.

Remaining limitation:

- Browser/manual certification is incomplete.

## 21. Acceptance Criteria

Laboratory Billing Mapping:

- Billing Service Version remains authoritative: Passed by implementation and focused tests.
- LabTest.price is not used as silent financial fallback: Passed by implementation review and focused tests.
- SAMPLE_RECEIVED remains trigger: Preserved.
- Valid mapping creates governed charge successfully: Automated charge path previously covered; browser/manual not completed.
- Missing mapping blocks financial charge: Implemented; browser/manual not completed.
- Invalid mapping/version blocks financial charge: Implemented; browser/manual not completed.
- Blocked charge is observable: Implemented through logging/audit.
- Retry/remediation works: Implemented; browser/manual not completed.
- Duplicate retry does not duplicate charge: Existing idempotency preserved; browser/manual not completed.
- Historical records remain unchanged: No migration/schema/history update performed.
- Relevant RBAC is enforced: Route permissions present.
- Relevant audit behavior remains functional: Focused tests cover mapping audit.

Billing Approval UI:

- Existing generic Billing Services behavior analyzed: Passed.
- Radiology Billing entry implemented safely: Passed.
- Laboratory Billing entry implemented safely: Passed.
- Both use shared Billing domain: Passed.
- No duplicate approval backend created: Passed.
- Department filtering is correct by existing category discriminator: Passed.
- Pending approval count is accurate by backend query design: Passed by unit coverage.
- Radiology/Laboratory count separation: Passed by category-scoped implementation.
- Approval/rejection updates count after React Query invalidation: Implemented via shared cache invalidation; browser/manual not completed.
- Counts respect hospital scope: Backend-scoped; browser/manual cross-hospital not completed.
- Counts respect authorization: Backend route uses `billing.service-version.read`.
- Viewer permission does not grant approval: Passed.
- Existing Radiology workflow regression: Automated focused tests pass; browser/manual not completed.
- `/billing/services` compatibility preserved: Passed.

## 22. Explicit Non-Goals Confirmed

- No Laboratory Billing Mapping redesign.
- No new LaboratoryBillingMapping table.
- No separate Laboratory Billing backend domain.
- No duplicate Billing Service Version logic.
- No new notification/read-receipt infrastructure.
- No broad legacy frontend TypeScript cleanup.
- No SAMPLE_RECEIVED trigger change.
- No historical financial record modification.

## 23. Final Certification Status

🟡 SPRINT8 PARTIALLY CERTIFIED — BLOCKERS / REMAINING WORK DOCUMENTED
