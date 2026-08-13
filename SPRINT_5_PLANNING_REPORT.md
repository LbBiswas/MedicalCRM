# SPRINT_5_PLANNING_REPORT

## 1. Executive Summary

Sprint 5 planning has been completed as a planning-only activity. No source code, APIs, DTOs, database schema, Prisma schema, permissions, frontend, or backend implementation was modified.

Sprint 4 delivered the integrated Billing Invoice Management Foundation: invoice search/list, invoice detail, invoice generation from posted charge sheet, and invoice cancellation. Sprint 4.1 production stabilization closed the identified production defects across Patient, Appointment, Doctor, Medical Record, Prescription, and Laboratory display/contract alignment areas.

Based on the current implementation and governance trail, Sprint 5 should focus on the next narrow revenue-cycle step:

**Payment Collection and Receipt Foundation**

Sprint 5 should include:

- Payment Search
- Payment Detail
- Create Payment against invoice / active PFA
- Allocate Payment to invoice
- Receipt Search
- Receipt Detail
- Generate Receipt for completed payment
- Receipt Reprint / Reissued Copy governance

Sprint 5 should not include refunds, financial adjustments, reporting, PDF/print/export, dashboard widgets, payment gateway integration, insurance/corporate settlement, or reconciliation dashboards.

Final Decision:

🟡 Sprint 5 Ready With Preconditions

## 2. Current Project Status

| Area                        |                                 Current Status | Evidence                                                                                                                                                   |
| --------------------------- | ---------------------------------------------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enterprise architecture     |                                         Stable | Architecture and Billing architecture freeze documents exist under `docs/`.                                                                                |
| Sprint 4                    |                                         Closed | `SPRINT_4_PROJECT_CLOSURE_REPORT_v1.1.md` certifies Sprint 4 closure with accepted technical debt.                                                         |
| Sprint 4.1                  |                                         Closed | Stabilization reports exist for Patient, Appointment, Doctor, Medical Record, Reference Data Display, and Laboratory Relationship stabilization.           |
| Backend Billing foundation  | Partially implemented beyond Sprint 4 frontend | Backend contains PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment modules.                                                             |
| Frontend Billing foundation |                   Implemented through invoices | Frontend contains PFA, Charge Sheets, Service Search, Patient Search, and Invoices. Payments, Receipts, Refunds, and Adjustments remain placeholder pages. |
| Database                    |                  Supports revenue-cycle models | Prisma schema includes PFA, ledger, services, charge sheets, invoices, payments, receipts, refunds, and billing configuration.                             |
| Technical debt              |                      Non-blocking but relevant | Legacy frontend typecheck debt and Billing OpenAPI/QA data limitations remain documented.                                                                  |

## 3. Completed Modules

| Module                                       |                                          Status |
| -------------------------------------------- | ----------------------------------------------: |
| Authentication / Login Validation            |                                        Complete |
| RBAC / Permissions                           |                                        Complete |
| Hospital Context / Tenant Isolation          |                                        Complete |
| Users / Roles / Hospitals                    |                                        Complete |
| Master Data Management Foundation            |                                        Complete |
| Departments / Specializations                |                                        Complete |
| Doctors                                      |                                      Stabilized |
| Patients                                     |                                      Stabilized |
| Appointments                                 |                                      Stabilized |
| Medical Records                              |                                      Stabilized |
| Prescriptions                                | Stabilized for relationship display and filters |
| Laboratory Test Catalog                      |                                      Stabilized |
| Laboratory Orders / Lifecycle / Result Entry |                                      Stabilized |
| Patient Financial Account                    | Implemented and frozen in prior Billing sprints |
| Charge Sheets                                | Implemented and frozen in prior Billing sprints |
| Billing Patient Search                       |             Implemented and frozen in Sprint 3A |
| Billing Service Search                       |             Implemented and frozen in Sprint 3B |
| Invoice Management Foundation                |              Implemented and frozen in Sprint 4 |

## 4. Pending Modules

