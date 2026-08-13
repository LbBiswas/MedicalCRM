# SPRINT_4_FRONTEND_PLANNING_REPORT

## 1. Executive Summary

Sprint 4 Frontend Planning is approved for the **Billing Invoice Management frontend**.

Sprint 4 frontend must consume only the officially frozen Sprint 4 backend invoice contract. The approved frontend scope is limited to:

1. Invoice List
2. Invoice Detail
3. Generate Invoice from Posted Charge Sheet
4. Cancel Invoice

The existing Billing frontend foundation already provides the Billing module shell, routing foundation, shared components, React Query patterns, Charge Sheet pages, Patient Search, Billing Service Search, and placeholder Invoice navigation. Sprint 4 frontend should replace the current Invoice placeholder with production invoice screens and integrate the invoice workflow into the existing posted Charge Sheet journey.

Mandatory planning alignment:

The existing frontend placeholder permission uses plural invoice wording (`billing.invoices.read`). Sprint 4 implementation must replace invoice permissions with the frozen backend singular permissions:

- `billing.invoice.search`
- `billing.invoice.read`
- `billing.invoice.create`
- `billing.invoice.cancel`

Final Decision:

🟡 Frontend Planning Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_FRONTEND_CONTRACT_REVIEW_v1.0`

Frontend Implementation is not authorized.

## 2. Frontend Scope

| Scope Item                  |       Status | Notes                                                                                                                         |
| --------------------------- | -----------: | ----------------------------------------------------------------------------------------------------------------------------- |
| Invoice List                |     In Scope | Search, filter, sort, paginate, and navigate to invoice detail.                                                               |
| Invoice Detail              |     In Scope | Display frozen `InvoiceResponseDto`, line snapshots, patient summary, totals, audit, status, and cancel action where allowed. |
| Generate Invoice            |     In Scope | Generate invoice from a posted Charge Sheet using `chargeSheetId`.                                                            |
| Cancel Invoice              |     In Scope | Cancel eligible `DRAFT` or `PENDING` invoice using `expectedVersion` and reason.                                              |
| Payments                    | Out of Scope | No payment workflow planning or UI.                                                                                           |
| Receipts                    | Out of Scope | No receipt workflow planning or UI.                                                                                           |
| Refunds                     | Out of Scope | No refund workflow planning or UI.                                                                                            |
| PDF/Export/Print            | Out of Scope | No export, PDF, print, or email.                                                                                              |
| Reporting/Dashboard widgets | Out of Scope | No reporting or analytics.                                                                                                    |
| Backend/API/DTO changes     | Out of Scope | Frozen backend contract is source of truth.                                                                                   |

## 3. Screen Inventory

| Screen                  | Route Planning                    | Purpose                                               | Permission               |
| ----------------------- | --------------------------------- | ----------------------------------------------------- | ------------------------ |
| Invoice List            | `/billing/invoices`               | Search and review invoices.                           | `billing.invoice.search` |
| Invoice Detail          | `/billing/invoices/:id`           | Display invoice details and lines.                    | `billing.invoice.read`   |
| Generate Invoice Action | Existing Charge Sheet Detail page | Generate invoice from posted Charge Sheet.            | `billing.invoice.create` |
| Cancel Invoice Dialog   | Invoice Detail page               | Capture cancellation reason and confirm cancellation. | `billing.invoice.cancel` |

Routing planning:

- Reuse the existing Billing module route hierarchy under `/billing`.
- Keep `/billing/invoices` as the list route.
- Add a child detail route for `/billing/invoices/:id`.
- Do not introduce dashboard widgets, print routes, payment routes, receipt routes, refund routes, or report routes.

## 4. Module Planning

### 4.1 Invoice List

| Area                 | Plan                                                                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose              | Provide a hospital-scoped invoice worklist using the frozen search API.                                                                                                       |
| User Story           | As a billing operator, I can search and filter invoices so I can find invoice records quickly.                                                                                |
| Navigation Entry     | Billing module side navigation: Invoices. Enable only when `billing.invoice.search` is available.                                                                             |
| Required Permissions | `billing.invoice.search`; use `billing.invoice.read` for detail row action visibility.                                                                                        |
| Backend API          | `POST /billing/invoices/search`                                                                                                                                               |
| Request DTO          | `SearchInvoicesDto`                                                                                                                                                           |
| Response DTO         | `PaginatedInvoicesDto`                                                                                                                                                        |
| UI Components        | BillingModuleShell, Search Toolbar, Filter Panel, DataTable, Status Badge, Pagination, EmptyState, ErrorState, Skeleton, Toast.                                               |
| Filters              | `status`, `patientId`, `pfaId`, `dateFrom`, `dateTo`.                                                                                                                         |
| Search               | `search` text field, max 120 characters; reset page to 0 on submit.                                                                                                           |
| Pagination           | Backend-driven `page` and `size`; use response pagination fields.                                                                                                             |
| Sorting              | Backend-driven `createdAt`, `updatedAt`, `invoiceDate`, `invoiceNumber`; directions `asc`, `desc`.                                                                            |
| Empty State          | Show "No invoices found" when `content` is empty.                                                                                                                             |
| Loading State        | Table skeleton and disabled pagination/search controls while fetching.                                                                                                        |
| Error State          | Show API error message and retry action.                                                                                                                                      |
| Success State        | Render rows and pagination from response DTO.                                                                                                                                 |
| Validation Rules     | Client-side guard for page >= 0, size 1..100, valid sort field/direction, UUID format for `patientId` and `pfaId` when entered, date fields as valid datetime-capable values. |
| User Actions         | Search, reset filters, change status/date filters, sort, paginate, open detail.                                                                                               |
| Business Rules       | Display only data returned by backend; do not infer payment state beyond frozen invoice fields.                                                                               |

### 4.2 Invoice Detail

| Area                 | Plan                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose              | Provide read-only invoice detail and line-level financial snapshots.                                                                                         |
| User Story           | As a billing operator, I can open an invoice and review patient, totals, status, lines, and audit information.                                               |
| Navigation Entry     | Row action from Invoice List; redirect after Generate Invoice.                                                                                               |
| Required Permissions | `billing.invoice.read`; cancel action additionally requires `billing.invoice.cancel`.                                                                        |
| Backend API          | `GET /billing/invoices/:id`                                                                                                                                  |
| Request DTO          | Path param `id` validated as UUID.                                                                                                                           |
| Response DTO         | `InvoiceResponseDto`                                                                                                                                         |
| UI Components        | BillingModuleShell, Breadcrumb, Card, DataTable, Status Badge, ErrorState, EmptyState, Skeleton, ConfirmDialog for cancel, Toast.                            |
| Filters              | None.                                                                                                                                                        |
| Search               | None.                                                                                                                                                        |
| Pagination           | None.                                                                                                                                                        |
| Sorting              | Invoice lines display by backend response order; frontend must not assume additional sorting API.                                                            |
| Empty State          | If no lines, show "No invoice lines found."                                                                                                                  |
| Loading State        | Detail skeleton.                                                                                                                                             |
| Error State          | 404 Not Found screen with Back to Invoice List; generic retry for other failures.                                                                            |
| Success State        | Display invoice number, status, patient, PFA ID, invoice date, totals, audit, version, cancellation fields, and lines.                                       |
| Validation Rules     | Route ID must be present; backend owns UUID validation.                                                                                                      |
| User Actions         | Back to list, cancel eligible invoice, refresh/retry.                                                                                                        |
| Business Rules       | Use frozen DTO only. Do not display payment collections, receipts, refunds, PFA balance expansion, patient gender, patient age, or alternate mobile aliases. |

### 4.3 Generate Invoice from Posted Charge Sheet

| Area                 | Plan                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose              | Allow invoice generation from a posted Charge Sheet.                                                                                                                                                   |
| User Story           | As a billing operator, I can generate an invoice from a posted Charge Sheet after charges are posted.                                                                                                  |
| Navigation Entry     | Existing Charge Sheet Detail page action when charge sheet status is `POSTED`.                                                                                                                         |
| Required Permissions | `billing.invoice.create` plus existing read access to Charge Sheet detail.                                                                                                                             |
| Backend API          | `POST /billing/invoices/from-charge-sheet`                                                                                                                                                             |
| Request DTO          | `CreateInvoiceFromChargeSheetDto` with `chargeSheetId`.                                                                                                                                                |
| Response DTO         | `InvoiceResponseDto`                                                                                                                                                                                   |
| UI Components        | Button, ConfirmDialog, Toast, Error Alert, Loading state on action button.                                                                                                                             |
| Filters              | None.                                                                                                                                                                                                  |
| Search               | None.                                                                                                                                                                                                  |
| Pagination           | None.                                                                                                                                                                                                  |
| Sorting              | None.                                                                                                                                                                                                  |
| Empty State          | Not applicable.                                                                                                                                                                                        |
| Loading State        | Disable Generate Invoice button and show loading indicator while mutation is pending.                                                                                                                  |
| Error State          | Show backend validation/business error exactly enough for operator action: not posted, duplicate invoice, non-invoiceable charges, missing active PFA, charge sheet not found, unauthorized/forbidden. |
| Success State        | Show success toast and navigate to generated Invoice Detail or Invoice List with refreshed cache.                                                                                                      |
| Validation Rules     | Ensure `chargeSheetId` exists in route/page data before sending request. Backend owns UUID and business validation.                                                                                    |
| User Actions         | Generate Invoice, confirm, cancel confirmation, open generated invoice.                                                                                                                                |
| Business Rules       | Action visible only for posted Charge Sheet, only if user has `billing.invoice.create`; do not expose Generate Invoice on draft/submitted/verified/cancelled/archived states.                          |

### 4.4 Cancel Invoice

| Area                 | Plan                                                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose              | Cancel eligible invoice with reason and optimistic locking.                                                                                                                                |
| User Story           | As an authorized billing operator, I can cancel a draft or pending invoice when permitted by backend rules.                                                                                |
| Navigation Entry     | Invoice Detail action.                                                                                                                                                                     |
| Required Permissions | `billing.invoice.cancel`; detail read requires `billing.invoice.read`.                                                                                                                     |
| Backend API          | `PATCH /billing/invoices/:id/cancel`                                                                                                                                                       |
| Request DTO          | `InvoiceActionDto` with `expectedVersion` and `reason`.                                                                                                                                    |
| Response DTO         | `InvoiceResponseDto`                                                                                                                                                                       |
| UI Components        | Button, ConfirmDialog or Dialog with Textarea, Error Alert, Toast, Status Badge.                                                                                                           |
| Filters              | None.                                                                                                                                                                                      |
| Search               | None.                                                                                                                                                                                      |
| Pagination           | None.                                                                                                                                                                                      |
| Sorting              | None.                                                                                                                                                                                      |
| Empty State          | Not applicable.                                                                                                                                                                            |
| Loading State        | Disable cancel dialog controls while mutation is pending.                                                                                                                                  |
| Error State          | Show backend conflict/not-found/validation/forbidden messages; refresh detail after version conflict.                                                                                      |
| Success State        | Show success toast, close dialog, update detail cache with returned invoice, show `CANCELLED` status.                                                                                      |
| Validation Rules     | Reason required client-side; trim whitespace; `expectedVersion` from current invoice version and must be >= 1.                                                                             |
| User Actions         | Open cancel dialog, enter reason, confirm cancel, dismiss dialog.                                                                                                                          |
| Business Rules       | Show action only when status is `DRAFT` or `PENDING`, user has `billing.invoice.cancel`, and current invoice data includes version. Backend remains source of truth for final eligibility. |

## 5. API Integration Plan

| Screen/Flow      | Endpoint                              | Method | Authentication                  | Permission               | Success Response              | Validation Errors                 | Business Errors                                                                   | Unauthorized | Forbidden | Not Found                    |
| ---------------- | ------------------------------------- | ------ | ------------------------------- | ------------------------ | ----------------------------- | --------------------------------- | --------------------------------------------------------------------------------- | ------------ | --------- | ---------------------------- |
| Invoice List     | `/billing/invoices/search`            | POST   | Bearer token + hospital context | `billing.invoice.search` | `200`, `PaginatedInvoicesDto` | `400 Invalid request body`        | None expected for valid search                                                    | `401`        | `403`     | Not applicable               |
| Invoice Detail   | `/billing/invoices/:id`               | GET    | Bearer token + hospital context | `billing.invoice.read`   | `200`, `InvoiceResponseDto`   | `400 Invalid request params`      | None expected                                                                     | `401`        | `403`     | `404 Invoice not found`      |
| Generate Invoice | `/billing/invoices/from-charge-sheet` | POST   | Bearer token + hospital context | `billing.invoice.create` | `201`, `InvoiceResponseDto`   | `400 Invalid request body`        | `409` for not posted/duplicate/non-invoiceable charges; `422` active PFA required | `401`        | `403`     | `404 Charge sheet not found` |
| Cancel Invoice   | `/billing/invoices/:id/cancel`        | PATCH  | Bearer token + hospital context | `billing.invoice.cancel` | `200`, `InvoiceResponseDto`   | `400 Invalid request body/params` | `409` version conflict or cancellation blocked                                    | `401`        | `403`     | `404 Invoice not found`      |

API client planning:

- Add invoice API functions under the existing Billing API layer.
- Return `response.data.data` following current billing API conventions.
- Add invoice query keys under `['billing', 'invoices']`.
- Use React Query for search, detail, generate, and cancel.
- Invalidate invoice list and detail caches after generate/cancel.
- Invalidate related Charge Sheet detail/list after generate if frontend displays invoice-related action state.

## 6. Permission Matrix

| Permission               | Planned Frontend Use                                        | Notes                                                |
| ------------------------ | ----------------------------------------------------------- | ---------------------------------------------------- |
| `billing.invoice.search` | Enable Invoice navigation and Invoice List route.           | Must replace existing plural placeholder permission. |
| `billing.invoice.read`   | Allow Invoice Detail route and View row action.             | Do not use `billing.invoices.read`.                  |
| `billing.invoice.create` | Show Generate Invoice action on posted Charge Sheet detail. | Backend owns final business validation.              |
| `billing.invoice.cancel` | Show Cancel action on eligible invoice detail.              | Requires invoice status `DRAFT` or `PENDING`.        |

Permission planning rule:

No new frontend or backend permission names may be introduced.

## 7. UX Flow

Approved operator flow:

```text
Patient
↓
Charge Sheet
↓
Posted Charge Sheet
↓
Generate Invoice
↓
Invoice List
↓
Invoice Detail
↓
Cancel Invoice
```

UX planning notes:

- Operator reaches invoice generation from the posted Charge Sheet detail page.
- After successful generation, navigate to the generated Invoice Detail when the backend returns `InvoiceResponseDto.id`.
- Invoice List remains the worklist for searching, filtering, sorting, and finding generated invoices.
- Invoice Detail is the single place for cancellation and audit visibility.
- Cancellation must require explicit confirmation and a non-empty reason.
- Backend error messages must remain visible and actionable.

## 8. Shared Components

| Component              | Planned Use                                      |
| ---------------------- | ------------------------------------------------ |
| BillingModuleShell     | All invoice pages.                               |
| Search Toolbar         | Invoice search text, submit, reset.              |
| Filter Panel           | Status, patient ID, PFA ID, date range, sorting. |
| DataTable              | Invoice list and invoice lines.                  |
| Pagination             | Backend-driven invoice pagination.               |
| Status Badge           | Invoice status display.                          |
| Confirmation Dialog    | Generate and cancel confirmation.                |
| Dialog/Textarea        | Cancel reason capture.                           |
| Error Alert/ErrorState | Backend validation/business/runtime errors.      |
| Loading Skeleton       | List and detail loading states.                  |
| EmptyState             | Empty list and empty line states.                |
| Toast Notifications    | Generate/cancel success and failure summaries.   |
| Breadcrumb             | Billing > Invoices > Detail context.             |

Reuse existing shared components. Do not introduce duplicate component systems.

## 9. Accessibility Planning

| Area                          | Plan                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keyboard navigation           | All actions, filters, pagination, row actions, and dialogs must be reachable by keyboard.                                                                           |
| Screen reader support         | Pages require semantic headings, table labels, form labels, and status text that is not color-only.                                                                 |
| Focus management              | Dialogs trap focus while open and return focus to trigger on close. After successful generation/cancel, focus should move to page heading or updated status region. |
| Color contrast                | Status badges and financial values must meet contrast requirements; do not rely on color alone.                                                                     |
| Form validation accessibility | Cancel reason errors and filter validation errors must be associated with fields and announced via alert/description semantics.                                     |
| Loading states                | Use accessible loading text or skeletons with `aria-busy` where appropriate.                                                                                        |
| Error states                  | Use role alert for blocking errors and provide retry/back actions.                                                                                                  |

## 10. Responsive Planning

| Viewport | Plan                                                                                                                                                |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop  | Full filter grid, table columns visible, row actions inline, detail sections in multi-column cards.                                                 |
| Tablet   | Filters wrap into fewer columns, tables remain horizontally usable or collapse non-critical columns if existing table pattern supports it.          |
| Mobile   | Search/filter controls stack, primary actions remain visible, table overflow must be usable, dialogs fit viewport, no clipped confirmation buttons. |

Responsive constraints:

- Do not hide required actions.
- Do not truncate invoice number/status beyond recognition.
- Keep financial totals readable.
- Avoid layout shifts during loading and pagination.

## 11. Risks

| Risk                                                                                                                                                  | Severity | Mitigation                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------: | --------------------------------------------------------------------------------------------------------------------- |
| Existing frontend invoice permission constant uses `billing.invoices.read` while backend freezes `billing.invoice.read` and `billing.invoice.search`. |     HIGH | Mandatory correction during implementation; contract review must verify exact permission names before implementation. |
| QA data may not contain existing invoices.                                                                                                            |   MEDIUM | Frontend QA must prepare governed invoice data or use approved backend-created data in a controlled environment.      |
| Generate Invoice success path mutates backend state.                                                                                                  |   MEDIUM | Browser/API QA must use disposable governed data.                                                                     |
| Charge Sheet detail currently has lifecycle actions; adding Generate Invoice must not clutter unrelated states.                                       |   MEDIUM | Show action only on `POSTED` and with `billing.invoice.create`.                                                       |
| Invoice creation status is `PENDING` while `finalizedBy/finalizedAt` are populated.                                                                   |      LOW | Frontend must display actual backend fields without inventing alternative lifecycle semantics.                        |
| `PatientCharge.invoiceCoverageStatus` is not visibly mutated by invoice creation.                                                                     |      LOW | Frontend must not rely on that field to determine invoice existence; use backend errors/search/detail.                |
| Void endpoint exists but is excluded.                                                                                                                 |      LOW | Do not render Void action or consume `billing.invoice.void`.                                                          |

## 12. Out of Scope

The following are explicitly out of scope for Sprint 4 Frontend:

- Payments
- Receipts
- Refunds
- PDF Export
- Reporting
- Dashboard widgets
- Print
- Email
- SMS
- Notification Center
- Invoice void workflow
- Invoice payment allocation
- Invoice receipt display
- Invoice refund display
- Backend/API/DTO/database/schema changes
- New permission names
- New backend routes
- New database fields

## 13. Final Recommendation

🟡 Frontend Planning Approved With Recommendations

Sprint 4 Frontend Planning is approved with mandatory recommendations:

1. Use only frozen backend permissions with singular `billing.invoice.*` names.
2. Replace the existing Invoice placeholder with invoice list/detail implementation only after contract review.
3. Add Generate Invoice only from posted Charge Sheet detail using the frozen `POST /billing/invoices/from-charge-sheet` endpoint.
4. Add Cancel Invoice only from Invoice Detail using the frozen `PATCH /billing/invoices/:id/cancel` endpoint.
5. Do not expose void, payment, receipt, refund, PDF/export, reporting, or dashboard features.

Authorized next governance activity:

`SPRINT_4_FRONTEND_CONTRACT_REVIEW_v1.0`

Frontend Implementation is not authorized.
