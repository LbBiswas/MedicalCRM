# SPRINT 2 PHASE A REVIEW REPORT

Project: Hospital Management System (HMS)

Module: Billing - Patient Financial Account (PFA)

Review Type: Independent Implementation Review

Final Decision: 🟡 APPROVED WITH MINOR NOTES

## Executive Summary

Sprint 2 Phase A implementation was independently reviewed against:

- `SPRINT_2_PLANNING_ALIGNMENT_v1.0.md`
- `SPRINT_2_BACKEND_CONTRACT_REVIEW_REPORT.md`
- `SPRINT_2_PLANNING_v1.0.md`
- `SPRINT_2_PLANNING_REVIEW_REPORT.md`
- `SPRINT_2_PHASE_A_IMPLEMENTATION_REPORT_v1.1.md`
- Current frontend source code

The implementation is compliant with the aligned read-only PFA scope. It uses verified backend APIs only, consumes the wrapped `{ success, message, data }` response shape, uses `billing.pfa.read`, avoids ledger and mutation functionality, registers PFA list/detail routes inside the existing Billing route hierarchy, and reuses shared frontend infrastructure.

No blocker or major issue was found. One minor note remains: the API/hook layer supports the verified `patientId` filter, but the visible list UI does not expose a dedicated Patient ID filter control.

## Review Scope

Reviewed source areas:

- `src/app/AppRouter.tsx`
- `src/features/billing/constants/*`
- `src/features/billing/config/billing.config.ts`
- `src/features/billing/navigation/billingNavigation.ts`
- `src/features/billing/api/*`
- `src/features/billing/hooks/*`
- `src/features/billing/types/*`
- `src/features/billing/utils/*`
- `src/features/billing/pages/PatientAccountsPage.tsx`
- `src/features/billing/pages/PatientAccountDetailPage.tsx`
- `src/features/billing/__tests__/*`
- Existing shared components and API infrastructure

No code, backend, Prisma, database, routes, or Swagger files were modified during this review.

## Architecture Review

Status: PASS

Findings:

- PFA files are isolated under `src/features/billing`.
- API, hook, type, utility, constant, and page concerns are separated.
- Existing shared components are reused: `DataTable`, `Pagination`, `Badge`, `Button`, `Input`, `Select`, `Skeleton`, `EmptyState`, `ErrorState`, and `Card`.
- No duplicate Axios client was introduced.
- No duplicate pagination component was introduced.
- No backend or Prisma code was modified.

Severity: INFORMATIONAL

Recommendation: No architecture change required.

## Backend Contract Review

Status: PASS

Evidence:

- `src/features/billing/constants/patientFinancialAccounts.constants.ts` defines only verified endpoints:
  - `POST /billing/patient-financial-accounts/search`
  - `GET /billing/patient-financial-accounts/:id`
  - `GET /billing/patient-financial-accounts/patient/:patientId`
- `src/features/billing/api/patientFinancialAccountsApi.ts` unwraps `response.data.data`.
- DTOs in `src/features/billing/types/patientFinancialAccounts.types.ts` match verified backend fields.
- Sorting fields are limited to verified backend fields.
- No unsupported backend calls were found.

Severity: INFORMATIONAL

Recommendation: No backend contract change required.

## Permission Review

Status: PASS

Evidence:

- `src/features/billing/constants/billing.constants.ts` uses `billing.pfa.read` for Billing root/dashboard/PFA read access.
- `src/app/AppRouter.tsx` guards Billing/PFA routes through `PermissionRoute`.
- Search found no `billing.patient_accounts.*` usage in Sprint 2 implementation files.

Severity: INFORMATIONAL

Recommendation: No permission change required.

## Routing Review

Status: PASS

Evidence:

- PFA list route registered: `/billing/patient-accounts`
- PFA detail route registered: `/billing/patient-accounts/:id`
- Routes remain under existing Billing layout.
- Future Billing placeholder routes remain separate and guarded.
- `BILLING_ROUTES.PATIENT_ACCOUNT_DETAIL(id)` generates detail navigation paths.

Severity: INFORMATIONAL

Recommendation: No routing change required.

## React Query Review

Status: PASS

Evidence:

- Centralized query keys exist in `patientFinancialAccountQueryKeys`.
- List, detail, and by-patient queries are separated.
- Retry policy is set to `retry: 1`.
- Detail/by-patient queries use `enabled: Boolean(...)`.
- Loading, error, and retry states are wired from query state.
- No duplicate React Query implementation was found.

Severity: INFORMATIONAL

Recommendation: No React Query change required.

## UI Review

Status: PASS WITH MINOR NOTE

Findings:

- PFA list displays PFA number, patient, status, current balance, outstanding amount, advance balance, and last updated.
- PFA detail displays verified fields only.
- Loading, empty, error, and not-found states are present.
- Permission denied is handled by existing route guard.
- Responsive classes are used for filter layout and detail grids.

Minor note:

- `PatientAccountsPage.tsx` exposes generic `search` and `status` filters visibly. The verified `patientId` parameter exists in the hook/API layer, but there is no dedicated visible Patient ID filter control.

Severity: MINOR

Recommendation: Add a dedicated Patient ID filter in a future minor Phase A polish pass if strict UI parity with all verified search parameters is required.

## Hospital Context Review

Status: PASS

Evidence:

- `PatientAccountDetailPage.tsx` reads hospital display from `useAuth()` current user hospital membership.
- No code expects `hospital` inside the PFA DTO.
- Existing Axios instance continues to supply current hospital header through existing infrastructure.

Severity: INFORMATIONAL

Recommendation: No hospital context change required.

## Audit Review

Status: PASS

Evidence:

- Detail page displays `createdAt`, `updatedAt`, and `version`.
- No code assumes `createdBy`, `updatedBy`, or `correlationId`.

Severity: INFORMATIONAL

Recommendation: No audit change required.

## Scope Compliance

Status: PASS

Confirmed not implemented:

- Ledger
- Ledger API
- Ledger permission
- Create PFA UI
- Delete PFA UI
- Generic update
- Status update UI
- Payments
- Invoices
- Receipts
- Refunds
- Financial Adjustments
- Backend changes
- Prisma changes
- Swagger changes

Severity: INFORMATIONAL

Recommendation: No scope change required.

## Testing Review

Status: PASS WITH KNOWN LEGACY TYPECHECK DEBT

Validation executed:

| Command                        | Result                                |
| ------------------------------ | ------------------------------------- |
| `cmd /c npm run lint`          | PASS                                  |
| `cmd /c npm run build`         | PASS                                  |
| `cmd /c npm run test -- --run` | PASS, 6 files / 20 tests              |
| `cmd /c npm run typecheck`     | FAIL due existing non-PFA legacy debt |

TypeScript classification:

- No Sprint 2 PFA-owned TypeScript errors were visible in the reviewed typecheck output.
- Typecheck failures are concentrated in legacy areas such as Doctors, Appointments, Bills, Departments, Medicine, Patients, Laboratory, and shared component typing.
- `src/app/AppRouter.tsx` still has legacy prop/type issues unrelated to the PFA route additions.

Severity: MINOR for Phase A freeze, because lint/build/tests pass and visible typecheck failures are outside the PFA implementation.

Recommendation: Track full-project TypeScript cleanup separately. Do not block PFA Phase A freeze on unrelated legacy debt.

## Performance Review

Status: PASS

Findings:

- List view uses backend pagination.
- List view uses backend sorting.
- No client-side financial filtering or bulk loading was introduced.
- Query keys include normalized search parameters.
- PFA pages are lazy-loaded through `AppRouter.tsx`.
- Render structure is simple and no unnecessary global subscriptions were introduced.

Severity: INFORMATIONAL

Recommendation: No performance change required.

## Security Review

Status: PASS

Findings:

- Route access is permission guarded.
- API calls use the existing shared Axios instance with existing token and hospital header behavior.
- No financial calculations or mutations are performed on the client.
- No backend PFA internals outside verified DTO fields are exposed.
- No ledger or sensitive audit actor assumptions were introduced.

Severity: INFORMATIONAL

Recommendation: No security change required.

## Accessibility Review

Status: PASS

Findings:

- Pages use semantic `section` and heading relationships.
- Search form has `aria-label`.
- Data table has `aria-label`.
- Buttons and links are keyboard-accessible.
- Status values use text labels, not color alone.
- Error states use shared accessible error presentation.

Severity: INFORMATIONAL

Recommendation: Browser accessibility smoke test remains recommended before release freeze.

