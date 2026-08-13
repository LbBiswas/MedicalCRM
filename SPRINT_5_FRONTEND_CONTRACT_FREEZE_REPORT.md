# SPRINT_5_FRONTEND_CONTRACT_FREEZE_REPORT.md

## 1. Executive Summary

Sprint 5 Frontend Contract Freeze was performed after completion of Sprint 5 Frontend Planning and Sprint 5 Frontend Contract Review.

Frontend Contract Review decision:

🟡 Frontend Contract Approved With Findings

This report formally freezes the approved Sprint 5 frontend contract for the Payment Collection and Receipt Foundation. The freeze locks the approved frontend routes, API mappings, DTO mappings, React Query strategy, permission matrix, UX decisions, and accepted findings before Frontend Implementation Planning.

No implementation, UI coding, React change, frontend source change, backend change, API change, DTO change, database change, Prisma change, Swagger change, permission change, or business-rule change is authorized by this report.

## 2. Frozen Routes

Only the following frontend routes are frozen and approved for Sprint 5.

| Route                   | Screen / Workflow                               | Freeze Status |
| ----------------------- | ----------------------------------------------- | ------------- |
| `/billing/payments`     | Payment List and Create Payment modal entry     | FROZEN        |
| `/billing/payments/:id` | Payment Detail and Allocate Payment modal entry | FROZEN        |
| `/billing/receipts`     | Receipt List                                    | FROZEN        |
| `/billing/receipts/:id` | Receipt Detail and Receipt Reprint modal entry  | FROZEN        |

No additional frontend route is authorized for Sprint 5.

The following workflows are frozen as modal or detail actions and must not become standalone routes without governance approval:

| Workflow         | Frozen UX Placement   |
| ---------------- | --------------------- |
| Create Payment   | Modal                 |
| Allocate Payment | Payment Detail modal  |
| Generate Receipt | Payment Detail action |
| Receipt Reprint  | Receipt Detail action |

## 3. Frozen API Mappings

### Payment API Mappings

| Frontend Capability | Method | Frozen Backend Endpoint             | Freeze Status |
| ------------------- | ------ | ----------------------------------- | ------------- |
| Payment Search      | POST   | `/billing/payments/search`          | FROZEN        |
| Payment Detail      | GET    | `/billing/payments/:id`             | FROZEN        |
| Create Payment      | POST   | `/billing/payments`                 | FROZEN        |
| Allocate Payment    | POST   | `/billing/payments/:id/allocations` | FROZEN        |

### Receipt API Mappings

| Frontend Capability | Method | Frozen Backend Endpoint         | Freeze Status |
| ------------------- | ------ | ------------------------------- | ------------- |
| Receipt Search      | POST   | `/billing/receipts/search`      | FROZEN        |
| Receipt Detail      | GET    | `/billing/receipts/:id`         | FROZEN        |
| Generate Receipt    | POST   | `/billing/receipts`             | FROZEN        |
| Receipt Reprint     | POST   | `/billing/receipts/:id/reprint` | FROZEN        |

No additional API endpoint is authorized for Sprint 5 frontend implementation.

## 4. Frozen DTO Mappings

### Payment DTO Mappings

| Frontend Use               | Frozen Backend DTO             | Freeze Status |
| -------------------------- | ------------------------------ | ------------- |
| Payment search request     | `SearchPaymentsDto`            | FROZEN        |
| Payment search response    | `PaginatedPaymentsDto`         | FROZEN        |
| Payment detail response    | `PaymentResponseDto`           | FROZEN        |
| Create payment request     | `CreatePaymentDto`             | FROZEN        |
| Allocate payment request   | `AllocatePaymentDto`           | FROZEN        |
| Payment allocation display | `PaymentAllocationResponseDto` | FROZEN        |

Frozen Payment request fields:

| DTO                  | Fields                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `SearchPaymentsDto`  | `search`, `pfaId`, `invoiceId`, `status`, `paymentMethod`, `dateFrom`, `dateTo`, `page`, `size`, `sortBy`, `sortDirection` |
| `CreatePaymentDto`   | `pfaId`, `invoiceId`, `currencyId`, `paymentMethod`, `amount`, `paymentDate`                                               |
| `AllocatePaymentDto` | `invoiceId`, `amount`, `reason`, `expectedPaymentVersion`, `expectedInvoiceVersion`                                        |

### Receipt DTO Mappings

| Frontend Use                     | Frozen Backend DTO          | Freeze Status                |
| -------------------------------- | --------------------------- | ---------------------------- |
| Receipt search request           | `SearchReceiptsDto`         | FROZEN                       |
| Receipt search response          | `PaginatedReceiptsDto`      | FROZEN                       |
| Receipt detail response          | `ReceiptResponseDto`        | FROZEN                       |
| Generate receipt request         | `CreateReceiptDto`          | FROZEN                       |
| Receipt reprint request          | `ReprintReceiptDto`         | FROZEN WITH ACCEPTED FINDING |
| Receipt payment snapshot display | `ReceiptPaymentSnapshotDto` | FROZEN                       |

Frozen Receipt request fields:

| DTO                 | Fields                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `SearchReceiptsDto` | `search`, `paymentId`, `invoiceId`, `status`, `issuedFrom`, `issuedTo`, `page`, `size`, `sortBy`, `sortDirection` |
| `CreateReceiptDto`  | `paymentId`                                                                                                       |
| `ReprintReceiptDto` | `reason` optional; validated but not persisted                                                                    |

Frontend implementation must not add unsupported DTO fields or assume fields outside the frozen backend response DTOs.

## 5. Frozen React Query Strategy

### Frozen Query Keys

| Resource       | Frozen Query Key                          |
| -------------- | ----------------------------------------- |
| Payment list   | `['billing', 'payments', 'list', params]` |
| Payment detail | `['billing', 'payments', 'detail', id]`   |
| Receipt list   | `['billing', 'receipts', 'list', params]` |
| Receipt detail | `['billing', 'receipts', 'detail', id]`   |

### Frozen Query Hooks

| Hook                  | API Mapping                     | Freeze Status |
| --------------------- | ------------------------------- | ------------- |
| `usePayments(params)` | `POST /billing/payments/search` | FROZEN        |
| `usePayment(id)`      | `GET /billing/payments/:id`     | FROZEN        |
| `useReceipts(params)` | `POST /billing/receipts/search` | FROZEN        |
| `useReceipt(id)`      | `GET /billing/receipts/:id`     | FROZEN        |

### Frozen Mutation Hooks

| Hook                     | API Mapping                              | Frozen Cache Behavior                                                                               |
| ------------------------ | ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `useCreatePayment()`     | `POST /billing/payments`                 | Invalidate payment lists; seed payment detail cache; navigate to payment detail                     |
| `useAllocatePayment(id)` | `POST /billing/payments/:id/allocations` | Invalidate payment list/detail and related invoice data; seed updated payment detail                |
| `useCreateReceipt()`     | `POST /billing/receipts`                 | Invalidate receipt lists; seed receipt detail cache; optionally invalidate payment detail           |
| `useReprintReceipt(id)`  | `POST /billing/receipts/:id/reprint`     | Invalidate receipt lists/detail; seed new receipt detail cache; navigate to reissued receipt detail |

### Frozen React Query Rules

| Strategy Area              | Frozen Decision                                                   |
| -------------------------- | ----------------------------------------------------------------- |
| Response envelope handling | API clients unwrap `response.data.data`                           |
| Query retry                | Queries may retry once                                            |
| Mutation retry             | Mutations must not retry automatically                            |
| Cache invalidation         | Lists and affected details invalidated after successful mutations |
| Cache seeding              | Detail cache may be seeded from mutation response DTO             |
| Backend source of truth    | Backend response remains authoritative after mutation             |

## 6. Frozen Permission Matrix

Only the following permissions are frozen and authorized for Sprint 5 frontend implementation planning.

