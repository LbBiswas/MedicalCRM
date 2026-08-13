# Sprint 6 Database Planning

## 1. Executive Summary

This document records Sprint 6 Database Planning for the frozen Sprint 6 architecture.

Sprint 6 database planning supports:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding Settlement
- Invoice Payment Lifecycle

This is planning only. It does not define SQL, Prisma schema, migrations, DTOs, APIs, repositories, or implementation code.

The database planning direction is compatible with the frozen architecture and the existing Sprint 5 billing foundation. Existing patient, PFA, charge sheet, invoice, hospital, user, role, permission, and audit foundations are reused. Sprint 6 database work must preserve domain ownership, hospital isolation, financial traceability, immutable ledger/receipt behavior, and command-owned transaction boundaries.

Final recommendation:

🟢 READY FOR DATABASE REVIEW

## 2. Database Architecture

Sprint 6 database architecture must follow a domain-owned financial record model.

Database philosophy:

- Each financial domain owns its persistence boundary.
- Persistence structures support financial facts but do not own business decisions.
- Source modules remain responsible for their own lifecycle.
- Financial history is preserved through immutable records.
- Every material financial movement remains traceable to hospital, PFA, source event, actor context where available, and time.
- Database structures support transaction consistency without creating cross-module ownership drift.

Aggregate ownership remains aligned with the frozen architecture:

- PFA anchors patient financial identity.
- Invoice anchors payable obligations.
- Payment anchors received money.
- Allocation anchors application of payment value to invoice obligations.
- Receipt anchors proof of payment.
- Refund anchors compensating return of eligible payment value.
- Ledger anchors immutable financial event history.
- Settlement interprets balances and does not become a persistence owner for source-module lifecycle.

Transactional consistency must be command-owned. The database model must support all-or-nothing execution for each financial command without requiring repositories to contain business logic.

Financial traceability must be preserved across the complete revenue cycle:

Patient -> PFA -> Charge Sheet -> Invoice -> Payment -> Allocation -> Receipt -> Refund -> Ledger

## 3. Sprint 5 Table Reuse

The following existing Sprint 5 tables or table families are reused as the baseline. This planning does not redesign Sprint 5.

| Existing Table / Domain         | Planning Classification | Database Planning Position                                                                                                            |
| ------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Patients                        | No Change               | Reused as patient identity and clinical registration source.                                                                          |
| Patient Financial Account       | Reuse                   | Reused as the financial account anchor for Sprint 6 payment and ledger activity.                                                      |
| Charge Sheets                   | No Change               | Reused as the posted charge source feeding invoice creation.                                                                          |
| Invoices                        | Extend                  | Reused as payable obligation; Sprint 6 planning may require governed payment lifecycle support without redesigning invoice ownership. |
| Hospitals                       | No Change               | Reused as hospital ownership and isolation boundary.                                                                                  |
| Users                           | No Change               | Reused for actor traceability and audit context.                                                                                      |
| Audit / Activity Infrastructure | Reuse                   | Reused for traceability, actor context, request correlation, and financial audit trail where available.                               |
| Roles                           | No Change               | Reused for existing IAM/RBAC model.                                                                                                   |
| Permissions                     | No Change               | Reused for existing permission governance; no permission design occurs in database planning.                                          |

Existing Sprint 6-related physical billing models may already be present in the current schema. This planning does not certify implementation completeness or schema correctness. It records the logical database architecture that later database review must validate.

## 4. Sprint 6 Database Modules

### Payments

Purpose: Persist received money against a PFA and approved payment context.

Ownership: Payment domain owns payment identity, amount, method, reference, payer context, available value, and payment status.

Relationship with existing modules: Payment relates to PFA and may relate to invoice context, allocation, receipt, refund, and ledger events.

### Payment Allocation

Purpose: Persist application of payment value to invoice obligations.

Ownership: Allocation domain owns allocation identity, allocation amount, target invoice relationship, and allocation lifecycle.

Relationship with existing modules: Allocation connects completed payments to payable invoices and contributes to settlement, invoice payment lifecycle, and ledger traceability.