| Module                                                |                          Current Implementation State | Planning Position                                          |
| ----------------------------------------------------- | ----------------------------------------------------: | ---------------------------------------------------------- |
| Payments                                              | Backend module exists; frontend placeholder disabled. | Candidate for Sprint 5.                                    |
| Receipts                                              | Backend module exists; frontend placeholder disabled. | Candidate for Sprint 5.                                    |
| Refunds                                               | Backend module exists; frontend placeholder disabled. | Future sprint after payment/receipt freeze.                |
| Financial Adjustments                                 | Backend module exists; frontend placeholder disabled. | Future sprint after refund/adjustment governance.          |
| Billing Reports                                       |           Not implemented in approved frontend scope. | Future sprint.                                             |
| PDF / Print / Export                                  |                               Excluded from Sprint 4. | Future sprint.                                             |
| Payment Gateway Integration                           |                   Architecture future extension only. | Future sprint.                                             |
| Pharmacy                                              |                                              Pending. | Future program increment after Billing revenue-cycle core. |
| Inventory                                             |                                              Pending. | Future program increment.                                  |
| IPD / Insurance / Corporate Billing                   |                                              Pending. | Future program increment.                                  |
| Advanced Dashboards / Notifications / File Management |                                              Pending. | Future program increment.                                  |

## 5. Sprint 5 Candidate Modules

| Candidate                       | Business Value                                                                          |                                                                                    Technical Readiness | Recommendation                        |
| ------------------------------- | --------------------------------------------------------------------------------------- | -----------------------------------------------------------------------------------------------------: | ------------------------------------- |
| Payment Collection              | Enables collection against invoice and advances revenue cycle after invoice foundation. |         Backend routes, DTOs, validators, services, repositories, permissions, and Prisma model exist. | Include.                              |
| Payment Allocation              | Applies completed payment to invoice balances and outstanding amounts.                  |                                                   Backend allocation endpoint and service logic exist. | Include.                              |
| Receipt Generation              | Provides immutable proof of successful payment.                                         | Backend receipt routes, DTOs, validators, services, repositories, permissions, and Prisma model exist. | Include.                              |
| Receipt Reprint / Reissued Copy | Supports patient-facing copy workflow without mutating original receipt.                |                    Backend route exists; reason is validated but current schema cannot persist reason. | Include with accepted recommendation. |
| Refunds                         | Required after payments/receipts but higher risk due refund limits and approvals.       |                                                                  Backend exists; frontend placeholder. | Defer to Sprint 6.                    |
| Financial Adjustments           | Required for corrections after financial events.                                        |                                                                  Backend exists; frontend placeholder. | Defer to Sprint 6 or later.           |
| Reports / Dashboard             | Useful operational value but depends on stable financial event data.                    |                                                                     Not ready as immediate next scope. | Defer.                                |

## 6. Recommended Sprint Scope

Sprint 5 should be divided into controlled governance phases while remaining a single business sprint:

### In Scope

1. Payment Backend Contract Review and Freeze
2. Receipt Backend Contract Review and Freeze
3. Payment Frontend Planning, Contract Review, Implementation, QA, and Freeze
4. Receipt Frontend Planning, Contract Review, Implementation, QA, and Freeze
5. Integrated Payment-to-Receipt Project QA

### Approved Functional Scope

| Functional Area  | Scope                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------- |
| Payment Search   | Search paginated payments with filters.                                                 |
| Payment Detail   | View payment summary, allocation status, method, amount, audit fields, and allocations. |
| Create Payment   | Record completed payment against active PFA, optionally invoice-bound.                  |
| Allocate Payment | Allocate available payment amount to eligible invoice with optimistic locking.          |
| Receipt Search   | Search paginated receipts with filters.                                                 |
| Receipt Detail   | View receipt, payment snapshot, amount, status, and audit evidence.                     |
| Generate Receipt | Generate immutable receipt for completed payment.                                       |
| Reprint Receipt  | Generate reissued copy without mutating original receipt.                               |

### Out of Scope

