# SPRINT_4_PLANNING_REPORT

## 1. Executive Summary

Sprint 4 Planning is complete.

Based on the completed Billing foundation, Sprint 3A Patient Search, and Sprint 3B Billing Service Search certification, the next official scope should be:

**Sprint 4: Billing Invoice Management Foundation**

Sprint 4 should move Billing from posted Charge Sheets into formal Invoice Management. The sprint should focus on invoice worklist, invoice detail, invoice generation from posted charge sheets, and invoice cancellation where supported by the frozen backend contract.

Planning result:

🟡 Sprint 4 Planning Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_PLANNING_ALIGNMENT_v1.0`

Sprint 4 implementation is not authorized.

## 2. Current Project Status

| Area                     |                               Status | Notes                                                                      |
| ------------------------ | -----------------------------------: | -------------------------------------------------------------------------- |
| Core architecture        |                               Frozen | Existing modular backend and React frontend governance remains active.     |
| Billing Sprint 1         |                               Frozen | Billing frontend foundation, shell, routing, and placeholders established. |
| Billing Sprint 2 Phase A |                               Frozen | Patient Financial Account frontend foundation completed.                   |
| Billing Sprint 2 Phase B |                               Frozen | Charge Sheet read-only/list/detail foundation completed.                   |
| Billing Sprint 2 Phase C |                               Frozen | Charge Sheet mutation lifecycle completed.                                 |
| Sprint 3A                |                    Officially Frozen | Patient Search UX integrated into Charge Sheet workflow.                   |
| Sprint 3B Backend        |                    Officially Frozen | `POST /billing/service-versions/search` backend contract certified.        |
| Sprint 3B Frontend       | Officially Frozen With Accepted Debt | Billing Service Search UX certified.                                       |

Completed Billing modules:

- Patient Financial Account foundation
- Charge Sheet list/detail/create/update/submit/verify/post/delete
- Patient Search for Charge Sheet workflow
- Billing Service Version Search for Charge Sheet items

Remaining Billing modules:

- Invoice Management
- Payment Management
- Receipt Management
- Refund Management
- Financial Adjustment workflows
- Reporting, export, analytics, and future payment gateway integrations

## 3. Sprint 4 Objective

Primary business goal:

Enable Billing users to generate, locate, review, and govern invoices created from posted Charge Sheets.

Business value:

- Converts posted charge evidence into formal patient payment obligations.
- Gives Billing operators a dedicated invoice worklist and invoice detail context.
- Establishes the required bridge between Charge Sheets and future Payment/Receipt workflows.
- Reduces manual lookup friction by reusing existing Patient/PFA and Charge Sheet context.

User workflows:

1. Billing user opens Invoice worklist.
2. User searches and filters invoices by invoice number, patient, PFA, status, and date.
3. User opens invoice detail.
4. User generates invoice from an eligible posted Charge Sheet.
5. User reviews invoice lines, totals, outstanding amount, status, and audit data.
6. Authorized user cancels invoice where backend lifecycle permits.

Success criteria:

- Invoice list and detail are functional.
- Invoice generation from posted Charge Sheet is available only in eligible contexts.
- Invoice cancellation uses backend optimistic locking and displays business validation errors.
- No payment, receipt, refund, or ledger workflow is implemented in Sprint 4.

## 4. Functional Scope

### In Scope

| Feature                            | Scope                                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Invoice worklist                   | List/search/filter/sort/paginate invoices.                                                                                           |
| Invoice detail                     | Display invoice identity, patient, PFA, lines, totals, status, payment summary fields, cancellation fields, timestamps, and version. |
| Generate invoice from Charge Sheet | Use approved backend contract after backend contract review confirms exact endpoint and DTO.                                         |
| Cancel invoice                     | Use approved backend lifecycle endpoint where permitted.                                                                             |
| Invoice navigation                 | Add route/page integration using existing Billing routing architecture.                                                              |
| Invoice permissions                | Use verified backend permission names after contract review.                                                                         |
| Error handling                     | Display validation, not found, permission, conflict, and business-rule errors.                                                       |
| Browser QA                         | Validate the full invoice workflow using real UI and backend.                                                                        |

### Out of Scope

- Payment collection
- Receipt issuance
- Refund workflow
- Financial adjustment workflow
- Invoice PDF/print/export
- Payment gateway
- Insurance/corporate billing
- Tax or discount rule redesign
- Database redesign
- New backend endpoint design without governance approval

### Future Scope

- Sprint 5: Payment Management Foundation
- Sprint 6: Receipt and Payment Evidence
- Later: Refunds, adjustments, reporting, exports, payment gateway, insurance/corporate extensions

## 5. Backend Planning

Current backend evidence shows an existing Invoice module under `backend/src/modules/billing`.

Planned backend governance scope:

| Backend Area | Sprint 4 Planning                                                                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Module       | Billing Invoice Management                                                                                                                                                                          |
| Controllers  | Verify existing invoice controller supports search, detail, create-from-charge-sheet, cancel, and any unsupported void behavior.                                                                    |
| Services     | Validate business rules for posted Charge Sheet eligibility, duplicate prevention, lifecycle rules, optimistic locking, and hospital scoping.                                                       |
| Repositories | Verify persistence-only behavior, optimized Prisma queries, and tenant filtering.                                                                                                                   |
| Entities     | Existing Invoice and InvoiceLine models should be reused.                                                                                                                                           |
| DTOs         | Verify actual request/response DTOs before frontend integration.                                                                                                                                    |
| Validation   | UUID validation, status filters, date range, pagination, sorting, expectedVersion, reason length.                                                                                                   |
| Permissions  | Verify actual permission names. Current backend evidence includes `billing.invoice.read`, `billing.invoice.create`, `billing.invoice.cancel`, `billing.invoice.void`, and `billing.invoice.search`. |
| Audit        | Search/detail/create/cancel audit events must be verified.                                                                                                                                          |
| Transactions | Invoice generation must be transactional with charge coverage updates where backend supports it.                                                                                                    |
| Indexes      | Confirm existing invoice indexes support hospital, status, invoice date, invoice number, patient, and PFA access patterns.                                                                          |

Backend recommendation:

Sprint 4 must begin with a backend contract review before frontend implementation. Current frontend constants show a possible invoice permission naming mismatch risk (`billing.invoices.read` vs backend `billing.invoice.read`) that must be resolved through planning alignment, not assumption.

## 6. Frontend Planning

Planned frontend scope:

| Frontend Area        | Sprint 4 Planning                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Pages                | `InvoiceListPage`, `InvoiceDetailPage`, optional `GenerateInvoiceFromChargeSheetDialog` if approved.                         |
| Existing placeholder | Replace `InvoicesPlaceholderPage` only after governance approval.                                                            |
| Dialogs              | Confirmation dialog for cancellation; generation confirmation from eligible posted Charge Sheet context.                     |
| Forms                | Search/filter form; no complex invoice edit form because invoices are backend-generated financial documents.                 |
| Tables               | Invoice worklist table and invoice lines table.                                                                              |
| Search               | Invoice number/global search, patient/PFA filters where backend supports them.                                               |
| Filters              | Status and date range; add only verified backend-supported filters.                                                          |
| Components           | Invoice status badge, invoice totals summary, invoice line table, invoice audit summary, invoice empty/error/loading states. |
| React Query hooks    | `useInvoices`, `useInvoice`, `useCreateInvoiceFromChargeSheet`, `useCancelInvoice` after contract verification.              |
| Permissions          | Use backend-verified permission names only.                                                                                  |
| Routing              | Reuse existing Billing route structure; no navigation redesign.                                                              |

Frontend UX principles:

- Keep invoice pages work-focused and information-dense.
- Display backend totals as source of truth.
- Do not allow manual invoice total editing.
- Do not expose payment actions unless future Payment sprint authorizes them.

## 7. Database Planning

Current database planning position:

No schema change is planned for Sprint 4 unless backend contract review proves the current invoice schema cannot support the approved invoice workflow.

Expected existing objects to verify:

- `invoices`
- `invoice_lines`
- Invoice status enum
- Invoice number sequencing
- Relations to hospital, PFA, patient, charge sheet, patient charges, and users/audit actors
- Indexes for invoice lookup and worklists

Migration strategy:

- Preferred: no migration.
- If a technical schema gap is discovered, stop implementation and raise a separate architecture/schema correction request.
- Do not add fields, enums, or indexes during Sprint 4 implementation without governance approval.

## 8. API Planning

The following APIs are proposed for Sprint 4 planning only and must be verified by `SPRINT_4_BACKEND_CONTRACT_REVIEW_v1.0` before implementation.

| Method  | Route                                 | Purpose                                            | Permission               | Request DTO             | Response DTO           | Validation                                                                 |
| ------- | ------------------------------------- | -------------------------------------------------- | ------------------------ | ----------------------- | ---------------------- | -------------------------------------------------------------------------- |
| `POST`  | `/billing/invoices/search`            | Search invoice worklist                            | `billing.invoice.search` | Search invoices DTO     | Paginated invoices DTO | Search text, patientId, pfaId, status, date range, page, size, sort fields |
| `GET`   | `/billing/invoices/:id`               | Load invoice detail                                | `billing.invoice.read`   | UUID params             | Invoice detail DTO     | Invoice UUID and hospital scope                                            |
| `POST`  | `/billing/invoices/from-charge-sheet` | Generate invoice from eligible posted Charge Sheet | `billing.invoice.create` | Charge Sheet UUID       | Invoice detail DTO     | Posted eligibility, duplicate prevention, hospital scope                   |
| `PATCH` | `/billing/invoices/:id/cancel`        | Cancel eligible invoice                            | `billing.invoice.cancel` | expectedVersion, reason | Invoice detail DTO     | Status eligibility, optimistic locking, reason                             |

Planned exclusion:

- `PATCH /billing/invoices/:id/void` must not be surfaced in frontend unless backend contract review and planning alignment explicitly approve it. Existing evidence suggests void may be unsupported or reserved.

## 9. Workflow Planning

### Primary User Flow

```mermaid
flowchart TD
  A["Billing user opens Billing module"] --> B["Open Invoices"]
  B --> C["Search/filter invoice worklist"]
  C --> D["Open invoice detail"]
  D --> E["Review patient, PFA, lines, totals, status, audit"]
  E --> F["Return to worklist or related PFA/Charge Sheet context"]