### Receipts

Purpose: Persist proof of payment and reprint/copy history.

Ownership: Receipt domain owns issued receipt records, receipt immutability, receipt identity, and reprint/copy behavior.

Relationship with existing modules: Receipt relates to payment and may expose allocation context for operator understanding without owning allocation rules.

### Refunds

Purpose: Persist compensating return of eligible payment value.

Ownership: Refund domain owns refund eligibility outcome, refund reason, refund amount, refund lifecycle, and refund status.

Relationship with existing modules: Refund relates to original payment and may affect allocation interpretation, settlement, invoice lifecycle, and ledger traceability.

### Ledger

Purpose: Persist immutable financial event history.

Ownership: Ledger domain owns posted financial facts and source-event traceability.

Relationship with existing modules: Ledger records events generated by Payment, Allocation, Receipt where governed, Refund, Invoice lifecycle, and other approved financial sources.

## 5. Aggregate Boundaries

| Aggregate                 | Aggregate Root | Child Entities                                                             | Ownership                                                          | Transaction Boundary                                    |
| ------------------------- | -------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- |
| Patient Financial Account | PFA            | Financial summaries and references where approved                          | PFA owns patient financial identity and account lifecycle context. | PFA commands and account validation.                    |
| Invoice                   | Invoice        | Invoice lines and payment lifecycle state                                  | Invoice owns payable obligation and invoice payment state.         | Invoice creation and payment lifecycle update commands. |
| Payment                   | Payment        | Payment method/reference details and payment status history where approved | Payment owns received money and available value.                   | Create Payment command.                                 |
| Allocation                | Allocation     | Allocation trace entries where approved                                    | Allocation owns payment-to-invoice application.                    | Allocate Payment command.                               |
| Receipt                   | Receipt        | Receipt reprint/copy records where approved                                | Receipt owns immutable proof of payment.                           | Generate Receipt and Reprint Receipt commands.          |
| Refund                    | Refund         | Refund approval/status trace where approved                                | Refund owns compensating return behavior.                          | Process Refund command.                                 |
| Ledger                    | Ledger Event   | Ledger event details and source references                                 | Ledger owns immutable financial facts.                             | Source-command transaction that posts the ledger event. |

Aggregate boundaries must not be collapsed during implementation.

## 6. Relationship Planning

Logical relationships are planned as follows:

- Patient relates to Patient Financial Account.
- Patient Financial Account relates to Invoices.
- Patient Financial Account relates to Payments.
- Invoice relates to Charge Sheet source context.
- Payment relates to Payment Allocations.
- Allocation relates to Invoice.
- Payment relates to Receipt.
- Payment relates to Refund.
- Refund may relate to Allocation context where allocated payment impact must be traceable.
- Ledger relates to the source financial event.
- Ledger relates to hospital and PFA traceability.
- Settlement interprets relationships across PFA, invoice, payment, allocation, refund, and ledger without owning source records.

No foreign keys, column definitions, or SQL constraints are defined by this planning document.

## 7. Financial Traceability

Sprint 6 database planning must support complete financial traceability.

Required traceability outcomes:

- complete payment history per PFA
- complete allocation history per payment and invoice
- complete receipt history per payment
- complete refund history per original payment
- complete ledger traceability per source financial event
- hospital-scoped financial history
- actor and timestamp visibility where supported by existing audit infrastructure
- request or correlation traceability where supported by existing platform infrastructure

Money must always be traceable from receipt of value through allocation, receipt issuance, refund, and ledger recording.

Database planning must prevent silent loss of financial lineage.

## 8. Multi-Tenant Planning

Hospital isolation remains mandatory.

Multi-tenant planning principles:

- Every financial record must remain scoped to the correct hospital boundary.
- PFA ownership must prevent cross-hospital financial access.
- Invoice ownership must align with hospital and PFA ownership.
- Payment ownership must align with hospital and PFA ownership.
- Allocation must not connect payment and invoice records across hospital boundaries.
- Receipt must not expose payment proof across hospital boundaries.
- Refund must not reference payments outside the same hospital boundary.
- Ledger entries must preserve hospital and PFA traceability.
- Settlement must calculate only within the authorized hospital and PFA boundary.

