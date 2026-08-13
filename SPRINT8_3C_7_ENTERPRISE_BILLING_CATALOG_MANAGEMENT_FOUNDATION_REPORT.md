# SPRINT8_3C_7 Enterprise Billing Catalog Management Foundation Report

## 1. Executive Summary

Sprint 8.3C.7 implemented the missing Billing-owned catalog management foundation for Billing Service and Billing Service Version records.

An authorized catalog user can now:

- Search Billing Services.
- Create a Billing Service using `serviceCode` as the visible business identifier.
- Open Billing Service detail by `serviceCode`.
- Update safe Billing Service metadata.
- Create a Billing Service Version.
- Enter price, unit, and effective dates.
- View version history from actual `BillingServiceVersion` records.

New Billing Service Versions are created as `DRAFT`. They are not approved, not activated, and remain excluded from the existing approved-active Billing Service Version search used by Radiology and charge intake selection.

Final decision: 🟡 FOUNDATION IMPLEMENTED WITH MINOR OBSERVATIONS – READY FOR SPRINT8_3C_8

## 2. Governance References

Reviewed and applied:

- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_0A_3_ENTERPRISE_BILLING_CATALOG_DESIGN.md`
- `SPRINT8_0A_4_ENTERPRISE_BILLING_SERVICE_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`
- `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md`
- `SPRINT8_3C_0B_RADIOLOGY_BILLING_MAPPING_OPEN_DECISION_CLOSURE.md`
- `SPRINT8_3C_6_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_UI_AND_LIFECYCLE_REPORT.md`
- `SPRINT8_3C_6B_ENTERPRISE_BILLING_SERVICE_VERSION_MANAGEMENT_GAP_ANALYSIS_REPORT.md`
- Current repository implementation.

## 3. Current State

Before this sprint, the system had `BillingService`, `BillingServiceVersion`, approved-active version search, Radiology billing mapping, and seed-based catalog fixtures. It did not have an operational business-user workflow for creating Billing Services or creating priced Billing Service Versions.

## 4. Architecture Discovery

Existing architecture was preserved:

- Billing owns financial catalog pricing.
- Radiology consumes Billing-owned versions through mapping.
- Existing `/billing/service-versions/search` remains approved-active only.
- Existing audit infrastructure is reused.
- Existing RBAC middleware is reused.
- Existing hospital context middleware is reused.

## 5. Billing Service Implementation

Implemented backend foundation:

- `POST /billing/services/search`
- `POST /billing/services`
- `GET /billing/services/:serviceCode`
- `PATCH /billing/services/:serviceCode`

Implemented frontend:

- `/billing/services`
- `/billing/services/:serviceCode`

Editable foundation fields:

- `serviceName`
- `category`

Status activation/deactivation is not implemented in this sprint.

## 6. Billing Service Version Implementation

Implemented backend foundation:

- `GET /billing/services/:serviceCode/versions`
- `POST /billing/services/:serviceCode/versions`

Implemented frontend:

- Version history in Billing Service detail.
- Create Version dialog.

Version creation stores:

- next deterministic `versionNumber`
- `price`
- `unit`
- `effectiveFrom`
- optional `effectiveTo`
- `approvalStatus = DRAFT`

## 7. Price Entry

Price is entered operationally through the Billing Service detail page and is stored in `BillingServiceVersion.price`.

Price validation:

- required
- finite number
- non-negative
- max two decimal places

No Radiology price field was added.

## 8. Currency Handling

No `currency` field exists on `BillingServiceVersion`.

The UI displays catalog prices using the existing INR display convention. This is documented as `CURRENCY-GAP` for future governed schema/configuration work. No Prisma field or migration was added.

## 9. Effective Dates

Effective dates are exposed for version creation.

Server-side validation enforces:

- `effectiveFrom` is required.
- `effectiveTo` is optional.
- `effectiveTo >= effectiveFrom` when provided.

Overlap governance is not implemented and remains reserved for Sprint 8.3C.8.

## 10. Version Numbering

Version numbers are assigned backend-side per Billing Service by reading the latest existing version and assigning the next number.

The frontend does not allow arbitrary version-number overwrite.

The existing database uniqueness constraint on `serviceId + versionNumber` remains the final duplicate backstop.

## 11. Version History

The Billing Service detail page shows read-only version history sourced from actual `BillingServiceVersion` records:

- Version
- Price
- Unit
- Effective From
- Effective To
- Approval Status

No fabricated history is displayed.

## 12. Approval Boundary

This sprint does not implement:

- submit
- approve
- reject
- activate
- deactivate
- overlap prevention
- final historical immutability

New versions remain `DRAFT`, preserving the existing financial resolution boundary.

## 13. RBAC

Added specific permission constants:

- `billing.service.read`
- `billing.service.create`
- `billing.service.update`
- `billing.service-version.read`
- `billing.service-version.create`
- `billing.service-version.update`

Existing broad `masters.update` was not used for Billing catalog management.

Administrative note: permission assignment/seeding for actual users must be completed through the existing RBAC administration/governance process if the environment does not auto-sync new permission constants.

## 14. Hospital Isolation

All backend operations derive hospital scope from authenticated request context.

Client-provided hospital IDs are not accepted as authoritative catalog-management input.

Billing Service Version operations resolve parent Billing Service by `hospitalId + serviceCode`, preventing cross-hospital version creation.

## 15. Audit

Reused existing `AuditRepository` and request audit middleware.

Lifecycle audit events added:

- `billing.catalog.service.created`
- `billing.catalog.service.updated`
- `billing.catalog.service_version.created`

Audit metadata includes safe business context such as `serviceCode`, category, version number, price, unit, approval status, and effective dates.

## 16. Business Identifiers

The UI uses `serviceCode` as the Billing Service business identifier.

No UUID is used in:

- Billing Service URL
- page title
- breadcrumb-like header
- table row label
- visible form fields

Internal UUIDs remain backend/database identifiers only.

## 17. API Changes

Added foundation catalog-management APIs:

- `POST /billing/services/search`
- `POST /billing/services`
- `GET /billing/services/:serviceCode`
- `PATCH /billing/services/:serviceCode`
- `GET /billing/services/:serviceCode/versions`
- `POST /billing/services/:serviceCode/versions`

Preserved:

- `POST /billing/service-versions/search`

No approval/activation APIs were added.

## 18. Frontend Changes

Added:

- Billing Services list page.
- Billing Service detail page.
- Create Billing Service dialog.
- Create Billing Service Version dialog.
- Billing Catalog API client.
- Billing Catalog React Query hooks.
- Billing Catalog route constants.
- Billing navigation entry.
- Billing home shortcut.

Updated:

- Existing shared Billing Service search dialog terminology to “Select Approved Billing Service Version.”

## 19. Database Changes

No Prisma schema changes.

No migrations.

No database redesign.

The implementation uses existing:

- `BillingService`
- `BillingServiceVersion`
- `AuditLog`

## 20. Financial Safety

Financial safety preserved:

- New versions are `DRAFT`.
- Existing approved-active search remains unchanged.
- New draft versions are not eligible for Radiology mapping selection through `/billing/service-versions/search`.
- Catalog creation does not create `PatientCharge`, `ChargeSheet`, `Invoice`, `Payment`, `Receipt`, `Refund`, or `Ledger`.

## 21. Radiology Regression

Radiology mapping and resolver code paths were not changed.

The approved-active search contract remains:

- parent Billing Service must be `ACTIVE`
- Billing Service Version must be `APPROVED`
- effective date must match
- hospital must match

Existing `RAD-QA-FIXTURE` data was not deleted or mutated.

## 22. Browser QA

Browser QA could not be completed with screenshot evidence in this run because the in-app browser bridge did not return usable tab inspection output. No screenshots were fabricated.

Manual/browser QA remains required in an environment where:

- frontend is running at the expected local URL
- backend is running
- the signed-in user has the new Billing catalog permissions assigned

## 23. Screenshot Evidence

Required screenshot directory was not populated because real browser state could not be captured through the in-app browser bridge during this run.

Required future evidence:

- `01_billing_catalog_list.png`
- `02_create_billing_service.png`
- `03_billing_service_created.png`
- `04_billing_service_detail.png`
- `05_create_version.png`
- `06_price_entered.png`
- `07_version_created.png`
- `08_version_history.png`
- `09_unapproved_version_not_selectable.png`
- `10_business_identifier_visibility.png`

## 24. Backend Tests

Added focused backend tests:

- `backend/tests/unit/billing-catalog-management-validation.test.ts`
- `backend/tests/unit/billing-catalog-management-service.test.ts`

Results:

- 2 test suites passed.
- 9 tests passed.

## 25. Frontend Tests

Added focused frontend test:

- `src/features/billing/__tests__/billing-catalog-management.test.ts`

Results:

- 1 test file passed.
- 3 tests passed.

## 26. Security

Security posture:

- Auth middleware applied.
- Tenant/hospital middleware applied.
- Specific catalog permissions applied.
- Hospital context is server-derived.
- UUIDs are not displayed in catalog UI.
- Prisma/internal errors are not intentionally exposed.

## 27. Performance

Catalog list uses paginated backend search.

Version history is scoped to a selected Billing Service.

No N+1 version lookup was introduced in the list path; the repository includes versions with the service query.

## 28. Known Limitations

- `CURRENCY-GAP`: `BillingServiceVersion` has no currency field.
- New catalog permissions may require RBAC seeding/assignment before users can access the UI.
- Version overlap prevention is not implemented.
- Approval and activation are not implemented.
- Final approved-version immutability is not implemented.
- Browser QA screenshot evidence was not captured in this run.
- Full frontend `npm run typecheck` still reports pre-existing legacy diagnostics outside this sprint; focused Billing catalog diagnostics were clean.

## 29. Sprint 8.3C.8 Handoff Requirements

Sprint 8.3C.8 should implement governed:

- submit for approval
- approval
- rejection
- activation
- deactivation
- overlap prevention
- immutable approved-version behavior
- Catalog Manager / Finance Approver separation
- final approval audit semantics
- currency source/schema/configuration decision
- RBAC permission seeding/assignment confirmation

## 30. Final Decision

🟡 FOUNDATION IMPLEMENTED WITH MINOR OBSERVATIONS – READY FOR SPRINT8_3C_8

## 31. Next Authorized Governance Step

Authorize only:

`SPRINT8_3C_8_BILLING_SERVICE_VERSION_APPROVAL_AND_ACTIVATION_WORKFLOW_v1.0`

Do not claim approval, activation, overlap governance, or final immutability as completed by this sprint.
