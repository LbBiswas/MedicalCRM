# SPRINT8_3D_2A_SOURCE_NAVIGATION_BUSINESS_IDENTIFIER_AND_SAFE_LOOKUP_REMEDIATION_REPORT

## 1. Executive Summary

Sprint8_3D_2A completed the controlled remediation required to make Laboratory and Appointment safe future source-navigation destinations without exposing UUIDs in user-facing navigation paths.

This sprint did not expand Patient Financial Workspace `sourceNavigation`. It only added safe, permission-protected, hospital-scoped business-identifier lookup paths for Laboratory orders and Appointments.

Completed:

- Laboratory order lookup by `orderNumber`.
- Appointment lookup by `appointmentNumber`.
- Laboratory UI detail navigation now uses lab order business number instead of UUID.
- Existing UUID-based internal APIs remain available for compatibility.
- Existing Laboratory and Appointment RBAC boundaries remain unchanged.
- No financial posting, charge intake, PatientCharge, ChargeSheet, Invoice, Radiology, pricing, or sourceNavigation logic was modified.

Final decision:

🟢 REMEDIATION COMPLETE — LABORATORY AND APPOINTMENT READY FOR 3D.2 SOURCE NAVIGATION RE-RUN

## 2. Objective

Remediate the blockers identified by `SPRINT8_3D_2_PATIENT_FINANCIAL_WORKSPACE_SOURCE_NAVIGATION_EXPANSION_DISCOVERY_AND_SCOPE_LOCK_REPORT.md` so Laboratory and Appointment can become safe future destinations for generic Patient Financial Workspace source navigation.

## 3. Discovery Finding Being Remediated

The discovery report found:

- Radiology was already safely implemented.
- Laboratory had a stable business identifier but detail navigation/API lookup depended on UUID.
- Appointment had a stable business identifier but detail API lookup depended on UUID.
- Neither Laboratory nor Appointment could safely join generic source navigation until business-identifier lookup and route readiness were remediated.

## 4. Repository Revalidation

Revalidation confirmed:

- Laboratory authoritative business identifier: `LabOrder.orderNumber`.
- Appointment authoritative business identifier: `Appointment.appointmentNumber`.
- Laboratory search/list DTOs already return `orderNumber`.
- Appointment search/list DTOs already return `appointmentNumber`.
- Existing Laboratory detail frontend used `labOrder.id`.
- Existing Laboratory backend detail route used `/lab-orders/:id` with UUID validation.
- Existing Appointment backend detail route used `/appointment/:id` with UUID validation.
- Existing permissions are available:
  - Laboratory: `lab_orders.read`
  - Appointment: `appointments.read`

## 5. Scope

Implemented only:

- Additive Laboratory business-number detail lookup.
- Additive Appointment business-number detail lookup.
- Laboratory frontend navigation/read path using `orderNumber`.
- Focused tests and validation.
- Required remediation report.

## 6. Explicit Non-Scope

Not modified:

- Patient Financial Workspace sourceNavigation expansion
- Pending Charge responses
- Generic source resolver branches for Laboratory or Appointment
- Radiology sourceNavigation
- Charge Intake
- DepartmentChargeEvent contract
- PatientCharge creation
- ChargeSheet creation
- Invoice
- Payment
- Receipt
- Refund
- Ledger
- Pricing
- Price snapshots
- Laboratory charge generation
- Laboratory result workflow
- Appointment scheduling/conflict logic
- Appointment billing logic
- Prisma schema
- Migrations
- RBAC role model

## 7. Baseline Architecture

The future architecture remains:

Patient Financial Workspace -> Financial Charge -> Generic sourceNavigation contract -> Module-specific source resolver -> Permission-aware drill-down

This sprint prepared safe destinations only:

- Laboratory detail destination by `orderNumber`.
- Appointment detail lookup by `appointmentNumber`.

No generic workspace expansion was implemented.

## 8. Laboratory Analysis

Laboratory already had:

- Stable order business identifier: `orderNumber`.
- Search result display using `orderNumber`.
- Detail page route shape in frontend: `/laboratory/orders/:id`.
- Existing detail page.
- Existing permission: `lab_orders.read`.
- Hospital-scoped repository pattern.

