# SPRINT_5_BACKEND_CONTRACT_REVIEW_REPORT.md

## 1. Executive Summary

Sprint 5 Backend Contract Review was performed as a read-only governance certification activity against the existing backend implementation.

Reviewed backend areas:

- Payment routes, controller, service, repository, DTOs, validators, permissions, audit, transaction handling, OpenAPI, and Prisma model support.
- Receipt routes, controller, service, repository, DTOs, validators, permissions, audit, transaction handling, OpenAPI, and Prisma model support.
- Shared response and error wrapper behavior.

The backend contains the required Sprint 5 contract surface for:

- Payment Search
- Payment Detail
- Create Payment
- Allocate Payment
- Receipt Search
- Receipt Detail
- Generate Receipt
- Receipt Reprint

The contract is suitable for freeze with documented findings that should be carried into Backend Contract Freeze and later QA. No code changes are authorized by this report.

## 2. Payment Contract Certification

| Capability       | Method | Route                               | Permission                 | Status    |
| ---------------- | ------ | ----------------------------------- | -------------------------- | --------- |
| Payment Search   | POST   | `/billing/payments/search`          | `billing.payment.search`   | CERTIFIED |
| Payment Detail   | GET    | `/billing/payments/:id`             | `billing.payment.read`     | CERTIFIED |
| Create Payment   | POST   | `/billing/payments`                 | `billing.payment.create`   | CERTIFIED |
| Allocate Payment | POST   | `/billing/payments/:id/allocations` | `billing.payment.allocate` | CERTIFIED |

### Payment Search

| Contract Area    | Backend Verification                                                                 |
| ---------------- | ------------------------------------------------------------------------------------ |
| Request DTO      | `SearchPaymentsDto` / `searchPaymentsSchema`                                         |
| Response DTO     | `PaginatedPaymentsDto` with `content`, `page`, `size`, `totalElements`, `totalPages` |
| Filtering        | `search`, `pfaId`, `invoiceId`, `status`, `paymentMethod`, `dateFrom`, `dateTo`      |
| Pagination       | `page`, `size`; defaults `0`, `20`; max size `100`                                   |
| Sorting          | `createdAt`, `updatedAt`, `paymentDate`, `paymentNumber`; direction `asc` / `desc`   |
| Tenant Isolation | `hospitalId` derived from request context and applied in repository query            |
| Audit            | `billing.payment.search.request`                                                     |

### Payment Detail

| Contract Area    | Backend Verification                        |
| ---------------- | ------------------------------------------- |
| Request DTO      | UUID path param via `paymentIdParamsSchema` |
| Response DTO     | `PaymentResponseDto`                        |
| Not Found        | `Payment not found` via `NotFoundError`     |
| Tenant Isolation | `findFirst({ id, hospitalId })`             |
| Audit            | `billing.payment.detail.request`            |

### Create Payment

| Contract Area    | Backend Verification                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Request DTO      | `CreatePaymentDto` / `createPaymentSchema`                                                                                  |
| Required Fields  | `pfaId`, `paymentMethod`, `amount`                                                                                          |
| Optional Fields  | `invoiceId`, `currencyId`, `paymentDate`                                                                                    |
| Generated Fields | `paymentNumber`, status, audit fields, completed fields generated server-side                                               |
| Business Rules   | Active PFA required; invoice must belong to PFA; invoice must be payable; payment cannot exceed outstanding invoice balance |
| Numbering        | Governed `NumberGeneratorService` with `PAYMENT` entity and `PAY` prefix                                                    |
| Transaction      | Payment number generation and payment creation occur inside transaction                                                     |
| Audit            | `billing.payment.create.request`; persisted `createdBy`, `updatedBy`, `completedBy`, `completedAt`                          |
| Status Code      | `201 Created`                                                                                                               |

### Allocate Payment

