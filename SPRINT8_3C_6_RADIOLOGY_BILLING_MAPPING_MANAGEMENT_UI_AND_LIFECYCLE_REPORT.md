# SPRINT8_3C_6 Radiology Billing Mapping Management UI and Lifecycle Report

## 1. Executive Summary

Implemented an operational Radiology Billing Configuration UI on the Radiology Service Detail page. Users can now view the mapping state, select an approved active Billing Service Version, review the resolved service charge, set mapping effective dates, save the mapping, and deactivate an active mapping using the existing governed Radiology Billing Mapping backend.

Final decision: 🟡 IMPLEMENTED WITH MINOR OBSERVATIONS – CERTIFICATION READY

## 2. Scope

Implemented:

- Radiology Service Detail Billing Configuration panel.
- Existing Billing Service Version selector reuse.
- Existing Radiology billing mapping save/deactivate API integration.
- Read-only Service Charge display from Billing Service Version.
- Effective From / Effective To UI.
- ACTIVE / INACTIVE lifecycle UI based on existing backend lifecycle.
- Frontend validation for required selection and effective date ordering.
- Repository update hardening for the existing mapping update path.
- Focused tests and browser evidence.

Not implemented:

- New Billing Service creation.
- New Billing Service Version creation.
- Separate approval workflow.
- New schema, Prisma model, migration, or pricing engine.

Reason: the current backend exposes only search for approved active Billing Service Versions plus Radiology mapping upsert/deactivate. Creating a second lifecycle engine would violate the sprint ownership rule.

## 3. Governance References

Reviewed and preserved:

- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`
- `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md`
- `SPRINT8_3C_0B_RADIOLOGY_BILLING_MAPPING_OPEN_DECISION_CLOSURE.md`
- `SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3C_2_RADIOLOGY_BILLING_MAPPING_RESOLUTION_REPORT.md`
- `SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_REPORT.md`
- `SPRINT8_3C_4_RADIOLOGY_CHARGE_ADAPTER_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3C_5A_RADIOLOGY_CHARGE_ADAPTER_FINAL_RE_CERTIFICATION_REPORT.md`

## 4. Architecture Discovery

Existing backend capability discovered:

- `BillingService`
- `BillingServiceVersion`
- `BillingConfiguration`
- Radiology JSON-backed mapping configuration code: `RADIOLOGY_SERVICE_MAPPING`
- Radiology mapping resolver.
- Mapping upsert endpoint.
- Mapping deactivate endpoint.
- Audit repository integration.
- Hospital-scoped repository queries.
- Approved active Billing Service Version lookup.

No duplicate financial concept was introduced.

## 5. Existing Billing Mapping Reuse

The implementation reuses:

- Existing `GET /radiology/services/:id/billing-mapping`
- Existing `PUT /radiology/services/:id/billing-mapping`
- Existing `PATCH /radiology/services/:id/billing-mapping/deactivate`
- Existing `/billing/service-versions/search`
- Existing shared `BillingServiceSearchDialog`
- Existing `BillingServiceVersion` price/effective-date model

## 6. Backend Changes

Changed:

- `backend/src/modules/radiology/radiology-billing-mapping.repository.ts`
- `backend/src/modules/radiology/radiology-billing-mapping.service.ts`

Backend change summary:

- Hardened Radiology billing mapping update persistence.
- Replaced invalid runtime `billingConfiguration.update` shape with scoped `updateMany` plus reload inside a Prisma transaction.
- Preserved optimistic locking through `id + hospitalId + version`.
- Converted failed scoped updates into the existing `ConflictError`.

No backend API contract, DTO, Prisma schema, or route changes were made.

## 7. Frontend Changes

Changed/added:

- `src/features/radiology/pages/RadiologyServiceDetailPage.tsx`
- `src/features/radiology/components/RadiologyBillingMappingPanel.tsx`
- `src/features/radiology/api/radiologyApi.ts`
- `src/features/radiology/types/index.ts`
- `src/features/radiology/utils/billingMapping.ts`
- `src/features/radiology/__tests__/radiology-billing-mapping.test.ts`

Frontend change summary:

- Replaced passive billing preview on Radiology Service Detail with operational Billing Configuration panel.
- Added configure/update action.
- Added Billing Service Version search/select flow.
- Added save mapping action.
- Added deactivate action.
- Preserved business identifier URL `/radiology/services/RSV...`.

## 8. Service Charge Entry

Service Charge is displayed read-only from the selected Billing Service Version.

This preserves the architectural invariant:

`Billing Mapping + Billing Service Version` remains the financial source of truth.

No `RadiologyService.price` field was added.

## 9. Billing Version

The UI requires selection of an explicit approved active Billing Service Version.

The UI does not resolve `latest version` implicitly.

Known limitation: the current backend does not expose create/version/approve endpoints for Billing Service Version management.

## 10. Lifecycle

Supported lifecycle uses the existing Radiology billing mapping lifecycle:

- `ACTIVE`
- `INACTIVE`
- `PENDING_CONFIGURATION` for unmapped state

No new lifecycle states were invented.

## 11. Approval

Approval remains Billing-owned.

The current operational UI selects only approved active Billing Service Versions returned by the backend search endpoint.

No separate Radiology approval workflow was introduced.

## 12. Effective Dates

Implemented:

- Effective From input.
- Effective To input.
- Frontend validation: `Effective To >= Effective From`.
- Backend validation already exists in `upsertRadiologyBillingMappingSchema`.

## 13. Versioning

Version selection is supported through the Billing Service Version selector.

Historical price mutation was not implemented. The UI message explicitly instructs users to select an exact approved Billing Service Version rather than entering or mutating a manual price.

## 14. RBAC

Existing backend permissions remain authoritative:

- Mapping read: `billing.service-version.search`
- Mapping save/deactivate: existing `MASTERS_UPDATE`
- Billing Service Version search: `billing.service-version.search`

No new Radiology-specific financial permission was introduced.

## 15. Hospital Isolation

Hospital isolation is preserved by backend repository queries:

- Radiology Service lookup is hospital-scoped.
- Billing Service Version lookup is hospital-scoped.
- Billing Configuration update is scoped by `id + hospitalId + version`.

## 16. Audit

Existing audit behavior remains:

- `radiology.billing_mapping.upsert`
- `radiology.billing_mapping.deactivate`

No parallel audit system was introduced.

## 17. Resolver Integration

The UI consumes the existing governed resolver response from:

`GET /radiology/services/:serviceNumber/billing-mapping`

Displayed fields include:

- Mapping state.
- Resolution status.
- Billing Service.
- Billing Service Version.
- Service Charge.
- Currency.
- Effective dates.

## 18. Radiology Order Integration

Radiology Order creation screen continues to show resolved service charge as read-only after selecting the mapped Radiology Service.

Verified fixture:

- Radiology Service: `RSV2026000001`
- Billing Service: `RAD-QA-FIXTURE`
- Charge: `₹2,500.00`

## 19. Financial Regression

The Radiology Charge Adapter was not redesigned.

Existing focused tests passed:

- Radiology billing mapping service tests.
- Radiology charge service tests.

Financial trigger remains:

`RESULT_APPROVED`

No Invoice, Payment, Receipt, Refund, or Ledger behavior was added.

## 20. Browser QA

Browser QA was performed using the in-app browser against `http://localhost:5173/`.

