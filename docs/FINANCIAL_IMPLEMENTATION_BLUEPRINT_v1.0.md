# Financial Implementation Blueprint

## Document Metadata

| Attribute         | Value                                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| Project           | Hospital Management System                                                                                      |
| Module            | Billing & Patient Financial Account                                                                             |
| Document          | Financial Implementation Blueprint                                                                              |
| Version           | v1.0                                                                                                            |
| Date              | 2026-07-24                                                                                                      |
| Status            | ENGINEERING BASELINE                                                                                            |
| Source Baseline 1 | BPFA Business Architecture v1.2 - ARCHITECTURE FROZEN                                                           |
| Source Baseline 2 | Financial Business Rules FBR-1 v1.2 - ARCHITECTURE FROZEN                                                       |
| Source Baseline 3 | Financial Domain Model DM-1 v1.1 - ARCHITECTURE FROZEN                                                          |
| Source Baseline 4 | Financial Logical Data Model LDM v1.0                                                                           |
| Source Baseline 5 | Financial Physical Data Model PDM v1.0 - IMPLEMENTATION READY                                                   |
| Technology Stack  | Node.js, TypeScript, Express.js, Prisma, PostgreSQL, Zod, Swagger/OpenAPI, Pino, BullMQ, Redis, Jest, Supertest |

## 1 Executive Summary

This Engineering Implementation Blueprint defines how the Billing & Patient Financial Account module will be implemented from the frozen architecture and implementation-ready PDM baselines.

The objective is to convert the approved architecture into production-ready backend implementation through controlled engineering sprints. The work must preserve BPFA business ownership, financial business rules, domain boundaries, physical data design, auditability, tenant isolation, RBAC, validation, transaction integrity, and test coverage.

Engineering goals:

| Goal                     | Description                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| Controlled execution     | Implement financial capability in ordered sprints with clear dependencies                           |
| Architecture conformance | Preserve BPFA, FBR, DM-1, LDM, and PDM decisions                                                    |
| Financial integrity      | Protect ledger, invoice, payment, receipt, refund, correction, and write-off consistency            |
| Security                 | Enforce authentication, hospital isolation, permission checks, and sensitive data controls          |
| Auditability             | Ensure every financial action is traceable to user, hospital, time, reason, and correlation context |
| Production readiness     | Include validation, Swagger, tests, logging, migrations, and deployment readiness                   |

Primary deliverables:

- Prisma schema derived from the PDM
- Database migrations
- Billing module repositories
- Billing module services
- REST API controllers and routes
- Zod validation schemas
- Swagger/OpenAPI documentation
- Audit logging
- Unit, repository, service, API, and integration tests
- Seed data for controlled financial masters
- Operational jobs where approved

## 2 Module Implementation Sequence

Recommended implementation order:

1. Financial Masters
2. Patient Financial Account
3. Patient Financial Ledger and Financial Transactions
4. Billing Service Catalog
5. Charge Sheet
6. Patient Charge
7. Charge Posting
8. Invoice
9. Payment
10. Payment Allocation
11. Receipt
12. Refund
13. Adjustment and Reversal
14. Financial Holds
15. Collection Cases
16. Write-Off and Bad Debt
17. Financial Period, Closing, and Reconciliation Support
18. Financial Reporting Support

Rationale:

| Sequence Area                    | Reason                                                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Masters first                    | Catalog, currency, tax, discount, pricing, and configuration are dependencies for charges and invoices |
| PFA before charges               | Charges post into patient financial account and ledger                                                 |
| Ledger before invoice/payment    | Financial effects must be traceable before settlement workflows                                        |
| Charge workflow before invoice   | Invoices must derive from posted charges                                                               |
| Payment before receipt           | Receipt requires completed payment                                                                     |
| Refund/corrections after payment | Refunds, adjustments, and reversals require existing financial effects                                 |
| Governance after core workflows  | Holds, collections, write-offs, periods, and reconciliation depend on core financial records           |

## 3 Sprint Plan

