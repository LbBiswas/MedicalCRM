# Sprint 6 Prisma Design Planning v1.0

## 1. Executive Summary

This document records Sprint 6 Prisma Design Planning.

The purpose of this phase is to define how the frozen Sprint 6 logical database architecture should be represented in Prisma at a planning level.

This design planning is governed by:

- Sprint 6 Architecture Freeze
- Sprint 6 Database Freeze
- Sprint 6 Backend Contract Freeze
- DDD aggregate ownership
- financial invariants
- transaction ownership
- hospital isolation

This document does not generate Prisma schema, Prisma models, SQL, migrations, repositories, controllers, services, DTOs, APIs, endpoints, validators, Swagger/OpenAPI, or implementation code.

Final recommendation:

🟢 READY FOR PRISMA DESIGN REVIEW

## 2. Aggregate-to-Prisma Mapping Strategy

### Payment

Aggregate Root:

Payment.

Expected Prisma Model(s):

Payment aggregate representation with optional dependent persistence structures only where required for payment lifecycle, method/reference traceability, or audit linkage.

Ownership:

Payment owns received money, method/reference semantics, payer context, payment lifecycle, and available value.

Relationship Philosophy:

Payment may relate to PFA, invoice context, allocations, receipts, refunds, and ledger source facts. These relationships must preserve traceability without transferring ownership.

Lifecycle Responsibility:

Payment lifecycle is controlled by Payment domain behavior and must not be owned by Allocation, Receipt, Refund, Settlement, or Ledger.

### Allocation

Aggregate Root:

Allocation.

Expected Prisma Model(s):

Allocation aggregate representation with dependent trace data only where governed.

Ownership:

Allocation owns payment-to-invoice application.

Relationship Philosophy:

Allocation relates payment value to invoice obligation. Allocation may participate in settlement interpretation and invoice payment lifecycle impact but does not own those domains.

Lifecycle Responsibility:

Allocation lifecycle is controlled by Allocation domain behavior.

### Receipt

Aggregate Root:

Receipt.

Expected Prisma Model(s):

Receipt aggregate representation and optional reprint/copy trace representation where governed.

Ownership:

Receipt owns immutable proof of payment and governed reprint/copy behavior.

Relationship Philosophy:

Receipt relates to payment and may expose allocation context where required for proof. Receipt relationships must not mutate payment or allocation ownership.

Lifecycle Responsibility:

Original receipts are immutable. Reprint/copy behavior is governed by Receipt domain behavior.

### Refund

Aggregate Root:

Refund.

Expected Prisma Model(s):

Refund aggregate representation with optional approval/status trace representation where governed.

Ownership:

Refund owns compensating financial events, refund reason, amount, lifecycle, and eligibility outcome.

Relationship Philosophy:

Refund relates to the original payment and may reference allocation or invoice context for traceability. Refund does not own allocation lifecycle, receipt mutation, or invoice ownership.

Lifecycle Responsibility:

Refund lifecycle is controlled by Refund domain behavior.

### Ledger

Aggregate Root:

Ledger Event.

Expected Prisma Model(s):

Ledger event representation and source-event trace representation where governed.

Ownership:

Ledger owns immutable financial event history and source-event traceability.

Relationship Philosophy:

Ledger relates to approved source financial events. Ledger records facts but does not decide source event validity.

Lifecycle Responsibility:

Ledger events are append-only and immutable after posting.

## 3. Entity Mapping Strategy

