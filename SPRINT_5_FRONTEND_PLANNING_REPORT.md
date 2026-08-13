# SPRINT_5_FRONTEND_PLANNING_REPORT.md

## 1. Executive Summary

Sprint 5 Frontend Planning was performed as a read-only planning activity after Sprint 5 backend governance completed.

Reference baseline:

- `SPRINT_5_PLANNING_FREEZE_REPORT.md`
- `SPRINT_5_BACKEND_CONTRACT_FREEZE_REPORT.md`
- `SPRINT_5_BACKEND_API_QA_REPORT.md`

Backend API QA decision:

🟢 Backend API QA Passed

This plan defines the frontend implementation approach for the Payment Collection and Receipt Foundation using only the frozen Sprint 5 backend contract. No frontend implementation, backend change, API change, DTO change, permission change, database change, or business-rule change is authorized by this report.

Approved frontend scope:

- Payment List
- Payment Detail
- Create Payment
- Allocate Payment
- Receipt List
- Receipt Detail
- Generate Receipt
- Receipt Reprint

## 2. Payment Module Planning

### Payment List

| Planning Area                | Decision                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Route                        | `/billing/payments`                                                                                        |
| Purpose                      | Search and review hospital-scoped payments                                                                 |
| Required Permission          | `billing.payment.search`                                                                                   |
| Data Source                  | `POST /billing/payments/search`                                                                            |
| React Query Usage            | `usePayments(params)` query using `['billing', 'payments', 'list', params]` key pattern                    |
| Loading State                | Reuse existing table skeleton/loading pattern                                                              |
| Empty State                  | Reuse shared `EmptyState` with no matching payments message                                                |
| Error State                  | Reuse shared `ErrorState` with retry action                                                                |
| Validation Behavior          | Client normalizes search inputs and date filters; backend remains source of truth                          |
| Success Flow                 | Render paginated payment table                                                                             |
| Navigation Flow              | View action navigates to `/billing/payments/:id` if read permission exists                                 |
| Responsive Considerations    | Filter grid collapses from desktop multi-column to mobile single-column; table remains horizontally usable |
| Accessibility Considerations | Form labeled as payment search; buttons have clear labels; row actions keyboard accessible                 |

Planned filters:

| Filter         | Backend Field   |
| -------------- | --------------- |
| Search         | `search`        |
| PFA ID         | `pfaId`         |
| Invoice ID     | `invoiceId`     |
| Status         | `status`        |
| Payment Method | `paymentMethod` |
| Date From      | `dateFrom`      |
| Date To        | `dateTo`        |

Planned sorting:

| UI Label       | Backend Field   |
| -------------- | --------------- |
| Created Date   | `createdAt`     |
| Last Updated   | `updatedAt`     |
| Payment Date   | `paymentDate`   |
| Payment Number | `paymentNumber` |

### Payment Detail

| Planning Area                | Decision                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Route                        | `/billing/payments/:id`                                                                                                                    |
| Purpose                      | Display payment summary, allocation status, allocation rows, linked invoice/PFA identifiers, audit fields, and available allocation amount |
| Required Permission          | `billing.payment.read`                                                                                                                     |
| Data Source                  | `GET /billing/payments/:id`                                                                                                                |
| React Query Usage            | `usePayment(id)` query using `['billing', 'payments', 'detail', id]`                                                                       |
| Loading State                | Reuse detail-page skeleton cards                                                                                                           |
| Empty State                  | Not applicable after route load; not-found shown through error state                                                                       |
| Error State                  | Friendly not-found/failed-load state with back-to-list action                                                                              |
| Validation Behavior          | Route param UUID validation handled by backend; frontend prevents empty route calls                                                        |
| Success Flow                 | Show payment detail and available actions                                                                                                  |
| Navigation Flow              | Back to Payment List; link to related Invoice Detail when invoice ID exists                                                                |
| Responsive Considerations    | Summary cards stack on mobile; allocation table remains readable                                                                           |
| Accessibility Considerations | Semantic page heading; allocation table caption/label; action buttons reachable by keyboard                                                |