| Frontend Capability | Frozen Permission          |
| ------------------- | -------------------------- |
| Payment List        | `billing.payment.search`   |
| Payment Detail      | `billing.payment.read`     |
| Create Payment      | `billing.payment.create`   |
| Allocate Payment    | `billing.payment.allocate` |
| Receipt List        | `billing.receipt.search`   |
| Receipt Detail      | `billing.receipt.read`     |
| Generate Receipt    | `billing.receipt.create`   |
| Receipt Reprint     | `billing.receipt.reprint`  |

The following permission assumptions are rejected for Sprint 5:

| Permission               | Freeze Decision         |
| ------------------------ | ----------------------- |
| `billing.payment.update` | REJECTED / OUT OF SCOPE |
| `billing.payment.delete` | REJECTED / OUT OF SCOPE |
| `billing.payments.*`     | REJECTED                |
| `billing.receipts.*`     | REJECTED                |

No additional or plural permission name is authorized.

## 7. Frozen UX Decisions

| UX Decision      | Frozen Baseline       |
| ---------------- | --------------------- |
| Create Payment   | Modal                 |
| Allocate Payment | Payment Detail Modal  |
| Generate Receipt | Payment Detail Action |
| Receipt Reprint  | Receipt Detail Action |

Frozen UX behavior:

| UX Area                         | Frozen Decision                                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Payment and receipt identifiers | Prefer payment number, receipt number, invoice number, and available human-readable context over UUID-first display where backend response supports it |
| Backend validation messages     | Preserve and display backend validation/business errors                                                                                                |
| Loading states                  | Use existing shared loading/skeleton patterns                                                                                                          |
| Empty states                    | Use existing shared empty-state patterns                                                                                                               |
| Error states                    | Use existing shared error-state patterns with retry/back navigation where appropriate                                                                  |
| Success states                  | Use existing toast/success feedback patterns                                                                                                           |
| Dialog behavior                 | Use accessible modal/dialog behavior with focus management                                                                                             |
| Responsive behavior             | Mobile layouts must stack fields and keep actions reachable                                                                                            |

## 8. Frozen Accepted Findings

| Finding                                                                           | Frozen Decision            | Blocker |
| --------------------------------------------------------------------------------- | -------------------------- | ------- |
| Receipt reprint reason is optional request input only                             | Accepted                   | No      |
| Receipt reprint reason is not persisted                                           | Accepted                   | No      |
| UI must not display historical reprint reasons                                    | Frozen frontend constraint | No      |
| Payment update/delete workflows remain out of Sprint 5 scope                      | Frozen exclusion           | No      |
| Mutation success paths require governed disposable QA data during later QA phases | Accepted QA prerequisite   | No      |

## 9. Frontend Contract Baseline

| Baseline Area                | Frozen Baseline                                |
| ---------------------------- | ---------------------------------------------- |
| Sprint                       | Sprint 5                                       |
| Module                       | Payment Collection and Receipt Foundation      |
| Frontend Contract Status     | FROZEN WITH ACCEPTED FINDINGS                  |
| Routes                       | FROZEN                                         |
| API Mappings                 | FROZEN                                         |
| DTO Mappings                 | FROZEN                                         |
| React Query Strategy         | FROZEN                                         |
| Permission Matrix            | FROZEN                                         |
| UX Decisions                 | FROZEN                                         |
| Accepted Findings            | FROZEN                                         |
| Implementation Authorization | NOT AUTHORIZED                                 |
| Next Mandatory Activity      | SPRINT_5_FRONTEND_IMPLEMENTATION_PLANNING_v1.0 |

## 10. Approval Summary

Sprint 5 Frontend Contract is officially locked.

Frontend implementation is not authorized.

No implementation may begin before Frontend Implementation Planning.

The only authorized next governance activity is:

SPRINT_5_FRONTEND_IMPLEMENTATION_PLANNING_v1.0

Final Decision:

🟡 Frontend Contract Frozen With Accepted Findings