| Logical Entity                  | Ownership         | Parent Aggregate | Independent or Dependent   | Expected Persistence Strategy                                  | Lifecycle                                             |
| ------------------------------- | ----------------- | ---------------- | -------------------------- | -------------------------------------------------------------- | ----------------------------------------------------- |
| Payment                         | Payment domain    | Payment          | Independent aggregate root | Persist as source record for received money.                   | Lifecycle-managed.                                    |
| Payment Method/Reference Detail | Payment domain    | Payment          | Dependent                  | Persist only if needed to preserve method/reference semantics. | Follows Payment lifecycle.                            |
| Allocation                      | Allocation domain | Allocation       | Independent aggregate root | Persist as source record for payment-to-invoice application.   | Lifecycle-managed.                                    |
| Allocation Trace                | Allocation domain | Allocation       | Dependent                  | Persist only where trace or reversal governance requires.      | Historical trace.                                     |
| Receipt                         | Receipt domain    | Receipt          | Independent aggregate root | Persist as immutable proof of payment.                         | Immutable after issue.                                |
| Receipt Reprint/Copy Trace      | Receipt domain    | Receipt          | Dependent                  | Persist if governed reprint trace is required.                 | Append-only trace.                                    |
| Refund                          | Refund domain     | Refund           | Independent aggregate root | Persist as compensating financial event.                       | Lifecycle-managed until final state, then historical. |
| Refund Approval/Status Trace    | Refund domain     | Refund           | Dependent                  | Persist if approval or lifecycle trace is governed.            | Historical trace.                                     |
| Ledger Event                    | Ledger domain     | Ledger Event     | Independent aggregate root | Persist as immutable source-event fact.                        | Append-only immutable.                                |
| Ledger Source Reference         | Ledger domain     | Ledger Event     | Dependent                  | Persist source-event traceability where governed.              | Immutable after posting.                              |

No fields or schema definitions are defined by this strategy.

## 4. Relationship Planning

Relationship planning remains logical only.

### One-to-One Relationships

Use only where the business rule requires a single governed association, such as original receipt proof for a payment context where duplicate original receipt prevention is required.

### One-to-Many Relationships

Expected for:

- PFA to Payments
- Payment to Allocations
- Payment to Refunds
- PFA to Ledger Events
- Source modules to audit/log traces where supported

### Many-to-One Relationships

Expected for:

- Payment to PFA
- Allocation to Payment
- Allocation to Invoice
- Receipt to Payment
- Refund to Payment
- Ledger Event to PFA
- Ledger Event to source context

### Optional Relationships

Optional relationships may be appropriate where source context is conditional, such as:

- payment linked to invoice context only when payment is invoice-specific
- receipt linked to allocation context only where receipt proof requires allocation context
- refund linked to allocation context only where allocated payment impact must be traceable

### Required Relationships

Required relationships are expected where financial traceability would otherwise break:

- payment to hospital/PFA context
- allocation to payment and invoice context
- refund to original payment context
- ledger event to source financial event context
- receipt to payment context

### Cascade Philosophy

Financial history must not be destroyed by cascade behavior.

Cascade delete must not be used in a way that removes posted financial facts, issued receipts, processed refunds, or ledger events.

### Delete Behavior

Financial records should favor retention, lifecycle status, soft delete where allowed, or append-only correction over physical deletion.

Immutable records must not be deleted as part of normal business workflow.

### Update Behavior

Lifecycle-managed entities may update governed status.

Immutable entities must not rewrite historical facts.

## 5. Identifier Strategy

### UUID Strategy

Internal technical identity should use stable UUID-style identifiers consistent with existing project conventions.

UUIDs support internal references, cross-module traceability, and hospital-scoped access control.

### Business Identifiers

Business identifiers should support operator-facing lookup, audit review, and reconciliation where appropriate.

Business identifiers must not replace internal identity for domain integrity.

### Financial Identifiers

Financial identifiers should remain stable, traceable, and unique within the approved business scope.

Payment, allocation, refund, receipt, and ledger identifiers must support financial audit and duplicate detection.

### Receipt Numbering Philosophy

Receipt numbering must preserve proof-of-payment integrity.

Original receipt identity must remain immutable.

Reprint/copy behavior must not create ambiguity around the original receipt.

### Ledger Identity Philosophy

Ledger identity must support one source financial event mapping to one logical ledger fact.

Ledger identity must support duplicate prevention, traceability, and audit review.

### Refund Identity Philosophy