### Create Payment

| Planning Area                | Decision                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| Route                        | `/billing/payments` with modal workflow                                                                 |
| Purpose                      | Collect payment against active PFA and optional invoice using frozen backend create contract            |
| Required Permission          | `billing.payment.create`                                                                                |
| Data Source                  | `POST /billing/payments`                                                                                |
| React Query Usage            | `useCreatePayment()` mutation                                                                           |
| Loading State                | Disable submit and show saving indicator                                                                |
| Empty State                  | Not applicable                                                                                          |
| Error State                  | Field-level validation errors for local obvious issues; backend business errors shown in dialog alert   |
| Validation Behavior          | Required `pfaId`, `paymentMethod`, positive `amount`; optional `invoiceId`, `currencyId`, `paymentDate` |
| Success Flow                 | Toast success, close modal, invalidate payment lists, cache payment detail, navigate to payment detail  |
| Navigation Flow              | Open from Payment List primary action and from eligible Invoice Detail payment action                   |
| Responsive Considerations    | Modal uses full-width panel on mobile                                                                   |
| Accessibility Considerations | Focus trap, labelled dialog, first invalid field receives focus, submit state announced                 |

### Allocate Payment

| Planning Area                | Decision                                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Route                        | `/billing/payments/:id` detail action modal                                                                    |
| Purpose                      | Allocate available completed payment amount to an eligible invoice                                             |
| Required Permission          | `billing.payment.allocate`                                                                                     |
| Data Source                  | `POST /billing/payments/:id/allocations`                                                                       |
| React Query Usage            | `useAllocatePayment(id)` mutation                                                                              |
| Loading State                | Disable submit and show allocating indicator                                                                   |
| Empty State                  | No allocation action when payment is not allocatable or no available amount                                    |
| Error State                  | Backend validation/conflict messages shown in modal alert                                                      |
| Validation Behavior          | Required `invoiceId`, positive `amount`, `expectedPaymentVersion`, `expectedInvoiceVersion`; optional `reason` |
| Success Flow                 | Toast success, close modal, invalidate payment list/detail and related invoice detail/list                     |
| Navigation Flow              | Action appears on Payment Detail when payment has available allocation amount and permission exists            |
| Responsive Considerations    | Modal stacks fields on mobile                                                                                  |
| Accessibility Considerations | Confirmation text includes amount and invoice context; focus returns to triggering action after close          |

## 3. Receipt Module Planning

### Receipt List

| Planning Area                | Decision                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| Route                        | `/billing/receipts`                                                                     |
| Purpose                      | Search and review hospital-scoped receipts                                              |
| Required Permission          | `billing.receipt.search`                                                                |
| Data Source                  | `POST /billing/receipts/search`                                                         |
| React Query Usage            | `useReceipts(params)` query using `['billing', 'receipts', 'list', params]` key pattern |
| Loading State                | Reuse existing table skeleton/loading pattern                                           |
| Empty State                  | Reuse shared `EmptyState` with no matching receipts message                             |
| Error State                  | Reuse shared `ErrorState` with retry action                                             |
| Validation Behavior          | Client normalizes search and date filters; backend validates final contract             |
| Success Flow                 | Render paginated receipt table                                                          |
| Navigation Flow              | View action navigates to `/billing/receipts/:id` if read permission exists              |
| Responsive Considerations    | Filter grid collapses cleanly; table actions remain accessible                          |
| Accessibility Considerations | Search form labelled; status not conveyed by color alone                                |

Planned filters:

| Filter      | Backend Field |
| ----------- | ------------- |
| Search      | `search`      |
| Payment ID  | `paymentId`   |
| Invoice ID  | `invoiceId`   |
| Status      | `status`      |
| Issued From | `issuedFrom`  |
| Issued To   | `issuedTo`    |

