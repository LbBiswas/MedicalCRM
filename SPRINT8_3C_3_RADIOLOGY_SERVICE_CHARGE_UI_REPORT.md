# SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_REPORT

## 1. Executive Summary

Sprint8_3C_3 implemented the Radiology Service Charge UI as a read-only financial preview across the Radiology service/order surfaces.

The UI now resolves charge configuration from the approved backend mapping endpoint and displays the governed terminology **Service Charge**. It does not calculate price, tax, discount, totals, posting, invoicing, or ledger activity in the Radiology module.

Final Decision: 🟡 IMPLEMENTED WITH MINOR OBSERVATIONS – NO P0/P1 BLOCKERS

## 2. Scope Implemented

- Added a reusable read-only `RadiologyServiceChargePreview` component.
- Integrated charge preview into Radiology Order creation after service selection.
- Integrated charge preview into Radiology Service detail.
- Integrated charge preview into Radiology Order detail line items.
- Removed Radiology UI exposure of doctor consultation fee from the new order screen.
- Preserved Radiology Service Master based order creation.
- Preserved backend-owned billing mapping and charge resolution.

## 3. API Integration

Integrated existing approved endpoint:

`GET /radiology/services/:serviceNumber/billing-mapping?asOf=...`

The frontend consumes the endpoint using the Radiology service business identifier (`RSV...`) and does not expose UUIDs in the charge preview UI.

Response fields consumed:

- `radiologyServiceNumber`
- `radiologyServiceName`
- `billingServiceCode`
- `billingServiceName`
- `billingServiceVersion`
- `amount`
- `currencyCode`
- `configurationStatus`
- `mappingState`
- `resolutionStatus`
- `resolvedAt`

## 4. Files Modified

- `src/features/radiology/api/radiologyApi.ts`
- `src/features/radiology/types/index.ts`
- `src/features/radiology/pages/RadiologyOrderCreatePage.tsx`
- `src/features/radiology/pages/RadiologyOrderDetailPage.tsx`
- `src/features/radiology/pages/RadiologyServiceDetailPage.tsx`

## 5. Files Created

- `src/features/radiology/components/RadiologyServiceChargePreview.tsx`
- `SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_REPORT.md`

## 6. UI Behavior

The UI supports:

- No service selected state.
- Loading state while resolving billing mapping.
- Error state when mapping resolution fails.
- Pending configuration state when no active mapping/version exists.
- Resolved Service Charge display.
- Permission-restricted state when the user lacks billing service-version visibility.

## 7. Business Identifier Compliance

The UI uses Radiology Service business identifiers for mapping resolution and display context.

No UUID is shown as the user-facing financial identifier in the Service Charge preview.

## 8. Financial Responsibility Compliance

Radiology remains a clinical/order owner only.

Billing remains the owner of:

- Billing service version.
- Price resolution.
- Charge semantics.
- Financial configuration.

The UI renders backend-resolved charge information only.

## 9. Out-of-Scope Confirmation

The implementation did not introduce:

- Charge Intake posting.
- Radiology Charge Adapter execution.
- PatientCharge creation.
- ChargeSheet integration.
- Invoice creation.
- Payment.
- Receipt.
- Refund.
- Ledger.
- Result-approved automation.
- Radiology-owned price calculation.
- Tax or discount calculation.

## 10. Validation Results

Focused frontend lint passed:

`npx eslint src/features/radiology/api/radiologyApi.ts src/features/radiology/types/index.ts src/features/radiology/components/RadiologyServiceChargePreview.tsx src/features/radiology/pages/RadiologyOrderCreatePage.tsx src/features/radiology/pages/RadiologyOrderDetailPage.tsx src/features/radiology/pages/RadiologyServiceDetailPage.tsx`

Frontend production build passed:

`npm run build`

Backend validation remained clean from Sprint8_3C_2:

- Backend typecheck passed.
- Backend lint passed.
- Backend build passed.
- `radiology-billing-mapping-service` focused tests passed.

## 11. Typecheck Status

Full frontend typecheck remains blocked by existing legacy TypeScript findings outside this Radiology Service Charge UI change set.

Observed areas include legacy AppRouter, Bills, Medicine, Department/Specialization forms, shared component prop typing, and existing Laboratory typing issues.

No focused lint findings were introduced in the changed Radiology files.

## 12. Browser QA Status

In-app browser QA was requested, but the in-app browser control surface was not available in this execution turn after the tool context reset. No browser screenshots were generated for:

`qa-screenshots/sprint8_3c_3_radiology_service_charge_ui`

Recommended follow-up:

- Open `http://localhost:5173/`.
- Login with a user having Radiology and Billing Service Version permissions.
- Navigate to Radiology Services.
- Open a configured `RSV...` service.
- Confirm **Service Charge** is visible.
- Create a new Radiology Order and select an `RSV...` service.
- Confirm **Service Charge** renders after service selection.
- Open Radiology Order detail.
- Confirm each service line displays **Service Charge**.
- Confirm no UUID is visible to the user.

## 13. Minor Observations

- Browser QA screenshots remain pending due tool availability, not implementation behavior.
- Full frontend typecheck remains impacted by pre-existing legacy type debt outside the Sprint8_3C_3 scope.
- `radiologyApi.searchTests` and legacy `radiologyTestId` DTO fields still exist for compatibility, but the current order creation flow uses Radiology Service Master and not legacy test selection.

## 14. Recommendation

Proceed to Sprint8_3C_4 after browser QA confirms the resolved, pending, error, and permission-restricted UI states in the running application.

Do not implement Charge Intake, Radiology Charge Adapter execution, invoice integration, or ledger posting as part of this UI sprint.

## 15. Final Decision

🟡 IMPLEMENTED WITH MINOR OBSERVATIONS – NO P0/P1 BLOCKERS
