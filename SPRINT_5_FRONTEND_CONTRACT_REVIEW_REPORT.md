# SPRINT_5_FRONTEND_CONTRACT_REVIEW_REPORT.md

## 1. Executive Summary

Sprint 5 Frontend Contract Review was performed as a read-only governance review after Sprint 5 Frontend Planning was approved.

Reference baseline:

- `SPRINT_5_FRONTEND_PLANNING_REPORT.md`
- `SPRINT_5_BACKEND_CONTRACT_FREEZE_REPORT.md`
- `SPRINT_5_BACKEND_API_QA_REPORT.md`

The planned frontend contract conforms to the frozen Sprint 5 backend contract for the Payment Collection and Receipt Foundation.

Reviewed frontend scope:

- Payment List
- Payment Detail
- Create Payment
- Allocate Payment
- Receipt List
- Receipt Detail
- Generate Receipt
- Receipt Reprint

The review identified no contract-breaking mismatch. Accepted findings from backend governance are correctly reflected in frontend planning, including the non-persistent receipt reprint reason and exclusion of payment update/delete capabilities.

No implementation is authorized by this report.

## 2. Payment Contract Review

| Screen / Workflow | Route                                             | API Mapping                              | Permission                 | Contract Status |
| ----------------- | ------------------------------------------------- | ---------------------------------------- | -------------------------- | --------------- |
| Payment List      | `/billing/payments`                               | `POST /billing/payments/search`          | `billing.payment.search`   | APPROVED        |
| Payment Detail    | `/billing/payments/:id`                           | `GET /billing/payments/:id`              | `billing.payment.read`     | APPROVED        |
| Create Payment    | Modal from Payment List / eligible Invoice Detail | `POST /billing/payments`                 | `billing.payment.create`   | APPROVED        |
| Allocate Payment  | Modal from Payment Detail                         | `POST /billing/payments/:id/allocations` | `billing.payment.allocate` | APPROVED        |

### Payment List Review

| Review Area             | Result                                                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Route                   | Matches planned route and existing route constant direction                                                                |
| Permission              | Uses frozen `billing.payment.search` only                                                                                  |
| Request Fields          | `search`, `pfaId`, `invoiceId`, `status`, `paymentMethod`, `dateFrom`, `dateTo`, `page`, `size`, `sortBy`, `sortDirection` |
| Unsupported Filters     | None identified                                                                                                            |
| Sorting                 | Uses frozen backend allowlist: `createdAt`, `updatedAt`, `paymentDate`, `paymentNumber`                                    |
| Pagination              | Uses frozen `page`, `size` contract                                                                                        |
| Response DTO            | Maps to `PaginatedPaymentsDto`                                                                                             |
| Loading / Empty / Error | Reuses shared table loading, empty, and error states                                                                       |
| Accessibility           | Search form label, keyboard row actions, and non-color-only status planning are acceptable                                 |
| Responsive Behavior     | Planned filter collapse and table usability are acceptable                                                                 |

### Payment Detail Review

| Review Area    | Result                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Route          | `/billing/payments/:id` approved                                               |
| Permission     | Uses frozen `billing.payment.read` only                                        |
| Request Fields | Path `id` UUID only                                                            |
| Response DTO   | Maps to `PaymentResponseDto` including allocations and version                 |
| Navigation     | Back to list and related invoice link are compatible with existing module flow |
| Error Handling | Not-found and failed-load states align with frozen backend responses           |
| Accessibility  | Semantic heading and allocation table label planning are acceptable            |

### Create Payment Review

| Review Area        | Result                                                                                |
| ------------------ | ------------------------------------------------------------------------------------- |
| UX Placement       | Modal approved; no additional route introduced                                        |
| Permission         | Uses frozen `billing.payment.create` only                                             |
| Request Fields     | `pfaId`, `paymentMethod`, `amount`, optional `invoiceId`, `currencyId`, `paymentDate` |
| Unsupported Fields | None planned                                                                          |
| Response DTO       | Maps to `PaymentResponseDto`                                                          |
| Success Flow       | Toast, close modal, invalidate payment lists, cache detail, navigate to detail        |
| Validation         | Positive amount and required obvious fields planned; backend remains source of truth  |
| Risk               | QA data required for end-to-end browser validation                                    |

