# SPRINT 2 PHASE A IMPLEMENTATION REPORT v1.1

Project: Hospital Management System (HMS)

Module: Billing - Patient Financial Account (PFA)

Sprint: Sprint 2 Phase A Restart

Status: Phase A frontend foundation implemented with minor notes

## Executive Summary

Sprint 2 Phase A was restarted using `SPRINT_2_PLANNING_ALIGNMENT_v1.0.md` as the source of truth. The implementation adds a read-only Patient Financial Account frontend foundation using only the verified backend contract.

The implementation includes PFA list and detail pages, verified API endpoint constants, DTOs, React Query hooks, route registration, backend-driven search, pagination, sorting, wrapped response handling, and permission guarding using `billing.pfa.read`.

No backend, Prisma, database, Swagger, ledger, or mutation functionality was implemented.

## Implemented Files

Created:

- `src/features/billing/constants/patientFinancialAccounts.constants.ts`
- `src/features/billing/types/patientFinancialAccounts.types.ts`
- `src/features/billing/api/patientFinancialAccountsApi.ts`
- `src/features/billing/api/index.ts`
- `src/features/billing/hooks/usePatientFinancialAccounts.ts`
- `src/features/billing/hooks/index.ts`
- `src/features/billing/utils/patientFinancialAccounts.ts`
- `src/features/billing/utils/index.ts`
- `src/features/billing/pages/PatientAccountsPage.tsx`
- `src/features/billing/pages/PatientAccountDetailPage.tsx`

Replaced:

- `src/features/billing/pages/PatientAccountsPlaceholderPage.tsx` was replaced by the real read-only `PatientAccountsPage.tsx`.

## Modified Files

- `src/app/AppRouter.tsx`
- `src/features/billing/constants/billing.constants.ts`
- `src/features/billing/constants/billing.routes.ts`
- `src/features/billing/constants/index.ts`
- `src/features/billing/config/billing.config.ts`
- `src/features/billing/navigation/billingNavigation.ts`
- `src/features/billing/types/index.ts`
- `src/features/billing/pages/index.ts`
- `src/features/billing/index.ts`
- `src/features/billing/__tests__/billing-foundation.test.ts`
- `src/features/billing/__tests__/billing-phase-b.test.ts`
- `src/features/billing/__tests__/billing-phase-c.test.tsx`

## Backend APIs Used

Only verified endpoints are used:

| Capability         | Method | Endpoint                                                 |
| ------------------ | ------ | -------------------------------------------------------- |
| Search/List PFA    | `POST` | `/billing/patient-financial-accounts/search`             |
| Get PFA Detail     | `GET`  | `/billing/patient-financial-accounts/:id`                |
| Get PFA by Patient | `GET`  | `/billing/patient-financial-accounts/patient/:patientId` |

No unverified endpoints were introduced.

## Permissions Used

Only verified PFA read permission is used for implemented PFA access:

- `billing.pfa.read`

Outdated `billing.patient_accounts.*` permissions are not used for PFA.

## DTO Mapping

Frontend DTOs match the verified backend public DTO:

- `id`
- `pfaNumber`
- `patientId`
- `status`
- `currentBalance`
- `outstandingAmount`
- `advanceBalance`
- `openedAt`
- `closedAt`
- `createdAt`
- `updatedAt`
- `version`
- `patient`

The frontend unwraps backend responses from:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Hospital data is not read from PFA DTOs. The detail page uses authenticated current hospital context.

## React Query Integration

Implemented:

- `patientFinancialAccountQueryKeys`
- `usePatientFinancialAccounts`
- `usePatientFinancialAccount`
- `usePatientFinancialAccountByPatient`
- Retry policy: `retry: 1`
- Loading and error states driven by React Query state

## Routing

Registered:

- `/billing/patient-accounts`
- `/billing/patient-accounts/:id`

Routing remains inside the existing Billing route hierarchy and Billing layout. No route architecture redesign was introduced.

## Loading States

Implemented:

- List table loading state
- Detail skeleton state
- React Query fetching disabled state for pagination

## Error States

Implemented:

- List error state with retry
- Detail error state with retry
- Empty state for no records
- Not-found-style state when detail data is unavailable
- Existing route permission denial remains handled by `PermissionRoute`

## Validation

Search validation follows the verified backend DTO:

- `search`
- `patientId`
- `status`
- `page`
- `size`
- `sortBy`
- `sortDirection`

Unsupported filters were not added.

## Accessibility

Implemented:

- Semantic page sections and headings
- Labeled search form
- Labeled table
- Accessible pagination component reuse
- Keyboard-friendly buttons and links
- Text status labels with badges
- Error states using shared accessible error component

## Testing

Updated existing Billing tests to reflect Phase A activation:

- Billing root remains enabled.
- Patient Accounts is now enabled.
- Future workflows remain disabled.
- Billing route constants include PFA detail route helper.
- Navigation paths remain aligned with registered route constants.

Results:

- `cmd /c npm run test -- --run`: PASS
- 6 test files passed
- 20 tests passed

## Validation Results

| Check       | Result             | Notes                                                                                                                                                      |
| ----------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint        | PASS               | `cmd /c npm run lint`                                                                                                                                      |
| Build       | PASS               | `cmd /c npm run build`                                                                                                                                     |
| Tests       | PASS               | `cmd /c npm run test -- --run`                                                                                                                             |
| Typecheck   | FAIL - legacy debt | `cmd /c npm run typecheck` fails in existing non-Billing modules and shared legacy component typings. No Sprint-owned Billing errors remained after fixes. |
| npm install | Not run            | No dependency changes were made. Existing `node_modules` was sufficient for validation.                                                                    |

## Architecture Compliance

Compliant:

- Used existing Axios instance.
- Used existing React Query stack.
- Used existing shared components.
- Used existing Billing layout and route hierarchy.
- Used verified backend endpoints only.
- Used `billing.pfa.read`.
- Used authenticated hospital context.
- Did not implement ledger.
- Did not implement mutations.
- Did not modify backend, Prisma, database, Swagger, permissions, or APIs.

## Out-of-Scope Confirmation

Not implemented:

- Ledger
- Ledger API
- Ledger permission
- Create PFA UI
- Status update UI
- Delete UI
- Generic update
- Charge Sheets
- Invoices
- Payments
- Receipts
- Refunds
- Financial Adjustments
- Financial calculations
- Backend changes
- Prisma changes
- Database changes
- Swagger changes
- Permission renaming

## Known Issues

- Full-project TypeScript still fails due existing legacy HMS technical debt outside Sprint 2 Phase A. Examples include Doctors, Appointments, Bills, Medicine, Patients, Laboratory, and shared component prop typing issues.
- Browser QA was not requested in this implementation prompt and was not performed during this pass.
- The Billing root permission was aligned to `billing.pfa.read` because the verified Phase A permission model permits only `billing.pfa.read`.

## Implementation Notes

- PFA detail currently displays hospital context from authenticated user hospital membership.
- Audit display is limited to `createdAt`, `updatedAt`, and `version`.
- Patient Accounts navigation is now enabled; other Billing workflows remain disabled placeholders.
- Search uses the backend's single `search` field rather than unsupported separate patient-name or PFA-number fields.

## Final Status

🟡 IMPLEMENTED WITH MINOR ISSUES
