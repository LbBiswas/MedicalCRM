# SPRINT_4_BACKEND_CONTRACT_REVIEW_REPORT

## 1. Executive Summary

Sprint 4 Backend Contract Review is complete.

The existing backend Invoice module substantially supports the frozen Sprint 4 scope for **Billing Invoice Management Foundation**. The backend already provides invoice search, invoice detail, invoice creation from posted Charge Sheet, invoice cancellation, DTOs, validators, route registration, permissions, audit middleware, hospital scoping, and database models required for the planned frontend invoice foundation.

Final Decision:

🟡 Backend Contract Verified With Recommendations

Authorized next governance activity:

`SPRINT_4_BACKEND_CONTRACT_FREEZE_v1.0`

Backend implementation and frontend implementation are not authorized.

Key recommendations before frontend implementation:

- Frontend must use exact backend permission names: `billing.invoice.*`.
- `PATCH /billing/invoices/:id/void` must remain out of Sprint 4 frontend scope because the backend intentionally rejects void as unsupported by the approved lifecycle.
- Contract Freeze must explicitly document that invoice creation currently creates invoice lines and prevents duplicate invoicing through invoice-line checks, but does not visibly mutate `PatientCharge.invoiceCoverageStatus` during invoice creation in the reviewed service code.

## 2. Module Verification

| Module Artifact      | Exists | Verification                                                              |
| -------------------- | -----: | ------------------------------------------------------------------------- |
| Controller           |    Yes | `backend/src/modules/billing/invoices.controller.ts`                      |
| Service              |    Yes | `backend/src/modules/billing/invoices.service.ts`                         |
| Repository           |    Yes | `backend/src/modules/billing/invoices.repository.ts`                      |
| Repository interface |    Yes | `backend/src/modules/billing/invoices.repository.interface.ts`            |
| DTOs                 |    Yes | `backend/src/modules/billing/invoices.dto.ts`                             |
| Validators           |    Yes | `backend/src/modules/billing/invoices.validators.ts`                      |
| Routes               |    Yes | `backend/src/modules/billing/invoices.routes.ts`                          |
| Mapper               |    Yes | `backend/src/modules/billing/invoices.mapper.ts`                          |
| Types                |    Yes | `backend/src/modules/billing/invoices.types.ts`                           |
| Constants            |    Yes | `backend/src/modules/billing/invoices.constants.ts`                       |
| Route registration   |    Yes | `invoicesRouter` exported and mounted in backend route index              |
| Permissions          |    Yes | `backend/src/modules/rbac/rbac.constants.ts` includes invoice permissions |

Module verification result:

Verified.

## 3. API Contract Verification

| Method  | Route                                 | Purpose                                 | Permission               | Request DTO                       | Response DTO           | Status Codes                                                                       |          Contract Status |
| ------- | ------------------------------------- | --------------------------------------- | ------------------------ | --------------------------------- | ---------------------- | ---------------------------------------------------------------------------------- | -----------------------: |
| `POST`  | `/billing/invoices/search`            | Search invoice worklist                 | `billing.invoice.search` | `SearchInvoicesDto`               | `PaginatedInvoicesDto` | `200` success; validation/auth errors through shared middleware                    |                 Verified |
| `GET`   | `/billing/invoices/:id`               | Load invoice detail                     | `billing.invoice.read`   | `invoiceIdParamsSchema`           | `InvoiceResponseDto`   | `200`, `404`; auth/RBAC/validation through middleware                              |                 Verified |
| `POST`  | `/billing/invoices/from-charge-sheet` | Create invoice from posted Charge Sheet | `billing.invoice.create` | `CreateInvoiceFromChargeSheetDto` | `InvoiceResponseDto`   | `201`, `404`, `409`, business-rule errors; auth/RBAC/validation through middleware |                 Verified |
| `PATCH` | `/billing/invoices/:id/cancel`        | Cancel eligible invoice                 | `billing.invoice.cancel` | `InvoiceActionDto`                | `InvoiceResponseDto`   | `200`, `404`, `409`; auth/RBAC/validation through middleware                       |                 Verified |
| `PATCH` | `/billing/invoices/:id/void`          | Void invoice request                    | `billing.invoice.void`   | `InvoiceActionDto`                | Business-rule error    | `422` documented; service rejects unsupported workflow                             | Unsupported For Sprint 4 |