- Refunds
- Financial Adjustments
- Reversals
- Credit Notes / Debit Notes
- Payment gateway authorization/callbacks
- Settlement reconciliation dashboard
- Cashier shift closing
- PDF generation
- Print workflow
- Email/SMS receipt sharing
- Reports and dashboard widgets
- Database schema changes unless governance discovers a blocker

## 7. Business Workflow

Approved Sprint 5 workflow:

1. Billing operator opens Invoice Detail or Payment module.
2. Billing operator identifies payable invoice / active PFA.
3. Billing operator records payment method, amount, and invoice/PFA reference.
4. Backend records payment as completed and available for allocation.
5. If invoice-bound, payment is allocated against the invoice, updating paid and outstanding amounts according to backend rules.
6. Billing operator opens Payment Detail and confirms allocation status.
7. Billing operator generates receipt for completed payment.
8. Receipt becomes immutable financial evidence.
9. If needed, authorized operator generates a reissued receipt copy.

Actors:

| Actor                        | Responsibility                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| Billing Operator / Reception | Collect payment, search payments, view receipts.                                       |
| Cashier                      | Record and verify collection evidence.                                                 |
| Finance Supervisor           | Monitor payment integrity and receipt governance.                                      |
| System                       | Enforce RBAC, tenant isolation, validations, audit, numbering, and optimistic locking. |

## 8. Architecture Review

Current architecture supports Sprint 5 with preconditions.

| Architecture Area               | Assessment                                                                                                                                                                        |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend layering                | Payment and Receipt modules follow controller/service/repository/validator/mapper patterns.                                                                                       |
| Transactions                    | Payment creation, allocation, receipt creation, and reprint use transactional service patterns.                                                                                   |
| Audit                           | Routes use audit middleware for search, detail, create, allocation, receipt creation, and receipt reprint.                                                                        |
| Tenant isolation                | Routes use auth and tenant middleware; repositories are hospital-scoped.                                                                                                          |
| RBAC                            | Backend permissions exist with singular names.                                                                                                                                    |
| Frontend architecture           | Billing module has shared shell, routes, hooks, API layer, dialogs, tables, status badges, and placeholder pages ready to extend.                                                 |
| Architecture improvement needed | Frontend placeholder permission constants currently use plural payment/receipt/refund/adjustment names and must be aligned during frontend contract review before implementation. |

No architecture redesign is recommended.

## 9. Dependency Matrix

| Dependency                            | Required For                         |                                                      Status | Risk   |
| ------------------------------------- | ------------------------------------ | ----------------------------------------------------------: | ------ |
| Active Patient Financial Account      | Create payment                       |                                                 Implemented | Low    |
| Invoice Foundation                    | Invoice-bound payment and allocation |                                          Frozen in Sprint 4 | Low    |
| Payment backend contract              | Payment frontend                     |                 Exists but must be formally reviewed/frozen | Medium |
| Receipt backend contract              | Receipt frontend                     |                 Exists but must be formally reviewed/frozen | Medium |
| Exact backend permissions             | Frontend action visibility           | Exists backend-side; frontend placeholders currently plural | Medium |
| Governed QA data                      | End-to-end mutation QA               |                                            Must be prepared | Medium |
| Full frontend typecheck debt register | Quality gates                        |                               Existing accepted legacy debt | Medium |

Implementation order that minimizes risk:

1. Sprint 5 Planning Freeze
2. Payment/Receipt Backend Contract Review
3. Payment/Receipt Backend Contract Freeze
4. Backend API QA for Payment and Receipt contracts
5. Frontend Planning and Contract Freeze
6. Frontend implementation for Payment Search/Detail/Create/Allocate
7. Frontend implementation for Receipt Search/Detail/Generate/Reprint
8. Browser QA with governed disposable invoice/payment data
9. Integrated Project QA
10. Final Freeze and Closure

## 10. Database Impact

No database schema change should be planned for Sprint 5.

Current Prisma support exists for:

- `Payment`
- `PaymentAllocation`
- `Receipt`
- `Invoice`
- `PatientFinancialAccount`
- `PatientFinancialLedgerEntry`
- Payment/receipt/refund enums

