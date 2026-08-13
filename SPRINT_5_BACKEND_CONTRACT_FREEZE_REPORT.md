# SPRINT_5_BACKEND_CONTRACT_FREEZE_REPORT.md

## 1. Executive Summary

Sprint 5 Backend Contract Freeze was performed after completion of Sprint 5 Planning Freeze and Sprint 5 Backend Contract Review.

The Backend Contract Review decision was:

🟡 Backend Contract Approved With Findings

This report formally freezes the certified backend contracts for the Sprint 5 Payment Collection and Receipt Foundation. The frozen contract covers Payment Search, Payment Detail, Create Payment, Allocate Payment, Receipt Search, Receipt Detail, Generate Receipt, and Receipt Reprint.

No implementation, remediation, API change, DTO change, permission change, Prisma change, database change, Swagger change, or business-rule change is authorized by this freeze.

## 2. Frozen Payment Contract

The following Payment API contract is frozen for Sprint 5 Backend API QA and downstream frontend planning.

| Capability       | Method | Route                               | Permission                 | Success Status | Freeze Status |
| ---------------- | ------ | ----------------------------------- | -------------------------- | -------------- | ------------- |
| Payment Search   | POST   | `/billing/payments/search`          | `billing.payment.search`   | `200 OK`       | FROZEN        |
| Payment Detail   | GET    | `/billing/payments/:id`             | `billing.payment.read`     | `200 OK`       | FROZEN        |
| Create Payment   | POST   | `/billing/payments`                 | `billing.payment.create`   | `201 Created`  | FROZEN        |
| Allocate Payment | POST   | `/billing/payments/:id/allocations` | `billing.payment.allocate` | `200 OK`       | FROZEN        |

### Frozen Payment Search Contract

| Contract Item    | Frozen Baseline                                                                 |
| ---------------- | ------------------------------------------------------------------------------- |
| Request DTO      | `SearchPaymentsDto` / `searchPaymentsSchema`                                    |
| Response DTO     | `PaginatedPaymentsDto`                                                          |
| Filters          | `search`, `pfaId`, `invoiceId`, `status`, `paymentMethod`, `dateFrom`, `dateTo` |
| Pagination       | `page`, `size`; defaults `0`, `20`; max size `100`                              |
| Sorting          | `createdAt`, `updatedAt`, `paymentDate`, `paymentNumber`                        |
| Sort Direction   | `asc`, `desc`                                                                   |
| Tenant Isolation | Hospital context required and applied by backend                                |
| Audit Event      | `billing.payment.search.request`                                                |

### Frozen Payment Detail Contract

| Contract Item    | Frozen Baseline                               |
| ---------------- | --------------------------------------------- |
| Request DTO      | `paymentIdParamsSchema`                       |
| Path Params      | `id` as UUID                                  |
| Response DTO     | `PaymentResponseDto`                          |
| Tenant Isolation | Payment resolved by `id` and hospital context |
| Audit Event      | `billing.payment.detail.request`              |

### Frozen Create Payment Contract

| Contract Item           | Frozen Baseline                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Request DTO             | `CreatePaymentDto` / `createPaymentSchema`                                                                                  |
| Required Fields         | `pfaId`, `paymentMethod`, `amount`                                                                                          |
| Optional Fields         | `invoiceId`, `currencyId`, `paymentDate`                                                                                    |
| Server Generated Fields | `paymentNumber`, `status`, `availableAllocationAmount`, `completedBy`, `completedAt`, `createdBy`, `updatedBy`              |
| Business Rules          | Active PFA required; invoice must belong to PFA; invoice must be payable; payment cannot exceed invoice outstanding balance |
| Number Generation       | Governed number generation using Payment sequence and `PAY` prefix                                                          |
| Transaction Boundary    | Payment number generation and payment creation                                                                              |
| Audit Event             | `billing.payment.create.request`                                                                                            |

### Frozen Allocate Payment Contract