Response wrapper:

- Success responses use `sendSuccess`.
- Success payload shape is `{ success, message, data }`, with optional `meta`.
- Search response places pagination inside `data`.

Pagination:

- Search returns `content`, `page`, `pageNumber`, `size`, `pageSize`, `totalElements`, `totalPages`, `first`, `last`, `hasNext`, and `hasPrevious`.

Sorting:

- Supported `sortBy`: `createdAt`, `updatedAt`, `invoiceDate`, `invoiceNumber`.
- Supported `sortDirection`: `asc`, `desc`.

Filtering:

- Supported filters: `search`, `patientId`, `pfaId`, `status`, `dateFrom`, `dateTo`, `page`, `size`, `sortBy`, `sortDirection`.
- Global search covers invoice number and patient identifiers/names.

API contract verification result:

Verified with recommendations.

## 4. Business Rule Verification

| Business Rule                                               | Backend Evidence                                                              |   Status |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- | -------: |
| Invoice generation requires hospital context                | `ensureHospitalContext`                                                       | Verified |
| Invoice generation requires actor context                   | `ensureActorContext`                                                          | Verified |
| Invoice generation requires posted Charge Sheet             | `requirePostedChargeSheet` checks `ChargeSheetStatus.POSTED`                  | Verified |
| Posted Charge Sheet must have charges                       | Service rejects empty posted charge sheet                                     | Verified |
| Charges must be posted, not deleted, and not fully invoiced | Service checks charge status, `deletedAt`, and `invoiceCoverageStatus`        | Verified |
| Active PFA required                                         | Service loads PFA by patient and requires `ACTIVE`                            | Verified |
| Duplicate active invoice prevention                         | Counts active invoices for the Charge Sheet                                   | Verified |
| Duplicate charge invoice-line prevention                    | Counts invoice lines by charge IDs                                            | Verified |
| Invoice number generation                                   | Repository uses NumberGeneratorService with `INVOICE` entity and `INV` prefix | Verified |
| Invoice creation transaction                                | Service creates invoice inside `runInTransaction`                             | Verified |
| Invoice status on creation                                  | Service creates invoice as `PENDING` and sets `finalizedBy/finalizedAt`       | Verified |
| Cancellation requires reason                                | Service rejects missing reason                                                | Verified |
| Cancellation requires expected version                      | Service compares and updates with version match                               | Verified |
| Cancellation only for DRAFT/PENDING                         | Service blocks other statuses                                                 | Verified |
| Cancellation blocked after financial activity               | Service counts payments, allocations, receipts, and refunds                   | Verified |
| Void unsupported                                            | Service returns BusinessRuleError for void workflow                           | Verified |
| Audit logging                                               | Routes apply audit middleware                                                 | Verified |
| Hospital isolation                                          | Repository queries are hospital-scoped                                        | Verified |

Business rule review note:

The reviewed invoice creation service creates invoice lines and prevents duplicate invoice coverage through invoice-line checks. It does not visibly update `PatientCharge.invoiceCoverageStatus` during invoice creation in the reviewed service implementation. This does not block the basic Sprint 4 frontend invoice foundation if the frontend treats backend response as source of truth, but it must be explicitly accepted or clarified during Backend Contract Freeze because future invoice eligibility screens may expect charge coverage status to change.

Business rule verification result:

Verified with recommendation.

## 5. DTO Verification

| DTO                               | Purpose                              | Fields                                                                                                                                  | Classification |
| --------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | -------------: |
| `SearchInvoicesDto`               | Invoice worklist search              | `search`, `patientId`, `pfaId`, `status`, `dateFrom`, `dateTo`, `page`, `size`, `sortBy`, `sortDirection`                               |       Verified |
| `CreateInvoiceFromChargeSheetDto` | Generate invoice from Charge Sheet   | `chargeSheetId`                                                                                                                         |       Verified |
| `InvoiceActionDto`                | Cancel/void action                   | `expectedVersion`, optional `reason`                                                                                                    |       Verified |
| `InvoicePatientDto`               | Patient snapshot in invoice response | `id`, `patientId`, `firstName`, `lastName`, `phone`                                                                                     |       Verified |
| `InvoiceLineResponseDto`          | Invoice line response                | `id`, `chargeId`, `lineNumber`, `serviceSnapshot`, `quantity`, `lineAmount`, `discountAmount`, `taxAmount`, timestamps                  |       Verified |
| `InvoiceResponseDto`              | Invoice detail/list item             | Invoice identity, PFA/patient, status, dates, totals, paid/outstanding, finalization, cancellation, timestamps, version, patient, lines |       Verified |
| `PaginatedInvoicesDto`            | Search response                      | `content`, `page`, `size`, `totalElements`, `totalPages` plus shared pagination fields from helper                                      |       Verified |

