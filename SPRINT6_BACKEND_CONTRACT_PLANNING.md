# Sprint 6 Backend Contract Planning

## 1. Executive Summary

This document records Sprint 6 Backend Contract Planning.

The purpose of this phase is to define the logical backend contract architecture for Sprint 6. It defines what the backend must expose at the contract level for:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger

This planning is governed by the official frozen baselines:

- Sprint 6 Architecture Freeze
- Sprint 6 Database Freeze
- Domain Ownership Freeze
- Aggregate Boundary Freeze
- Command Ownership Freeze
- Financial Invariants
- Hospital Isolation Rules

This document does not generate APIs, routes, controllers, services, repositories, DTOs, validators, Swagger/OpenAPI, Prisma schema, SQL, migrations, or implementation code.

Final recommendation:

🟢 READY FOR BACKEND CONTRACT REVIEW

## 2. Backend Module Planning

### Payment

Purpose:

Payment captures received money against a Patient Financial Account and approved billing context.

Responsibilities:

- own payment creation
- own received amount and method semantics
- own payment lifecycle
- own available payment value
- preserve PFA and hospital traceability
- collaborate with allocation, receipt, refund, settlement, invoice, and ledger domains without owning them

Commands:

- Create Payment

Queries:

- Payment Details
- Payment History
- Payment Search
- Payment Available Balance

Dependencies:

- Patient Financial Account
- Invoice where linked
- Settlement
- Ledger
- Audit and logging
- IAM/RBAC

Events:

- Payment Created
- Payment Completed
- Payment Failed
- Payment Cancelled where governed
- Payment Available Balance Changed where governed

Authorization:

Payment operations require authenticated actor context, hospital context, and approved billing/payment authority.

Validation Scope:

- PFA ownership
- hospital ownership
- amount validity
- payment method validity
- lifecycle eligibility
- duplicate request protection
- invoice payable validation where linked

Audit Scope:

- actor
- hospital
- PFA
- payment identity
- amount
- method
- source request context
- financial traceability

### Allocation

Purpose:

Allocation applies completed payment value to invoice obligations.

Responsibilities:

- own payment-to-invoice application
- protect available payment balance
- protect invoice outstanding balance
- preserve allocation history
- support invoice payment lifecycle impact through governed collaboration

Commands:

- Allocate Payment

Queries:

- Allocation Details
- Allocation History
- Payment Allocation History
- Invoice Allocation History

Dependencies:

- Payment
- Invoice
- Settlement
- Ledger
- Audit and logging

Events:

- Allocation Created
- Allocation Applied
- Allocation Reversed where governed

Authorization:

Allocation operations require authenticated actor context, hospital context, and approved billing allocation authority.

Validation Scope:

- completed payment eligibility
- payment available value
- invoice payable eligibility
- same-PFA ownership
- same-hospital ownership
- positive allocation amount
- duplicate allocation protection
- lifecycle eligibility

Audit Scope:

- actor
- hospital
- PFA
- payment identity
- invoice identity
- allocation identity
- allocation amount
- source request context

### Receipt

Purpose:

Receipt provides immutable proof of payment and governed reprint/copy behavior.

Responsibilities:

- own original receipt issuance
- own receipt identity
- own reprint/copy behavior
- preserve original receipt immutability
- expose payment proof without owning payment lifecycle

Commands:

- Generate Receipt
- Reprint Receipt

Queries:

- Receipt Details
- Receipt Search
- Receipt Lookup
- Receipt Reprint History where governed

Dependencies:

- Payment
- Allocation context where required
- Audit and logging
- Ledger where receipt event is governed as financial/auditable trace

Events:

- Receipt Issued
- Receipt Reprinted

Authorization:

Receipt operations require authenticated actor context, hospital context, and approved receipt authority.

Validation Scope:

- completed payment eligibility
- duplicate original receipt protection
- receipt immutability
- same-hospital ownership
- reprint eligibility

Audit Scope:

- actor
- hospital
- PFA
- payment identity
- receipt identity
- reprint context
- source request context

### Refund

Purpose:

Refund records compensating return of eligible payment value.

Responsibilities:

- own refund eligibility
- own refund reason
- own refund amount
- own refund lifecycle
- preserve original payment history
- preserve receipt immutability
- coordinate settlement and invoice payment lifecycle impact without owning those domains

Commands:

- Process Refund

Queries:

- Refund Details
- Refund History
- Payment Refund History
- PFA Refund History

Dependencies:

- Payment
- Allocation context where required
- Settlement
- Invoice Payment Lifecycle
- Ledger
- Audit and logging

Events:

- Refund Requested where governed
- Refund Approved where governed
- Refund Processed
- Refund Rejected where governed
- Refund Cancelled where governed