| Contract Area      | Backend Verification                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Request DTO        | `AllocatePaymentDto` / `allocatePaymentSchema`                                                                                                                                          |
| Required Fields    | `invoiceId`, `amount`, `expectedPaymentVersion`, `expectedInvoiceVersion`                                                                                                               |
| Optional Fields    | `reason`                                                                                                                                                                                |
| Optimistic Locking | Payment and invoice version checks                                                                                                                                                      |
| Business Rules     | Completed payment only; allocation cannot exceed available payment amount; invoice must belong to payment PFA; invoice must be payable; duplicate payment-to-invoice allocation blocked |
| Transaction        | Payment available amount update, invoice balance update, and allocation creation occur atomically                                                                                       |
| Audit              | `billing.payment.allocate.request`; allocation `createdBy`; payment `updatedBy`                                                                                                         |
| Status Code        | `200 OK`                                                                                                                                                                                |

## 3. Receipt Contract Certification

| Capability       | Method | Route                           | Permission                | Status                 |
| ---------------- | ------ | ------------------------------- | ------------------------- | ---------------------- |
| Receipt Search   | POST   | `/billing/receipts/search`      | `billing.receipt.search`  | CERTIFIED              |
| Receipt Detail   | GET    | `/billing/receipts/:id`         | `billing.receipt.read`    | CERTIFIED              |
| Generate Receipt | POST   | `/billing/receipts`             | `billing.receipt.create`  | CERTIFIED              |
| Receipt Reprint  | POST   | `/billing/receipts/:id/reprint` | `billing.receipt.reprint` | CERTIFIED WITH FINDING |

### Receipt Search

| Contract Area    | Backend Verification                                                                 |
| ---------------- | ------------------------------------------------------------------------------------ |
| Request DTO      | `SearchReceiptsDto` / `searchReceiptsSchema`                                         |
| Response DTO     | `PaginatedReceiptsDto` with `content`, `page`, `size`, `totalElements`, `totalPages` |
| Filtering        | `search`, `paymentId`, `invoiceId`, `status`, `issuedFrom`, `issuedTo`               |
| Pagination       | `page`, `size`; defaults `0`, `20`; max size `100`                                   |
| Sorting          | `createdAt`, `issuedAt`, `receiptNumber`; direction `asc` / `desc`                   |
| Tenant Isolation | `hospitalId` derived from request context and applied in repository query            |
| Audit            | `billing.receipt.search.request`                                                     |

### Receipt Detail

| Contract Area    | Backend Verification                            |
| ---------------- | ----------------------------------------------- |
| Request DTO      | UUID path param via `receiptIdParamsSchema`     |
| Response DTO     | `ReceiptResponseDto` including payment snapshot |
| Not Found        | `Receipt not found` via `NotFoundError`         |
| Tenant Isolation | `findFirst({ id, hospitalId })`                 |
| Audit            | `billing.receipt.detail.request`                |

### Generate Receipt

| Contract Area    | Backend Verification                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Request DTO      | `CreateReceiptDto` / `createReceiptSchema`                                                                                                        |
| Required Fields  | `paymentId`                                                                                                                                       |
| Generated Fields | `receiptNumber`, receipt status, amount, issuer, issue timestamp generated server-side                                                            |
| Business Rules   | Payment must exist, be completed, belong to active PFA, and must reference invoice or approved advance behavior; duplicate issued receipt blocked |
| Numbering        | Governed `NumberGeneratorService` with `RECEIPT` entity and `RCT` prefix                                                                          |
| Transaction      | Receipt number generation and receipt creation occur inside transaction                                                                           |
| Audit            | `billing.receipt.create.request`; persisted `issuedBy`, `issuedAt`                                                                                |
| Status Code      | `201 Created`                                                                                                                                     |

### Receipt Reprint

| Contract Area   | Backend Verification                                                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Request DTO     | `ReprintReceiptDto` / `reprintReceiptSchema`                                                                                                 |
| Optional Fields | `reason`                                                                                                                                     |
| Business Rules  | Original receipt must exist in hospital scope; creates marked reissued copy and does not mutate original receipt                             |
| Numbering       | Governed `NumberGeneratorService` with `RECEIPT` entity and `RCT` prefix                                                                     |
| Transaction     | Receipt number generation and reissued copy creation occur inside transaction                                                                |
| Audit           | `billing.receipt.reprint.request`; persisted `issuedBy`, `issuedAt`, `isReissue`                                                             |
| Status Code     | `201 Created`                                                                                                                                |
| Finding         | `reason` is validated by the request schema but not persisted or used by the service because the current `Receipt` model has no reason field |

## 4. DTO Review