Planned sorting:

| UI Label       | Backend Field   |
| -------------- | --------------- |
| Created Date   | `createdAt`     |
| Issued Date    | `issuedAt`      |
| Receipt Number | `receiptNumber` |

### Receipt Detail

| Planning Area                | Decision                                                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Route                        | `/billing/receipts/:id`                                                                                          |
| Purpose                      | Display receipt summary, payment snapshot, linked invoice/PFA identifiers, issue information, and reissue marker |
| Required Permission          | `billing.receipt.read`                                                                                           |
| Data Source                  | `GET /billing/receipts/:id`                                                                                      |
| React Query Usage            | `useReceipt(id)` query using `['billing', 'receipts', 'detail', id]`                                             |
| Loading State                | Reuse detail-page skeleton cards                                                                                 |
| Empty State                  | Not applicable after route load; not-found shown through error state                                             |
| Error State                  | Friendly not-found/failed-load state with back-to-list action                                                    |
| Validation Behavior          | Route param UUID validation handled by backend; frontend prevents empty route calls                              |
| Success Flow                 | Show receipt details and available actions                                                                       |
| Navigation Flow              | Back to Receipt List; link to related Payment Detail and Invoice Detail when identifiers exist                   |
| Responsive Considerations    | Summary cards stack on mobile                                                                                    |
| Accessibility Considerations | Semantic page heading; reissue status visible as text and badge                                                  |

### Generate Receipt

| Planning Area                | Decision                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| Route                        | Payment Detail action modal                                                                             |
| Purpose                      | Generate an immutable receipt for a completed eligible payment                                          |
| Required Permission          | `billing.receipt.create`                                                                                |
| Data Source                  | `POST /billing/receipts`                                                                                |
| React Query Usage            | `useCreateReceipt()` mutation                                                                           |
| Loading State                | Disable action and show generating indicator                                                            |
| Empty State                  | Action hidden/disabled when payment is not receipt-eligible                                             |
| Error State                  | Backend business errors shown in confirmation dialog alert                                              |
| Validation Behavior          | Requires `paymentId`; no additional frontend DTO fields                                                 |
| Success Flow                 | Toast success, close dialog, invalidate receipt lists, cache receipt detail, navigate to receipt detail |
| Navigation Flow              | Action appears from Payment Detail after completed payment context is loaded                            |
| Responsive Considerations    | Confirmation dialog is mobile-safe                                                                      |
| Accessibility Considerations | Confirmation dialog labelled and focus-trapped; generated receipt navigation announced through toast    |

### Receipt Reprint

| Planning Area                | Decision                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Route                        | Receipt Detail action modal                                                                                                                  |
| Purpose                      | Create a marked reissued receipt copy without changing the original receipt                                                                  |
| Required Permission          | `billing.receipt.reprint`                                                                                                                    |
| Data Source                  | `POST /billing/receipts/:id/reprint`                                                                                                         |
| React Query Usage            | `useReprintReceipt(id)` mutation                                                                                                             |
| Loading State                | Disable action and show reissuing indicator                                                                                                  |
| Empty State                  | Not applicable                                                                                                                               |
| Error State                  | Backend errors shown in confirmation dialog alert                                                                                            |
| Validation Behavior          | Optional `reason` may be entered; if entered it must be non-empty and max 500 characters; reason is not persisted by frozen backend contract |
| Success Flow                 | Toast success, invalidate receipt list/detail, cache new receipt detail, navigate to new reissued receipt detail                             |
| Navigation Flow              | Action appears from Receipt Detail when user has reprint permission                                                                          |
| Responsive Considerations    | Confirmation dialog uses stacked controls on mobile                                                                                          |
| Accessibility Considerations | Dialog announces that reprint creates a new copy and does not modify original                                                                |

## 4. Route Planning