Authorization:

Refund operations require authenticated actor context, hospital context, and approved refund authority. Approval authority may be governed separately from processing authority.

Validation Scope:

- refundable payment eligibility
- refundable amount
- refund reason
- lifecycle eligibility
- same-PFA ownership
- same-hospital ownership
- duplicate refund protection
- allocation impact traceability where applicable

Audit Scope:

- actor
- hospital
- PFA
- original payment identity
- refund identity
- refund amount
- refund reason
- source request context

### Ledger

Purpose:

Ledger records immutable financial facts tied to source financial events.

Responsibilities:

- own immutable financial event history
- preserve source-event traceability
- prevent duplicate logical ledger facts
- support financial audit and reconciliation
- avoid source-module business decisions

Commands:

- Record Ledger Event

Queries:

- Ledger History
- Ledger Event Details
- PFA Ledger History
- Source Event Ledger Lookup

Dependencies:

- source-owning financial command services
- PFA
- hospital context
- audit and logging

Events:

- Ledger Event Posted

Authorization:

Ledger read access requires authenticated actor context, hospital context, and approved finance/audit authority. Ledger write behavior is internal to source financial command workflows.

Validation Scope:

- source event identity
- source module ownership
- hospital ownership
- PFA traceability
- duplicate source-event protection
- immutability

Audit Scope:

- actor where applicable
- hospital
- PFA
- source financial event
- ledger event identity
- command context

## 3. API Resource Planning

No endpoints are defined in this phase. Logical resources are planned only.

### Payment Resource

Purpose:

Expose payment search, payment details, payment creation, and payment financial status at the contract level.

Ownership:

Owned by Payment domain.

Lifecycle:

Payment lifecycle is controlled by Payment Service and governed financial rules.

Access Rules:

Requires authenticated, hospital-scoped, payment-authorized access.

### Allocation Resource

Purpose:

Expose allocation creation and allocation history for payment-to-invoice application.

Ownership:

Owned by Allocation domain.

Lifecycle:

Allocation lifecycle is controlled by Allocation Service.

Access Rules:

Requires authenticated, hospital-scoped, allocation-authorized access.

### Receipt Resource

Purpose:

Expose receipt search, receipt detail, receipt generation, and receipt reprint behavior.

Ownership:

Owned by Receipt domain.

Lifecycle:

Original receipts are immutable. Reprint/copy behavior is governed by Receipt Service.

Access Rules:

Requires authenticated, hospital-scoped, receipt-authorized access.

### Refund Resource

Purpose:

Expose refund processing and refund history for eligible payment compensation.

Ownership:

Owned by Refund domain.

Lifecycle:

Refund lifecycle is controlled by Refund Service.

Access Rules:

Requires authenticated, hospital-scoped, refund-authorized access. Approval authority may require elevated governance.

### Ledger Resource

Purpose:

Expose immutable financial event history and source-event traceability.

Ownership:

Owned by Ledger domain.

Lifecycle:

Ledger events are immutable once posted.

Access Rules:

Ledger write behavior is internal to source commands. Ledger read access requires authenticated, hospital-scoped finance/audit authority.

## 4. Command Planning

| Command             | Owner                            | Purpose                                              | Transaction Owner             | Preconditions                                                                                 | Postconditions                                                                         | Financial Impact                                                                       | Audit Requirement | Idempotency Expectation                                                             |
| ------------------- | -------------------------------- | ---------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------- |
| Create Payment      | Payment Service                  | Capture received money.                              | Payment Service               | Active PFA, valid hospital context, valid amount, valid method, payable context where linked. | Payment recorded and available for allocation or governed next action.                 | Increases received payment value and available amount.                                 | Required.         | Duplicate retries must not create duplicate payments.                               |
| Allocate Payment    | Allocation Service               | Apply completed payment value to invoice.            | Allocation Service            | Completed payment, available amount, payable invoice, same PFA, same hospital.                | Allocation recorded; payment availability and invoice payment state remain consistent. | Reduces available payment value and invoice outstanding.                               | Required.         | Duplicate retries must not consume value twice.                                     |
| Generate Receipt    | Receipt Service                  | Issue original proof of payment.                     | Receipt Service               | Completed payment and no duplicate original receipt.                                          | Immutable original receipt issued.                                                     | Does not change money value unless receipt event is governed as auditable ledger fact. | Required.         | Duplicate retries must not create duplicate original receipts.                      |
| Reprint Receipt     | Receipt Service                  | Produce governed receipt copy/reissue.               | Receipt Service               | Existing receipt, same hospital, reprint eligibility.                                         | Receipt copy/reprint trace recorded without original mutation.                         | No money movement.                                                                     | Required.         | Duplicate retries must not mutate original receipt or create ungoverned duplicates. |
| Process Refund      | Refund Service                   | Return eligible payment value as compensating event. | Refund Service                | Eligible original payment, refundable amount, reason, same PFA, same hospital.                | Refund recorded; settlement and invoice payment lifecycle remain consistent.           | Reduces refundable value and may impact invoice outstanding interpretation.            | Required.         | Duplicate retries must not refund value twice.                                      |
| Record Ledger Event | Ledger Service with source owner | Record immutable financial fact.                     | Source-owning command service | Valid source event, source owner, hospital and PFA traceability.                              | Ledger fact posted once.                                                               | Records financial event; does not decide business state.                               | Required.         | One source financial event maps to one logical ledger fact.                         |

