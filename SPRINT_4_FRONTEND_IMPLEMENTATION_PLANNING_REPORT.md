# SPRINT_4_FRONTEND_IMPLEMENTATION_PLANNING_REPORT

## 1. Executive Summary

Sprint 4 Frontend Implementation Planning is complete for the **Billing Invoice Management frontend**.

The implementation plan is based only on the officially frozen Sprint 4 Frontend Contract and the frozen Sprint 4 Backend Invoice contract. Implementation must remain limited to:

1. Invoice List
2. Invoice Detail
3. Generate Invoice
4. Cancel Invoice

The implementation should extend the existing Billing module using current patterns for API clients, typed DTOs, React Query hooks, route guards, shared UI components, error normalization, and Billing module shell structure.

Mandatory implementation requirement:

Replace existing plural invoice permission placeholder usage (`billing.invoices.read`) with frozen singular backend permissions:

- `billing.invoice.search`
- `billing.invoice.read`
- `billing.invoice.create`
- `billing.invoice.cancel`

Final Decision:

🟡 Frontend Implementation Planning Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_FRONTEND_IMPLEMENTATION_v1.0`

Frontend QA is not authorized.

## 2. Overall Implementation Strategy

| Area           | Strategy                                                                                                                                            |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture   | Extend the existing Billing feature module. Do not create a parallel invoice module outside `src/features/billing`.                                 |
| Routing        | Reuse `/billing` route hierarchy. Replace Invoice placeholder with Invoice List and add `/billing/invoices/:id`.                                    |
| API            | Add invoice API client functions using existing `axiosInstance` and `BillingApiResponse<T>` convention.                                             |
| Types          | Add frozen invoice DTO types in Billing types. Do not add fields beyond frozen contract.                                                            |
| React Query    | Add invoice query keys under `['billing', 'invoices']`; use query/mutation hooks matching existing Billing hook style.                              |
| UI             | Reuse shared components and Billing components. Add invoice-specific display components only if they reduce duplication and stay presentation-only. |
| Permissions    | Use only frozen singular invoice permissions. Do not use plural placeholder permissions.                                                            |
| Error Handling | Use existing `normalizeApiError` and shared ErrorState/alert patterns.                                                                              |
| Accessibility  | Use semantic headings, labelled filters, accessible tables, dialog focus management, and field-level validation.                                    |
| Testing        | Add focused unit/component/integration tests for constants, API contract, hooks, pages, permissions, and user workflows.                            |

## 3. Module-by-Module Plan

### 3.1 Invoice List

| Planning Area                 | Implementation Plan                                                                                                                                                                                                                                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation objective      | Replace `InvoicesPlaceholderPage` with a production Invoice List page that searches, filters, sorts, paginates, and navigates to invoice details.                                                                                                                                                                                             |
| Dependencies                  | Frozen backend `POST /billing/invoices/search`, Billing module shell, shared DataTable/Pagination/Input/Select/Button/Badge/Skeleton/ErrorState/EmptyState, React Query.                                                                                                                                                                      |
| Files expected to be modified | `src/features/billing/pages/InvoicesPlaceholderPage.tsx` or replacement `InvoicesPage.tsx`; `src/features/billing/pages/index.ts`; `src/features/billing/constants/billing.constants.ts`; `src/features/billing/constants/billing.routes.ts`; `src/features/billing/navigation/billingNavigation.ts`; `src/app/AppRouter.tsx`; Billing tests. |
| Files expected to be added    | `src/features/billing/api/invoicesApi.ts`; `src/features/billing/types/invoices.types.ts`; `src/features/billing/hooks/useInvoices.ts`; optional invoice utility file.                                                                                                                                                                        |
| Components to reuse           | BillingModuleShell, DataTable, Pagination, Input, Select, Button, Badge, Skeleton, EmptyState, ErrorState, Toast.                                                                                                                                                                                                                             |
| New components if required    | InvoiceStatusBadge, InvoiceSearchFilters, InvoiceListTable. Keep presentation-only.                                                                                                                                                                                                                                                           |
| Routing integration           | `/billing/invoices` protected by `billing.invoice.search`. Detail row action requires `billing.invoice.read`.                                                                                                                                                                                                                                 |
| API integration               | `searchInvoices(params)` calls `POST /billing/invoices/search`.                                                                                                                                                                                                                                                                               |
| React Query strategy          | `invoiceQueryKeys.all = ['billing', 'invoices']`; `lists()` and `list(params)` for worklist queries; retry 1 for list query.                                                                                                                                                                                                                  |
| State management              | Local component state for draft filters and committed query params; reset page to 0 on search/filter changes.                                                                                                                                                                                                                                 |
| Validation strategy           | Client-side guards for UUID-like patient/PFA IDs when fields are populated, valid sort fields, valid date inputs, page/size boundaries. Backend remains source of truth.                                                                                                                                                                      |
| Error handling                | Show normalized API error with retry; preserve request failure messages.                                                                                                                                                                                                                                                                      |
| Loading strategy              | Skeleton or table loading state; disable pagination/search during active fetch where appropriate.                                                                                                                                                                                                                                             |
| Cache invalidation            | List invalidated after Generate Invoice and Cancel Invoice mutations.                                                                                                                                                                                                                                                                         |
| Permission checks             | Navigation/list route: `billing.invoice.search`; detail action: `billing.invoice.read`.                                                                                                                                                                                                                                                       |
| Testing approach              | Render empty list, loading state, error state, filter state, pagination, sorting, row action visibility, permission guard.                                                                                                                                                                                                                    |
| Risks                         | Existing plural invoice permission must be removed; empty QA data may limit browser validation.                                                                                                                                                                                                                                               |
| Acceptance criteria           | List renders using frozen response DTO, calls only frozen search endpoint, supports filters/sorting/pagination, handles empty/error/loading states, no out-of-scope actions.                                                                                                                                                                  |

### 3.2 Invoice Detail

| Planning Area                 | Implementation Plan                                                                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation objective      | Add Invoice Detail page showing frozen invoice fields, patient context, invoice lines, totals, audit/version data, and cancel action.          |
| Dependencies                  | Frozen `GET /billing/invoices/:id`, Invoice DTO types, Billing shell, shared cards/tables/badges/dialogs.                                      |
| Files expected to be modified | `src/app/AppRouter.tsx`; `src/features/billing/constants/billing.routes.ts`; `src/features/billing/pages/index.ts`; Billing tests.             |
| Files expected to be added    | `src/features/billing/pages/InvoiceDetailPage.tsx`; optional `src/features/billing/components/InvoiceSummaryCard.tsx`; optional invoice utils. |
| Components to reuse           | BillingModuleShell, Card, DataTable, Badge, Button, Skeleton, ErrorState, EmptyState, ConfirmDialog/Dialog, Textarea, Toast.                   |
| New components if required    | InvoiceTotalsPanel, InvoiceLinesTable, InvoiceAuditPanel, InvoiceCancelDialog.                                                                 |
| Routing integration           | `/billing/invoices/:id` protected by `billing.invoice.read`.                                                                                   |
| API integration               | `getInvoice(id)` calls `GET /billing/invoices/:id`.                                                                                            |
| React Query strategy          | `invoiceQueryKeys.detail(id)`; query enabled only when ID exists; retry 1.                                                                     |
| State management              | Local dialog state for cancel workflow; no global state.                                                                                       |
| Validation strategy           | Route ID presence check; backend validates UUID; cancel reason client-side required.                                                           |
| Error handling                | 404-specific Not Found state with Back to Invoice List; generic error retry for other failures.                                                |
| Loading strategy              | Detail skeleton while loading.                                                                                                                 |
| Cache invalidation            | Detail updated or invalidated after cancel; invoice lists invalidated after cancel.                                                            |
| Permission checks             | Page requires `billing.invoice.read`; cancel action requires `billing.invoice.cancel`.                                                         |
| Testing approach              | Loading, not-found, successful render with frozen DTO, line table, cancel visibility, cancel validation and mutation success/error handling.   |
| Risks                         | Must not display non-frozen patient fields or payment/receipt/refund collections.                                                              |
| Acceptance criteria           | Detail renders only frozen DTO fields, handles 404, exposes cancel only when allowed, and never surfaces void/payment/receipt/refund actions.  |

### 3.3 Generate Invoice

| Planning Area                 | Implementation Plan                                                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation objective      | Add Generate Invoice action to posted Charge Sheet detail using frozen create-from-charge-sheet endpoint.                                                                                                     |
| Dependencies                  | Existing ChargeSheetDetailPage, frozen `POST /billing/invoices/from-charge-sheet`, charge sheet status `POSTED`, permission `billing.invoice.create`.                                                         |
| Files expected to be modified | `src/features/billing/pages/ChargeSheetDetailPage.tsx`; `src/features/billing/hooks/useInvoices.ts`; `src/features/billing/api/invoicesApi.ts`; `src/features/billing/constants/billing.constants.ts`; tests. |
| Files expected to be added    | Optional GenerateInvoiceButton or GenerateInvoiceDialog component if needed.                                                                                                                                  |
| Components to reuse           | Button, ConfirmDialog, Error alert, Toast, Billing route helpers.                                                                                                                                             |
| New components if required    | GenerateInvoiceConfirmDialog. Keep it small and presentation-focused.                                                                                                                                         |
| Routing integration           | No new route. Action lives on existing Charge Sheet Detail page. On success navigate to `BILLING_ROUTES.INVOICE_DETAIL(invoice.id)`.                                                                          |
| API integration               | `createInvoiceFromChargeSheet({ chargeSheetId })` calls `POST /billing/invoices/from-charge-sheet`.                                                                                                           |
| React Query strategy          | Mutation hook `useGenerateInvoiceFromChargeSheet`; retry 0.                                                                                                                                                   |
| State management              | Local confirmation dialog state.                                                                                                                                                                              |
| Validation strategy           | Ensure loaded charge sheet has ID and status `POSTED`; backend owns final business validation.                                                                                                                |
| Error handling                | Show backend 400/403/404/409/422 messages via normalized error alert/toast.                                                                                                                                   |
| Loading strategy              | Disable Generate Invoice button while mutation pending.                                                                                                                                                       |
| Cache invalidation            | Invalidate invoice lists, generated invoice detail, and relevant charge sheet detail/list after success.                                                                                                      |
| Permission checks             | Show only if user has `billing.invoice.create` and charge sheet status is `POSTED`.                                                                                                                           |
| Testing approach              | Posted-only visibility, permission visibility, confirmation, success navigation, error rendering, cache invalidation expectation.                                                                             |
| Risks                         | Generate Invoice mutates backend state, so Browser QA needs governed disposable Charge Sheet data.                                                                                                            |
| Acceptance criteria           | Action appears only for posted charge sheets and correct permission, calls only frozen endpoint, navigates to generated invoice detail on success.                                                            |

### 3.4 Cancel Invoice

| Planning Area                 | Implementation Plan                                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation objective      | Add cancel workflow on Invoice Detail with required reason and optimistic locking.                                                                 |
| Dependencies                  | Frozen `PATCH /billing/invoices/:id/cancel`, Invoice Detail data, `expectedVersion`, permission `billing.invoice.cancel`.                          |
| Files expected to be modified | `src/features/billing/pages/InvoiceDetailPage.tsx`; `src/features/billing/hooks/useInvoices.ts`; `src/features/billing/api/invoicesApi.ts`; tests. |
| Files expected to be added    | Optional `InvoiceCancelDialog.tsx`.                                                                                                                |
| Components to reuse           | Dialog/ConfirmDialog, Textarea, Button, ErrorState/Error alert, Toast, Badge.                                                                      |
| New components if required    | InvoiceCancelDialog with field-level reason validation.                                                                                            |
| Routing integration           | No new route. Action lives on Invoice Detail.                                                                                                      |
| API integration               | `cancelInvoice(id, payload)` calls `PATCH /billing/invoices/:id/cancel`.                                                                           |
| React Query strategy          | Mutation hook `useCancelInvoice(id)`; retry 0.                                                                                                     |
| State management              | Local reason and dialog state.                                                                                                                     |
| Validation strategy           | Client-side required trimmed reason; `expectedVersion` from current invoice version. Backend owns final cancellation eligibility.                  |
| Error handling                | Display validation errors, conflict/version errors, forbidden, not found, and network errors. Refresh detail after conflict where useful.          |
| Loading strategy              | Disable dialog controls during pending mutation.                                                                                                   |
| Cache invalidation            | Invalidate invoice lists and invoice detail after success; update detail from returned `InvoiceResponseDto` if convenient.                         |
| Permission checks             | Show only when user has `billing.invoice.cancel` and invoice status is `DRAFT` or `PENDING`.                                                       |
| Testing approach              | Visibility by status/permission, reason required, payload includes `expectedVersion`, success updates status, error handling.                      |
| Risks                         | No existing invoice QA data may limit end-to-end Browser QA unless governed data is prepared.                                                      |
| Acceptance criteria           | Cancel workflow uses frozen endpoint/DTO, requires reason, uses version, handles success/errors, and exposes no void action.                       |

## 4. Shared Infrastructure Plan

| Infrastructure Area  | Plan                                                                                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API client updates   | Add `invoicesApi.ts` with `searchInvoices`, `getInvoice`, `createInvoiceFromChargeSheet`, `cancelInvoice`; export from billing API barrel.                                                   |
| DTO/type updates     | Add `invoices.types.ts`; export from billing types barrel. Use frozen DTO fields only.                                                                                                       |
| Constants            | Add invoice endpoints/default search/status/sort constants as needed. Replace plural invoice permission placeholder with frozen singular permissions. Add `INVOICE_DETAIL(id)` route helper. |
| Query key structure  | `invoiceQueryKeys.all = ['billing', 'invoices']`, `lists`, `list(params)`, `details`, `detail(id)`.                                                                                          |
| Mutation strategy    | Generate and cancel are `useMutation` with retry 0 and normalized error handling in UI.                                                                                                      |
| Cache invalidation   | Generate: invalidate invoice lists, generated detail, and related charge sheet caches. Cancel: invalidate invoice lists and current detail.                                                  |
| Navigation flow      | Generate success navigates to Invoice Detail; list row action navigates to Invoice Detail; detail back returns to Invoice List.                                                              |
| Error boundary usage | Page-level errors handled via ErrorState; unexpected runtime errors remain covered by existing global error boundary.                                                                        |
| Toast notifications  | Use existing toast pattern for generate/cancel success and optional failure summary.                                                                                                         |
| Dialog management    | Local state per page; accessible confirmation/cancel dialogs using existing shared dialog primitives.                                                                                        |

## 5. Component Reuse Plan

| Existing Component        | Planned Usage                                        |
| ------------------------- | ---------------------------------------------------- |
| BillingModuleShell        | Invoice List and Invoice Detail page shell.          |
| DataTable                 | Invoice worklist and invoice lines.                  |
| Pagination                | Invoice List backend pagination.                     |
| Badge                     | Invoice status and line status.                      |
| Button                    | Search, reset, view, generate, cancel, back actions. |
| Input / Select / Textarea | Filters and cancellation reason.                     |
| Card                      | Invoice summary, totals, lines, audit sections.      |
| Skeleton                  | List and detail loading states.                      |
| EmptyState                | Empty invoice list and empty line table.             |
| ErrorState                | Search/detail failures and not-found states.         |
| ConfirmDialog / Dialog    | Generate confirmation and cancel reason workflow.    |
| Toast                     | Mutation success/failure notifications.              |

No duplicate component system is approved.

## 6. Testing Strategy

| Test Type                  | Plan                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Unit testing               | Test invoice utilities, normalization, status labels, currency/date formatting, search parameter normalization.               |
| API contract tests         | Verify invoice API functions call only frozen endpoints and unwrap `response.data.data`.                                      |
| Hook tests                 | Verify query keys, search normalization, detail enabling, mutation invalidation expectations.                                 |
| Component tests            | Invoice List loading/empty/error/success states; filters/sorting/pagination; Invoice Detail render; cancel dialog validation. |
| Permission tests           | Verify singular permission usage and absence of plural `billing.invoices.*`.                                                  |
| Integration tests          | Generate Invoice from posted Charge Sheet action visibility and mutation flow; cancel flow on eligible invoice DTO.           |
| Browser QA planning        | Use governed data with posted Charge Sheet and generated/cancellable invoice; verify list/detail/generate/cancel end to end.  |
| Accessibility verification | Keyboard flow, labelled controls, dialog focus, field errors, table labels, status not color-only.                            |
| Responsive verification    | Desktop, tablet, mobile layouts for list, detail, dialogs, filters, and tables.                                               |

Validation commands planned before implementation completion:

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`