DTO mismatch:

None blocking.

DTO caution:

Frontend should not assume patient gender, age, mobile alias, payment records, receipt records, or PFA balance are present in `InvoiceResponseDto`. Only DTO fields actually returned by mapper should be consumed.

DTO verification result:

Verified.

## 6. Permission Verification

Backend permission names:

| Permission Constant      | Permission String        | Endpoint                                   |
| ------------------------ | ------------------------ | ------------------------------------------ |
| `BILLING_INVOICE_SEARCH` | `billing.invoice.search` | `POST /billing/invoices/search`            |
| `BILLING_INVOICE_READ`   | `billing.invoice.read`   | `GET /billing/invoices/:id`                |
| `BILLING_INVOICE_CREATE` | `billing.invoice.create` | `POST /billing/invoices/from-charge-sheet` |
| `BILLING_INVOICE_CANCEL` | `billing.invoice.cancel` | `PATCH /billing/invoices/:id/cancel`       |
| `BILLING_INVOICE_VOID`   | `billing.invoice.void`   | `PATCH /billing/invoices/:id/void`         |

Permission mismatch risk:

Current frontend constants observed during planning alignment use plural invoice permission naming, for example `billing.invoices.read`. The backend source of truth uses singular `billing.invoice.*`.

Frontend requirement:

Frontend must use backend values exactly:

- `billing.invoice.search`
- `billing.invoice.read`
- `billing.invoice.create`
- `billing.invoice.cancel`

`billing.invoice.void` must not be used in Sprint 4 frontend unless a later governance step explicitly approves void exposure.

Permission verification result:

Verified with mandatory frontend alignment recommendation.

## 7. Database Compatibility

| Database Object          |   Support | Evidence                                                                                                                        |
| ------------------------ | --------: | ------------------------------------------------------------------------------------------------------------------------------- |
| `InvoiceStatus` enum     | Supported | `DRAFT`, `PENDING`, `PARTIALLY_PAID`, `PAID`, `CANCELLED`, `PARTIALLY_REFUNDED`, `REFUNDED`                                     |
| `Invoice` model          | Supported | Invoice table has hospital, PFA, patient, number, status, date, totals, finalization, cancellation, audit, soft delete, version |
| `InvoiceLine` model      | Supported | Invoice line table has invoice, charge, line number, snapshot, quantity, amounts, timestamps                                    |
| Invoice business key     | Supported | Unique `[hospitalId, invoiceNumber]`                                                                                            |
| Invoice worklist indexes | Supported | Indexes for patient, PFA, status/date, outstanding/status, deletedAt                                                            |
| Invoice line constraints | Supported | Unique `[invoiceId, lineNumber]` and `[invoiceId, chargeId]`                                                                    |
| Number sequence          | Supported | `NumberSequenceEntity` includes `INVOICE`                                                                                       |
| Relations                | Supported | Invoice relates to hospital, PFA, patient, lines, payments, allocations, receipts, refunds, write-offs, collection cases        |
| Optimistic locking       | Supported | `version` field exists and update uses version matching                                                                         |

Database blockers:

None identified for Sprint 4 planning scope.

Database caution:

No schema change is required or recommended for Sprint 4 contract freeze. If governance expects `PatientCharge.invoiceCoverageStatus` mutation during invoice generation, that is a service behavior clarification rather than a schema blocker.

Database compatibility result:

Compatible.

## 8. API Gap Analysis

