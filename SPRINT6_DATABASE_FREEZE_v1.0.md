# Sprint 6 Database Freeze v1.0

## 1. Executive Summary

This document records the official Sprint 6 Database Freeze.

Sprint 6 has completed:

- Business Analysis
- Architecture Planning
- Architecture Review
- Architecture Alignment
- Architecture Freeze
- Database Planning
- Database Review
- Database Alignment

Database Planning completed, Database Review completed, and Database Alignment resolved all approved review findings. The logical database architecture is now frozen as the official Sprint 6 database governance baseline before Backend Contract Planning.

This freeze does not define SQL, Prisma schema, migrations, columns, foreign keys, repositories, entities, DTOs, APIs, Swagger, or implementation code.

Final governance decision:

🟢 DATABASE FROZEN

## 2. Database Baseline

The approved logical database scope is frozen.

### Existing Sprint 5 Foundation

The following Sprint 5 foundations are reused under their existing ownership:

- Patients
- Patient Financial Account
- Charge Sheets
- Invoices
- Hospitals
- Users
- Roles
- Permissions
- Audit Infrastructure

Sprint 5 foundations must not be redesigned by Sprint 6 database work.

### Sprint 6 Database Domains

The following Sprint 6 logical database domains are frozen:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger

Settlement remains a coordination and interpretation domain. Settlement does not own persistence, source-module lifecycle, source financial facts, receipts, refunds, payments, allocations, invoices, or ledger records.

## 3. Database Governance Invariants

The following database governance invariants are frozen and mandatory:

1. Money never disappears.
2. Money never duplicates.
3. Ledger is immutable.
4. Original Receipts are immutable.
5. Refunds are compensating events.
6. One source financial event maps to one logical ledger fact.
7. Duplicate retries must never create duplicate ledger facts.
8. One command has one transaction owner.
9. Repositories remain persistence-only.
10. Settlement never owns persistence.
11. Ownership never overlaps.
12. Hospital isolation is mandatory.
13. Financial lineage must always be traceable.
14. Corrections require governed financial events.
15. Database architecture must follow the frozen Architecture baseline.
16. Payment value must remain traceable to the Patient Financial Account.
17. Allocation must not exceed available payment value.
18. Allocation must not exceed invoice outstanding value.
19. Refunds must not exceed refundable value.
20. Receipt reprint behavior must not mutate the original receipt.
21. Ledger records source facts but never owns source business decisions.
22. Historical financial facts must not be silently rewritten.

Any downstream database, contract, or implementation activity that violates these invariants must stop and raise a formal governance exception.

## 4. Domain Ownership Freeze

| Domain     | Owner                            | Responsibilities                                                                                                              | Prohibited Ownership                                                                                  |
| ---------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| PFA        | Patient Financial Account domain | Financial account identity, hospital-scoped account context, active financial account validation.                             | Does not own payment capture, allocation, receipt, refund, or ledger decisions.                       |
| Invoice    | Invoice domain                   | Payable obligation, invoice identity, invoice payment lifecycle state.                                                        | Does not own payment capture, receipt issuance, refund approval, or ledger ownership.                 |
| Payment    | Payment domain                   | Received money, payment method/reference, payer context, available value, payment lifecycle.                                  | Does not own allocation application, receipt issuance, refund processing, or ledger decision-making.  |
| Allocation | Allocation domain                | Application of completed payment value to invoice obligations.                                                                | Does not own payment creation, refund eligibility, receipt issuance, or invoice creation.             |
| Receipt    | Receipt domain                   | Immutable proof of payment and receipt reprint/copy behavior.                                                                 | Does not own payment capture, allocation math, refund behavior, or ledger source decisions.           |
| Refund     | Refund domain                    | Compensating financial event, refund reason, refund amount, refund lifecycle.                                                 | Does not own allocation lifecycle, original payment mutation, receipt mutation, or invoice ownership. |
| Ledger     | Ledger domain                    | Immutable financial event history and source-event traceability.                                                              | Does not own source-module business decisions or lifecycle transitions.                               |
| Settlement | Settlement coordination domain   | Balance interpretation, outstanding amount interpretation, available amount interpretation, refundable amount interpretation. | Does not own persistence, source records, financial facts, or lifecycle transitions.                  |