| Sprint    | Objective                                        | Deliverables                                                                | Dependencies    | Definition of Done                                                                                 | Recommended Duration |
| --------- | ------------------------------------------------ | --------------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------- | -------------------- |
| Sprint 1  | Generate production-ready Prisma schema baseline | Enums, models, relations, audit fields, indexes, uniqueness, migration plan | PDM v1.0        | Schema validates, migration generated, Prisma generate passes, architecture traceability confirmed | 3-5 days             |
| Sprint 2  | Financial Masters foundation                     | Currency, pricing rules, tax rules, discount rules, billing configurations  | Sprint 1, IAM   | CRUD APIs, RBAC, validation, Swagger, tests                                                        | 5-7 days             |
| Sprint 3  | Billing Service Catalog                          | Services and service versions with approval/effective status                | Sprint 2        | Catalog workflows, versioning, eligibility rules, tests                                            | 5-7 days             |
| Sprint 4  | Patient Financial Account and Ledger foundation  | PFA, ledger entries, financial transactions, account lookup                 | Sprint 1        | Account creation, ledger append model, audit, tests                                                | 5-7 days             |
| Sprint 5  | Charge Sheet and Patient Charge                  | Department charge source workflow and charge lifecycle                      | Sprints 3 and 4 | Draft/submit/verify/cancel, no posting yet, tests                                                  | 7-10 days            |
| Sprint 6  | Charge Posting                                   | Verified charge posting to PFA and ledger                                   | Sprint 5        | Atomic posting, duplicate prevention, tests                                                        | 5-7 days             |
| Sprint 7  | Invoice                                          | Invoice creation, lines, finalization, cancellation rules                   | Sprint 6        | Posted charge invoice workflow, totals, tests                                                      | 7-10 days            |
| Sprint 8  | Payment and Allocation                           | Payment lifecycle and allocation to invoices                                | Sprint 7        | Payment completion, allocation rules, concurrency tests                                            | 7-10 days            |
| Sprint 9  | Receipt                                          | Receipt generation and reissue-copy governance                              | Sprint 8        | Completed payment receipt workflow, tests                                                          | 3-5 days             |
| Sprint 10 | Refund                                           | Refund request, approval, completion, financial effects                     | Sprints 8 and 9 | Refund validation, transactions, audit, tests                                                      | 7-10 days            |
| Sprint 11 | Adjustment and Reversal                          | Correction workflows preserving original records                            | Sprints 6-10    | Adjustment/reversal events, approvals, tests                                                       | 7-10 days            |
| Sprint 12 | Holds and Collections                            | Financial holds, collection cases, collection actions                       | Sprints 7-11    | Hold behavior, collections workflow, tests                                                         | 7-10 days            |
| Sprint 13 | Write-Off, Bad Debt, Financial Period            | Governance controls and period lock baseline                                | Sprint 12       | Write-off, bad debt, period close/lock, tests                                                      | 7-10 days            |
| Sprint 14 | Reporting Support and Release Hardening          | Query support, reporting projections, QA, performance review                | All previous    | Full regression, security review, Swagger complete, release readiness                              | 7-10 days            |

## 4 Folder Structure

Approved backend folder organization:

```text
backend/
  src/
    modules/
      billing/
        controllers/
        services/
        repositories/
        validators/
        dto/
        routes/
        middlewares/
        events/
        jobs/
        mappers/
        errors/
        constants/
        types/
        index.ts
    docs/
      swagger/
    database/
    shared/
  prisma/
    migrations/
    seed/
  tests/
    billing/
      unit/
      repositories/
      services/
      integration/
      api/
      security/
```

Folder rules:

| Folder       | Responsibility                                                                   |
| ------------ | -------------------------------------------------------------------------------- |
| controllers  | HTTP-only request/response orchestration                                         |
| services     | Business rules, transaction orchestration, domain workflow logic                 |
| repositories | Persistence-only Prisma access                                                   |
| validators   | Zod request validation                                                           |
| dto          | Public API request/response DTO definitions                                      |
| routes       | Express route registration and middleware chain                                  |
| middlewares  | Billing-specific middleware only when existing shared middleware is insufficient |
| events       | Domain event definitions and event publishing adapters                           |
| jobs         | BullMQ jobs for approved asynchronous financial work                             |
| mappers      | Conversion between persistence/service/public response shapes                    |
| errors       | Billing-specific business errors                                                 |
| constants    | Permissions, enum mappings, configuration constants                              |
| tests        | Unit, repository, service, API, integration, and security coverage               |