## 7. Recommended Implementation Sequence

1. Add invoice DTO types and constants from frozen contract.
2. Replace invoice permission constants with frozen singular `billing.invoice.*` values.
3. Add invoice API client functions and exports.
4. Add invoice React Query hooks and query keys.
5. Add Invoice List page and replace Invoice placeholder.
6. Add Invoice Detail route/page and route helper.
7. Add Generate Invoice action to posted Charge Sheet Detail.
8. Add Cancel Invoice dialog/workflow to Invoice Detail.
9. Update Billing navigation to enable Invoices with `billing.invoice.search`.
10. Add focused tests for contract, permissions, pages, hooks, and workflows.
11. Run quality gates and produce implementation report.

## 8. Risks & Mitigations

| Risk                                                                                             | Severity | Mitigation                                                                                                               |
| ------------------------------------------------------------------------------------------------ | -------: | ------------------------------------------------------------------------------------------------------------------------ |
| Existing plural invoice permission placeholder conflicts with frozen backend permissions.        |     HIGH | Correct constants/routes/navigation/tests early in implementation; add tests preventing plural permission usage.         |
| Generate/cancel Browser QA requires data mutation.                                               |   MEDIUM | Prepare governed disposable QA data before Browser QA.                                                                   |
| Invoice Detail success path may be hard to QA if no invoice exists.                              |   MEDIUM | Ensure QA setup includes at least one generated invoice.                                                                 |
| Backend returns `PENDING` with `finalizedBy/finalizedAt`; operators may find wording surprising. |      LOW | Display backend fields as-is with neutral labels; do not invent lifecycle states.                                        |
| Void endpoint exists in backend but is excluded.                                                 |      LOW | Add tests/assertions that no void UI/API hook/permission is introduced.                                                  |
| Charge coverage status may not visibly change after invoice generation.                          |      LOW | Do not rely on `invoiceCoverageStatus` for frontend action state; use backend response/errors and invoice search/detail. |