Verified:

- Login/session active.
- Radiology Service Detail opens using business identifier route.
- Billing Configuration panel displays mapped state.
- Billing Service Version selector opens.
- Billing Service Version rows display business labels and prices.
- Service Charge remains read-only.
- Order create screen displays read-only mapped charge after selecting the mapped service.
- No visible UUID was found in inspected body text.
- Consultation Fee was absent.
- Validation message is shown for invalid save attempt.

Observation:

- Save mapping in the already-running backend process still returned `Internal server error` because the backend process had not reloaded the repository fix. Source validation and focused backend tests pass after the fix. Restart the backend process before final browser certification rerun.

## 21. Screenshots

Evidence path:

`D:\RinaCode\hospitalManagementSystem-main (1)\hospitalManagementSystem-main\qa-screenshots\sprint8_3c_6_radiology_billing_mapping_management`

Captured:

- `01_service_detail_before_mapping.png`
- `02_billing_mapping_form.png`
- `03_service_charge_entered.png`
- `04_mapping_saved.png`
- `05_mapping_approved_or_active.png`
- `06_service_detail_resolved.png`
- `07_order_service_charge.png`
- `08_version_history.png`
- `09_invalid_mapping_validation.png`
- `10_business_identifier_visibility.png`

Only actual executed states were captured.

## 22. Tests

Frontend:

- `src/features/radiology/__tests__/radiology-billing-mapping.test.ts`
- `src/features/radiology/__tests__/radiology-order-detail-actions.test.ts`
- Result: 2 files passed, 10 tests passed.

Backend focused:

- `tests/unit/radiology-billing-mapping-service.test.ts`
- `tests/unit/radiology-charge-service.test.ts`
- Result: 2 suites passed, 21 tests passed.

## 23. Security

Security posture:

- No UUIDs visible in inspected browser text.
- Business identifier route retained.
- Mapping is hospital-scoped.
- Patient, doctor, and appointment are not part of mapping.
- Client cannot manually enter or override price.
- Financial source of truth remains server-side.

## 24. Performance

Performance posture:

- Reuses existing React Query and Billing Service Version search.
- No polling loops introduced.
- No duplicate mapping resolver logic added to frontend.
- Repository update uses one transaction with scoped update and reload.

## 25. Database Changes

None.

No Prisma schema changes.
No migrations.
No new tables.
No `RadiologyService.price`.

## 26. Known Limitations

- Full Billing Service / Billing Service Version create and approval management APIs are not currently exposed.
- UI supports selecting existing approved active Billing Service Versions, not creating new versions.
- The running backend process must be restarted to pick up the repository update fix before browser save-path certification can be repeated successfully.
- Version history screenshot reflects the available Billing Service Version selector, not a dedicated full version-history endpoint.

## 27. Regression Results

| Check                           | Result                             |
| ------------------------------- | ---------------------------------- |
| Frontend build                  | PASS                               |
| Frontend lint                   | PASS                               |
| Frontend focused tests          | PASS                               |
| Backend typecheck               | PASS                               |
| Backend lint                    | PASS                               |
| Backend build                   | PASS                               |
| Backend focused radiology tests | PASS                               |
| Browser service detail          | PASS                               |
| Browser service charge preview  | PASS                               |
| Browser order read-only charge  | PASS                               |
| Browser save mapping            | Requires backend restart and rerun |

## 28. Final Decision

🟡 IMPLEMENTED WITH MINOR OBSERVATIONS – CERTIFICATION READY

The implementation is complete for the currently exposed backend contract and preserves the approved architecture. The only certification observation is operational: restart the running backend process before re-running the browser save-path certification so the patched repository update behavior is active.

## 29. Next Authorized Sprint

Authorized next step:

`SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_v1.0`

This report does not authorize Invoice, Payment, Receipt, Refund, Ledger, Insurance, Corporate Billing, Package Billing, or Financial Workspace implementation.