## 5 Prisma Generation Strategy

Generation order:

1. Shared enums
2. Financial master models
3. Billing service catalog models
4. Patient Financial Account models
5. Ledger and transaction models
6. Charge sheet and charge models
7. Invoice and invoice line models
8. Payment, allocation, and receipt models
9. Refund, adjustment, reversal models
10. Holds, collections, write-off, bad debt, financial period models
11. Audit evidence model and relation finalization

Relation strategy:

| Strategy Area           | Rule                                                                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Required relations      | Use required relations where PDM marks references mandatory                                                           |
| Optional relations      | Use optional relations only for approved scenarios such as advance payments or polymorphic governance targets         |
| Historical preservation | Avoid destructive cascade behavior for financial records                                                              |
| Audit relations         | Preserve user and hospital traceability                                                                               |
| Polymorphic targets     | Use target type plus target identity with service-level validation where physical relation cannot express all targets |

Seed strategy:

- Seed only safe financial reference data needed for development and testing.
- Seed currencies, basic billing configurations, and controlled enum-backed masters only where approved.
- Do not seed fake financial transactions, invoices, payments, or patient financial history as production data.
- Seeds must be environment-safe and idempotent.

## 6 Migration Strategy

Migration ordering:

1. Enums and reference structures
2. Financial masters
3. Catalog structures
4. PFA and ledger structures
5. Charge structures
6. Invoice structures
7. Payment and receipt structures
8. Refund and correction structures
9. Governance and collections structures
10. Audit and operational support structures

Rollback principles:

| Principle                   | Rule                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------- |
| Development rollback        | Allowed only before shared environment adoption                                                     |
| Shared environment rollback | Must use corrective migrations                                                                      |
| Financial data preservation | No migration may silently destroy financial evidence                                                |
| Versioning                  | Every migration must map to a sprint and reviewed PDM scope                                         |
| Validation                  | Migration status, Prisma generation, typecheck, tests, and build must pass before sprint completion |

Deployment sequence:

1. Apply schema migrations
2. Generate Prisma client
3. Run seed where approved
4. Run backend validation
5. Run API smoke tests
6. Promote application deployment

## 7 Repository Strategy

Repository responsibilities:

| Responsibility        | Rule                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------- |
| Persistence only      | Repositories contain no business decisions                                                    |
| Prisma boundary       | Prisma access is restricted to repositories                                                   |
| Hospital scoping      | Every repository query must enforce hospital scope                                            |
| Soft delete filtering | Repositories must apply active/non-deleted filters where appropriate                          |
| Version conditions    | Repositories must support optimistic locking conditions                                       |
| Transactions          | Repositories accept transaction clients where service transaction orchestration requires them |

Repository naming conventions:

| Entity Area               | Repository Name                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Patient Financial Account | PatientFinancialAccountRepository                                                         |
| Ledger                    | FinancialLedgerRepository                                                                 |
| Financial Transaction     | FinancialTransactionRepository                                                            |
| Catalog                   | BillingServiceCatalogRepository                                                           |
| Charge                    | ChargeSheetRepository, PatientChargeRepository                                            |
| Invoice                   | InvoiceRepository                                                                         |
| Payment                   | PaymentRepository, PaymentAllocationRepository                                            |
| Receipt                   | ReceiptRepository                                                                         |
| Refund                    | RefundRepository                                                                          |
| Correction                | AdjustmentRepository, ReversalRepository                                                  |
| Governance                | FinancialHoldRepository, WriteOffRepository, BadDebtRepository, FinancialPeriodRepository |
| Collections               | CollectionCaseRepository                                                                  |
| Audit                     | FinancialAuditEvidenceRepository                                                          |

## 8 Service Strategy

Service responsibilities:

| Service Type         | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| Domain services      | Enforce financial business behavior and cross-aggregate rules                                    |
| Application services | Orchestrate request-level workflows, transaction boundaries, audit, events, and repository calls |
| Query services       | Provide read models and paginated/searchable views without mutating business state               |

Core service candidates:

| Service                        | Responsibility                                 |
| ------------------------------ | ---------------------------------------------- |
| BillingMasterService           | Financial master lifecycle                     |
| BillingCatalogService          | Service catalog and version governance         |
| PatientFinancialAccountService | PFA lifecycle and account views                |
| FinancialLedgerService         | Ledger append and balance consistency          |
| ChargeSheetService             | Charge sheet workflow                          |
| PatientChargeService           | Charge lifecycle and verification              |
| ChargePostingService           | Atomic posting of verified charges             |
| InvoiceService                 | Invoice generation, finalization, cancellation |
| PaymentService                 | Payment lifecycle                              |
| PaymentAllocationService       | Allocation rules                               |
| ReceiptService                 | Receipt issuance                               |
| RefundService                  | Refund request, approval, completion           |
| FinancialCorrectionService     | Adjustment and reversal                        |
| FinancialGovernanceService     | Holds, write-offs, bad debt, periods           |
| CollectionService              | Collection case workflow                       |

Transaction boundaries are owned by services, not controllers or repositories.

## 9 API Strategy

REST conventions:

| Area               | Rule                                                        |
| ------------------ | ----------------------------------------------------------- |
| Route organization | Group under billing module routes                           |
| Versioning         | Use existing API versioning conventions                     |
| Response format    | Reuse existing standardized response envelope               |
| Error handling     | Use existing centralized error middleware                   |
| Pagination         | Use consistent page, limit, total, and metadata format      |
| Filtering          | Support hospital-scoped status/date/business-number filters |
| Sorting            | Allow whitelisted sort fields only                          |
| Hospital scoping   | Use existing tenant/hospital context middleware             |
| Permissions        | Every protected endpoint must enforce permission checks     |
| Swagger            | Every endpoint must be documented before sprint completion  |

API implementation order should follow the sprint order. Public DTOs must never expose internal-only audit, versioning, or security fields unless explicitly required for optimistic locking or approved public behavior.

## 10 Validation Strategy

| Validation Layer         | Responsibility                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| Input validation         | Zod validates request body, params, and query                                                      |
| Business validation      | Services validate business rules and lifecycle eligibility                                         |
| Cross-entity validation  | Services validate references, hospital scope, ownership, and consistency                           |
| Financial validation     | Services validate amounts, allocations, refundable amounts, outstanding balances, and period locks |
| Concurrency validation   | Services and repositories enforce version checks                                                   |
| Authorization validation | Middleware validates permissions before controller execution                                       |

Validation must prevent:

- Duplicate financial business numbers
- Duplicate charge posting
- Invoicing unposted charges
- Over-allocation of payments
- Refund beyond refundable amount
- Receipt without completed payment
- Mutation of locked financial period
- Cross-hospital financial access

## 11 Transaction Strategy

ACID transactions are mandatory for:

| Operation             | Atomic Work                                                                                    |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| Invoice creation      | Invoice, invoice lines, charge coverage status, totals                                         |
| Charge posting        | Charge status, financial transaction, ledger entry, PFA balance snapshot                       |
| Payment posting       | Payment status, financial transaction, ledger entry, invoice balance snapshot                  |
| Payment allocation    | Allocation, payment available amount, invoice paid/outstanding amounts                         |
| Receipt generation    | Receipt and completed-payment receipt evidence                                                 |
| Refund processing     | Refund status, payment refund state, financial transaction, ledger entry, invoice/PFA impact   |
| Adjustment            | Adjustment status, financial transaction, ledger entry, impacted balances                      |
| Reversal              | Reversal status, financial transaction, ledger entry, impacted source state                    |
| Write-Off             | Approval, write-off status, financial transaction, ledger entry, collection/invoice/PFA impact |
| Financial period lock | Period status, closing evidence, lock audit                                                    |

No controller may start or manage financial transactions directly.

## 12 Error Handling Strategy

Error categories:

| Error Type             | Examples                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Business exceptions    | Invalid lifecycle transition, unverified charge posting, invoice finalization blocked |
| Validation exceptions  | Invalid amount, missing reason, invalid filter, malformed payload                     |
| Financial exceptions   | Overpayment, over-allocation, refund exceeds refundable amount, duplicate receipt     |
| Concurrency exceptions | Version conflict, stale invoice/payment/charge state                                  |
| Audit exceptions       | Missing actor, missing reason, missing correlation context for financial action       |
| Security exceptions    | Unauthorized hospital access, missing permission, forbidden role                      |
| Reference exceptions   | Missing PFA, invoice, payment, catalog version, or approval                           |

HTTP mapping must follow existing project conventions and central error handling.

## 13 Audit Strategy

Audit requirements:

| Area                  | Rule                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| Audit logging         | Every financial mutation emits structured audit log                                                 |
| Audit evidence        | Persist financial audit evidence where PDM requires it                                              |
| User tracking         | created_by, updated_by, and workflow-specific actor fields must be populated                        |
| Hospital tracking     | hospital_id must be recorded for every tenant-owned financial entity                                |
| Reason tracking       | Required for cancellation, refund, adjustment, reversal, hold, write-off, bad debt, and period lock |
| Correlation tracking  | correlation_id must connect API request, logs, and audit evidence                                   |
| Soft delete policy    | Financially effective records are corrected, not deleted                                            |
| Sensitive data policy | Logs must not expose unnecessary PHI or sensitive payment details                                   |

## 14 Security Strategy

Security controls:

| Security Area           | Rule                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Authentication          | Existing IAM authentication is required for protected endpoints                                    |
| Session validation      | Existing session validation remains mandatory                                                      |
| Hospital isolation      | Existing hospital membership and tenant validation middleware must be used                         |
| RBAC                    | Billing permissions must be defined and enforced per workflow                                      |
| Permission checks       | Every protected route enforces granular permission                                                 |
| Sensitive data handling | Financial data, payment details, refunds, write-offs, and collection notes require least privilege |
| Audit protection        | Audit records are not user-editable                                                                |
| Segregation of duties   | Requester and approver must be distinguishable where approval policy requires                      |
| PHI minimization        | Financial APIs should not return unnecessary clinical detail                                       |

Recommended permission families:

- billing.masters.create/read/update/delete
- billing.catalog.create/read/update/approve
- billing.pfa.read
- billing.charge.create/read/update/verify/post/cancel
- billing.invoice.create/read/update/finalize/cancel
- billing.payment.create/read/void
- billing.receipt.create/read
- billing.refund.request/approve/process/read
- billing.correction.request/approve/apply/read
- billing.governance.create/approve/read
- billing.collection.create/update/read
- billing.audit.read

## 15 Testing Strategy

| Test Type                 | Scope                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------- |
| Unit tests                | Services, validators, mappers, utility logic, error mapping                         |
| Repository tests          | Hospital scoping, persistence behavior, optimistic locking, soft delete filtering   |
| Service tests             | Business rules, lifecycle transitions, transaction orchestration                    |
| API tests                 | HTTP routes, middleware order, validation, permissions, response format             |
| Integration tests         | End-to-end workflows across repositories, services, and APIs                        |
| Security tests            | Unauthorized, forbidden, cross-hospital access, audit protection                    |
| Regression tests          | Existing IAM, patients, doctors, appointments, lab, prescriptions remain unaffected |
| Concurrency tests         | Invoice finalization, payment posting, allocation, refund, correction, write-off    |
| Financial integrity tests | Balance snapshots, ledger entries, duplicate prevention, immutable records          |

Quality gates per sprint:

- Prisma generate passes
- Migration status passes
- Typecheck passes
- Lint passes
- Unit tests pass
- Integration tests pass
- Build passes
- Swagger updated
- Audit logging verified

## 16 Coding Standards

| Standard Area        | Rule                                                                      |
| -------------------- | ------------------------------------------------------------------------- |
| Naming conventions   | Use existing project naming conventions and billing domain terminology    |
| Folder conventions   | Follow approved billing folder structure                                  |
| File naming          | Use feature-name plus layer suffix pattern                                |
| Method naming        | Use clear command/query names matching business action                    |
| DTO naming           | Use RequestDto and ResponseDto suffixes where project convention requires |
| Repository naming    | Aggregate or entity name plus Repository                                  |
| Service naming       | Business workflow name plus Service                                       |
| Error naming         | Business concept plus Error suffix                                        |
| Logging standards    | Use Pino logger with correlation context                                  |
| Controller standards | Controllers remain thin and contain no business logic                     |
| Repository standards | Repositories contain persistence logic only                               |
| Service standards    | Services own business rules and transactions                              |
| TypeScript standards | Strict typing; no any; no placeholder code                                |
| Comments             | Comment only where financial workflow complexity needs explanation        |