## 9. Acceptance Criteria

Sprint 4 Frontend Implementation will be complete only when:

- Invoice List is implemented at `/billing/invoices`.
- Invoice Detail is implemented at `/billing/invoices/:id`.
- Generate Invoice is available only from posted Charge Sheet Detail and only with `billing.invoice.create`.
- Cancel Invoice is available only from Invoice Detail when invoice status is `DRAFT` or `PENDING` and user has `billing.invoice.cancel`.
- Only frozen backend invoice endpoints are consumed.
- Only frozen invoice DTO fields are consumed.
- Only frozen singular invoice permissions are used.
- Existing plural invoice permission placeholder usage is removed.
- Void, payments, receipts, refunds, PDF, print, reporting, and dashboard workflows are not implemented.
- Loading, empty, error, success, validation, confirmation, and responsive states are covered.
- Accessibility requirements are satisfied.
- Typecheck, lint, tests, and build pass or any unrelated legacy debt is documented separately.

## 10. Out-of-Scope

The following remain out of scope:

- Payments
- Receipts
- Refunds
- PDF
- Print
- Reporting
- Dashboard
- Void workflow
- Backend changes
- API changes
- DTO changes
- Database changes
- Prisma/schema changes
- New permissions
- New routes beyond `/billing/invoices/:id`
- Financial calculations beyond displaying backend-returned values

## 11. Final Recommendation

🟡 Frontend Implementation Planning Approved With Recommendations

Sprint 4 Frontend Implementation Planning is approved with mandatory recommendations:

1. Correct invoice permission constants to frozen singular backend values before completing implementation.
2. Add tests preventing plural invoice permission usage.
3. Prepare governed disposable QA data before Browser QA for generate/cancel success paths.
4. Keep all implementation inside the frozen Sprint 4 frontend contract.

Authorized next governance activity:

`SPRINT_4_FRONTEND_IMPLEMENTATION_v1.0`

Frontend QA is not authorized.