Potential database-related planning notes:

| Topic                  | Position                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payment numbers        | Existing backend generates payment numbers; contract review must verify sequence governance.                                                               |
| Receipt numbers        | Existing backend generates receipt numbers; contract review must verify sequence governance.                                                               |
| Receipt reprint reason | Existing technical debt notes reason is validated but cannot be persisted with current schema. Do not change schema in Sprint 5 unless an ACR is approved. |
| Audit persistence      | Existing audit middleware should remain source of truth for action traceability.                                                                           |

## 11. Backend Scope

Backend implementation should not be assumed. Sprint 5 must first certify existing backend contracts.

Planned backend contract surfaces to review:

### Payments

| Method | Endpoint                            | Purpose                      |
| ------ | ----------------------------------- | ---------------------------- |
| `POST` | `/billing/payments/search`          | Paginated payment search.    |
| `GET`  | `/billing/payments/:id`             | Payment detail.              |
| `POST` | `/billing/payments`                 | Create completed payment.    |
| `POST` | `/billing/payments/:id/allocations` | Allocate payment to invoice. |

### Receipts

| Method | Endpoint                        | Purpose                         |
| ------ | ------------------------------- | ------------------------------- |
| `POST` | `/billing/receipts/search`      | Paginated receipt search.       |
| `GET`  | `/billing/receipts/:id`         | Receipt detail.                 |
| `POST` | `/billing/receipts`             | Generate receipt for payment.   |
| `POST` | `/billing/receipts/:id/reprint` | Generate reissued receipt copy. |

Backend review must verify:

- DTO shape
- Response wrapper
- HTTP status codes
- Validation errors
- Business errors
- RBAC
- Audit events
- Tenant isolation
- Optimistic locking
- Pagination and sorting contracts

## 12. Frontend Scope

Frontend should implement only after frontend contract freeze.

Planned pages:

| Page             | Route                                                           | Purpose                                                       |
| ---------------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| Payment List     | `/billing/payments`                                             | Search, filter, sort, paginate payments.                      |
| Payment Detail   | `/billing/payments/:id`                                         | Show payment, allocations, audit, receipt action if eligible. |
| Create Payment   | Modal or full-page governed by contract review                  | Record payment using active PFA/invoice context.              |
| Allocate Payment | Confirmation/dialog workflow from payment detail.               |
| Receipt List     | `/billing/receipts`                                             | Search, filter, sort, paginate receipts.                      |
| Receipt Detail   | `/billing/receipts/:id`                                         | Show immutable receipt and linked payment snapshot.           |
| Generate Receipt | Action from payment detail after completed payment eligibility. |
| Reprint Receipt  | Confirmation dialog from receipt detail.                        |

Frontend should reuse:

- Billing module shell
- Existing DataTable / Pagination / Empty / Loading / Error patterns
- Billing Patient Search where patient/PFA context is needed
- Invoice display utilities
- Toast notifications
- Confirmation dialogs
- React Query query/mutation pattern
- Existing API client envelope normalization

## 13. API Scope

Freeze only the APIs verified during backend contract review.

Expected candidate APIs:

| API                                      |       Candidate Status |
| ---------------------------------------- | ---------------------: |
| `POST /billing/payments/search`          | Candidate for Sprint 5 |
| `GET /billing/payments/:id`              | Candidate for Sprint 5 |
| `POST /billing/payments`                 | Candidate for Sprint 5 |
| `POST /billing/payments/:id/allocations` | Candidate for Sprint 5 |
| `POST /billing/receipts/search`          | Candidate for Sprint 5 |
| `GET /billing/receipts/:id`              | Candidate for Sprint 5 |
| `POST /billing/receipts`                 | Candidate for Sprint 5 |
| `POST /billing/receipts/:id/reprint`     | Candidate for Sprint 5 |

Do not introduce new APIs during planning.

## 14. Validation Rules

Validation planning must be based on backend validators after contract review.

Expected Payment validations:

- `pfaId` must be UUID.
- `invoiceId` must be UUID when present.
- `currencyId` must be UUID when present.
- `paymentMethod` must match backend `PaymentMethod` enum.
- `amount` must be positive.
- `paymentDate` must be valid datetime when present.
- Payment amount must not exceed invoice outstanding balance for invoice-bound payment.
- Active PFA is required.
- Invoice must belong to payment PFA.
- Eligible invoice statuses are required for allocation.
- `expectedPaymentVersion` and `expectedInvoiceVersion` are required for allocation.

Expected Receipt validations:

- `paymentId` must be UUID.
- Payment must be completed.
- Payment must reference invoice or approved advance before receipt generation.
- Receipt must not already exist for the same payment unless reprint flow is used.
- Reprint reason may be validated but is not currently persisted.

Frontend validation should prevent obvious invalid input but preserve backend as source of truth.

## 15. Permission Matrix

Backend permissions identified in source:

| Permission                 | Planned Use                  |
| -------------------------- | ---------------------------- |
| `billing.payment.search`   | Payment list/search          |
| `billing.payment.read`     | Payment detail               |
| `billing.payment.create`   | Create payment               |
| `billing.payment.allocate` | Allocate payment             |
| `billing.receipt.search`   | Receipt list/search          |
| `billing.receipt.read`     | Receipt detail               |
| `billing.receipt.create`   | Generate receipt             |
| `billing.receipt.reprint`  | Reprint/reissue receipt copy |

Precondition:

Frontend Billing constants currently contain plural placeholder permission values for payments/receipts/refunds/adjustments. Sprint 5 frontend contract review must replace payment/receipt placeholders with exact backend singular permissions before implementation.

## 16. Testing Strategy

### Backend Testing

- Unit tests for payment service creation, allocation, and business-rule errors.
- Unit tests for receipt generation, duplicate prevention, and reprint behavior.
- Repository tests for hospital-scoped search/detail.
- API tests for each frozen endpoint.
- RBAC tests for missing/incorrect permissions.
- Tenant isolation tests for wrong hospital context.
- Optimistic locking tests for allocation version conflicts.

### Frontend Testing

- Component tests for payment list, detail, forms, dialogs, and permission gating.
- Component tests for receipt list/detail/generate/reprint.
- React Query tests for query keys, invalidation, and mutation success/error paths.
- Contract tests to prevent plural permission regression.

### Integration Testing

- Invoice -> Payment -> Allocation -> Receipt path with governed disposable data.
- Empty search response wrapper and pagination.
- Error response mapping for validation, conflict, not-found, forbidden, and unauthorized.

### Regression Testing

- Patient Financial Accounts
- Charge Sheets
- Billing Service Search
- Invoice Search/Detail/Generate/Cancel
- Patient Search
- Authentication and RBAC
- Stabilized Patient, Appointment, Doctor, Medical Record, Prescription, and Laboratory panels

### Performance Testing

- Paginated payment search.
- Paginated receipt search.
- Duplicate request prevention during mutations.
- API latency observation for payment/receipt search and mutation paths.

### Security Testing

- Authentication required.
- Exact permission enforcement.
- Hospital isolation.
- PHI exposure remains bounded.
- Audit event creation.
- No direct mutation of immutable receipt records.

## 17. Release Strategy

Recommended governance sequence:

1. `SPRINT_5_PLANNING_REVIEW_v1.0`
2. `SPRINT_5_PLANNING_ALIGNMENT_v1.0`
3. `SPRINT_5_PLANNING_FREEZE_v1.0`
4. `SPRINT_5_BACKEND_CONTRACT_REVIEW_v1.0`
5. `SPRINT_5_BACKEND_CONTRACT_FREEZE_v1.0`
6. `SPRINT_5_BACKEND_API_QA_v1.0`
7. `SPRINT_5_FRONTEND_PLANNING_v1.0`
8. `SPRINT_5_FRONTEND_CONTRACT_REVIEW_v1.0`
9. `SPRINT_5_FRONTEND_CONTRACT_FREEZE_v1.0`
10. `SPRINT_5_FRONTEND_IMPLEMENTATION_PLANNING_v1.0`
11. `SPRINT_5_FRONTEND_IMPLEMENTATION_v1.0`
12. `SPRINT_5_FRONTEND_IMPLEMENTATION_REVIEW_v1.0`
13. `SPRINT_5_FRONTEND_QA_v1.0`
14. `SPRINT_5_PROJECT_QA_v1.0`
15. `SPRINT_5_PROJECT_FINAL_FREEZE_v1.0`
16. `SPRINT_5_PROJECT_CLOSURE_v1.0`