## Code Quality Review

Status: PASS

Findings:

- Naming is consistent with PFA terminology.
- API constants are centralized.
- DTOs are fully typed.
- Utilities are small and presentation-focused.
- No dead PFA code was identified.
- No duplicate API client, table, pagination, or permission utility was introduced.

Severity: INFORMATIONAL

Recommendation: No code quality change required.

## Production Readiness

Status: READY FOR PHASE A FREEZE WITH MINOR NOTE

Phase A can move to freeze because:

- Core read-only PFA list/detail implementation is complete.
- Verified backend contract is respected.
- Scope exclusions are respected.
- Lint/build/tests pass.
- Typecheck failure is attributable to existing unrelated legacy debt.

## Phase A Review Matrix

| Area                    | Status         | Findings                                                           | Severity      | Recommendation                              |
| ----------------------- | -------------- | ------------------------------------------------------------------ | ------------- | ------------------------------------------- |
| Architecture Compliance | PASS           | Proper Billing feature isolation and shared component reuse        | INFORMATIONAL | No change                                   |
| Backend Contract        | PASS           | Verified APIs and wrapped response used                            | INFORMATIONAL | No change                                   |
| Permissions             | PASS           | Uses `billing.pfa.read`; no `billing.patient_accounts.*` found     | INFORMATIONAL | No change                                   |
| Routing                 | PASS           | List/detail registered under Billing layout with permission guards | INFORMATIONAL | No change                                   |
| React Query             | PASS           | Centralized keys, retry, enabled guards, loading/error states      | INFORMATIONAL | No change                                   |
| UI                      | PASS WITH NOTE | Dedicated visible `patientId` filter absent from list UI           | MINOR         | Add later if strict UI exposure is required |
| Hospital Context        | PASS           | Uses authenticated current hospital context                        | INFORMATIONAL | No change                                   |
| Audit                   | PASS           | Displays only `createdAt`, `updatedAt`, `version`                  | INFORMATIONAL | No change                                   |
| Scope Compliance        | PASS           | No ledger/mutations/downstream billing workflows                   | INFORMATIONAL | No change                                   |
| Testing                 | PASS WITH NOTE | Lint/build/tests pass; typecheck fails on legacy debt              | MINOR         | Track legacy TypeScript debt separately     |
| Performance             | PASS           | Backend-driven pagination/sorting; no bulk client filtering        | INFORMATIONAL | No change                                   |
| Security                | PASS           | Existing auth/tenant/RBAC infrastructure reused                    | INFORMATIONAL | No change                                   |
| Accessibility           | PASS           | Semantic labels/headings/table/error states present                | INFORMATIONAL | Browser a11y smoke before release           |
| Code Quality            | PASS           | Typed, readable, no duplicate infra                                | INFORMATIONAL | No change                                   |

## Known Risks

- Full-project typecheck remains red due legacy technical debt outside Sprint 2 PFA.
- Patient ID exact filtering is implemented in the API/hook layer but not exposed as a dedicated list-page filter field.
- Browser QA was not part of this independent source review and should be performed before production release validation.

## Technical Debt

Existing technical debt outside Sprint 2 Phase A:

- `src/app/AppRouter.tsx`: legacy prop/type mismatches unrelated to PFA route additions.
- `src/components/Appointments/*`: DTO shape mismatches.
- `src/components/Bills/*`: legacy billing component type debt.
- `src/components/Doctors/*`: doctor DTO/form/stat type mismatches.
- `src/components/Departments/*`: readonly assignment and skeleton prop debt.
- `src/components/Medicine/*`: unknown response and DTO typing debt.
- `src/components/Patients/*`: DTO/envelope and unused variable debt.
- `src/features/laboratory/*`: enum/filter/update DTO and shared error prop debt.
- `src/components/shared/*`: inherited HTML attribute type conflicts on several shared components.

These are not introduced by Sprint 2 Phase A.

## Recommendations

1. Approve Sprint 2 Phase A for freeze with minor notes.
2. Keep ledger, mutations, and downstream billing workflows out of Phase A.
3. Consider adding a dedicated visible Patient ID filter in a follow-up polish task if required by QA.
4. Continue tracking full-project TypeScript legacy debt separately and do not mix it into PFA freeze scope.

## Final Decision

🟡 APPROVED WITH MINOR NOTES
