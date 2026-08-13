# SPRINT_5_FRONTEND_IMPLEMENTATION_PLANNING_REPORT.md

## 1. Executive Summary

Sprint 5 Frontend Implementation Planning was performed after Sprint 5 Frontend Contract Freeze.

Reference baseline:

- `SPRINT_5_FRONTEND_CONTRACT_FREEZE_REPORT.md`
- `SPRINT_5_BACKEND_CONTRACT_FREEZE_REPORT.md`
- `SPRINT_5_BACKEND_API_QA_REPORT.md`

Frontend Contract Freeze decision:

🟡 Frontend Contract Frozen With Accepted Findings

This report defines the implementation execution plan for Sprint 5 frontend Payment Collection and Receipt Foundation. It breaks the work into logical, independently reviewable phases and preserves the frozen routes, API mappings, DTO mappings, React Query strategy, permissions, UX decisions, and accepted findings.

No frontend implementation, backend change, API change, DTO change, database change, Prisma change, Swagger change, permission change, or business-rule change is authorized by this report.

## 2. Implementation Phases

### Phase 1: API Client Integration and React Query Hooks

| Planning Area      | Detail                                                                                                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Establish frontend API client functions, type definitions, query keys, and hooks for the frozen Payment and Receipt contracts      |
| Scope              | Payment/Receipt TypeScript types, endpoint constants, API functions, query hooks, mutation hooks, cache invalidation helpers       |
| Dependencies       | Frozen backend DTOs; existing billing API and invoice hook patterns                                                                |
| Deliverables       | Payment API client, Receipt API client, Payment hooks, Receipt hooks, query key definitions, status/format utility stubs if needed |
| Entry Criteria     | Frontend contract frozen; backend API paths confirmed                                                                              |
| Exit Criteria      | API clients unwrap `response.data.data`; hooks compile; no unsupported endpoint or DTO field introduced                            |
| Risks              | Incorrect DTO field mapping; accidental plural permission/API naming; cache key inconsistency                                      |
| Review Checkpoints | Compare all endpoint constants, DTO fields, query keys, mutation payloads, and cache behavior against frozen contract              |

### Phase 2: Payment List