No implementation should begin until planning, contract review, and contract freeze are complete.

## 18. Risks

| Risk                                                                                        | Severity | Mitigation                                                                          |
| ------------------------------------------------------------------------------------------- | -------: | ----------------------------------------------------------------------------------- |
| QA database lacks payable invoices or active PFAs.                                          |   Medium | Prepare governed disposable QA data before Browser/API QA.                          |
| Payment/receipt backend exists but has not completed Sprint 5-specific contract governance. |   Medium | Backend contract review and API QA must precede frontend implementation.            |
| Frontend placeholder permissions are plural and do not match backend.                       |   Medium | Make exact permission alignment a mandatory frontend contract freeze item.          |
| Receipt reprint reason cannot be persisted with current schema.                             |      Low | Accept as documented technical debt unless ACR approves schema change.              |
| Full frontend typecheck remains blocked by legacy non-Sprint modules.                       |   Medium | Keep sprint-owned file checks separate and maintain technical debt register.        |
| Payment allocation can affect invoice balances.                                             |     High | Require focused backend tests, optimistic locking tests, and rollback-safe QA data. |
| Scope pressure to include refunds/adjustments/reporting.                                    |   Medium | Freeze Sprint 5 scope to payments and receipts only.                                |

## 19. Technical Debt

Accepted and relevant technical debt:

| Item                                                | Classification        | Sprint 5 Impact                                                                               |
| --------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------- |
| Legacy frontend global typecheck failures           | Legacy technical debt | Must be separated from Sprint-owned quality gate results.                                     |
| OpenAPI schemas not exhaustive for all Billing DTOs | Medium technical debt | Sprint 5 backend contract review should improve or document payment/receipt OpenAPI coverage. |
| Real DB integration coverage limited                | Medium technical debt | Sprint 5 should add governed DB-backed API QA for payment and receipt workflows.              |
| Receipt reprint reason not persisted                | Low technical debt    | Document in contract review; do not change schema without ACR.                                |
| Browserlists maintenance warning                    | Tooling maintenance   | Non-blocking.                                                                                 |

No blocking technical debt prevents Sprint 5 planning from proceeding.

## 20. Recommendation

Sprint 5 should proceed as a planning and governance-led sprint for **Payment Collection and Receipt Foundation**.

Recommended Sprint 5 scope:

1. Payment Search / Detail / Create / Allocate
2. Receipt Search / Detail / Generate / Reprint
3. Contract certification for backend payment and receipt APIs
4. Frontend implementation using existing Billing module architecture
5. Integrated Payment-to-Receipt QA with governed disposable data

Explicitly defer:

- Refunds
- Adjustments
- Reports
- PDF / Print / Export
- Dashboard widgets
- Payment gateway integration
- Settlement/reconciliation dashboards

Final Decision:

🟡 Sprint 5 Ready With Preconditions

Preconditions before implementation:

1. Sprint 5 Planning Review, Alignment, and Freeze must complete.
2. Payment and Receipt backend contracts must be reviewed and frozen.
3. Backend API QA must verify payment and receipt endpoints with correctly formatted JSON requests.
4. Frontend permission constants must align with exact backend singular permission names.
5. Governed disposable QA data must exist for invoice, PFA, payment, allocation, and receipt workflows.

Authorize ONLY:

`SPRINT_5_PLANNING_REVIEW_v1.0`

Do NOT authorize Sprint 5 implementation from this planning report.