Refund identity must support traceability to the original payment, hospital, PFA, refund reason, and compensating financial event.

No identifier implementation is defined in this phase.

## 6. Data Type Planning

### Money

Money must be represented using precision-safe persistence planning.

Floating-point storage is not acceptable for financial values.

### Decimal Precision

Decimal precision must preserve payment, allocation, refund, invoice, and ledger accuracy.

Precision choices must support currency-scale arithmetic without rounding drift.

### Currency

Currency must be explicit where multi-currency support is required or future extension is expected.

If Sprint 6 remains single-currency, the design should still avoid blocking future currency governance.

### DateTime

Financial events require reliable timestamp planning for audit, ordering, traceability, and settlement interpretation.

### Enum Candidates

Enum candidates may include logical lifecycle and category concepts such as payment status, payment method, allocation status, receipt status, refund status, ledger event type, and source module type.

Enum planning must not hard-code future deferred modules in a way that expands Sprint 6 scope.

### Boolean

Boolean values should be used only for simple binary facts. Lifecycle, status, and financial meaning should not be reduced to ambiguous booleans.

### Text

Text values may support reason, reference, notes, or descriptions where governed.

Sensitive or PHI-bearing text must be controlled by existing privacy and audit rules.

### Metadata

Metadata should be used sparingly for traceability and extensibility.

Metadata must not become a substitute for governed financial facts.

### JSON Usage Philosophy

JSON may support flexible metadata only where strongly justified.

JSON must not hide core financial facts, ownership references, lifecycle state, or audit-critical values.

No actual Prisma field types are defined in this phase.

## 7. Constraint Planning

Constraint planning remains logical only.

### Primary Identity

Each aggregate root requires stable primary identity.

### Uniqueness

Uniqueness must preserve financial correctness and prevent duplicate business artifacts where required.

### Duplicate Prevention

Duplicate prevention is mandatory for retry-sensitive financial commands.

### Financial Uniqueness

Financial uniqueness must protect against duplicate payment, allocation, refund, receipt, and ledger effects.

### Receipt Uniqueness

Original receipts must be protected from duplicate issuance for the same governed payment context.

### Ledger Uniqueness

One source financial event must map to one logical ledger fact.

### Refund Uniqueness

Refund processing must prevent duplicate compensation for the same approved refund intent.

### Hospital Isolation Constraints

All financial relationships must preserve hospital scope and prevent cross-hospital financial relationships.

No SQL, constraints, indexes, or Prisma attributes are defined in this phase.

## 8. Index Planning

Index planning remains conceptual.

### Primary Lookup Indexes

Expected for aggregate identity lookup and detail retrieval.

### Foreign Lookup Indexes

Expected for PFA, invoice, payment, allocation, receipt, refund, ledger source context, and hospital traceability.

### Search Indexes

Expected for operator-facing search across approved identifiers, references, statuses, and dates.

### Financial Lookup Indexes

Expected for payment availability, invoice outstanding workflows, refund eligibility, receipt lookup, and ledger traceability.

### Audit Lookup Indexes

Expected for actor, request/correlation, source event, timestamp, and hospital traceability.

### Hospital Lookup Indexes

Expected across every financial record type to preserve tenant isolation and efficient hospital-scoped reads.

### Composite Index Philosophy

Composite indexes should support governed access patterns such as hospital plus status, hospital plus date, PFA plus date, source event lookup, and duplicate prevention.

No actual indexes are defined in this phase.

## 9. Soft Delete Strategy

### Entities That May Support Soft Delete

Soft delete may be considered only for lifecycle-managed records where deletion does not break financial lineage and where business governance allows record retirement.

Payment, Allocation, and Refund may use lifecycle status or soft delete patterns only if later governance confirms the behavior.

### Immutable Entities

The following must be immutable once posted or issued:

- Ledger events
- Original receipts
- Posted financial facts
- source-event ledger references

### Append-Only Entities

Ledger events and receipt reprint/copy traces should follow append-only principles where applicable.