| Contract Item        | Frozen Baseline                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Request DTO          | `AllocatePaymentDto` / `allocatePaymentSchema`                                                                                                                                          |
| Required Fields      | `invoiceId`, `amount`, `expectedPaymentVersion`, `expectedInvoiceVersion`                                                                                                               |
| Optional Fields      | `reason`                                                                                                                                                                                |
| Optimistic Locking   | Payment version and invoice version required                                                                                                                                            |
| Business Rules       | Completed payment only; allocation cannot exceed available payment amount; invoice must belong to payment PFA; invoice must be payable; duplicate payment-to-invoice allocation blocked |
| Transaction Boundary | Payment available amount update, invoice balance update, allocation creation                                                                                                            |
| Audit Event          | `billing.payment.allocate.request`                                                                                                                                                      |

## 3. Frozen Receipt Contract

The following Receipt API contract is frozen for Sprint 5 Backend API QA and downstream frontend planning.

| Capability       | Method | Route                           | Permission                | Success Status | Freeze Status                |
| ---------------- | ------ | ------------------------------- | ------------------------- | -------------- | ---------------------------- |
| Receipt Search   | POST   | `/billing/receipts/search`      | `billing.receipt.search`  | `200 OK`       | FROZEN                       |
| Receipt Detail   | GET    | `/billing/receipts/:id`         | `billing.receipt.read`    | `200 OK`       | FROZEN                       |
| Generate Receipt | POST   | `/billing/receipts`             | `billing.receipt.create`  | `201 Created`  | FROZEN                       |
| Receipt Reprint  | POST   | `/billing/receipts/:id/reprint` | `billing.receipt.reprint` | `201 Created`  | FROZEN WITH ACCEPTED FINDING |

### Frozen Receipt Search Contract

| Contract Item    | Frozen Baseline                                                        |
| ---------------- | ---------------------------------------------------------------------- |
| Request DTO      | `SearchReceiptsDto` / `searchReceiptsSchema`                           |
| Response DTO     | `PaginatedReceiptsDto`                                                 |
| Filters          | `search`, `paymentId`, `invoiceId`, `status`, `issuedFrom`, `issuedTo` |
| Pagination       | `page`, `size`; defaults `0`, `20`; max size `100`                     |
| Sorting          | `createdAt`, `issuedAt`, `receiptNumber`                               |
| Sort Direction   | `asc`, `desc`                                                          |
| Tenant Isolation | Hospital context required and applied by backend                       |
| Audit Event      | `billing.receipt.search.request`                                       |

### Frozen Receipt Detail Contract

| Contract Item    | Frozen Baseline                               |
| ---------------- | --------------------------------------------- |
| Request DTO      | `receiptIdParamsSchema`                       |
| Path Params      | `id` as UUID                                  |
| Response DTO     | `ReceiptResponseDto`                          |
| Tenant Isolation | Receipt resolved by `id` and hospital context |
| Audit Event      | `billing.receipt.detail.request`              |

### Frozen Generate Receipt Contract

| Contract Item           | Frozen Baseline                                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Request DTO             | `CreateReceiptDto` / `createReceiptSchema`                                                                                                                       |
| Required Fields         | `paymentId`                                                                                                                                                      |
| Server Generated Fields | `receiptNumber`, `status`, `receiptAmount`, `issuedBy`, `issuedAt`, `isReissue`, `createdAt`                                                                     |
| Business Rules          | Payment must exist; payment must be completed; PFA must be active; payment must reference invoice or approved advance behavior; duplicate issued receipt blocked |
| Number Generation       | Governed number generation using Receipt sequence and `RCT` prefix                                                                                               |
| Transaction Boundary    | Receipt number generation and receipt creation                                                                                                                   |
| Audit Event             | `billing.receipt.create.request`                                                                                                                                 |

### Frozen Receipt Reprint Contract