| DTO                            | Backend Status        | Notes                                                                                                           |
| ------------------------------ | --------------------- | --------------------------------------------------------------------------------------------------------------- |
| `CreatePaymentDto`             | VERIFIED              | Strict schema rejects client-supplied generated/audit fields                                                    |
| `AllocatePaymentDto`           | VERIFIED              | Includes optimistic locking fields                                                                              |
| `SearchPaymentsDto`            | VERIFIED              | Supports filters, pagination, and sorting                                                                       |
| `PaymentResponseDto`           | VERIFIED              | Includes payment identity, financial amounts, status, settlement status, audit timestamps, version, allocations |
| `PaymentAllocationResponseDto` | VERIFIED              | Includes allocation number, invoice linkage, amount, reason, audit creator/time                                 |
| `CreateReceiptDto`             | VERIFIED              | Strict payment-id-only create contract                                                                          |
| `ReprintReceiptDto`            | VERIFIED WITH FINDING | Validates optional `reason`; reason is not used/persisted                                                       |
| `SearchReceiptsDto`            | VERIFIED              | Supports filters, pagination, and sorting                                                                       |
| `ReceiptResponseDto`           | VERIFIED              | Includes receipt identity, amount, status, issue details, reissue flag, and payment snapshot                    |
| `ReceiptPaymentSnapshotDto`    | VERIFIED              | Includes payment summary fields for receipt display                                                             |

DTO quality is acceptable for Backend Contract Freeze. The reprint reason behavior should be explicitly recorded in the frozen contract so the frontend does not assume reason persistence.

## 5. Validation Review

| Validation Area                           | Backend Status |
| ----------------------------------------- | -------------- |
| UUID params                               | VERIFIED       |
| Required payment fields                   | VERIFIED       |
| Required receipt fields                   | VERIFIED       |
| Positive payment amount                   | VERIFIED       |
| Positive allocation amount                | VERIFIED       |
| Search defaults                           | VERIFIED       |
| Search page and size limits               | VERIFIED       |
| Sort field allowlists                     | VERIFIED       |
| Payment and receipt enum validation       | VERIFIED       |
| Strict rejection of unknown create fields | VERIFIED       |
| Expected version fields for allocation    | VERIFIED       |
| Receipt reprint reason max length         | VERIFIED       |

Validation uses Zod through the shared `validateRequest` middleware and returns `400 Invalid request body` / `400 Invalid request params` with field-level error details.

## 6. Response Contract Review

| Response Area        | Backend Status                                                                     |
| -------------------- | ---------------------------------------------------------------------------------- |
| Success envelope     | VERIFIED: `{ success, message, data }`                                             |
| Optional metadata    | SUPPORTED by shared response helper                                                |
| Validation errors    | VERIFIED: `{ success: false, message, errors, requestId }`                         |
| Unauthorized errors  | VERIFIED through shared error handling                                             |
| Forbidden errors     | VERIFIED through permission middleware contract                                    |
| Not found errors     | VERIFIED through `NotFoundError`                                                   |
| Conflict errors      | VERIFIED through `ConflictError`                                                   |
| Business rule errors | VERIFIED through `BusinessRuleError`                                               |
| Pagination shape     | VERIFIED inside `data` as `content`, `page`, `size`, `totalElements`, `totalPages` |

The backend uses a consistent response envelope across reviewed Payment and Receipt endpoints.

## 7. Permission Review

| Capability       | Permission                 | Status   |
| ---------------- | -------------------------- | -------- |
| Payment Search   | `billing.payment.search`   | VERIFIED |
| Payment Detail   | `billing.payment.read`     | VERIFIED |
| Create Payment   | `billing.payment.create`   | VERIFIED |
| Allocate Payment | `billing.payment.allocate` | VERIFIED |
| Receipt Search   | `billing.receipt.search`   | VERIFIED |
| Receipt Detail   | `billing.receipt.read`     | VERIFIED |
| Generate Receipt | `billing.receipt.create`   | VERIFIED |
| Receipt Reprint  | `billing.receipt.reprint`  | VERIFIED |

Additional backend constants exist for `billing.payment.update` and `billing.payment.delete`, but no Sprint 5 route was found using them. These must remain out of frontend Sprint 5 scope unless separately approved.