### Allocate Payment Review

| Review Area        | Result                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------- |
| UX Placement       | Detail action modal approved                                                                 |
| Permission         | Uses frozen `billing.payment.allocate` only                                                  |
| Request Fields     | `invoiceId`, `amount`, `expectedPaymentVersion`, `expectedInvoiceVersion`, optional `reason` |
| Optimistic Locking | Planned use of backend version fields is compatible                                          |
| Unsupported Fields | None planned                                                                                 |
| Response DTO       | Maps to updated `PaymentResponseDto`                                                         |
| Cache Strategy     | Payment and related invoice invalidation is appropriate                                      |
| Error Handling     | Backend validation/conflict messages planned                                                 |

## 3. Receipt Contract Review

| Screen / Workflow | Route                            | API Mapping                          | Permission                | Contract Status                |
| ----------------- | -------------------------------- | ------------------------------------ | ------------------------- | ------------------------------ |
| Receipt List      | `/billing/receipts`              | `POST /billing/receipts/search`      | `billing.receipt.search`  | APPROVED                       |
| Receipt Detail    | `/billing/receipts/:id`          | `GET /billing/receipts/:id`          | `billing.receipt.read`    | APPROVED                       |
| Generate Receipt  | Modal action from Payment Detail | `POST /billing/receipts`             | `billing.receipt.create`  | APPROVED                       |
| Receipt Reprint   | Modal action from Receipt Detail | `POST /billing/receipts/:id/reprint` | `billing.receipt.reprint` | APPROVED WITH ACCEPTED FINDING |

### Receipt List Review

| Review Area             | Result                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Route                   | `/billing/receipts` approved                                                                                      |
| Permission              | Uses frozen `billing.receipt.search` only                                                                         |
| Request Fields          | `search`, `paymentId`, `invoiceId`, `status`, `issuedFrom`, `issuedTo`, `page`, `size`, `sortBy`, `sortDirection` |
| Unsupported Filters     | None identified                                                                                                   |
| Sorting                 | Uses frozen backend allowlist: `createdAt`, `issuedAt`, `receiptNumber`                                           |
| Pagination              | Uses frozen `page`, `size` contract                                                                               |
| Response DTO            | Maps to `PaginatedReceiptsDto`                                                                                    |
| Loading / Empty / Error | Reuses shared table loading, empty, and error states                                                              |
| Accessibility           | Search form and status visibility planning are acceptable                                                         |
| Responsive Behavior     | Filter collapse and action usability are acceptable                                                               |

### Receipt Detail Review

| Review Area    | Result                                                                |
| -------------- | --------------------------------------------------------------------- |
| Route          | `/billing/receipts/:id` approved                                      |
| Permission     | Uses frozen `billing.receipt.read` only                               |
| Request Fields | Path `id` UUID only                                                   |
| Response DTO   | Maps to `ReceiptResponseDto` and `ReceiptPaymentSnapshotDto`          |
| Navigation     | Back to list, payment detail, and invoice detail links are compatible |
| Error Handling | Not-found and failed-load states align with frozen backend responses  |
| Accessibility  | Reissue status as text and badge is acceptable                        |

### Generate Receipt Review

| Review Area        | Result                                                                             |
| ------------------ | ---------------------------------------------------------------------------------- |
| UX Placement       | Action from Payment Detail approved                                                |
| Permission         | Uses frozen `billing.receipt.create` only                                          |
| Request Fields     | `paymentId` only                                                                   |
| Unsupported Fields | None planned                                                                       |
| Response DTO       | Maps to `ReceiptResponseDto`                                                       |
| Success Flow       | Toast, receipt list invalidation, receipt detail cache, navigate to receipt detail |
| Error Handling     | Backend business errors planned                                                    |

