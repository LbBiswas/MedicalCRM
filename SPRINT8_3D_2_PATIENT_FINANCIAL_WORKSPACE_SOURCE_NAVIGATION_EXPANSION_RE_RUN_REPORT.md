# SPRINT8_3D_2_PATIENT_FINANCIAL_WORKSPACE_SOURCE_NAVIGATION_EXPANSION_RE_RUN_REPORT

## 1. Executive Summary

Sprint8_3D_2 re-run completed the controlled source-navigation expansion for Patient Financial Workspace pending charges.

The generic `sourceNavigation` resolver now supports:

- Radiology orders, preserving existing behavior.
- Laboratory orders by `LabOrder.orderNumber`.
- Appointment consultation charges by `Appointment.appointmentNumber`.

The Patient Financial Workspace UI remains generic and permission-aware. It displays business identifiers only and links to source modules only when the authenticated user has the module-specific read permission.

No charge creation, pricing, charge intake, PatientCharge, ChargeSheet, invoice, payment, receipt, refund, ledger, Prisma schema, migrations, RBAC role model, or Radiology behavior was changed.

Final decision:

🟢 SOURCE NAVIGATION EXPANSION COMPLETE — RADIOLOGY, LABORATORY, AND APPOINTMENT READY

## 2. Scope Completed

Implemented:

- Backend Laboratory source-navigation resolution.
- Backend Appointment source-navigation resolution.
- Appointment business-number detail API client usage.
- Read-only Appointment detail route using `appointmentNumber`.
- Generic Patient Financial Workspace test coverage for Radiology, Laboratory, and Appointment source links.
- Backend resolver unit coverage for Radiology preservation, Laboratory, Appointment, and safe fallback behavior.

## 3. Source Navigation Expansion

### Radiology

Existing resolver behavior was preserved.

- Source reference: `RAD...:ITEM:n:RADIOLOGY`
- Business identifier: `RadiologyOrder.orderNumber`
- Source display: service/test snapshot
- Target route: `/radiology/orders/{orderNumber}`
- Permission: `radiology.orders.read`

### Laboratory

Added resolver support.

- Source reference: `LAB...:ITEM:n:LAB`
- Backward-compatible parser also accepts `LAB...:ITEM:n:LABORATORY`
- Business identifier: `LabOrder.orderNumber`
- Source display: `LabOrderItem.testNameSnapshot`
- Source service identifier: `LabOrderItem.testCodeSnapshot`
- Target route: `/laboratory/orders/{orderNumber}`
- Permission: `lab_orders.read`

### Appointment

Added resolver support.

- Source reference: `APT...:CONSULTATION`
- Business identifier: `Appointment.appointmentNumber`
- Source display: `Consultation`
- Target route: `/appointments/{appointmentNumber}`
- Permission: `appointments.read`

## 4. Business Identifier Compliance

The implementation keeps UUIDs internal.

Visible navigation targets use:

- `RAD2026...`
- `LAB2026...`
- `APT2026...`

No UUID is introduced into source labels, source links, breadcrumbs, or the new Appointment detail URL.

## 5. Permission Behavior

Patient Financial Workspace access does not grant source-module access.

The workspace renders the business identifier as plain text with `Permission required` when the user lacks the target module permission.

Navigation is enabled only with:

- Radiology: `radiology.orders.read`
- Laboratory: `lab_orders.read`
- Appointment: `appointments.read`

## 6. Hospital Isolation

Source resolution remains hospital-scoped.

Resolver lookups include:

- `hospitalId`
- business identifier
- `deletedAt: null`

The resolver does not perform global lookup followed by filtering.

## 7. UI Behavior

Patient Financial Workspace required no special-case module rendering. The existing generic source-navigation renderer now handles Radiology, Laboratory, and Appointment through the common response contract.

An additive read-only Appointment detail route was added because Appointment previously had only a list/modal UI and no business-identifier-safe standalone route for workspace drill-down.

## 8. Files Modified

- `backend/src/modules/billing/source-navigation.resolver.ts`
- `backend/tests/unit/source-navigation-resolver.test.ts`
- `src/services/api.ts`
- `src/components/Appointments/AppointmentDetailPage.tsx`
- `src/app/AppRouter.tsx`
- `src/features/billing/__tests__/patient-financial-workspace.test.tsx`

## 9. Explicit Non-Scope Preserved

Not modified:

- Financial posting logic
- Charge Intake
- PatientCharge persistence
- ChargeSheet logic
- Invoice logic
- Payment, receipt, refund, ledger
- Pricing or billing configuration
- Radiology source-navigation behavior
- Laboratory order lifecycle
- Appointment scheduling or confirmation behavior
- Prisma schema
- Database migrations
- RBAC role model

## 10. Validation Results

Backend:

- Focused resolver tests: PASS, 4 tests.
- Typecheck: PASS.
- Lint: PASS.
- Build: PASS.

Frontend:

- Focused Patient Financial Workspace test: PASS, 7 tests.
- Lint: PASS with existing Radiology unused eslint-disable warnings.
- Build: PASS.
- Full frontend typecheck: FAILS due to existing legacy application-wide diagnostics. The new `AppointmentDetailPage` diagnostic found during validation was corrected; remaining diagnostics are outside this sprint scope.

## 11. Remaining Observations

Administrative:

- Full frontend typecheck remains blocked by legacy AppRouter, Bills, Medicine, Lab, and shared component type debt.
- Root frontend lint currently reports existing warnings under backend Radiology files because the root lint command scans the embedded backend directory.

No source-navigation implementation blocker remains.

## 12. Regression Review

Confirmed:

- Radiology resolver behavior remains covered and unchanged.
- Workspace source navigation remains permission-aware.
- Workspace source navigation remains generic.
- Laboratory and Appointment use business identifiers in source links.
- Missing or malformed source references fall back safely without hiding pending charges.

## 13. Final Decision

🟢 SOURCE NAVIGATION EXPANSION COMPLETE — RADIOLOGY, LABORATORY, AND APPOINTMENT READY