## 8. Audit Review

| Area                                 | Backend Status                                                      |
| ------------------------------------ | ------------------------------------------------------------------- |
| Route-level audit middleware         | VERIFIED for all reviewed endpoints                                 |
| Payment create audit persistence     | VERIFIED: `createdBy`, `updatedBy`, `completedBy`, `completedAt`    |
| Payment allocation audit persistence | VERIFIED: allocation `createdBy`; payment `updatedBy`               |
| Receipt create audit persistence     | VERIFIED: `issuedBy`, `issuedAt`, `createdAt`                       |
| Receipt reprint audit persistence    | VERIFIED: new receipt copy with `issuedBy`, `issuedAt`, `isReissue` |

Finding: Receipt reprint reason is not part of persisted audit data. This is consistent with the current schema but should be documented for frontend expectations.

## 9. Transaction Review

| Workflow         | Transaction Status                                                 |
| ---------------- | ------------------------------------------------------------------ |
| Create Payment   | VERIFIED                                                           |
| Allocate Payment | VERIFIED                                                           |
| Generate Receipt | VERIFIED                                                           |
| Receipt Reprint  | VERIFIED                                                           |
| Payment Search   | Read-only query with transaction-backed count/list where supported |
| Receipt Search   | Read-only query with transaction-backed count/list where supported |

Allocation transaction boundaries include payment amount update, invoice balance update, and allocation creation. Receipt generation/reprint transaction boundaries include governed number generation and receipt creation.

## 10. OpenAPI Review

| Endpoint                                  | OpenAPI Status |
| ----------------------------------------- | -------------- |
| `POST /billing/payments/search`           | DOCUMENTED     |
| `GET /billing/payments/{id}`              | DOCUMENTED     |
| `POST /billing/payments`                  | DOCUMENTED     |
| `POST /billing/payments/{id}/allocations` | DOCUMENTED     |
| `POST /billing/receipts/search`           | DOCUMENTED     |
| `GET /billing/receipts/{id}`              | DOCUMENTED     |
| `POST /billing/receipts`                  | DOCUMENTED     |
| `POST /billing/receipts/{id}/reprint`     | DOCUMENTED     |

OpenAPI coverage includes permissions, security, request examples, and primary success/error status codes. Detailed response schemas are not fully expanded in the observed path definitions; this is a documentation completeness recommendation, not a blocking contract gap.

## 11. Risks

| Risk                                                                                       | Severity | Impact                                                                         | Recommendation                                                                                          |
| ------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Receipt reprint `reason` is accepted but not persisted or used                             | Low      | Frontend may incorrectly assume reason is stored or visible later              | Freeze as non-persistent optional input or remove from frontend UX assumptions during frontend planning |
| OpenAPI endpoint definitions use descriptions/examples more than complete response schemas | Low      | Frontend engineers may need source DTOs as contract reference                  | Include DTO references in Backend Contract Freeze                                                       |
| Payment module exposes unused update/delete permission constants                           | Low      | Frontend could accidentally consume non-Sprint permissions                     | Freeze only the eight approved Sprint 5 permissions                                                     |
| QA data dependency remains material                                                        | Medium   | Backend API QA may be limited without payable invoice/payment/receipt fixtures | Prepare governed disposable QA data before Backend API QA                                               |

## 12. Recommendations

1. Freeze the Backend Contract with findings rather than reject it.
2. Explicitly document that receipt reprint `reason` is optional request metadata only and is not persisted in the current backend contract.
3. Freeze only these Sprint 5 permissions:
   - `billing.payment.search`
   - `billing.payment.read`
   - `billing.payment.create`
   - `billing.payment.allocate`
   - `billing.receipt.search`
   - `billing.receipt.read`
   - `billing.receipt.create`
   - `billing.receipt.reprint`
4. Backend API QA should validate with governed data for active PFA, payable invoice, completed payment, allocation, issued receipt, and reissued receipt copy.
5. Frontend planning must consume DTO fields exactly as implemented and must not assume additional receipt reprint reason persistence.

Final Decision:

🟡 Backend Contract Approved With Findings

Backend implementation is not authorized by this report.

The only authorized next governance activity is:

SPRINT_5_BACKEND_CONTRACT_FREEZE_v1.0