Gap:

- Backend detail lookup required UUID.
- Frontend list/create detail navigation used UUID.

## 9. Laboratory Changes

Added:

- `labOrderNumberParamsSchema`
- `findLabOrderByNumber(hospitalId, orderNumber)`
- `LaboratoryService.getLabOrderByNumber`
- `LaboratoryController.getLabOrderByNumber`
- `GET /lab-orders/number/:orderNumber`
- Frontend `labOrdersApi.getByOrderNumber`
- Frontend `useLabOrderByNumber`
- Frontend query key `detailByNumber`
- Lab Orders list navigation now uses `labOrder.orderNumber`
- Lab Order Create success redirect now uses `created.orderNumber`
- Lab Order Details page reads by business number

## 10. Laboratory Business Identifier

Business identifier used:

`LabOrder.orderNumber`

Example:

`LAB2026000001`

No new numbering system was introduced.

## 11. Laboratory Route/Lookup Design

New backend endpoint:

`GET /hms/api/lab-orders/number/:orderNumber`

Security/lookup behavior:

- Requires authentication.
- Requires tenant middleware.
- Requires `lab_orders.read`.
- Validates business number using an alphanumeric/hyphen route param schema.
- Performs repository lookup scoped by `hospitalId` and `orderNumber`.
- Applies `deletedAt: null`.

Existing UUID endpoint remains:

`GET /hms/api/lab-orders/:id`

This preserves compatibility for existing internal flows.

## 12. Laboratory RBAC Boundary

Permission enforced:

`lab_orders.read`

Financial Workspace access does not grant Laboratory detail access.

No new Laboratory permission was created.

## 13. Laboratory Hospital Isolation

Repository lookup:

```ts
where: { orderNumber, hospitalId, deletedAt: null }
```

Hospital scoping happens inside the authoritative repository lookup and does not resolve globally first.

## 14. Appointment Analysis

Appointment already had:

- Stable appointment business identifier: `appointmentNumber`.
- Search DTO returns `appointmentNumber`.
- Existing permission: `appointments.read`.
- Hospital-scoped repository pattern.

Gap:

- Backend detail lookup required UUID.
- No business-number detail lookup existed.
- No standalone Appointment detail page exists to wire safely in this sprint.

## 15. Appointment Changes

Added:

- `appointmentNumberParamsSchema`
- `AppointmentsRepository.findByAppointmentNumber(hospitalId, appointmentNumber)`
- `AppointmentsService.getByNumber`
- `AppointmentsController.getByNumber`
- `GET /appointment/number/:appointmentNumber`
- Focused Appointment business-identifier unit test
- Appointment route security test coverage

No Appointment scheduling, update, cancel, billing, or UI workflow was changed.

## 16. Appointment Business Identifier

Business identifier used:

`Appointment.appointmentNumber`

Example:

`VIS2026000001`

No new numbering system was introduced.

## 17. Appointment Route/Lookup Design

New backend endpoint:

`GET /hms/api/appointment/number/:appointmentNumber`

Security/lookup behavior:

- Requires authentication.
- Requires tenant middleware.
- Requires `appointments.read`.
- Validates business number using an alphanumeric/hyphen route param schema.
- Performs repository lookup scoped by `hospitalId` and `appointmentNumber`.
- Applies `deletedAt: null`.
- Records audit with the internal appointment id after successful lookup.

Existing UUID endpoint remains:

`GET /hms/api/appointment/:id`

This preserves compatibility for existing forms and modal workflows.

## 18. Appointment RBAC Boundary

Permission enforced:

`appointments.read`

Financial Workspace access does not grant Appointment access.

No new Appointment permission was created.

## 19. Appointment Hospital Isolation

Repository lookup:

```ts
where: { appointmentNumber, hospitalId, deletedAt: null }
```

Hospital scoping happens in the query itself.

## 20. UUID Exposure Review

Laboratory:

- Lab list/detail navigation now uses `orderNumber`.
- Browser route for Lab order detail can use `LAB...`.
- Internal UUIDs remain used for update/cancel/item/result workflows where existing APIs require them.