| Planning Area      | Detail                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Implement searchable, sortable, paginated Payment List                                                                                                  |
| Scope              | `/billing/payments` page, search form, filters, sorting controls, table, pagination, loading, empty, and error states                                   |
| Dependencies       | Phase 1 `usePayments`; shared `DataTable`, `Pagination`, `Input`, `Select`, `Button`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState`                   |
| Deliverables       | Payment list page and payment table rendering                                                                                                           |
| Entry Criteria     | `usePayments` available and contract-mapped                                                                                                             |
| Exit Criteria      | Payment Search consumes only `POST /billing/payments/search`; permission gate uses `billing.payment.search`; row action respects `billing.payment.read` |
| Risks              | UUID-heavy display; unsupported filter addition                                                                                                         |
| Review Checkpoints | Validate filters, sort fields, pagination, response envelope handling, and route guard                                                                  |

### Phase 3: Payment Detail

| Planning Area      | Detail                                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Objective          | Implement Payment Detail with summary, allocation information, version visibility where operationally useful, and action surfaces                |
| Scope              | `/billing/payments/:id` page, payment summary, allocation list, linked invoice/PFA context, error/not-found state, back navigation               |
| Dependencies       | Phase 1 `usePayment`; existing detail page patterns                                                                                              |
| Deliverables       | Payment detail page                                                                                                                              |
| Entry Criteria     | Payment List route can navigate to detail                                                                                                        |
| Exit Criteria      | Detail consumes only `GET /billing/payments/:id`; permission gate uses `billing.payment.read`; allocation data renders from `PaymentResponseDto` |
| Risks              | Displaying raw UUIDs as primary labels where better identifiers are available                                                                    |
| Review Checkpoints | Validate DTO mapping, not-found behavior, action visibility placeholders for later phases                                                        |

### Phase 4: Create Payment Dialog

| Planning Area      | Detail                                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Implement modal-based Create Payment workflow                                                                                    |
| Scope              | `PaymentCreateDialog`, form state, client validation, submit mutation, backend error handling, success navigation                |
| Dependencies       | Phase 1 `useCreatePayment`; Phase 2 Payment List; optionally existing Invoice Detail integration point                           |
| Deliverables       | Create Payment dialog accessible from Payment List and approved invoice context where available                                  |
| Entry Criteria     | Payment List implemented; mutation hook available                                                                                |
| Exit Criteria      | Payload matches `CreatePaymentDto`; no generated/audit fields sent; success invalidates payment list and navigates/caches detail |
| Risks              | PFA/invoice selection may be UUID-oriented if no reusable search context exists; mutation success requires governed QA data      |
| Review Checkpoints | Validate required fields, positive amount, optional fields, no unsupported fields, modal focus behavior                          |

### Phase 5: Allocate Payment Dialog

| Planning Area      | Detail                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Objective          | Implement modal-based Allocate Payment workflow from Payment Detail                                                                                                      |
| Scope              | `PaymentAllocateDialog`, invoice input/selection using existing approved data only, amount validation, expected version submission, reason field, conflict error display |
| Dependencies       | Phase 1 `useAllocatePayment`; Phase 3 Payment Detail; invoice context/version availability                                                                               |
| Deliverables       | Allocate Payment dialog                                                                                                                                                  |
| Entry Criteria     | Payment Detail implemented and exposes payment version and available allocation amount                                                                                   |
| Exit Criteria      | Payload matches `AllocatePaymentDto`; includes `expectedPaymentVersion` and `expectedInvoiceVersion`; cache invalidation follows frozen strategy                         |
| Risks              | Invoice expected version must be available from existing frontend context; if unavailable, implementation must stop and document contract gap rather than invent API     |
| Review Checkpoints | Validate optimistic locking fields, duplicate/over-allocation error display, permission gate `billing.payment.allocate`                                                  |

### Phase 6: Receipt List

| Planning Area      | Detail                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Implement searchable, sortable, paginated Receipt List                                                                                                  |
| Scope              | `/billing/receipts` page, search form, filters, sorting controls, table, pagination, loading, empty, and error states                                   |
| Dependencies       | Phase 1 `useReceipts`; shared table/filter components                                                                                                   |
| Deliverables       | Receipt list page                                                                                                                                       |
| Entry Criteria     | Receipt query hook available                                                                                                                            |
| Exit Criteria      | Receipt Search consumes only `POST /billing/receipts/search`; permission gate uses `billing.receipt.search`; row action respects `billing.receipt.read` |
| Risks              | Payment/invoice identifiers may be raw IDs if backend response lacks human-readable labels                                                              |
| Review Checkpoints | Validate filters, sort fields, pagination, status badge behavior, route guard                                                                           |

### Phase 7: Receipt Detail

| Planning Area      | Detail                                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Implement Receipt Detail with receipt summary, payment snapshot, linked invoice/PFA context, issue information, and reissue marker  |
| Scope              | `/billing/receipts/:id` page, detail cards, payment snapshot, back navigation, not-found/error handling                             |
| Dependencies       | Phase 1 `useReceipt`; Phase 6 Receipt List                                                                                          |
| Deliverables       | Receipt detail page                                                                                                                 |
| Entry Criteria     | Receipt List route can navigate to detail                                                                                           |
| Exit Criteria      | Detail consumes only `GET /billing/receipts/:id`; permission gate uses `billing.receipt.read`; no historical reprint reason display |
| Risks              | User may expect reprint reason history; contract prohibits displaying non-persisted reason                                          |
| Review Checkpoints | Validate receipt response mapping, reissue status, payment snapshot display, no unsupported fields                                  |

### Phase 8: Generate Receipt Dialog

| Planning Area      | Detail                                                                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Implement Generate Receipt action from Payment Detail                                                                                     |
| Scope              | Confirmation dialog, `paymentId` payload, mutation handling, success navigation to receipt detail                                         |
| Dependencies       | Phase 1 `useCreateReceipt`; Phase 3 Payment Detail; Phase 7 Receipt Detail route                                                          |
| Deliverables       | Receipt generation dialog/action                                                                                                          |
| Entry Criteria     | Payment Detail implemented; receipt detail route available                                                                                |
| Exit Criteria      | Payload matches `CreateReceiptDto`; permission uses `billing.receipt.create`; action available only in eligible payment context           |
| Risks              | Eligibility must rely on available payment DTO fields and backend authority; do not duplicate business logic beyond obvious UI enablement |
| Review Checkpoints | Validate action placement, backend error display, success cache invalidation                                                              |

### Phase 9: Receipt Reprint Dialog

| Planning Area      | Detail                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Objective          | Implement Receipt Reprint action from Receipt Detail                                                                                   |
| Scope              | Confirmation dialog, optional reason input, validation, mutation handling, success navigation to new reissued receipt                  |
| Dependencies       | Phase 1 `useReprintReceipt`; Phase 7 Receipt Detail                                                                                    |
| Deliverables       | Receipt reprint dialog/action                                                                                                          |
| Entry Criteria     | Receipt Detail implemented                                                                                                             |
| Exit Criteria      | Payload matches `ReprintReceiptDto`; optional reason obeys max length; UI states reason is not persisted; no historical reason display |
| Risks              | Misleading UX around reason persistence                                                                                                |
| Review Checkpoints | Validate accepted finding text, no unsupported persisted reason field, permission gate `billing.receipt.reprint`                       |

### Phase 10: Navigation Integration, Permission Gates, Cache Validation, Final UI Polish

| Planning Area      | Detail                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Objective          | Complete module integration and harden Sprint 5 frontend for review                                                                                          |
| Scope              | Route registration, navigation entries, permission gates, cache invalidation verification, responsive checks, accessibility review, final copy and UI polish |
| Dependencies       | Phases 1-9 complete                                                                                                                                          |
| Deliverables       | Integrated Sprint 5 frontend scope ready for implementation review                                                                                           |
| Entry Criteria     | Payment and Receipt pages/dialogs implemented                                                                                                                |
| Exit Criteria      | Only frozen routes/APIs/permissions present; lint/typecheck/build/tests targeted to sprint-owned files pass or documented legacy debt is isolated            |
| Risks              | Accidental scope expansion into update/delete/refund/report/PDF/export workflows                                                                             |
| Review Checkpoints | Route audit, permission audit, API endpoint audit, responsive/browser smoke, accessibility checklist                                                         |

## 3. Component Execution Plan

### Components To Reuse

| Need                  | Reuse Target                                   |
| --------------------- | ---------------------------------------------- |
| Billing shell/layout  | `BillingModuleShell` / existing Billing layout |
| Tables                | Shared `DataTable`                             |
| Pagination            | Shared `Pagination`                            |
| Inputs                | Shared `Input`                                 |
| Selects               | Shared `Select`                                |
| Buttons               | Shared `Button`                                |
| Badges                | Shared `Badge`                                 |
| Loading               | Shared `Skeleton`                              |
| Empty states          | Shared `EmptyState`                            |
| Error states          | Shared `ErrorState`                            |
| Dialogs               | Shared dialog/confirm dialog patterns          |
| Toasts                | Existing Toast provider/pattern                |
| API envelope handling | Existing billing API client pattern            |
| Query patterns        | Existing invoice hook/query-key pattern        |

### New Sprint 5 Components

New components should be narrowly scoped to Sprint 5 composition.

| Component                       | Purpose                                                         |
| ------------------------------- | --------------------------------------------------------------- |
| `PaymentCreateDialog`           | Create payment modal                                            |
| `PaymentAllocateDialog`         | Allocate payment modal                                          |
| `ReceiptGenerateDialog`         | Generate receipt confirmation                                   |
| `ReceiptReprintDialog`          | Reprint receipt confirmation and optional reason                |
| `PaymentStatusBadge` or utility | Payment status display if no reusable mapper exists             |
| `ReceiptStatusBadge` or utility | Receipt status display if no reusable mapper exists             |
| `PaymentSummaryCard`            | Payment detail summary if repeated enough to justify extraction |
| `ReceiptSummaryCard`            | Receipt detail summary if repeated enough to justify extraction |

### Shared Hooks

| Hook                     | Purpose                   |
| ------------------------ | ------------------------- |
| `usePayments(params)`    | Payment list query        |
| `usePayment(id)`         | Payment detail query      |
| `useCreatePayment()`     | Create payment mutation   |
| `useAllocatePayment(id)` | Allocate payment mutation |
| `useReceipts(params)`    | Receipt list query        |
| `useReceipt(id)`         | Receipt detail query      |
| `useCreateReceipt()`     | Generate receipt mutation |
| `useReprintReceipt(id)`  | Reprint receipt mutation  |

### Shared Utilities

| Utility                      | Purpose                                                            |
| ---------------------------- | ------------------------------------------------------------------ |
| Payment search normalizer    | Trim optional fields and convert date values to ISO strings        |
| Receipt search normalizer    | Trim optional fields and convert issued date values to ISO strings |
| Currency formatter           | Reuse existing billing currency utility where available            |
| Date formatter               | Reuse existing billing date utility where available                |
| Status label/variant mappers | Keep status display consistent and color-independent               |
| API error extraction         | Reuse existing API error utility                                   |

### Route Integration Points

| Route                   | Integration Point                                                                |
| ----------------------- | -------------------------------------------------------------------------------- |
| `/billing/payments`     | Billing router and navigation                                                    |
| `/billing/payments/:id` | Billing router and Payment List row navigation                                   |
| `/billing/receipts`     | Billing router and navigation                                                    |
| `/billing/receipts/:id` | Billing router, Receipt List row navigation, Generate/Reprint success navigation |

## 4. Dependency Matrix

| Phase    | Depends On                                     | Blocks                          |
| -------- | ---------------------------------------------- | ------------------------------- |
| Phase 1  | Frozen contracts                               | Phases 2-9                      |
| Phase 2  | Phase 1                                        | Phase 4 entry integration       |
| Phase 3  | Phase 1, Phase 2 navigation                    | Phases 5 and 8                  |
| Phase 4  | Phase 1, Phase 2                               | Final mutation QA               |
| Phase 5  | Phase 1, Phase 3, invoice version availability | Final mutation QA               |
| Phase 6  | Phase 1                                        | Phase 7                         |
| Phase 7  | Phase 1, Phase 6                               | Phase 9                         |
| Phase 8  | Phase 1, Phase 3, Phase 7 route                | Receipt success flow            |
| Phase 9  | Phase 1, Phase 7                               | Receipt reprint success flow    |
| Phase 10 | Phases 1-9                                     | Implementation review readiness |

Critical dependencies:

- Existing auth/session and tenant context.
- Existing Billing layout and routing infrastructure.
- Existing React Query provider.
- Existing shared components.
- Governed backend endpoints exactly as frozen.
- Disposable QA data for mutation success-path validation.

## 5. QA Preparation

### Browser QA Prerequisites

| Prerequisite                                        | Required For                        |
| --------------------------------------------------- | ----------------------------------- |
| Running frontend and backend                        | All Sprint 5 browser QA             |
| Authenticated user with frozen Sprint 5 permissions | Permission and success-path QA      |
| Limited-permission user                             | Negative permission QA              |
| Active Patient Financial Account                    | Create Payment                      |
| Payable invoice with outstanding balance            | Create Payment and Allocate Payment |
| Completed payment with available allocation amount  | Allocate Payment                    |
| Completed payment eligible for receipt              | Generate Receipt                    |
| Issued receipt                                      | Receipt Detail and Reprint Receipt  |
| Disposable data reset strategy                      | Repeatable mutation QA              |

### Disposable Governed QA Data Required

| QA Data               | Purpose                                       |
| --------------------- | --------------------------------------------- |
| Active PFA            | Payment creation validation                   |
| Payable invoice       | Payment and allocation workflows              |
| Completed payment     | Receipt generation and allocation workflows   |
| Payment allocation    | Payment detail and invoice balance validation |
| Issued receipt        | Receipt detail and reprint workflows          |
| Reissued receipt copy | Reprint success validation                    |

### Permission Test Users

| User Type                       | Purpose                                        |
| ------------------------------- | ---------------------------------------------- |
| Full Sprint 5 billing user      | Validate all list/detail/mutation actions      |
| Search/read-only billing user   | Validate mutation actions hidden/disabled      |
| Payment-only user               | Validate receipt access denied                 |
| Receipt-only user               | Validate payment access denied                 |
| No Sprint 5 billing permissions | Validate route guards and access denied states |

### Mutation Success-Path Validation Strategy

| Workflow         | Validation Strategy                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Create Payment   | Use disposable active PFA and payable invoice; verify success toast, detail navigation, list invalidation                         |
| Allocate Payment | Use completed payment and payable invoice; verify expected version submission, updated payment detail, invoice cache invalidation |
| Generate Receipt | Use completed eligible payment; verify receipt detail navigation and receipt list invalidation                                    |
| Receipt Reprint  | Use issued receipt; verify new receipt copy, original unchanged, no historical reason display                                     |

## 6. Risks

| Risk                                                                                        | Severity | Mitigation                                                                                                                                                              |
| ------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Invoice expected version may not be readily available where Allocate Payment is launched    | High     | Launch allocation only from Payment Detail with required invoice context; if invoice version is unavailable, stop and document governance gap rather than inventing API |
| QA data may be insufficient for mutation success-path validation                            | Medium   | Prepare disposable governed data before browser QA                                                                                                                      |
| Receipt reprint reason may be misunderstood as persisted                                    | Low      | Dialog copy must clearly state reason is request-only and no history is stored                                                                                          |
| Identifier-heavy DTOs may reduce operator usability                                         | Medium   | Prefer available payment/receipt/invoice numbers and existing context; do not add new APIs                                                                              |
| Permission names could drift into plural forms                                              | Medium   | Add implementation review checklist for exact singular permissions                                                                                                      |
| Scope creep into payment update/delete, refunds, reports, PDF, export, or dashboard widgets | High     | Route/API/permission audit during Phase 10                                                                                                                              |

## 7. Recommendations

1. Approve Sprint 5 Frontend Implementation Planning.
2. Execute implementation strictly in the ten-phase sequence.
3. Complete Phase 1 before any UI page work so DTO and endpoint drift is caught early.
4. Treat invoice expected version availability as a checkpoint before completing Allocate Payment.
5. Prepare governed disposable QA data before Sprint 5 Frontend QA.
6. Keep receipt reprint reason non-persistent in UI wording and never render reason history.
7. Include a final endpoint and permission audit before implementation review.

## 8. Delivery Sequence

Recommended delivery order:

| Order | Phase                                                                       |
| ----- | --------------------------------------------------------------------------- |
| 1     | API client integration and React Query hooks                                |
| 2     | Payment List                                                                |
| 3     | Payment Detail                                                              |
| 4     | Create Payment dialog                                                       |
| 5     | Allocate Payment dialog                                                     |
| 6     | Receipt List                                                                |
| 7     | Receipt Detail                                                              |
| 8     | Generate Receipt dialog                                                     |
| 9     | Receipt Reprint dialog                                                      |
| 10    | Navigation integration, permission gates, cache validation, final UI polish |

Out-of-scope exclusions are reaffirmed:

- Payment update
- Payment delete
- Refunds
- Financial adjustments
- Reports
- PDF / Print
- Export
- Email / SMS
- Payment Gateway
- Dashboards

Final Decision:

🟡 Frontend Implementation Planning Approved With Recommendations

Frontend implementation is not authorized by this report.

The only authorized next governance activity is:

SPRINT_5_FRONTEND_IMPLEMENTATION_v1.0

Implementation may begin only after this planning activity is approved.