| Planned Feature                           |               Backend Support | Gap Classification        | Notes                                                                                               |
| ----------------------------------------- | ----------------------------: | ------------------------- | --------------------------------------------------------------------------------------------------- |
| Invoice worklist                          |                     Supported | None                      | Search endpoint supports pagination, sorting, search, patient/PFA/status/date filters.              |
| Invoice detail                            |                     Supported | None                      | Detail endpoint returns invoice, patient, lines, totals, status, timestamps, version.               |
| Generate invoice from posted Charge Sheet | Supported With Recommendation | Partial clarification     | Supported, but charge coverage status mutation is not visible in service code.                      |
| Cancel invoice                            |                     Supported | None                      | Requires reason and expectedVersion; blocks non-DRAFT/PENDING and invoices with financial activity. |
| Permission-aware frontend actions         | Supported With Recommendation | Frontend alignment needed | Backend permissions are singular `billing.invoice.*`.                                               |
| Void invoice                              |      Unsupported For Sprint 4 | Excluded                  | Endpoint exists but intentionally rejects workflow as unsupported.                                  |
| Payment readiness display                 |           Partially Supported | Future dependency         | Invoice response has paid/outstanding/status, but no payment/receipt details in invoice DTO.        |
| PDF/export/reporting                      |                   Unsupported | Out of scope              | Not planned for Sprint 4.                                                                           |

API gap analysis result:

Sprint 4 contract is sufficient for Invoice Foundation with documented recommendations.

## 9. Risks

| Risk                                        | Severity | Evidence                                                                                         | Mitigation                                                                      |
| ------------------------------------------- | -------: | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Frontend permission mismatch                |     High | Backend uses `billing.invoice.*`; current frontend constants include `billing.invoices.read`     | Freeze backend permissions as source of truth.                                  |
| Void endpoint exposure confusion            |   Medium | Backend route exists but service rejects void                                                    | Explicitly exclude from Sprint 4 frontend scope.                                |
| Charge coverage status expectation mismatch |   Medium | Invoice creation creates lines but does not visibly update `PatientCharge.invoiceCoverageStatus` | Clarify/accept in Backend Contract Freeze before implementation.                |
| DTO over-assumption by frontend             |   Medium | Invoice response does not include payment list, receipt list, PFA balance, gender, or age        | Frontend must consume verified DTO fields only.                                 |
| QA data readiness                           |     High | Invoice generation requires active PFA and posted Charge Sheet with invoiceable charges          | Prepare governed QA dataset before Browser QA.                                  |
| Lifecycle wording mismatch                  |   Medium | Service creates invoices as `PENDING` with finalized fields populated                            | Contract Freeze must document actual lifecycle semantics.                       |
| Legacy frontend typecheck debt              |   Medium | Existing project technical debt outside backend contract                                         | Do not block backend contract; require Sprint-owned frontend cleanliness later. |

## 10. Recommendations

Mandatory recommendations:

1. Freeze the backend Invoice contract with the exact endpoint, DTO, validation, response, and permission names found in source.
2. Require Sprint 4 frontend to use `billing.invoice.*` permissions exactly.
3. Exclude `PATCH /billing/invoices/:id/void` from Sprint 4 frontend implementation.
4. Document actual invoice creation status as `PENDING`, with `finalizedBy` and `finalizedAt` populated at creation.
5. Document that `InvoiceResponseDto` contains invoice lines and patient identity fields, but not payment/receipt collections or expanded PFA balance.
6. Clarify during Backend Contract Freeze whether current invoice-line-based duplicate prevention is accepted without updating `PatientCharge.invoiceCoverageStatus` during invoice creation.
7. Prepare QA data before Browser QA: active PFA, posted Charge Sheet, invoiceable charges, existing invoice rows, cancel-eligible invoice, and limited-permission user.

Optional recommendations:

1. During future backend hardening, consider adding tests around charge coverage status expectations if governance requires visible coverage-state mutation.
2. Keep OpenAPI aligned with actual void unsupported behavior and invoice search empty-result behavior.
3. Add frontend contract tests during implementation to prevent plural permission names from returning.

## 11. Final Recommendation

The existing backend Invoice module supports the approved Sprint 4 Billing Invoice Management Foundation scope with manageable recommendations.

Final Decision:

🟡 Backend Contract Verified With Recommendations

Authorized next governance activity:

`SPRINT_4_BACKEND_CONTRACT_FREEZE_v1.0`

Backend implementation is not authorized.

Frontend implementation is not authorized.

No backend code, frontend code, API, DTO, Prisma schema, database, route, or permission changes are authorized by this report.