No cross-hospital financial relationship is approved.

## 9. Immutability Planning

The following data must be treated as immutable once finalized or posted:

- Ledger entries
- Original receipts
- Posted financial event facts
- Source-event ledger references
- Historical financial audit records

Modules that may update status under governed lifecycle rules:

- Payment may update status according to approved payment lifecycle.
- Allocation may update lifecycle state only through governed allocation behavior.
- Refund may update lifecycle state according to approved refund workflow.
- Invoice may update payment lifecycle state through approved invoice lifecycle ownership.

Modules that must not rewrite historical facts:

- Ledger must never rewrite posted facts.
- Receipt must never rewrite original issued receipt facts.
- Refund must not mutate original payment history.
- Settlement must not rewrite source events.

Corrections must be represented through explicit governed financial events.

## 10. Audit Planning

Sprint 6 database planning reuses Sprint 5 audit and logging infrastructure.

Audit expectations:

- actor traceability for material financial commands
- timestamps for creation and lifecycle events
- source event references for ledger facts
- request correlation where available
- hospital traceability
- PFA traceability
- immutable history for financial events
- auditable linkage across payment, allocation, receipt, refund, invoice lifecycle, and ledger

Database planning must not introduce a second audit system.

Audit data must support enterprise review, financial reconciliation, and healthcare billing traceability.

## 11. Transaction Planning

| Workflow                     | Transaction Owner                                               | Aggregate Boundary   | Affected Modules                                                                                  |
| ---------------------------- | --------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------- |
| Create Payment               | Payment Service                                                 | Payment aggregate    | PFA, Invoice where linked, Payment, Settlement, Ledger, Audit/Logging                             |
| Allocate Payment             | Allocation Service                                              | Allocation aggregate | Payment, Invoice, Allocation, Settlement, Invoice Payment Lifecycle, Ledger, Audit/Logging        |
| Generate Receipt             | Receipt Service                                                 | Receipt aggregate    | Payment, Allocation context if required, Receipt, Audit/Logging, Ledger where governed            |
| Reprint Receipt              | Receipt Service                                                 | Receipt aggregate    | Receipt, Audit/Logging, Ledger where governed                                                     |
| Process Refund               | Refund Service                                                  | Refund aggregate     | Payment, Allocation context, Refund, Settlement, Invoice Payment Lifecycle, Ledger, Audit/Logging |
| Update Invoice Payment State | Invoice Service or source-owning command service                | Invoice aggregate    | Invoice, Settlement, Allocation/Refund source context, Ledger where financially material          |
| Record Ledger Event          | Source-owning command service with Ledger Service collaboration | Ledger aggregate     | Ledger and source module                                                                          |

Transaction planning rules:

- financial commands must be atomic
- rollback must prevent partial financial state
- transaction-scoped duplicate checks are required where money movement can be retried
- ledger facts that are part of the financial command must commit with the source command
- receipt reprint must not mutate original receipt state

## 12. Index Planning

Index planning remains conceptual only.

Expected index categories:

- lookup indexes for identifiers and reference numbers
- hospital indexes for tenant/hospital isolation
- PFA indexes for account-level financial history
- status indexes for workflow queues and filtering
- date/time indexes for financial history and audit review
- source-event reference indexes for ledger traceability
- payment reference indexes for duplicate protection
- allocation reference indexes for duplicate application protection
- receipt reference indexes for original receipt and reprint lookup
- refund reference indexes for source payment/refund tracking
- reporting-oriented indexes may be planned later without changing write-model ownership

No index syntax is defined here.

## 13. Data Lifecycle