| Contract Item        | Frozen Baseline                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Request DTO          | `ReprintReceiptDto` / `reprintReceiptSchema`                                                                          |
| Path Params          | `id` as UUID                                                                                                          |
| Optional Fields      | `reason`                                                                                                              |
| Accepted Behavior    | `reason` is validated but not persisted                                                                               |
| Business Rules       | Original receipt must exist in hospital scope; reprint creates a marked receipt copy; original receipt is not mutated |
| Number Generation    | Governed number generation using Receipt sequence and `RCT` prefix                                                    |
| Transaction Boundary | Receipt number generation and reissued copy creation                                                                  |
| Audit Event          | `billing.receipt.reprint.request`                                                                                     |

## 4. Frozen DTO Contracts

| DTO                            | Freeze Status                | Notes                                                                            |
| ------------------------------ | ---------------------------- | -------------------------------------------------------------------------------- |
| `SearchPaymentsDto`            | FROZEN                       | Search, filters, pagination, sorting                                             |
| `CreatePaymentDto`             | FROZEN                       | Client may not supply generated or audit fields                                  |
| `AllocatePaymentDto`           | FROZEN                       | Requires payment and invoice expected versions                                   |
| `PaymentResponseDto`           | FROZEN                       | Includes payment, allocation, audit, amount, status, and version fields          |
| `PaymentAllocationResponseDto` | FROZEN                       | Includes allocation identity, invoice link, amount, reason, createdBy, createdAt |
| `PaginatedPaymentsDto`         | FROZEN                       | `content`, `page`, `size`, `totalElements`, `totalPages`                         |
| `SearchReceiptsDto`            | FROZEN                       | Search, filters, pagination, sorting                                             |
| `CreateReceiptDto`             | FROZEN                       | Requires payment ID only                                                         |
| `ReprintReceiptDto`            | FROZEN WITH ACCEPTED FINDING | Optional `reason` accepted but not persisted                                     |
| `ReceiptResponseDto`           | FROZEN                       | Includes receipt, issue, reissue, amount, PFA, invoice, payment snapshot fields  |
| `ReceiptPaymentSnapshotDto`    | FROZEN                       | Payment summary inside receipt response                                          |
| `PaginatedReceiptsDto`         | FROZEN                       | `content`, `page`, `size`, `totalElements`, `totalPages`                         |

Frontend and QA must consume only the frozen DTO fields. No DTO extension is authorized by this report.

## 5. Frozen Validation Rules

| Validation Rule                                                                                     | Freeze Status |
| --------------------------------------------------------------------------------------------------- | ------------- |
| Payment ID path parameter must be UUID                                                              | FROZEN        |
| Receipt ID path parameter must be UUID                                                              | FROZEN        |
| Create Payment requires `pfaId`, `paymentMethod`, `amount`                                          | FROZEN        |
| Create Payment optional fields are `invoiceId`, `currencyId`, `paymentDate`                         | FROZEN        |
| Payment amount must be positive                                                                     | FROZEN        |
| Allocate Payment requires `invoiceId`, `amount`, `expectedPaymentVersion`, `expectedInvoiceVersion` | FROZEN        |
| Allocation amount must be positive                                                                  | FROZEN        |
| Create Receipt requires `paymentId`                                                                 | FROZEN        |
| Receipt Reprint optional `reason` must be non-empty when supplied and max 500 characters            | FROZEN        |
| Search `page` defaults to `0` and must be non-negative                                              | FROZEN        |
| Search `size` defaults to `20` and must be between `1` and `100`                                    | FROZEN        |
| Sort fields are allowlisted per endpoint                                                            | FROZEN        |
| Sort direction is limited to `asc` or `desc`                                                        | FROZEN        |
| Unknown fields are rejected by strict schemas                                                       | FROZEN        |

## 6. Frozen Response Contract

| Response Type         | Frozen Envelope                                                    |
| --------------------- | ------------------------------------------------------------------ |
| Success               | `{ success: true, message, data }`                                 |
| Success With Metadata | `{ success: true, message, data, meta }` where applicable          |
| Error                 | `{ success: false, message, errors, requestId }`                   |
| Paginated Search Data | `{ content, page, size, totalElements, totalPages }` inside `data` |