## 17 Definition of Done

A feature is complete only when:

| DoD Item                   | Required |
| -------------------------- | -------- |
| Prisma Model completed     | Yes      |
| Migration completed        | Yes      |
| Repository completed       | Yes      |
| Services completed         | Yes      |
| APIs completed             | Yes      |
| Validation completed       | Yes      |
| Swagger completed          | Yes      |
| Unit Tests passed          | Yes      |
| Integration Tests passed   | Yes      |
| Security Tests passed      | Yes      |
| Audit Logging verified     | Yes      |
| Tenant Isolation verified  | Yes      |
| Permission checks verified | Yes      |
| Documentation updated      | Yes      |
| Build and lint passed      | Yes      |

## 18 Engineering Risks

| Risk ID      | Risk                                                 | Impact                                        | Mitigation                                                            |
| ------------ | ---------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| RISK-ENG-001 | Migration ordering errors                            | Schema deployment failure or broken relations | Implement migrations in strict sprint order and validate before merge |
| RISK-ENG-002 | Ledger and balance divergence                        | Financial inconsistency                       | Enforce ACID transactions and financial integrity tests               |
| RISK-ENG-003 | Duplicate financial document numbers                 | Audit and legal risk                          | Use approved number generation and uniqueness constraints             |
| RISK-ENG-004 | Cross-hospital data leakage                          | Critical security breach                      | Enforce middleware and repository hospital scoping                    |
| RISK-ENG-005 | Over-allocation or over-refund                       | Financial loss or accounting errors           | Service-level validation and transaction tests                        |
| RISK-ENG-006 | Incomplete audit evidence                            | Compliance and dispute risk                   | Enforce audit requirements in Definition of Done                      |
| RISK-ENG-007 | Concurrency conflicts                                | Duplicate posting/payment or stale updates    | Optimistic locking and concurrency tests                              |
| RISK-ENG-008 | Performance issues on ledger/invoice/payment history | Poor production usability                     | Index strategy and pagination from first implementation               |
| RISK-ENG-009 | Scope creep into insurance/corporate billing         | Schedule and architecture risk                | Defer future modules unless explicitly approved                       |
| RISK-ENG-010 | Sensitive data in logs                               | Security and privacy risk                     | Logging policy and audit sanitization review                          |

## 19 Implementation Readiness Checklist

| Area          | Readiness                                                            |
| ------------- | -------------------------------------------------------------------- |
| Prisma Schema | READY to begin Sprint 1                                              |
| Migration     | READY to derive from PDM                                             |
| Repositories  | READY to derive from entity catalog and relationship rules           |
| Services      | READY to derive from BPFA, FBR, DM-1, and transaction strategy       |
| REST APIs     | READY after sprint-specific API contracts                            |
| Validation    | READY to derive from business constraints                            |
| Swagger       | READY to document per sprint                                         |
| Testing       | READY to implement per testing strategy                              |
| Deployment    | READY after migrations, CI, security, and smoke validation           |
| Audit         | READY to implement from audit strategy                               |
| Security      | READY to implement using existing IAM, tenant, and RBAC architecture |

## 20 Next Approved Activity

The next approved activity is:

Sprint 1 - Generate Production-Ready Prisma Schema

Sprint 1 must:

- Derive schema from PDM v1.0
- Preserve all frozen architecture decisions
- Avoid business redesign
- Avoid API implementation
- Avoid frontend implementation
- Validate schema generation and migration readiness

## Engineering Baseline Certification

FINANCIAL_IMPLEMENTATION_BLUEPRINT_v1.0 is the official engineering execution baseline for the Billing & Patient Financial Account module.

Status: ENGINEERING BASELINE.

This document officially closes the Architecture Phase and authorizes Sprint 1: Generate Production-Ready Prisma Schema.