### Financial Record Retention Philosophy

Financial records must remain auditable and reconstructable.

Physical deletion must not be used for normal financial correction.

Corrections must be represented through governed financial events.

## 10. Concurrency Planning

### Optimistic Concurrency Expectations

Optimistic concurrency is expected where commands depend on mutable financial state, including:

- payment availability
- invoice outstanding amount
- refundable amount
- lifecycle status
- source-event uniqueness

### Financial Consistency

Concurrent commands must not violate frozen financial invariants.

### Retry Safety

Retry behavior must be safe and must not duplicate financial effects.

### Duplicate Protection

Duplicate protection is required for:

- payment creation
- allocation
- original receipt generation
- refund processing
- ledger event posting

### Transaction Boundaries

Transaction boundaries must follow source-command ownership:

- Create Payment -> Payment Service
- Allocate Payment -> Allocation Service
- Generate Receipt -> Receipt Service
- Reprint Receipt -> Receipt Service
- Process Refund -> Refund Service
- Record Ledger Event -> source-owning command service with Ledger collaboration

No implementation mechanism is defined in this phase.

## 11. Prisma Governance Checklist

| Area                        | Status | Assessment                                                                                             |
| --------------------------- | ------ | ------------------------------------------------------------------------------------------------------ |
| Architecture Compliance     | Ready  | Mapping strategy preserves the Architecture Freeze.                                                    |
| Database Compliance         | Ready  | Mapping strategy preserves the Database Freeze.                                                        |
| Backend Contract Compliance | Ready  | Planning reflects the Backend Contract Freeze.                                                         |
| Aggregate Preservation      | Ready  | Payment, Allocation, Receipt, Refund, and Ledger remain separate aggregates.                           |
| DDD                         | Ready  | Domain ownership and lifecycle boundaries are preserved.                                               |
| Financial Integrity         | Ready  | Money, receipt, ledger, refund, and allocation invariants are protected.                               |
| Hospital Isolation          | Ready  | Hospital-scoped relationship planning is mandatory.                                                    |
| Naming Consistency          | Ready  | Naming must follow existing project conventions during later schema design.                            |
| Relationship Consistency    | Ready  | Relationships provide traceability without ownership transfer.                                         |
| Extensibility               | Ready  | Future modules remain deferred while extension-friendly identity and metadata philosophy is preserved. |

## 12. Risks & Design Considerations

| Risk                                                    | Classification | Consideration                                                                       |
| ------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------- |
| Prisma relations accidentally transfer domain ownership | Medium         | Relationship design must preserve ownership direction and avoid aggregate collapse. |
| Financial values use unsafe numeric representation      | High           | Money must use precision-safe planning.                                             |
| Ledger mutability introduced through updates            | High           | Ledger must remain append-only and immutable after posting.                         |
| Receipt mutation introduced through reprint behavior    | Medium         | Reprint/copy must not mutate original receipt facts.                                |
| JSON overuse hides financial facts                      | Medium         | Core financial facts must remain governed, queryable, and auditable.                |
| Cross-hospital relationships                            | High           | Every financial relationship must preserve hospital scope.                          |
| Duplicate retry effects                                 | High           | Idempotency and duplicate prevention must be preserved in Prisma design review.     |
| Reporting needs distort write model                     | Low            | Reporting and analytics remain deferred.                                            |
| Excessive composite indexes                             | Medium         | Index design should follow governed access patterns and performance evidence.       |

## 13. Final Recommendation

🟢 READY FOR PRISMA DESIGN REVIEW

Sprint 6 Prisma Design Planning is complete and aligned with the frozen Architecture, Database, and Backend Contract baselines.

Recommended next activity:

SPRINT6_PRISMA_DESIGN_REVIEW_v1.0

No Prisma schema, Prisma models, SQL, migrations, APIs, controllers, services, repositories, DTOs, Swagger/OpenAPI, validators, endpoints, or implementation code is authorized by this planning document.