Appointment:

- New business-number lookup endpoint uses `appointmentNumber`.
- Existing UUID endpoint remains for backward compatibility.
- No new Appointment UI route was introduced because no standalone detail page exists in the current module.

No Patient Financial Workspace sourceNavigation UUID path was added.

## 21. PHI/Data Minimization Review

This sprint did not introduce a generic PHI aggregation API.

Laboratory:

- Business-number lookup returns the existing Laboratory order detail DTO through the existing Laboratory permission boundary.
- No Lab result data was copied into Patient Financial Workspace.

Appointment:

- Business-number lookup returns the existing Appointment DTO through the existing Appointment permission boundary.
- No Appointment clinical data was copied into Patient Financial Workspace.

## 22. API Compatibility

Additive endpoints only:

- `GET /hms/api/lab-orders/number/:orderNumber`
- `GET /hms/api/appointment/number/:appointmentNumber`

Existing endpoints remain unchanged:

- `GET /hms/api/lab-orders/:id`
- `GET /hms/api/appointment/:id`
- Laboratory update/cancel/status endpoints
- Appointment register/update/cancel/search endpoints

No DTO contract was removed.

## 23. Frontend Compatibility

Changed Laboratory frontend behavior:

- Lab order list opens details by `orderNumber`.
- Lab order creation redirects to details by `orderNumber`.
- Lab order details fetches using the new business-number lookup API.

Unchanged:

- Lab order cancel still uses internal `id`.
- Lab order item status still uses internal item `id`.
- Lab result entry/verify flows remain unchanged.
- Appointment UI remains unchanged because no safe standalone detail page exists.

## 24. Financial Workflow Non-Impact

No changes were made to:

- Charge Intake
- Billing mappings
- PatientCharge
- ChargeSheet
- Invoice
- Payment
- Receipt
- Refund
- Ledger
- Price calculation
- Price snapshots

## 25. Radiology Non-Regression

Radiology was not modified.

No changes were made to:

- Radiology billing mapping
- Radiology charge adapter
- Radiology order lifecycle
- Radiology sourceNavigation resolver
- Radiology service master
- Radiology patient history

## 26. Files Changed

Backend:

- `backend/src/modules/laboratory/laboratory.validators.ts`
- `backend/src/modules/laboratory/laboratory.repository.interface.ts`
- `backend/src/modules/laboratory/laboratory.repository.ts`
- `backend/src/modules/laboratory/laboratory.service.ts`
- `backend/src/modules/laboratory/laboratory.controller.ts`
- `backend/src/modules/laboratory/laboratory.routes.ts`
- `backend/src/modules/appointments/appointments.validators.ts`
- `backend/src/modules/appointments/appointments.repository.ts`
- `backend/src/modules/appointments/appointments.service.ts`
- `backend/src/modules/appointments/appointments.controller.ts`
- `backend/src/modules/appointments/appointments.routes.ts`

Frontend:

- `src/features/laboratory/api/labOrdersApi.ts`
- `src/features/laboratory/hooks/useLabOrders.ts`
- `src/features/laboratory/queryKeys/laboratory.queryKeys.ts`
- `src/features/laboratory/pages/LabOrdersPage.tsx`
- `src/features/laboratory/pages/LabOrderCreatePage.tsx`
- `src/features/laboratory/pages/LabOrderDetailsPage.tsx`

Tests:

- `backend/tests/unit/laboratory-business-identifier-validation.test.ts`
- `backend/tests/unit/laboratory-service.test.ts`
- `backend/tests/unit/appointments-validation.test.ts`
- `backend/tests/unit/appointments-business-identifier-lookup.test.ts`
- `backend/tests/integration/sprint-5b-laboratory-security.test.ts`
- `backend/tests/integration/sprint-3b-appointments-security.test.ts`

Report:

- `SPRINT8_3D_2A_SOURCE_NAVIGATION_BUSINESS_IDENTIFIER_AND_SAFE_LOOKUP_REMEDIATION_REPORT.md`

## 27. Files Not Changed