| Route                   | Screen         | Permission Gate          | Notes                                                       |
| ----------------------- | -------------- | ------------------------ | ----------------------------------------------------------- |
| `/billing/payments`     | Payment List   | `billing.payment.search` | Existing route constant already present                     |
| `/billing/payments/:id` | Payment Detail | `billing.payment.read`   | New detail route should mirror invoice detail route pattern |
| `/billing/receipts`     | Receipt List   | `billing.receipt.search` | Existing route constant already present                     |
| `/billing/receipts/:id` | Receipt Detail | `billing.receipt.read`   | New detail route should mirror invoice detail route pattern |

No additional routes are planned for Sprint 5. Create Payment, Allocate Payment, Generate Receipt, and Receipt Reprint are planned as modal/detail actions rather than standalone pages.

## 5. Component Reuse Strategy

Existing components and patterns should be reused before creating any new component.

| UI Need                       | Reuse Plan                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| Module shell/layout           | Reuse `BillingModuleShell` / existing Billing layout                                             |
| Tables                        | Reuse shared `DataTable`                                                                         |
| Pagination                    | Reuse shared `Pagination`                                                                        |
| Search and filter inputs      | Reuse shared `Input`, `Select`, `Button`                                                         |
| Status badges                 | Reuse shared `Badge`; add payment/receipt status mapping utilities only if needed                |
| Loading states                | Reuse shared `Skeleton`                                                                          |
| Empty states                  | Reuse shared `EmptyState`                                                                        |
| Error states                  | Reuse shared `ErrorState`                                                                        |
| Confirmation dialogs          | Reuse shared dialog/confirm dialog patterns                                                      |
| Toasts                        | Reuse existing toast provider/pattern                                                            |
| Patient/payment context cards | Reuse existing billing card patterns; create narrowly scoped display components only if repeated |

New components should be limited to Sprint 5-specific composition where reuse is not practical:

- `PaymentCreateDialog`
- `PaymentAllocateDialog`
- `ReceiptGenerateDialog`
- `ReceiptReprintDialog`
- Payment/receipt status badge mapping utilities

No duplicate component system is approved.

## 6. UX Decisions

| Decision         | Approved Planning Decision | Justification                                                                                            |
| ---------------- | -------------------------- | -------------------------------------------------------------------------------------------------------- |
| Create Payment   | Modal                      | Keeps operator in payment/invoice context and avoids adding routes outside frozen scope                  |
| Allocate Payment | Detail action modal        | Allocation depends on loaded payment version and available amount; detail context reduces operator error |
| Generate Receipt | Action from Payment Detail | Receipt generation requires completed payment context and maps directly to frozen `paymentId` DTO        |
| Reprint Receipt  | Action from Receipt Detail | Reprint must act on a specific existing receipt and create a new marked copy                             |

Operator-facing UX rules:

- Avoid exposing technical UUIDs as primary labels when human-readable context already exists.
- Do not hide backend validation messages; translate only client-side obvious validation into operator-friendly wording.
- Show payment/receipt numbers as primary identifiers.
- Make receipt reprint behavior explicit: a new reissued copy is created and the original receipt remains unchanged.
- Do not imply receipt reprint reason persistence.

## 7. Permission Planning

Only the following frozen backend permissions are approved for Sprint 5 frontend planning.

| UI Capability       | Permission                 |
| ------------------- | -------------------------- |
| View Payment List   | `billing.payment.search`   |
| View Payment Detail | `billing.payment.read`     |
| Create Payment      | `billing.payment.create`   |
| Allocate Payment    | `billing.payment.allocate` |
| View Receipt List   | `billing.receipt.search`   |
| View Receipt Detail | `billing.receipt.read`     |
| Generate Receipt    | `billing.receipt.create`   |
| Reprint Receipt     | `billing.receipt.reprint`  |

The frontend must not introduce or consume:

- `billing.payment.update`
- `billing.payment.delete`
- Any plural permission names such as `billing.payments.*` or `billing.receipts.*`

Permission behavior:

- Routes are guarded by their read/search permissions.
- Action buttons are hidden or disabled when the user lacks the required action permission.
- Backend `403` responses remain authoritative and must be displayed as permission errors.

## 8. React Query Strategy

### Query Keys

| Resource       | Planned Query Key                         |
| -------------- | ----------------------------------------- |
| Payment lists  | `['billing', 'payments', 'list', params]` |
| Payment detail | `['billing', 'payments', 'detail', id]`   |
| Receipt lists  | `['billing', 'receipts', 'list', params]` |
| Receipt detail | `['billing', 'receipts', 'detail', id]`   |

### Queries

| Hook                  | Endpoint                        |
| --------------------- | ------------------------------- |
| `usePayments(params)` | `POST /billing/payments/search` |
| `usePayment(id)`      | `GET /billing/payments/:id`     |
| `useReceipts(params)` | `POST /billing/receipts/search` |
| `useReceipt(id)`      | `GET /billing/receipts/:id`     |

### Mutations

| Hook                     | Endpoint                                 | Cache Behavior                                                                                        |
| ------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `useCreatePayment()`     | `POST /billing/payments`                 | Invalidate payment lists; seed payment detail cache; optionally invalidate related invoice            |
| `useAllocatePayment(id)` | `POST /billing/payments/:id/allocations` | Invalidate payment lists/detail; invalidate related invoice lists/detail; seed updated payment detail |
| `useCreateReceipt()`     | `POST /billing/receipts`                 | Invalidate receipt lists; seed receipt detail cache; optionally invalidate payment detail             |
| `useReprintReceipt(id)`  | `POST /billing/receipts/:id/reprint`     | Invalidate receipt lists/detail; seed new receipt detail cache                                        |

API clients must unwrap the existing backend envelope using `response.data.data`, matching established billing API patterns.

Retry behavior:

- Queries may retry once, matching existing invoice patterns.
- Mutations should not retry automatically.

## 9. Risks

| Risk                                                                                               | Severity | Impact                                                                   | Mitigation                                                                                                         |
| -------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Mutation success paths were not live-executed during Backend API QA due read-only restriction      | Medium   | Frontend QA may need governed disposable data before full E2E validation | Prepare QA data before frontend QA or project QA                                                                   |
| Receipt reprint reason is validated but not persisted                                              | Low      | User may expect reason history                                           | UI must clarify reason is request-only and must not display history                                                |
| Limited-permission 403 behavior was not live-tested in API QA                                      | Low      | Permission-denied frontend behavior may need browser QA coverage         | Include permission-state QA with non-admin/limited permission user                                                 |
| Payment and receipt screens may expose UUID-heavy data because backend DTOs are identifier-focused | Medium   | Operator usability can suffer                                            | Prefer payment number, receipt number, invoice number, patient/PFA context where available; do not create new APIs |
| Create Payment from Invoice Detail depends on existing invoice page integration                    | Low      | Navigation placement may need careful scoping                            | Keep modal reusable and invoke only from existing approved contexts                                                |

## 10. Recommendations

1. Approve Sprint 5 Frontend Planning.
2. Proceed to Sprint 5 Frontend Contract Review before any implementation.
3. Freeze only the four planned routes and eight frozen permissions.
4. Use modal-based workflows for Create Payment, Allocate Payment, Generate Receipt, and Receipt Reprint.
5. Carry the accepted backend finding that receipt reprint reason is not persisted into frontend contract review.
6. Require disposable QA data for frontend QA so mutation success flows can be validated end to end.

Final Decision:

🟢 Frontend Planning Approved

Frontend implementation is not authorized by this report.

The only authorized next governance activity is:

SPRINT_5_FRONTEND_CONTRACT_REVIEW_v1.0