| Module     | Active                                                                    | Historical                                             | Archived                                         | Immutable                                                |
| ---------- | ------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------- |
| Payment    | Active while available, payable, allocatable, refundable, or under review | Historical after final lifecycle state                 | Archive according to enterprise retention policy | Finalized financial facts must not be silently rewritten |
| Allocation | Active while applied and relevant to invoice/payment balance              | Historical after reversal or final settlement          | Archive according to enterprise retention policy | Applied allocation facts require traceability            |
| Receipt    | Active as issued proof                                                    | Historical as permanent payment proof                  | Archive according to enterprise retention policy | Original receipt immutable                               |
| Refund     | Active during request, approval, and processing                           | Historical after processed, rejected, or cancelled     | Archive according to enterprise retention policy | Processed refund facts immutable                         |
| Ledger     | Posted once created                                                       | Permanent financial event history                      | Archive only under governed retention policy     | Immutable                                                |
| Settlement | Active interpretation of balances                                         | Historical only through source events and ledger facts | Not a source archive owner                       | Not a source of immutable facts                          |

Retention philosophy:

- financial records must remain auditable
- historical financial facts must remain reconstructable
- archival must preserve traceability
- deletion must not break financial lineage

## 14. Performance Planning

Read-heavy workflows:

- payment search
- receipt search
- ledger history
- invoice payment status review
- PFA financial summary

Write-heavy workflows:

- payment creation
- allocation
- refund processing
- ledger posting
- receipt generation

Performance planning principles:

- keep transaction duration short
- avoid repeated balance recalculation when a command can use transaction-scoped state
- avoid N+1 access patterns in ledger, receipt, allocation, and payment history
- preserve hospital-scoped filtering for all financial queries
- separate future reporting needs from command write-model ownership
- ensure settlement interpretation does not require excessive cross-module reads for routine operations

No optimization implementation is defined by this plan.

## 15. Risks

| Risk                                              | Classification | Impact                                   | Recommendation                                                                                   |
| ------------------------------------------------- | -------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Settlement becomes persistence or lifecycle owner | Medium         | Ownership drift and God Service risk     | Keep Settlement calculation-focused and coordination-only.                                       |
| Duplicate financial records under retry           | High           | Money duplication or invalid balances    | Enforce duplicate protection and idempotency during database review and contract planning.       |
| Cross-hospital financial relationship             | High           | Tenant isolation breach                  | Every financial relationship must preserve hospital and PFA ownership.                           |
| Ledger mutability                                 | High           | Audit and financial traceability failure | Ledger entries must be immutable.                                                                |
| Receipt mutation                                  | Medium         | Incorrect proof-of-payment history       | Original receipts must remain immutable.                                                         |
| Refund impact ambiguity                           | Medium         | Invoice/payment balance inconsistency    | Backend contract planning must define refund impact on allocation and invoice payment lifecycle. |
| Reporting pressure on write model                 | Low            | Premature design complexity              | Keep reporting and analytics deferred.                                                           |
| Long transactions                                 | Medium         | Performance and lock contention          | Keep transaction ownership command-scoped and focused.                                           |

## 16. Governance Validation

Database planning has been validated against the Sprint 6 Architecture Freeze.

| Governance Area                   | Validation Result |
| --------------------------------- | ----------------- |
| Architecture Freeze               | Aligned           |
| Financial Invariants              | Aligned           |
| Domain Ownership                  | Aligned           |
| Command Ownership                 | Aligned           |
| DDD Boundaries                    | Aligned           |
| Hospital Isolation                | Aligned           |
| Repository Persistence-Only Rule  | Aligned           |
| Ledger Immutability               | Aligned           |
| Receipt Immutability              | Aligned           |
| Settlement Coordination-Only Rule | Aligned           |
| Deferred Scope                    | Aligned           |

No governance conflict was identified.

## 17. Final Recommendation

🟢 READY FOR DATABASE REVIEW

Sprint 6 Database Planning is complete and aligned with the frozen Sprint 6 architecture.

This document authorizes only the next governance activity:

SPRINT6_DATABASE_REVIEW_v1.0

No SQL, Prisma schema, migrations, APIs, DTOs, repositories, or implementation work are authorized by this planning document.