Ownership is final for Sprint 6 unless changed through formal governance approval.

## 5. Aggregate Freeze

| Aggregate                 | Aggregate Root | Transaction Boundary                                  | Ownership                                            | Collaboration Rules                                                                                          |
| ------------------------- | -------------- | ----------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Patient Financial Account | PFA            | PFA validation and account-context commands           | Owns patient financial account boundary.             | Collaborates with Payment, Invoice, Settlement, and Ledger through governed service boundaries.              |
| Invoice                   | Invoice        | Invoice creation and invoice payment lifecycle update | Owns payable obligation and payment lifecycle state. | Collaborates with Allocation, Refund, Settlement, and Ledger where financially material.                     |
| Payment                   | Payment        | Create Payment command                                | Owns received money and available value.             | Collaborates with PFA, Invoice, Allocation, Receipt, Refund, Settlement, Ledger, Audit/Logging.              |
| Allocation                | Allocation     | Allocate Payment command                              | Owns payment-to-invoice application.                 | Collaborates with Payment, Invoice, Settlement, Ledger, Audit/Logging.                                       |
| Receipt                   | Receipt        | Generate Receipt and Reprint Receipt commands         | Owns immutable proof of payment.                     | Collaborates with Payment, Allocation context where required, Audit/Logging, Ledger where governed.          |
| Refund                    | Refund         | Process Refund command                                | Owns compensating refund event.                      | Collaborates with Payment, Allocation context, Settlement, Invoice Payment Lifecycle, Ledger, Audit/Logging. |
| Ledger                    | Ledger Event   | Source-command transaction that posts ledger fact     | Owns immutable financial fact.                       | Receives approved source-event facts from source-owning command services.                                    |

Aggregates must not be collapsed or expanded in a way that changes frozen ownership.

## 6. Relationship Freeze

The following logical relationships are frozen:

- Patient -> Patient Financial Account
- Patient Financial Account -> Invoice
- Patient Financial Account -> Payment
- Invoice -> Charge Sheet source context
- Payment -> Allocation
- Allocation -> Invoice
- Payment -> Receipt
- Payment -> Refund
- Refund -> Allocation context where traceability is required
- Ledger -> Source Financial Event
- Ledger -> Hospital traceability
- Ledger -> PFA traceability
- Settlement -> balance interpretation across approved financial relationships

Relationship rules:

- Relationships provide traceability and consistency.
- Relationships do not transfer ownership.
- No circular ownership is approved.
- No hidden coupling is approved.
- Settlement relationships must remain interpretive, not persistent ownership.
- Ledger relationships must remain source-event traceability, not source decision ownership.

## 7. Multi-Tenant Freeze

Hospital isolation rules are frozen and mandatory.

| Area                 | Frozen Rule                                                                 |
| -------------------- | --------------------------------------------------------------------------- |
| Hospital ownership   | Every financial record must remain scoped to the correct hospital boundary. |
| PFA ownership        | PFA must preserve hospital-scoped patient financial identity.               |
| Invoice ownership    | Invoice must align with hospital and PFA ownership.                         |
| Payment ownership    | Payment must align with hospital and PFA ownership.                         |
| Allocation ownership | Allocation must not connect payment and invoice records across hospitals.   |
| Receipt ownership    | Receipt must not expose or represent payment proof across hospitals.        |
| Refund ownership     | Refund must not reference payments outside the same hospital boundary.      |
| Ledger ownership     | Ledger must preserve hospital and PFA traceability.                         |
| Settlement ownership | Settlement must calculate only within authorized hospital and PFA context.  |

No cross-hospital financial relationships are permitted.

## 8. Immutability Freeze

The following records and record classes are frozen as immutable once posted, issued, or finalized:

- Ledger entries
- Original Receipts
- Posted Financial Facts
- Source-event Ledger References
- Historical Audit Records

Lifecycle-managed records:

- Payment may update status according to approved payment lifecycle.
- Allocation may update lifecycle only through governed allocation behavior.
- Refund may update lifecycle according to approved refund workflow.
- Invoice may update payment lifecycle state through approved invoice ownership.