### Receipt Reprint Review

| Review Area            | Result                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------- |
| UX Placement           | Action from Receipt Detail approved                                                   |
| Permission             | Uses frozen `billing.receipt.reprint` only                                            |
| Request Fields         | Optional `reason` only                                                                |
| Accepted Finding       | Frontend planning correctly states reason is not persisted                            |
| Unsupported Assumption | No historical reprint reason display planned                                          |
| Response DTO           | Maps to new `ReceiptResponseDto`                                                      |
| Success Flow           | Toast, invalidate receipt list/detail, cache new detail, navigate to reissued receipt |

## 4. Route Review

| Planned Route           | Purpose                                         | Review Result |
| ----------------------- | ----------------------------------------------- | ------------- |
| `/billing/payments`     | Payment List and Create Payment modal entry     | APPROVED      |
| `/billing/payments/:id` | Payment Detail and Allocate Payment modal entry | APPROVED      |
| `/billing/receipts`     | Receipt List                                    | APPROVED      |
| `/billing/receipts/:id` | Receipt Detail and Reprint modal entry          | APPROVED      |

No additional frontend routes are planned. Modal workflows avoid unnecessary route expansion and remain aligned to the frozen backend contract.

## 5. DTO Mapping Review

| Frontend Plan            | Backend DTO            | Review Result                  |
| ------------------------ | ---------------------- | ------------------------------ |
| Payment search params    | `SearchPaymentsDto`    | APPROVED                       |
| Payment list result      | `PaginatedPaymentsDto` | APPROVED                       |
| Payment detail           | `PaymentResponseDto`   | APPROVED                       |
| Create payment payload   | `CreatePaymentDto`     | APPROVED                       |
| Allocate payment payload | `AllocatePaymentDto`   | APPROVED                       |
| Receipt search params    | `SearchReceiptsDto`    | APPROVED                       |
| Receipt list result      | `PaginatedReceiptsDto` | APPROVED                       |
| Receipt detail           | `ReceiptResponseDto`   | APPROVED                       |
| Generate receipt payload | `CreateReceiptDto`     | APPROVED                       |
| Receipt reprint payload  | `ReprintReceiptDto`    | APPROVED WITH ACCEPTED FINDING |

Contract findings:

- No unsupported payment request field was identified.
- No unsupported receipt request field was identified.
- No unsupported filter was identified.
- No unsupported sorting field was identified.
- Receipt reprint reason is correctly planned as optional request input only and not as persisted historical data.

## 6. React Query Review

| Area                      | Planned Strategy                                                                  | Review Result |
| ------------------------- | --------------------------------------------------------------------------------- | ------------- |
| Payment list query        | `['billing', 'payments', 'list', params]`                                         | APPROVED      |
| Payment detail query      | `['billing', 'payments', 'detail', id]`                                           | APPROVED      |
| Receipt list query        | `['billing', 'receipts', 'list', params]`                                         | APPROVED      |
| Receipt detail query      | `['billing', 'receipts', 'detail', id]`                                           | APPROVED      |
| Create payment mutation   | Invalidate payment lists; seed detail cache; navigate to detail                   | APPROVED      |
| Allocate payment mutation | Invalidate payment list/detail and related invoice data                           | APPROVED      |
| Generate receipt mutation | Invalidate receipt lists; seed detail cache; optionally invalidate payment detail | APPROVED      |
| Receipt reprint mutation  | Invalidate receipt lists/detail; seed new receipt detail cache                    | APPROVED      |
| Envelope handling         | Use `response.data.data` following existing billing API pattern                   | APPROVED      |
| Retry behavior            | Query retry limited; mutations no automatic retry                                 | APPROVED      |

The React Query strategy is compatible with existing billing frontend patterns and the frozen response envelope.

## 7. Permission Review

Only the following permissions are approved for Sprint 5 frontend use:

| Capability       | Permission                 | Review Result |
| ---------------- | -------------------------- | ------------- |
| Payment List     | `billing.payment.search`   | APPROVED      |
| Payment Detail   | `billing.payment.read`     | APPROVED      |
| Create Payment   | `billing.payment.create`   | APPROVED      |
| Allocate Payment | `billing.payment.allocate` | APPROVED      |
| Receipt List     | `billing.receipt.search`   | APPROVED      |
| Receipt Detail   | `billing.receipt.read`     | APPROVED      |
| Generate Receipt | `billing.receipt.create`   | APPROVED      |
| Receipt Reprint  | `billing.receipt.reprint`  | APPROVED      |

Rejected permission assumptions:

| Permission Assumption             | Review Result         |
| --------------------------------- | --------------------- |
| `billing.payment.update`          | REJECTED FOR SPRINT 5 |
| `billing.payment.delete`          | REJECTED FOR SPRINT 5 |
| `billing.payments.*` plural names | REJECTED              |
| `billing.receipts.*` plural names | REJECTED              |

The frontend plan conforms to the frozen permission matrix.

## 8. UX Contract Review

| UX Area                                         | Review Result                  |
| ----------------------------------------------- | ------------------------------ |
| Create Payment as modal                         | APPROVED                       |
| Allocate Payment as Payment Detail modal action | APPROVED                       |
| Generate Receipt from Payment Detail            | APPROVED                       |
| Reprint Receipt from Receipt Detail             | APPROVED                       |
| Loading states                                  | APPROVED                       |
| Empty states                                    | APPROVED                       |
| Error states                                    | APPROVED                       |
| Success toasts and navigation                   | APPROVED                       |
| Responsive behavior                             | APPROVED                       |
| Accessibility behavior                          | APPROVED                       |
| Receipt reprint reason handling                 | APPROVED WITH ACCEPTED FINDING |

Accepted UX constraints:

- UI must not display historical receipt reprint reasons because the backend does not persist them.
- UI must not introduce payment update/delete workflows.
- UI must not introduce refunds, reports, payment gateway, PDF, print, export, email, SMS, settlement, insurance billing, or dashboard widgets.
- UI should prefer payment number, receipt number, invoice number, and available human-readable context over UUID-first presentation where the backend response supports it.

## 9. Risks

| Risk                                                                                   | Severity | Impact                                                 | Contract Review Decision                                      |
| -------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ | ------------------------------------------------------------- |
| Mutation success paths were not live-executed during Backend API QA due read-only rule | Medium   | Frontend QA requires governed disposable data          | Accepted; must be carried into QA planning                    |
| Receipt reprint reason is not persisted                                                | Low      | Users may expect historical reason visibility          | Accepted; frontend must not display reason history            |
| 403 negative RBAC behavior was not live-tested with limited user                       | Low      | Browser QA needs permission matrix validation          | Accepted; include limited-user QA when available              |
| Backend DTOs are identifier-heavy                                                      | Medium   | Operator usability may be constrained without new APIs | Accepted; frontend may improve labels only with existing data |

No risk blocks Frontend Contract Freeze.

## 10. Recommendations

1. Approve Sprint 5 Frontend Contract with accepted findings.
2. Freeze only four routes:
   - `/billing/payments`
   - `/billing/payments/:id`
   - `/billing/receipts`
   - `/billing/receipts/:id`
3. Freeze only eight backend permissions:
   - `billing.payment.search`
   - `billing.payment.read`
   - `billing.payment.create`
   - `billing.payment.allocate`
   - `billing.receipt.search`
   - `billing.receipt.read`
   - `billing.receipt.create`
   - `billing.receipt.reprint`
4. Carry the non-persistent receipt reprint reason finding into Frontend Contract Freeze and implementation planning.
5. Require governed disposable QA data before browser QA for mutation success paths.

Final Decision:

🟡 Frontend Contract Approved With Findings

Frontend implementation is not authorized by this report.

The only authorized next governance activity is:

SPRINT_5_FRONTEND_CONTRACT_FREEZE_v1.0

No implementation may begin before Frontend Contract Freeze.
