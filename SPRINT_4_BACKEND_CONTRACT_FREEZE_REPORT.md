# SPRINT_4_BACKEND_CONTRACT_FREEZE_REPORT

## 1. Executive Summary

Sprint 4 Backend Contract Freeze is complete.

The backend contract for **Billing Invoice Management Foundation** is officially frozen for planning and downstream implementation governance. The frozen contract supports invoice search, invoice detail, invoice creation from posted Charge Sheet, and invoice cancellation. The existing backend Invoice module, DTOs, validation, permissions, audit, transaction handling, hospital scoping, and database schema are sufficient for the approved Sprint 4 scope.

Final Decision:

🟡 Backend Contract Frozen With Accepted Recommendations

Authorized next governance activity:

`SPRINT_4_BACKEND_IMPLEMENTATION_PLANNING_v1.0`

Backend implementation and frontend implementation are not authorized.

## 2. Module Freeze

The following backend module artifacts are frozen as the Sprint 4 Invoice contract source of truth:

| Artifact             | Frozen Source                                                  |
| -------------------- | -------------------------------------------------------------- |
| Controller           | `backend/src/modules/billing/invoices.controller.ts`           |
| Service              | `backend/src/modules/billing/invoices.service.ts`              |
| Repository           | `backend/src/modules/billing/invoices.repository.ts`           |
| Repository Interface | `backend/src/modules/billing/invoices.repository.interface.ts` |
| DTOs                 | `backend/src/modules/billing/invoices.dto.ts`                  |
| Validators           | `backend/src/modules/billing/invoices.validators.ts`           |
| Routes               | `backend/src/modules/billing/invoices.routes.ts`               |
| Mapper               | `backend/src/modules/billing/invoices.mapper.ts`               |
| Types                | `backend/src/modules/billing/invoices.types.ts`                |
| Constants            | `backend/src/modules/billing/invoices.constants.ts`            |

Module freeze decision:

FROZEN.

## 3. API Freeze

Only the following endpoints are frozen for Sprint 4 frontend consumption after future implementation authorization.

| Method  | Route                                 | Purpose                                 | Permission               | Request DTO                       | Response DTO           | Success Status |
| ------- | ------------------------------------- | --------------------------------------- | ------------------------ | --------------------------------- | ---------------------- | -------------: |
| `POST`  | `/billing/invoices/search`            | Search invoice worklist                 | `billing.invoice.search` | `SearchInvoicesDto`               | `PaginatedInvoicesDto` |          `200` |
| `GET`   | `/billing/invoices/:id`               | Load invoice detail                     | `billing.invoice.read`   | `invoiceIdParamsSchema`           | `InvoiceResponseDto`   |          `200` |
| `POST`  | `/billing/invoices/from-charge-sheet` | Create invoice from posted Charge Sheet | `billing.invoice.create` | `CreateInvoiceFromChargeSheetDto` | `InvoiceResponseDto`   |          `201` |
| `PATCH` | `/billing/invoices/:id/cancel`        | Cancel eligible invoice                 | `billing.invoice.cancel` | `InvoiceActionDto`                | `InvoiceResponseDto`   |          `200` |

Excluded endpoint:

| Method  | Route                        | Permission             | Freeze Decision                                                                                                     |
| ------- | ---------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `PATCH` | `/billing/invoices/:id/void` | `billing.invoice.void` | Excluded from Sprint 4 frontend scope. Backend intentionally rejects void as unsupported by the approved lifecycle. |

Response wrapper:

- Success responses use `{ success, message, data }`.
- Optional `meta` may exist only where shared response helper provides it.
- Error responses use the shared error response contract.

Pagination:

`POST /billing/invoices/search` returns pagination inside `data`:

- `content`
- `page`
- `pageNumber`
- `size`
- `pageSize`
- `totalElements`
- `totalPages`
- `first`
- `last`
- `hasNext`
- `hasPrevious`

Sorting:

- `sortBy`: `createdAt`, `updatedAt`, `invoiceDate`, `invoiceNumber`
- `sortDirection`: `asc`, `desc`

Filtering:

- `search`
- `patientId`
- `pfaId`
- `status`
- `dateFrom`
- `dateTo`
- `page`
- `size`
- `sortBy`
- `sortDirection`

Validation rules:

- Invoice ID params must be UUID.
- `chargeSheetId` must be UUID.
- `expectedVersion` must be integer and at least `1`.
- `reason` is optional in DTO, but cancellation business logic requires a non-empty reason.
- `search` length is `1..120` if supplied.
- `patientId` and `pfaId` must be UUID when supplied.
- `status` must be a valid `InvoiceStatus`.
- `dateFrom` and `dateTo` must be datetime strings.
- `page` must be integer and at least `0`.
- `size` must be integer `1..100`.

API freeze decision:

FROZEN WITH ACCEPTED RECOMMENDATIONS.

## 4. Business Rule Freeze

| Business Rule                         | Frozen Contract                                                                                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Posted Charge Sheet eligibility       | Invoice creation is allowed only from a Charge Sheet with `ChargeSheetStatus.POSTED`.                                                                                                    |
| Charge eligibility                    | Charges must be `POSTED`, not deleted, and not `FULLY_INVOICED`.                                                                                                                         |
| Empty Charge Sheet                    | Posted Charge Sheet with no charges is rejected.                                                                                                                                         |
| Active PFA requirement                | Active Patient Financial Account is required for invoice creation.                                                                                                                       |
| Duplicate prevention                  | Backend rejects active duplicate invoice for the Charge Sheet and rejects charges already represented by invoice lines.                                                                  |
| Invoice number generation             | Backend generates invoice numbers using `NumberGeneratorService`, `NumberSequenceEntity.INVOICE`, and `INV` prefix.                                                                      |
| Transaction boundary                  | Invoice creation occurs inside `runInTransaction`.                                                                                                                                       |
| Invoice creation status               | Created invoices use `InvoiceStatus.PENDING`.                                                                                                                                            |
| Current lifecycle semantics           | Creation populates `finalizedBy` and `finalizedAt` at invoice creation while status is `PENDING`.                                                                                        |
| Charge coverage behavior              | Current backend creates invoice lines and prevents duplicate invoice lines; reviewed service code does not visibly mutate `PatientCharge.invoiceCoverageStatus` during invoice creation. |
| Cancellation eligibility              | Only `DRAFT` or `PENDING` invoices can be cancelled.                                                                                                                                     |
| Cancellation reason                   | Cancellation requires a non-empty business reason.                                                                                                                                       |
| Cancellation financial activity block | Invoices with payments, allocations, receipts, or refunds cannot be cancelled.                                                                                                           |
| Optimistic locking                    | Cancellation requires `expectedVersion`; update matches invoice `version` and increments version.                                                                                        |
| Hospital scoping                      | Search/detail/mutation operations are scoped by authenticated hospital context.                                                                                                          |
| Audit logging                         | Invoice routes use audit middleware for search, detail, create, cancel, and void request paths.                                                                                          |
| Void lifecycle                        | Void is not supported by the approved invoice lifecycle and is excluded from Sprint 4 frontend scope.                                                                                    |

Business rule freeze decision:

FROZEN WITH ACCEPTED RECOMMENDATIONS.

## 5. DTO Freeze

### Request DTOs

| DTO                               | Frozen Fields                                                                                             |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `SearchInvoicesDto`               | `search`, `patientId`, `pfaId`, `status`, `dateFrom`, `dateTo`, `page`, `size`, `sortBy`, `sortDirection` |
| `CreateInvoiceFromChargeSheetDto` | `chargeSheetId`                                                                                           |
| `InvoiceActionDto`                | `expectedVersion`, `reason`                                                                               |

### Response DTOs