Immutable-record rules:

- Ledger facts must not be rewritten.
- Original receipts must not be rewritten.
- Refunds must not mutate original payment history.
- Settlement must not rewrite source events.
- Corrections require explicit governed financial events.

## 9. Transaction Ownership Freeze

Every financial command has exactly one transaction owner.

| Command                      | Transaction Owner                                               | Frozen Rule                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Create Payment               | Payment Service                                                 | Owns payment creation atomicity and related financial consistency.                                                                   |
| Allocate Payment             | Allocation Service                                              | Owns allocation atomicity and payment/invoice consistency.                                                                           |
| Generate Receipt             | Receipt Service                                                 | Owns receipt issuance atomicity and duplicate original receipt prevention.                                                           |
| Reprint Receipt              | Receipt Service                                                 | Owns receipt reprint/copy behavior without mutating the original receipt.                                                            |
| Process Refund               | Refund Service                                                  | Owns refund processing atomicity and compensation consistency.                                                                       |
| Update Invoice Payment State | Invoice Service or source-owning command service                | Invoice owns lifecycle state; source command owns the transaction that caused the change unless later governance approves otherwise. |
| Record Ledger Event          | Source-owning command service with Ledger Service collaboration | Ledger records the fact inside the source financial command transaction where financially required.                                  |

Nested transaction behavior, partial financial commits, or multiple owners for one financial command are not approved.

## 10. Compliance Requirements

The frozen database governance baseline is mandatory for all downstream Sprint 6 phases.

### Backend Contract Planning

Must map backend contracts to frozen domain ownership, aggregate boundaries, financial invariants, transaction ownership, hospital isolation, immutability, and traceability.

### Backend Contract Review

Must reject or escalate any contract that violates the frozen database governance baseline.

### Backend Contract Freeze

Must freeze only contracts that preserve logical database ownership, relationships, and invariants.

### Prisma Design

Must follow the frozen logical database baseline. Prisma design must not redefine ownership, introduce hidden coupling, weaken hospital isolation, or make immutable records mutable.

### Migration Design

Must preserve financial lineage, hospital isolation, source-event traceability, ledger immutability, and receipt immutability.

### Repository Design

Repositories must remain persistence-only and must not contain business logic, financial decisions, lifecycle rules, authorization rules, or orchestration logic.

### Service Implementation

Services must preserve command ownership and transaction ownership. Settlement must not become a persistence owner or lifecycle owner.

### Testing

Testing must verify financial invariants, hospital isolation, duplicate prevention, immutability, traceability, transaction rollback, and no unauthorized deferred scope.

### QA

QA must validate end-to-end financial consistency across payment, allocation, receipt, refund, ledger, settlement, and invoice payment lifecycle.

### Release

Release certification must confirm no database drift, no ownership drift, no hidden schema behavior, and no unauthorized deferred scope.

No downstream phase may violate this frozen database governance without formal change control.

## 11. Deferred Scope Register

The following items remain deferred and outside Sprint 6:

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

These deferred items must not influence Sprint 6 implementation except through approved future-safe extensibility principles.

## 12. Freeze Certification

| Field                     | Value                                  |
| ------------------------- | -------------------------------------- |
| Database Version          | Sprint 6 Database Freeze v1.0          |
| Sprint                    | Sprint 6                               |
| Status                    | Frozen                                 |
| Governance Phase          | Database Freeze                        |
| Architecture Baseline     | Sprint 6 Architecture Freeze           |
| Database Baseline         | Sprint 6 Database Planning + Alignment |
| Change Control            | Mandatory                              |
| Implementation Authorized | No                                     |
| Next Phase                | Backend Contract Planning              |

## 13. Final Governance Decision

🟢 DATABASE FROZEN

Sprint 6 logical database architecture is officially frozen.

All downstream Sprint 6 backend contract, Prisma, migration, repository, service, testing, QA, and release activities must comply with this frozen database governance baseline.

No SQL, Prisma schema, migrations, repositories, entities, DTOs, APIs, Swagger, or implementation work is authorized by this database freeze.
