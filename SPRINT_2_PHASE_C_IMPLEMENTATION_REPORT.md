# Sprint 2 Phase C Implementation Report

## Executive Summary

Sprint 2 Phase C frontend implementation has been completed within the frozen Charge Sheet mutation scope. The implementation consumes the existing backend contract exactly and does not modify backend, Prisma, database, routes, controllers, DTOs, permissions, or API behavior.

Implemented workflows:

- Create Charge Sheet
- Update Draft Charge Sheet
- Submit Charge Sheet
- Verify Charge Sheet
- Post Charge Sheet
- Soft Delete / Cancel Charge Sheet
- Charge item add/remove/update
- Duplicate service version prevention
- Optimistic locking through `expectedVersion`
- Permission-based action visibility
- Confirmation dialogs
- React Query mutation invalidation
- Backend-derived amount behavior

## Files Added

- `src/features/billing/components/ChargeSheetForm.tsx`
- `src/features/billing/pages/ChargeSheetCreatePage.tsx`
- `src/features/billing/pages/ChargeSheetEditPage.tsx`
- `SPRINT_2_PHASE_C_IMPLEMENTATION_REPORT.md`

## Files Modified

- `src/app/AppRouter.tsx`
- `src/features/billing/__tests__/charge-sheets-utils.test.ts`
- `src/features/billing/api/chargeSheetsApi.ts`
- `src/features/billing/components/index.ts`
- `src/features/billing/constants/billing.constants.ts`
- `src/features/billing/constants/billing.routes.ts`
- `src/features/billing/constants/chargeSheets.constants.ts`
- `src/features/billing/hooks/useChargeSheets.ts`
- `src/features/billing/pages/ChargeSheetDetailPage.tsx`
- `src/features/billing/pages/ChargeSheetsPage.tsx`
- `src/features/billing/pages/index.ts`
- `src/features/billing/types/chargeSheets.types.ts`
- `src/features/billing/utils/chargeSheets.ts`

## Components

- `ChargeSheetForm`
  - Generic Charge Sheet create/update form.
  - Manages source module, patient UUID, source department UUID, source reference, expected version, and charge items.
  - Does not calculate authoritative financial amounts.
  - Does not call APIs directly.

## Hooks

Extended `useChargeSheets.ts` with mutation hooks:

- `useCreateChargeSheet`
- `useUpdateChargeSheet`
- `useSubmitChargeSheet`
- `useVerifyChargeSheet`
- `usePostChargeSheet`
- `useDeleteChargeSheet`

Mutation success invalidates Charge Sheet list and detail query keys.

## APIs Used

- `POST /billing/charge-sheets`
- `PUT /billing/charge-sheets/:id`
- `PATCH /billing/charge-sheets/:id/submit`
- `PATCH /billing/charge-sheets/:id/verify`
- `PATCH /billing/charge-sheets/:id/post`
- `DELETE /billing/charge-sheets/:id`
- `POST /billing/charge-sheets/search`
- `GET /billing/charge-sheets/:id`

No additional endpoints were introduced.

## Permissions Used

- `billing.charge-sheet.read`
- `billing.charge-sheet.create`
- `billing.charge-sheet.update`
- `billing.charge-sheet.delete`
- `billing.charge-sheet.finalize`

No submit, verify, post, archive, rejected, or reopened permissions were introduced.

## Tests Added

Updated `src/features/billing/__tests__/charge-sheets-utils.test.ts` with focused coverage for:

- Required patient validation
- Required service version validation
- Duplicate service version prevention
- Create DTO payload mapping
- Update DTO payload mapping

## Test Results

- `npx vitest run src/features/billing/__tests__`: PASS
  - 4 files passed
  - 17 tests passed
- `npm test`: PASS
  - 7 files passed
  - 25 tests passed

## Build Status

- `npm run build`: PASS

## Lint Status

- `npx eslint src/features/billing src/app/AppRouter.tsx`: PASS
- `npm run lint`: PASS

## TypeScript Status

- `npm run typecheck`: FAIL due existing legacy HMS TypeScript debt outside Sprint 2 Phase C.

Observed failures are concentrated in legacy modules such as Doctors, Appointments, Bills, Departments, Medicine, Patients, Laboratory, and shared component type definitions. These were not fixed because they are unrelated to Sprint 2 Phase C and outside the approved scope.

Sprint-owned files passed build, lint, and focused tests.

## Known Issues

- No approved backend or frontend billing service-version lookup/search endpoint exists in the frozen contract. The Charge Sheet form therefore accepts approved `serviceVersionId` UUIDs directly and validates UUID format, quantity, duplicate items, and max item count. No catalog API was invented.
- Browser QA was not executed in this implementation pass.
- Full project typecheck remains blocked by pre-existing legacy TypeScript errors outside sprint-owned files.

## Deferred Items

Per Planning Freeze:

- Archive UI
- Rejected workflow
- Reopened workflow
- Invoice
- Ledger
- Payments
- Refunds
- Reports
- Financial Adjustments
- Date Range Search
- Direct PFA Filter
- Backend enhancements
- API changes
