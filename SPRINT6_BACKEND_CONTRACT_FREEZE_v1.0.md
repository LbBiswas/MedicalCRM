# Sprint 6 Backend Contract Freeze v1.0

## 1. Executive Summary

This document records the official Sprint 6 Backend Contract Freeze.

The purpose of this freeze is to establish the logical backend contract governance baseline for Sprint 6 before downstream Prisma, contract, implementation, testing, QA, and release activities.

This freeze is governed by:

- Sprint 6 Architecture Freeze
- Sprint 6 Database Freeze
- Sprint 6 Backend Contract Planning
- Sprint 6 Backend Contract Review
- Sprint 6 Backend Contract Alignment

Backend Contract Alignment resolved all approved review findings. The backend contract governance baseline is now frozen.

This document does not generate APIs, endpoints, controllers, services, repositories, DTOs, request models, response models, validators, Swagger/OpenAPI, routes, Prisma schema, SQL, migrations, or implementation code.

Implementation is not authorized by this freeze.

Final governance decision:

🟢 BACKEND CONTRACT FROZEN

## 2. Backend Contract Baseline

The approved logical backend contract scope is frozen for the following modules:

- Payment
- Allocation
- Receipt
- Refund
- Ledger

### Payment

Ownership:

Payment owns received money, payment method/reference semantics, payer context, payment lifecycle, available value, and payment traceability.

Responsibilities:

- create payment
- preserve PFA and hospital traceability
- maintain payment financial meaning
- collaborate with invoice, settlement, allocation, receipt, refund, ledger, audit, and logging without owning those domains

Command ownership:

- Create Payment is owned by Payment Service.

Query ownership:

- Payment Details
- Payment History
- Payment Search
- Payment Available Balance

Audit ownership:

Payment commands must record actor, hospital, PFA, payment identity, amount, method, source request context, and financial traceability where supported.

Authorization expectations:

Payment operations require authenticated actor context, hospital scope, and payment-authorized financial authority.

### Allocation

Ownership:

Allocation owns application of completed payment value to invoice obligations.

Responsibilities:

- apply payment value to invoice outstanding
- protect available payment balance
- protect invoice outstanding balance
- preserve allocation history
- collaborate with payment, invoice, settlement, invoice payment lifecycle, ledger, audit, and logging

Command ownership:

- Allocate Payment is owned by Allocation Service.

Query ownership:

- Allocation Details
- Allocation History
- Payment Allocation History
- Invoice Allocation History

Audit ownership:

Allocation commands must record actor, hospital, PFA, payment identity, invoice identity, allocation identity, allocation amount, and source request context where supported.

Authorization expectations:

Allocation operations require authenticated actor context, hospital scope, and allocation-authorized financial authority.

### Receipt

Ownership:

Receipt owns immutable proof of payment and governed reprint/copy behavior.

Responsibilities:

- issue original receipt
- preserve original receipt immutability
- manage receipt reprint/copy behavior
- expose payment proof without owning payment lifecycle

Command ownership:

- Generate Receipt is owned by Receipt Service.
- Reprint Receipt is owned by Receipt Service.

Query ownership:

- Receipt Details
- Receipt Search
- Receipt Lookup
- Receipt Reprint History where governed

Audit ownership:

Receipt commands must record actor, hospital, PFA, payment identity, receipt identity, reprint context, and source request context where supported.

Authorization expectations:

Receipt operations require authenticated actor context, hospital scope, and receipt-authorized financial authority.

### Refund

Ownership:

Refund owns compensating financial events, refund eligibility, refund amount, refund reason, and refund lifecycle.

Responsibilities:

- process eligible refunds
- preserve original payment history
- preserve receipt immutability
- coordinate settlement and invoice payment lifecycle impact without owning those domains
- preserve refund auditability

Command ownership:

- Process Refund is owned by Refund Service.

Query ownership:

- Refund Details
- Refund History
- Payment Refund History
- PFA Refund History

Audit ownership:

Refund approval and processing actions must record actor, hospital, PFA, original payment identity, refund identity, refund amount, refund reason, and source request context where supported.

Authorization expectations:

Refund operations require authenticated actor context, hospital scope, refund-authorized authority, and separate approval governance where applicable.

### Ledger

Ownership:

Ledger owns immutable financial event history and source-event traceability.

Responsibilities:

- record approved financial facts
- preserve source-event traceability
- prevent duplicate logical ledger facts
- support audit, reconciliation, and financial history
- avoid source-module business decisions

Command ownership:

- Record Ledger Event is internal-only and source-command governed.

Query ownership:

- Ledger History
- Ledger Event Details
- PFA Ledger History
- Source Event Ledger Lookup

Audit ownership:

Ledger records must preserve actor where applicable, hospital, PFA, source financial event, ledger event identity, and command context.

Authorization expectations:

Ledger read access requires authenticated actor context, hospital scope, and finance/audit authority. Ledger write behavior is internal-only and cannot be exposed as a public financial write operation.

## 3. Backend Contract Governance Invariants

The following backend contract governance invariants are frozen:

1. Domain ownership never overlaps.
2. One command has one transaction owner.
3. Financial commands preserve financial invariants.
4. Duplicate retries never duplicate financial effects.
5. Ledger writes are internal-only.
6. Ledger records approved source financial facts only.
7. Refund approval governance remains preserved.
8. Refund processing remains separately governed where applicable.
9. Hospital isolation is mandatory.
10. Backend contracts preserve Architecture Freeze.
11. Backend contracts preserve Database Freeze.
12. Backend contracts preserve DDD boundaries.
13. Response contracts never expose unauthorized financial information.
14. Validation must preserve financial integrity.
15. Authorization must preserve least privilege.
16. Auditability is mandatory.
17. Traceability is mandatory.
18. Deferred scope remains outside Sprint 6.
19. Settlement never owns Payment, Allocation, Receipt, Refund, Ledger, PFA, or Invoice lifecycle.
20. Repositories remain persistence-only.
21. Original receipts remain immutable.
22. Ledger facts remain immutable.
23. Refunds remain compensating financial events.
24. Corrections require governed financial events.
25. Internal system commands must preserve hospital, source-command, and traceability context.

Any downstream activity that violates these invariants must stop and raise a formal governance exception.

## 4. Command Ownership Freeze

| Command             | Owner                            | Transaction Owner                       | Financial Responsibility                                                                                                     | Audit Responsibility                                                                                                        |
| ------------------- | -------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Create Payment      | Payment Service                  | Payment Service                         | Capture received money, preserve payment availability, PFA traceability, and hospital scope.                                 | Record actor, hospital, PFA, payment, amount, method, and command traceability.                                             |
| Allocate Payment    | Allocation Service               | Allocation Service                      | Apply completed payment value to invoice without exceeding payment availability or invoice outstanding.                      | Record actor, hospital, PFA, payment, invoice, allocation, amount, and command traceability.                                |
| Generate Receipt    | Receipt Service                  | Receipt Service                         | Issue immutable original proof of completed payment without changing money value unless governed as auditable ledger fact.   | Record actor, hospital, PFA, payment, receipt, and issuance context.                                                        |
| Reprint Receipt     | Receipt Service                  | Receipt Service                         | Produce governed receipt copy without mutating original receipt or moving money.                                             | Record actor, hospital, receipt, reprint context, and command traceability.                                                 |
| Process Refund      | Refund Service                   | Refund Service                          | Execute compensating financial event without exceeding refundable value and while preserving settlement/invoice consistency. | Record actor, hospital, PFA, original payment, refund, amount, reason, approval where applicable, and command traceability. |
| Record Ledger Event | Ledger Service with source owner | Source-owning financial command service | Record one immutable ledger fact for one approved source financial event.                                                    | Preserve source event, actor where available, hospital, PFA, ledger event, and command context.                             |

No command may have more than one transaction owner.

## 5. Resource Ownership Freeze

| Resource            | Ownership         | Lifecycle                                                                | Access Philosophy                                                                                   | Coupling Restrictions                                                                                          |
| ------------------- | ----------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Payment Resource    | Payment domain    | Controlled by Payment lifecycle.                                         | Authenticated, hospital-scoped, payment-authorized access.                                          | Must not own allocation, receipt, refund, invoice, settlement, or ledger lifecycle.                            |
| Allocation Resource | Allocation domain | Controlled by Allocation lifecycle.                                      | Authenticated, hospital-scoped, allocation-authorized access.                                       | Must not own payment creation, refund eligibility, receipt issuance, or invoice creation.                      |
| Receipt Resource    | Receipt domain    | Original receipt immutable; reprint/copy governed.                       | Authenticated, hospital-scoped, receipt-authorized access.                                          | Must not own payment lifecycle, allocation math, refund behavior, or ledger decisions.                         |
| Refund Resource     | Refund domain     | Controlled by Refund lifecycle and approval governance where applicable. | Authenticated, hospital-scoped, refund-authorized access with approval separation where applicable. | Must not own allocation lifecycle, receipt mutation, payment mutation, invoice ownership, or ledger decisions. |
| Ledger Resource     | Ledger domain     | Immutable once posted.                                                   | Read access limited to finance/audit authority; write behavior internal-only.                       | Must not expose public write operations or own source-module business decisions.                               |

Resources must remain domain-owned and must not become overloaded cross-domain APIs.

## 6. Validation & Authorization Freeze

### Validation Freeze

The following validation categories are frozen:

- Business Validation
- Financial Validation
- Ownership Validation
- Hospital Validation
- Lifecycle Validation
- Reference Validation
- Duplicate Protection
- Retry Safety
- Concurrency Protection

Validation rules:

- validation must preserve financial integrity
- validation must prevent cross-hospital operations
- validation must prevent duplicate financial effects
- validation must protect immutable records
- validation must protect lifecycle boundaries
- validation must preserve source-event traceability

### Authorization Freeze

The following authorization principles are frozen:

- Hospital Scope is mandatory.
- Least Privilege is mandatory.
- Internal System Commands must remain governed and traceable.
- Refund Approval Separation must be preserved where applicable.
- Ledger Internal-Only Write behavior is mandatory.
- Financial Authority is required for all financial write operations.
- Ledger read access requires finance/audit authority.
- No authorization path may bypass financial invariants.
- No operation may leak cross-hospital financial information.

## 7. Error & Response Governance Freeze

### Error Philosophy

The following error governance principles are frozen:

- errors must be consistent across modules
- financial integrity errors must be distinguishable
- information disclosure must be prevented
- immutable record violations must be protected
- duplicate request errors must support safe retry behavior
- hospital isolation violations must not disclose protected financial records
- concurrency conflicts must be reported distinctly from generic validation
- source-event violations must preserve traceability without exposing unauthorized details

Approved logical error categories:

- Validation Error
- Business Rule Violation
- Unauthorized
- Forbidden
- Conflict
- Duplicate Request
- Not Found
- Financial Integrity Violation
- Hospital Isolation Violation
- Concurrency Conflict
- Immutable Record Violation
- Lifecycle Violation
- Source Event Violation

### Response Philosophy

The following response governance principles are frozen:

- consistency across Sprint 6 financial modules
- traceability
- correlation support where platform-supported
- request context support where platform-supported
- pagination metadata for list/search/history responses
- filtering and sorting metadata where applicable
- version readiness
- audit references only where approved
- no persistence implementation leakage
- no unauthorized financial information exposure
- ledger responses preserve immutable source-event traceability
- receipt responses preserve original receipt immutability semantics

## 8. Audit & Observability Freeze

The following audit and observability expectations are frozen:

- Actor Traceability
- Hospital Traceability
- PFA Traceability
- Correlation ID where available
- Request ID where available
- Financial Event Traceability
- Source Command Traceability
- Structured Logging
- Monitoring
- Financial Audit

Material financial actions requiring audit coverage:

- payment creation
- payment allocation
- original receipt issuance
- receipt reprint
- refund approval where applicable
- refund processing
- ledger event posting
- invoice payment lifecycle update where financially material

Observability must not change business behavior, transaction ownership, authorization, validation, or financial state.

## 9. Governance Compliance Certification

| Governance Area            | Certification     |
| -------------------------- | ----------------- |
| Architecture Freeze        | Compliant         |
| Database Freeze            | Compliant         |
| Backend Contract Planning  | Compliant         |
| Backend Contract Review    | Findings resolved |
| Backend Contract Alignment | Compliant         |
| Domain Ownership           | Compliant         |
| DDD                        | Compliant         |
| Financial Invariants       | Compliant         |
| Transaction Ownership      | Compliant         |
| Multi-Tenant Isolation     | Compliant         |
| Settlement Guardrails      | Compliant         |
| Ledger Guardrails          | Compliant         |
| Deferred Scope             | Compliant         |

No governance conflict remains.

## 10. Deferred Scope Register

The following deferred items remain outside Sprint 6:

- Insurance Billing
- Payment Gateway
- Online Payments
- Installments
- Credit Notes
- Debit Notes
- Financial Adjustments
- Write-offs
- Reporting
- Analytics
- External Reconciliation
- Cashier Closing

These items must not influence Sprint 6 implementation except through approved future-safe extensibility principles. They are not authorized for Sprint 6 backend contracts or implementation.

## 11. Freeze Certification

| Field                     | Value                                 |
| ------------------------- | ------------------------------------- |
| Backend Contract Version  | Sprint 6 Backend Contract Freeze v1.0 |
| Sprint                    | Sprint 6                              |
| Status                    | Frozen                                |
| Governance Phase          | Backend Contract Freeze               |
| Architecture Baseline     | Sprint 6 Architecture Freeze          |
| Database Baseline         | Sprint 6 Database Freeze              |
| Backend Contract Baseline | Sprint 6 Backend Contract Freeze      |
| Change Control            | Mandatory                             |
| Implementation Authorized | No                                    |
| Next Phase                | Prisma Design Planning                |

## 12. Final Governance Decision

🟢 BACKEND CONTRACT FROZEN

Sprint 6 Backend Contract governance baseline is officially frozen.

The backend contract baseline complies with the frozen Architecture and Database baselines, preserves DDD ownership, protects financial invariants, enforces hospital isolation, and resolves all approved Backend Contract Review findings.

No APIs, endpoints, controllers, services, repositories, DTOs, request/response models, validators, Swagger/OpenAPI, routes, Prisma schema, SQL, migrations, or implementation work is authorized by this freeze.