Not changed:

- Prisma schema
- Migrations
- Patient Financial Workspace sourceNavigation
- Pending charge aggregation response contract
- Billing source-navigation resolver
- Radiology files
- Billing charge intake
- ChargeSheet service
- PatientCharge logic
- Invoice/payment/receipt/refund/ledger files
- RBAC constants
- Role seed model

## 28. Tests Added/Updated

Added:

- Laboratory business-number validator test.
- Appointment business-number lookup service test.

Updated:

- Laboratory service test for `getLabOrderByNumber`.
- Appointment validator test for `appointmentNumberParamsSchema`.
- Laboratory route security test to include `/lab-orders/number/:orderNumber`.
- Appointment route security test to include `/appointment/number/:appointmentNumber`.
- Laboratory service test fixture now uses a mocked business identifier resolver for unit isolation.

Focused test result:

6 suites passed, 80 tests passed.

## 29. Validation Results

Backend:

- `cmd /c npm test -- --runTestsByPath ...` — PASS
- `cmd /c npm run typecheck` — PASS
- `cmd /c npm run lint` — PASS
- `cmd /c npm run build` — PASS

Frontend:

- Focused lint command completed with no errors; existing radiology eslint-disable warnings were reported.
- `cmd /c npm run build` — PASS
- `cmd /c npm run typecheck` — FAIL due existing legacy frontend diagnostics unrelated to this sprint.

Known frontend typecheck examples include existing issues in:

- `src/app/AppRouter.tsx`
- `src/components/Bills/*`
- `src/components/Medicine/*`
- `src/components/shared/*`
- pre-existing Laboratory form/type issues

No new frontend typecheck blocker was attributed to the business-identifier route remediation.

## 30. Browser QA Evidence

Browser QA was not executed in this sprint.

Reason:

- This remediation was verified through backend route/service tests and build validation.
- No controlled authenticated browser QA session was requested or established for the new additive endpoints.

Recommended browser QA for next step:

- Navigate to Lab Orders.
- Open a Lab Order from the list.
- Confirm browser URL uses lab order number.
- Refresh detail page directly on `/laboratory/orders/{orderNumber}`.
- Confirm unauthorized user cannot load Lab detail.
- Call/verify Appointment business-number detail endpoint through authorized API QA before adding a standalone UI destination.

## 31. Known Observations

- Appointment has a safe business-number lookup endpoint but no standalone Appointment detail page was added.
- Laboratory detail page now uses business-number fetch, but internal update/cancel/item/result APIs still use UUIDs for compatibility.
- Frontend global typecheck remains blocked by legacy debt.
- No generic Patient Financial Workspace sourceNavigation expansion was performed.

## 32. P0/P1 Blockers

P0 blockers after this remediation:

- None found for Laboratory safe destination readiness.
- None found for Appointment safe backend lookup readiness.

P1 observations:

- Appointment needs a governed standalone detail destination or resolver target decision before frontend sourceNavigation can deep-link to it.
- Laboratory and Appointment PHI-safe destination behavior should be certified during the 3D.2 re-run.

## 33. Architecture Readiness for Future 3D.2

Laboratory:

Ready for future 3D.2 sourceNavigation re-run as a destination candidate.

Appointment:

Backend lookup is ready. Frontend destination requires a governed target decision because current Appointment UX is list/modal oriented rather than a standalone detail route.

## 34. Exact Recommended Next Step

Authorize only:

`SPRINT8_3D_2B_PATIENT_FINANCIAL_WORKSPACE_SOURCE_NAVIGATION_RE_RUN_v1.0`

Recommended scope:

- Add Laboratory sourceNavigation resolver branch using `orderNumber`.
- Define Appointment frontend destination strategy before adding Appointment sourceNavigation to workspace responses.
- Keep resolver-driven generic architecture.
- Do not add frontend module-specific condition chains.
- Re-run browser QA for Laboratory and Appointment permission boundaries.

## 35. Final Decision

🟢 REMEDIATION COMPLETE — LABORATORY AND APPOINTMENT READY FOR 3D.2 SOURCE NAVIGATION RE-RUN