| HTTP Scenario                                                                       | Frozen Status               |
| ----------------------------------------------------------------------------------- | --------------------------- |
| Successful search/detail/allocation                                                 | `200 OK`                    |
| Successful create/reprint                                                           | `201 Created`               |
| Invalid body or params                                                              | `400 Bad Request`           |
| Authentication required                                                             | `401 Unauthorized`          |
| Permission denied or hospital access denied                                         | `403 Forbidden`             |
| Missing payment, invoice, or receipt                                                | `404 Not Found`             |
| Duplicate allocation, over-allocation, version conflict, ineligible payment/invoice | `409 Conflict`              |
| Business rule violations such as inactive PFA or invalid receipt eligibility        | `422 Unprocessable Entity`  |
| Unexpected server failure                                                           | `500 Internal Server Error` |

## 7. Frozen Permission Matrix

Only the following Sprint 5 permissions are frozen and approved for backend API QA and downstream frontend planning.

| Capability       | Frozen Permission          |
| ---------------- | -------------------------- |
| Payment Search   | `billing.payment.search`   |
| Payment Detail   | `billing.payment.read`     |
| Create Payment   | `billing.payment.create`   |
| Allocate Payment | `billing.payment.allocate` |
| Receipt Search   | `billing.receipt.search`   |
| Receipt Detail   | `billing.receipt.read`     |
| Generate Receipt | `billing.receipt.create`   |
| Receipt Reprint  | `billing.receipt.reprint`  |

No additional permission is authorized.

The following permission constants are explicitly out of Sprint 5 scope:

| Permission               | Sprint 5 Status |
| ------------------------ | --------------- |
| `billing.payment.update` | OUT OF SCOPE    |
| `billing.payment.delete` | OUT OF SCOPE    |

## 8. Frozen Accepted Findings

| Finding                                                             | Frozen Decision                                                                               | Blocker |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------- |
| Receipt Reprint `reason` is validated but not persisted             | Accepted backend behavior for Sprint 5; frontend must not assume persistence or later display | No      |
| OpenAPI response schema completeness is a documentation improvement | Accepted as non-blocking; DTO source remains the contract baseline                            | No      |
| Unused payment update/delete permissions exist                      | Accepted as non-blocking; excluded from Sprint 5 scope and frontend consumption               | No      |

## 9. Backend Contract Baseline

| Baseline Area                | Frozen Baseline                           |
| ---------------------------- | ----------------------------------------- |
| Sprint                       | Sprint 5                                  |
| Module                       | Payment Collection and Receipt Foundation |
| Backend Contract Status      | FROZEN WITH ACCEPTED FINDINGS             |
| Payment APIs                 | FROZEN                                    |
| Receipt APIs                 | FROZEN                                    |
| Request DTOs                 | FROZEN                                    |
| Response DTOs                | FROZEN                                    |
| Validation Rules             | FROZEN                                    |
| Response Envelopes           | FROZEN                                    |
| HTTP Status Codes            | FROZEN                                    |
| Pagination                   | FROZEN                                    |
| Sorting                      | FROZEN                                    |
| Filtering                    | FROZEN                                    |
| Audit Events                 | FROZEN                                    |
| Optimistic Locking           | FROZEN                                    |
| Transaction Boundaries       | FROZEN                                    |
| Tenant Isolation             | FROZEN                                    |
| Permissions                  | FROZEN                                    |
| Implementation Authorization | NOT AUTHORIZED                            |
| Next Mandatory Activity      | SPRINT_5_BACKEND_API_QA_v1.0              |

## 10. Approval Summary

Sprint 5 Backend Contract is officially locked for Backend API QA.

Backend implementation is not authorized.

No implementation may bypass Backend API QA.

The only authorized next governance activity is:

SPRINT_5_BACKEND_API_QA_v1.0

Final Decision:

🟡 Backend Contract Frozen With Accepted Findings