## 5. Query Planning

| Query               | Purpose                                                                                   | Authorization                        | Filters                                                           | Sorting                                 | Pagination                  | Hospital Scope |
| ------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------- | --------------------------------------- | --------------------------- | -------------- |
| Payment Details     | Retrieve payment identity, lifecycle, traceability, available value, and related context. | Payment read authority.              | Payment identity, PFA, hospital.                                  | Not required for detail.                | Not required for detail.    | Mandatory.     |
| Payment History     | Review payment activity for PFA, patient, invoice, or hospital context.                   | Payment search/read authority.       | PFA, patient, invoice, status, method, date range, reference.     | Date, status, reference where governed. | Required.                   | Mandatory.     |
| Outstanding Balance | Interpret current payable/outstanding state.                                              | Billing/finance read authority.      | PFA, invoice, patient, hospital.                                  | Not required for detail summary.        | Optional for list contexts. | Mandatory.     |
| Receipt Lookup      | Retrieve receipt proof and reprint/copy context.                                          | Receipt read authority.              | Receipt identity, payment, PFA, date range, status.               | Date, receipt number where governed.    | Required for search.        | Mandatory.     |
| Refund History      | Review refund activity for payment, PFA, invoice context, or hospital.                    | Refund read authority.               | Payment, PFA, status, date range, reason category where governed. | Date, status.                           | Required.                   | Mandatory.     |
| Ledger History      | Review immutable financial event history.                                                 | Ledger/finance/audit read authority. | PFA, source event, event type, date range, hospital.              | Posted time, event type.                | Required.                   | Mandatory.     |

## 6. Validation Planning

Validation categories are logical and contract-level only.

Business Validation:

- verifies command eligibility and lifecycle state
- verifies command is allowed by source module

Financial Validation:

- verifies positive values
- verifies available payment amount
- verifies invoice outstanding amount
- verifies refundable amount
- prevents money duplication or disappearance

Ownership Validation:

- verifies source records belong to the same domain context
- prevents cross-aggregate ownership drift

Hospital Validation:

- verifies all source and target records belong to the authorized hospital
- prevents cross-hospital financial operations

Lifecycle Validation:

- verifies payment, allocation, receipt, refund, invoice, and ledger lifecycle eligibility

Reference Validation:

- verifies PFA, invoice, payment, allocation, receipt, refund, and source-event references

Duplicate Protection:

- prevents duplicate payment creation
- prevents duplicate allocation
- prevents duplicate original receipt
- prevents duplicate refund processing
- prevents duplicate ledger facts

No field-level validators are defined in this planning phase.

## 7. Authorization Planning

RBAC planning must reuse the existing IAM/RBAC framework.

Role-level expectations:

- Billing Operator may perform governed payment and receipt workflows where authorized.
- Cashier may create payments, allocate payments, generate receipts, and reprint receipts where authorized.
- Finance Supervisor may perform or approve refund workflows where governed.
- Finance/Audit user may read ledger history where authorized.
- System/Internal source-command context may record ledger events only through approved source workflows.

Authorization rules:

- every operation requires authenticated actor context unless explicitly internal system context is governed
- every operation requires hospital context
- every operation must enforce hospital isolation
- write operations require module-specific authority
- ledger write behavior must not be exposed as an uncontrolled public financial command
- no role may bypass financial invariants

No database permissions or concrete permission constants are defined in this planning phase.

## 8. Error Contract Planning

Standard error categories are planned as follows:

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

Error contract principles:

- errors must be consistent across financial modules
- errors must not expose unauthorized financial data
- financial integrity errors must be distinguishable from generic validation errors
- duplicate request errors must support safe operator retry behavior
- hospital isolation violations must not leak cross-hospital record details
- immutable record violations must clearly indicate that historical facts cannot be rewritten

No HTTP status codes are defined in this planning phase.

## 9. Response Contract Planning

Response philosophy:

- responses must be consistent across Sprint 6 financial modules
- responses must preserve traceability
- responses should include correlation/request context where existing platform conventions support it
- list responses must support pagination metadata where applicable
- search responses must support governed filtering and sorting metadata where applicable
- financial responses must expose only approved domain facts
- response contracts must avoid leaking implementation persistence details
- response contracts must be versioning-ready
- audit references may be exposed only where approved by contract review
- ledger responses must preserve immutable source-event traceability
- receipt responses must preserve original receipt immutability and avoid implying mutation after issue

No JSON examples are defined in this planning phase.

## 10. Audit & Observability Planning

Audit and observability must reuse Sprint 5 infrastructure.

Expected traceability:

- actor
- hospital
- PFA
- source command
- source financial event
- correlation ID where available
- request ID where available
- payment identity where relevant
- allocation identity where relevant
- receipt identity where relevant
- refund identity where relevant
- ledger event identity where relevant

Audit events should exist for material financial actions:

- payment creation
- payment allocation
- original receipt issuance
- receipt reprint
- refund processing
- ledger event posting
- invoice payment lifecycle update where financially material

Logging and monitoring expectations:

- structured logs for command execution
- failure logs for financial integrity violations
- duplicate request visibility
- hospital isolation violation visibility without PHI leakage
- transaction failure visibility
- correlation between source command and ledger fact

Observability must not change business behavior or transaction ownership.

## 11. Governance Compliance

| Governance Area                   | Compliance Result |
| --------------------------------- | ----------------- |
| Architecture Freeze               | Aligned           |
| Database Freeze                   | Aligned           |
| Domain Ownership                  | Aligned           |
| DDD                               | Aligned           |
| Financial Invariants              | Aligned           |
| Multi-Tenant Isolation            | Aligned           |
| Transaction Ownership             | Aligned           |
| Repository Persistence-Only Rule  | Aligned           |
| Ledger Immutability               | Aligned           |
| Receipt Immutability              | Aligned           |
| Settlement Coordination-Only Rule | Aligned           |
| Deferred Scope                    | Aligned           |

No conflict was identified.

## 12. Risks

| Risk                                  | Classification | Impact                                                    | Recommendation                                                            |
| ------------------------------------- | -------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Ownership drift in backend contracts  | Medium         | APIs could expose workflows that bypass domain owners.    | Contract review must map every command to the frozen owner.               |
| API coupling across modules           | Medium         | Overloaded resources could blur module boundaries.        | Keep logical resources aligned to domain ownership.                       |
| Duplicate requests                    | High           | Retried commands could duplicate financial effects.       | Contract review must require idempotency expectations per command.        |
| Hidden business logic in repositories | Medium         | Persistence layer could violate DDD boundaries.           | Repository contracts must remain persistence-only.                        |
| Unauthorized financial operations     | High           | Financial commands could bypass RBAC or hospital context. | Authorization review must validate actor, hospital, and module authority. |
| Overloaded Ledger resource            | Medium         | Ledger could become a command decision owner.             | Ledger writes must remain source-command governed.                        |
| Future versioning pressure            | Low            | Deferred future modules may pressure current contracts.   | Keep deferred scope out of Sprint 6 contracts.                            |
| Refund allocation ambiguity           | Medium         | Refunds could create invoice/payment inconsistency.       | Contract review must clarify refund impact semantics.                     |

## 13. Readiness Assessment

| Area                   | Readiness | Assessment                                                                                                                 |
| ---------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- |
| Contract Completeness  | Ready     | All required modules, commands, queries, validation, authorization, errors, responses, and audit expectations are planned. |
| Architecture Alignment | Ready     | Planning follows the frozen architecture.                                                                                  |
| Database Alignment     | Ready     | Planning follows the frozen database baseline.                                                                             |
| Financial Integrity    | Ready     | Core invariants are represented in command and validation planning.                                                        |
| Authorization          | Ready     | RBAC expectations are defined at governance level.                                                                         |
| Validation             | Ready     | Logical validation categories are complete for contract review.                                                            |
| Auditability           | Ready     | Audit and observability expectations are defined.                                                                          |
| Scalability            | Ready     | Query, pagination, sorting, and resource separation are planned.                                                           |
| Maintainability        | Ready     | Domain ownership and resource boundaries are clear.                                                                        |
| Future Extensibility   | Ready     | Future modules remain deferred while preserving extension readiness.                                                       |

## 14. Final Recommendation

🟢 READY FOR BACKEND CONTRACT REVIEW

Sprint 6 Backend Contract Planning is complete and aligned with the frozen Architecture and Database baselines.

Recommended next activity:

SPRINT6_BACKEND_CONTRACT_REVIEW_v1.0

This document does not authorize APIs, controllers, services, routes, Swagger, DTOs, Prisma, SQL, migrations, repositories, or implementation.