```

### Invoice Generation Flow

```mermaid
flowchart TD
  A["Posted Charge Sheet exists"] --> B["Authorized user opens eligible context"]
  B --> C["Generate Invoice action"]
  C --> D["Confirm invoice generation"]
  D --> E["Backend validates eligibility and duplicate coverage"]
  E --> F["Invoice created"]
  F --> G["Navigate to Invoice Detail"]
```

### Exception Flow

```mermaid
flowchart TD
  A["User attempts invoice action"] --> B{"Backend validation passes?"}
  B -- "Yes" --> C["Complete action and refresh queries"]
  B -- "No" --> D["Display backend business error"]
  D --> E["Keep user in current context"]
  E --> F["Allow correction or return"]
```

### Validation Flow

```mermaid
flowchart TD
  A["User submits invoice action"] --> B["Frontend checks obvious required fields"]
  B --> C["Send approved DTO"]
  C --> D["Backend validates tenant, RBAC, lifecycle, version, and business rules"]
  D --> E["Render success or field/business error"]
```

## 10. Security Review

| Security Area      | Sprint 4 Requirement                                                                    |
| ------------------ | --------------------------------------------------------------------------------------- |
| RBAC               | Use backend-verified invoice permissions only.                                          |
| Tenant isolation   | All invoice APIs must remain hospital scoped through existing middleware.               |
| Audit logging      | Search, detail, create, and cancel actions must preserve audit trail.                   |
| PHI protection     | Display only necessary patient identity and invoice financial data to authorized users. |
| Input validation   | Frontend prevents obvious invalid input; backend remains source of truth.               |
| Optimistic locking | Mutating actions must send `expectedVersion` where required.                            |
| Error handling     | Do not leak backend internals or stack traces in UI.                                    |

## 11. Regression Assessment

| Area                     | Risk   | Mitigation                                                                                 |
| ------------------------ | ------ | ------------------------------------------------------------------------------------------ |
| Billing Charge Sheets    | Medium | Invoice generation must not alter Charge Sheet create/update/submit/verify/post workflows. |
| Sprint 3A Patient Search | Low    | Do not modify patient search components except optional reuse by reference.                |
| Sprint 3B Service Search | Low    | Do not modify service search components.                                                   |
| Patients                 | Low    | Read-only patient display only.                                                            |
| Appointments             | Low    | No direct integration planned.                                                             |
| Doctors                  | Low    | No direct integration planned.                                                             |
| Masters                  | Low    | No direct integration planned.                                                             |
| Authentication/RBAC      | Medium | Permission naming mismatch must be resolved in contract alignment.                         |
| Existing APIs            | Medium | Frontend must consume actual backend invoice contract only.                                |

## 12. Technical Debt Planning

| Technical Debt                                               | Classification              | Sprint 4 Treatment                                                                  |
| ------------------------------------------------------------ | --------------------------- | ----------------------------------------------------------------------------------- |
| OpenAPI no-results documentation note from Sprint 3B backend | Optional                    | Do not include unless Sprint 4 OpenAPI review touches invoice docs naturally.       |
| Missing non-authorized browser QA account                    | Must Fix for QA environment | Prepare governed account or token matrix before Sprint 4 Browser QA.                |
| Multi-page service-version dataset missing                   | Deferred                    | Not relevant to Invoice scope unless invoice pagination dataset also lacks records. |
| Backend dev watcher sandbox `spawn EPERM`                    | Optional                    | Use stable compiled backend startup for QA; do not block Sprint 4.                  |
| Browser request-body export limitation                       | Deferred/Tooling            | Use direct API probes plus browser evidence where needed.                           |
| Legacy frontend typecheck debt                               | Deferred                    | Do not fix unless Sprint 4 files introduce new errors.                              |
| Invoice frontend permission naming mismatch risk             | Must Review                 | Verify and align `billing.invoice.*` names before implementation.                   |

## 13. Dependencies

Internal dependencies:

- Frozen Billing architecture documents
- Sprint 2 Phase C Charge Sheet lifecycle
- Sprint 3A Patient Search
- Sprint 3B Service Search
- Existing invoice backend module and routes
- Existing PFA and Charge Sheet backend data

External/environment dependencies:

- Running backend and frontend
- Real QA database with at least one posted Charge Sheet eligible for invoice generation
- Active PFA and patient data
- Authorized Billing user with invoice permissions
- Non-authorized test user for permission QA

Infrastructure dependencies:

- Existing PostgreSQL database
- Existing Prisma Client
- Existing React Router, axios, React Query, shared UI, and permission utilities

## 14. Testing Strategy

Unit tests:

- Invoice API client request mapping
- Invoice query key stability
- Invoice list utility formatting
- Invoice status badge behavior
- Invoice detail rendering helpers

Integration/API tests:

- Search invoices
- Get invoice detail
- Create invoice from posted Charge Sheet
- Cancel invoice
- Unauthorized/forbidden access
- Invalid UUID and validation errors
- Optimistic locking conflict

Browser QA:

- Login and Billing navigation
- Invoice list loads
- Search/filter/sort/pagination
- Detail navigation
- Generate invoice from eligible posted Charge Sheet
- Duplicate invoice generation blocked by backend
- Cancel eligible invoice
- Not found route/error state
- Permission visibility
- Refresh/back/forward/deep links
- Console/network stability

Regression tests:

- Charge Sheet workflow still works
- Patient Search still works
- Service Search still works
- Billing totals/pricing/tax/discount display remains backend-owned
- No payment/receipt UI appears prematurely

Acceptance criteria:

- All Sprint-owned tests pass.
- Build and lint pass.
- Sprint-owned TypeScript errors are zero.
- Browser QA passes or passes with accepted non-blocking debt.
- No unauthorized backend, DTO, database, lifecycle, payment, or receipt expansion occurs.

## 15. Risks

| Risk                                                            | Severity | Mitigation                                                                   |
| --------------------------------------------------------------- | -------: | ---------------------------------------------------------------------------- |
| Backend invoice contract differs from planning assumptions      |     High | Run backend contract review before implementation.                           |
| Permission naming mismatch between frontend and backend         |     High | Align during Sprint 4 Planning Alignment before code.                        |
| Insufficient QA data for posted Charge Sheet invoice generation |     High | Prepare governed QA dataset before Browser QA.                               |
| Invoice generation has backend side effects on charge coverage  |   Medium | Verify transaction behavior and query invalidation.                          |
| Users expect payment action from invoice detail                 |   Medium | Keep payment actions disabled/placeholder/out of scope until Payment sprint. |
| Legacy TypeScript debt obscures Sprint-owned errors             |   Medium | Use Sprint-owned filtering and document legacy debt separately.              |
| Void endpoint confusion                                         |   Medium | Exclude unless governance explicitly approves after contract review.         |

## 16. Recommendations

1. Approve Sprint 4 as **Billing Invoice Management Foundation**.
2. Authorize only `SPRINT_4_PLANNING_ALIGNMENT_v1.0` next.
3. Require a formal backend contract review before implementation.
4. Treat current invoice backend as source of truth, not the planning assumptions.
5. Resolve invoice permission naming before implementation.
6. Prepare QA data with at least one posted Charge Sheet eligible for invoice generation.
7. Keep payment, receipt, refund, PDF/export, and reporting out of Sprint 4.
8. Do not authorize Sprint 4 implementation until planning alignment and contract review are complete.

Final Decision:

🟡 Sprint 4 Planning Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_PLANNING_ALIGNMENT_v1.0`

Sprint 4 implementation is not authorized.