| DTO                      | Frozen Fields                                                                                                                                                                                                                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InvoicePatientDto`      | `id`, `patientId`, `firstName`, `lastName`, `phone`                                                                                                                                                                                                                                                                  |
| `InvoiceLineResponseDto` | `id`, `chargeId`, `lineNumber`, `serviceSnapshot`, `quantity`, `lineAmount`, `discountAmount`, `taxAmount`, `createdAt`, `updatedAt`                                                                                                                                                                                 |
| `InvoiceResponseDto`     | `id`, `invoiceNumber`, `pfaId`, `patientId`, `status`, `invoiceDate`, `grossAmount`, `discountAmount`, `taxAmount`, `netPayableAmount`, `paidAmount`, `outstandingAmount`, `finalizedBy`, `finalizedAt`, `cancellationReason`, `cancelledBy`, `cancelledAt`, `createdAt`, `updatedAt`, `version`, `patient`, `lines` |
| `PaginatedInvoicesDto`   | `content`, `page`, `size`, `totalElements`, `totalPages`, plus shared pagination fields returned by `createPaginatedDto`                                                                                                                                                                                             |

Frontend consumption rule:

Sprint 4 frontend must consume only the verified DTO fields above. It must not assume payment collections, receipt collections, PFA balance expansion, patient gender, patient age, or alternate mobile aliases exist in the invoice response.

DTO freeze decision:

FROZEN.

## 6. Permission Freeze

The following permission names are frozen for Sprint 4 frontend consumption:

| Permission               | Purpose                                 |
| ------------------------ | --------------------------------------- |
| `billing.invoice.search` | Invoice worklist/search                 |
| `billing.invoice.read`   | Invoice detail/read                     |
| `billing.invoice.create` | Create invoice from posted Charge Sheet |
| `billing.invoice.cancel` | Cancel eligible invoice                 |

Explicitly excluded permission:

| Permission             | Freeze Decision                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ |
| `billing.invoice.void` | Excluded from Sprint 4 frontend scope. Must not be consumed unless future governance approves void exposure. |

Permission freeze decision:

FROZEN.

Mandatory frontend requirement:

Frontend must use backend permission values exactly. Plural forms such as `billing.invoices.read` are not part of the frozen backend contract.

## 7. Database Compatibility Freeze

| Database Object      | Freeze Status | Notes                                                                                                             |
| -------------------- | ------------: | ----------------------------------------------------------------------------------------------------------------- |
| `InvoiceStatus` enum |    COMPATIBLE | Supports `DRAFT`, `PENDING`, `PARTIALLY_PAID`, `PAID`, `CANCELLED`, `PARTIALLY_REFUNDED`, `REFUNDED`.             |
| `Invoice` model      |    COMPATIBLE | Supports invoice identity, patient/PFA references, totals, status, cancellation, audit, soft delete, and version. |
| `InvoiceLine` model  |    COMPATIBLE | Supports invoice-line snapshots and charge references.                                                            |
| Invoice indexes      |    COMPATIBLE | Supports hospital/patient, hospital/PFA, status/date, outstanding/status, and deletedAt access patterns.          |
| Invoice constraints  |    COMPATIBLE | Unique invoice number per hospital and invoice-line uniqueness are present.                                       |
| Number sequence      |    COMPATIBLE | `NumberSequenceEntity.INVOICE` is present.                                                                        |

Database freeze decision:

Current schema is sufficient for Sprint 4.

No schema changes are approved.

No Prisma changes are approved.

No migrations are approved.

## 8. Accepted Recommendations

| Recommendation                                                                                    | Acceptance | Scope Impact                                    |
| ------------------------------------------------------------------------------------------------- | ---------: | ----------------------------------------------- |
| Use exact `billing.invoice.*` backend permission names                                            |   Accepted | Mandatory for frontend implementation planning. |
| Exclude void endpoint from Sprint 4 frontend                                                      |   Accepted | Prevents unsupported lifecycle exposure.        |
| Document creation status as `PENDING` with `finalizedBy/finalizedAt` populated                    |   Accepted | Frontend must display actual backend state.     |
| Document current invoice-line-based duplicate prevention without visible charge coverage mutation |   Accepted | Must be treated as current backend behavior.    |
| Limit frontend DTO usage to verified fields                                                       |   Accepted | Prevents response over-assumption.              |
| Prepare governed QA data                                                                          |   Accepted | Required before Browser QA.                     |
| Keep payment, receipt, refund, PDF/export, and reporting out of Sprint 4                          |   Accepted | Maintains sprint boundary.                      |

Accepted recommendations do not change Sprint 4 scope and do not authorize implementation.

## 9. Final Recommendation

The Sprint 4 backend Invoice contract is officially frozen with accepted recommendations.

Final Decision:

🟡 Backend Contract Frozen With Accepted Recommendations

Authorized next governance activity:

`SPRINT_4_BACKEND_IMPLEMENTATION_PLANNING_v1.0`

Backend implementation is not authorized.

Frontend implementation is not authorized.

No backend code, frontend code, API, DTO, database, Prisma schema, route, permission, or architecture changes are authorized by this freeze report.
