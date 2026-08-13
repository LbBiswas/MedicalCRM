# Sprint 6 Architecture Plan

## 1. Executive Summary

Sprint 6 extends the existing Billing revenue-cycle architecture from Sprint 5 into a complete payment, allocation, receipt, refund, ledger, outstanding settlement, and invoice payment lifecycle foundation.

This plan preserves the frozen architecture:

Controller

↓

Service

↓

Repository

↓

Persistence

Sprint 6 must remain modular, service-owned, repository-backed, transaction-safe, auditable, hospital-scoped, and compatible with existing Patient Financial Account, Charge Sheet, and Invoice foundations.

This document is architecture planning only. It does not define database schema, APIs, DTOs, Prisma models, Swagger, RBAC changes, or implementation code.

## 2. Architecture Overview

Sprint 6 extends the Billing module as a set of coordinated financial subdomains:

- Payments capture money received.
- Payment Allocation applies received money to invoices.
- Receipts provide official proof of payment.
- Refunds return eligible payment amounts.
- Financial Ledger records immutable financial history.
- Outstanding Settlement calculates and preserves payable/paid/refunded account state.
- Invoice Payment Lifecycle manages invoice payment state after payment and allocation events.

The architecture should reuse Sprint 5 foundations:

- Patient Registration creates or reuses PFA.
- PFA provides the patient-level financial anchor.
- Charge Sheets produce posted charges.
- Invoices snapshot posted billable charges.
- Billing Dashboard provides module navigation.
- Audit/logging captures financial event traceability.
- Existing transaction infrastructure provides atomic workflow safety.

Sprint 6 should not make any module the owner of every financial concern. Each module owns its own aggregate behavior, while cross-module workflows are coordinated through service orchestration.

## 3. Module Boundaries

### Payments

| Area           | Definition                                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| Responsibility | Capture and manage received money as a financial source                                                              |
| Inputs         | Patient Financial Account, payer details, amount, payment method, payment reference, invoice context when applicable |
| Outputs        | Payment record, available amount for allocation, payment status, payment financial event                             |
| Not Owned      | Invoice outstanding calculation, receipt issuance, refund lifecycle, ledger ownership                                |

### Payment Allocation

| Area           | Definition                                                                  |
| -------------- | --------------------------------------------------------------------------- |
| Responsibility | Apply payment amount to invoice outstanding balance                         |
| Inputs         | Completed payment, payable invoice, allocation amount                       |
| Outputs        | Allocation record, reduced payment available amount, invoice payment effect |
| Not Owned      | Payment capture, invoice creation, receipt generation, refund approval      |

### Receipts

| Area           | Definition                                                                            |
| -------------- | ------------------------------------------------------------------------------------- |
| Responsibility | Issue official payment proof and reissued receipt copies                              |
| Inputs         | Completed payment, payer context, payment amount, optional allocation/invoice context |
| Outputs        | Issued receipt, receipt copy, receipt status                                          |
| Not Owned      | Payment capture, allocation math, refund processing, ledger mutation rules            |

### Refunds

| Area           | Definition                                                                                |
| -------------- | ----------------------------------------------------------------------------------------- |
| Responsibility | Manage eligible return of paid money                                                      |
| Inputs         | Original payment, refundable balance, refund amount, reason, approval context if required |
| Outputs        | Refund request, approved/refused/processed refund state, refund financial event           |
| Not Owned      | Original payment immutability, invoice creation, direct ledger editing                    |

### Financial Ledger

| Area           | Definition                                                                               |
| -------------- | ---------------------------------------------------------------------------------------- |
| Responsibility | Record immutable chronological financial events for the PFA                              |
| Inputs         | Financial source event from invoice, payment, allocation, receipt, refund, or settlement |
| Outputs        | Ledger entry, account history, financial event trace                                     |
| Not Owned      | Business approval, payment capture, refund decision, invoice lifecycle decision          |

### Outstanding Settlement

| Area           | Definition                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Responsibility | Coordinate outstanding, paid, available, refundable, and settled balances across PFA, invoice, payment, and refund workflows |
| Inputs         | Invoice totals, payment amounts, allocation amounts, refund amounts                                                          |
| Outputs        | Settlement result, updated outstanding interpretation, paid/partial/settled state direction                                  |
| Not Owned      | UI workflow, receipt presentation, direct persistence outside owning repositories                                            |

### Invoice Payment Lifecycle

| Area           | Definition                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------------- |
| Responsibility | Manage invoice payment state after allocation/refund/settlement events                         |
| Inputs         | Payable invoice, allocation result, refund/settlement impact                                   |
| Outputs        | Invoice payment state such as unpaid, partially paid, paid, refunded impact, settlement status |
| Not Owned      | Payment capture, receipt generation, refund approval                                           |

## 4. Service Ownership

### Payment Service

Owns:

- Payment creation orchestration.
- Payment eligibility checks.
- Payment amount rules.
- Payment method business validation.
- Payment available amount interpretation.
- Payment status lifecycle.

Consumes:

- PFA Service for active account validation.
- Invoice Service for payable invoice validation when payment is invoice-linked.
- Settlement Service for outstanding/payment availability coordination.
- Ledger Service for financial event recording through orchestrated transaction boundaries.

### Allocation Service

Owns:

- Allocation eligibility.
- Allocation amount validation.
- Duplicate allocation prevention at business level.
- Payment-to-invoice relationship validation.
- Allocation lifecycle.

Consumes:

- Payment Service for completed/available payment state.
- Invoice Service for payable/outstanding invoice state.
- Settlement Service for balance impact.
- Ledger Service for allocation event recording.

### Receipt Service

Owns:

- Receipt issuance eligibility.
- Original receipt immutability.
- Receipt reissue/copy behavior.
- Duplicate original receipt prevention.

Consumes:

- Payment Service for completed payment state.
- Allocation Service if receipt policy requires allocation.
- Ledger Service only for receipt-related financial trace if business policy treats receipt as a ledger-worthy event.

### Refund Service

Owns:

- Refund eligibility.
- Refund amount validation.
- Refund approval workflow ownership, if approved by business governance.
- Refund state lifecycle.
- Refundable balance interpretation.

Consumes:

- Payment Service for original payment state.
- Allocation Service for allocated amount context.
- Receipt Service for receipt relationship when needed.
- Settlement Service for refund balance impact.
- Ledger Service for refund event recording.

### Ledger Service

Owns:

- Ledger event acceptance.
- Ledger entry immutability.
- Chronological financial event history.
- Source event traceability.
- Duplicate financial event guard at business level.

Consumes:

- Source event metadata from Payments, Allocation, Receipts, Refunds, Invoices, and Settlement.

Does not own:

- Source business decisions.
- Payment, refund, receipt, or invoice lifecycle changes.

### Invoice Service

Owns:

- Invoice payable state.
- Invoice outstanding interpretation before payment.
- Invoice payment lifecycle state after allocation/settlement.
- Invoice cancellation constraints after financial activity.

Consumes:

- Allocation outcomes.
- Settlement outcomes.
- Refund impact when invoice paid state must change.

### Patient Financial Account Service

Owns:

- PFA existence and active-state validation.
- PFA-level financial account identity.
- PFA lifecycle constraints.

Consumes:

- Settlement outcomes and ledger summaries only through governed ownership boundaries.

## 5. Repository Ownership

Repository ownership should follow service ownership. Repositories remain persistence-only and do not own business decisions.

| Repository              | Owning Service       | Purpose                                                                 |
| ----------------------- | -------------------- | ----------------------------------------------------------------------- |
| Payment Repository      | Payment Service      | Payment persistence and payment lookup                                  |
| Allocation Repository   | Allocation Service   | Allocation persistence and allocation lookup                            |
| Receipt Repository      | Receipt Service      | Receipt persistence, receipt lookup, receipt copy lookup                |
| Refund Repository       | Refund Service       | Refund persistence and refund lookup                                    |
| Ledger Repository       | Ledger Service       | Ledger entry persistence and ledger history lookup                      |
| Invoice Repository      | Invoice Service      | Reused from Sprint 5 for invoice validation and payment lifecycle state |
| PFA Repository          | PFA Service          | Reused from Sprint 5 for active account and account-level validation    |
| Charge Sheet Repository | Charge Sheet Service | Reused from Sprint 5 as upstream invoice source                         |

Sprint 5 repositories to reuse:

- Patient Financial Account repository
- Charge Sheet repository
- Invoice repository
- Existing billing repository conventions
- Existing transaction-capable repository factory pattern

## 6. Transaction Boundaries

Sprint 6 must prevent partial financial state. Transaction boundaries should be narrow, explicit, and tied to financial event integrity.

### Payment Creation

Must be atomic:

- Validate active PFA.
- Validate payable invoice if linked.
- Create payment.
- Record payment financial event if ledger event is in scope.
- Update payment availability interpretation.

Should remain independent:

- Receipt generation, unless business decides immediate receipt is mandatory.
- Allocation, unless payment creation includes immediate allocation.

### Payment Allocation

Must be atomic:

- Validate completed payment.
- Validate available payment amount.
- Validate payable invoice and outstanding amount.
- Create allocation.
- Apply settlement impact.
- Update invoice payment lifecycle.
- Record ledger event.

Should remain independent:

- Receipt generation, unless receipt must be issued immediately after allocation.

### Receipt Generation

Must be atomic:

- Validate completed payment.
- Prevent duplicate original receipt.
- Issue receipt.
- Record receipt trace event if ledger/audit policy requires.

Should remain independent:

- Payment creation.
- Allocation, unless business requires receipt only after allocation in same workflow.

### Receipt Reissue

Must be atomic:

- Validate original receipt.
- Create receipt copy.

Should remain independent:

- Payment, allocation, invoice, refund, and ledger balance changes.

### Refund Processing

Must be atomic:

- Validate completed original payment.
- Validate refundable balance.
- Create or update refund state.
- Apply settlement impact.
- Update payment refundable/available interpretation.
- Update invoice payment lifecycle if applicable.
- Record ledger event.

Should remain independent:

- Original payment mutation beyond approved state/balance impact.
- Original receipt mutation.

### Ledger Recording

Ledger recording must occur atomically with the financial event it records when the ledger entry is required for financial correctness.

Ledger recording may be independent only for non-financial audit-style trace events that do not affect balances.

## 7. Dependency Graph

```mermaid
flowchart TD
  Patient["Patient Registration"]
  PFA["Patient Financial Account Service"]
  ChargeSheet["Charge Sheet Service"]
  Invoice["Invoice Service"]
  Payment["Payment Service"]
  Allocation["Allocation Service"]
  Receipt["Receipt Service"]
  Refund["Refund Service"]
  Settlement["Outstanding Settlement Service"]
  Ledger["Financial Ledger Service"]

  Patient --> PFA
  PFA --> ChargeSheet
  ChargeSheet --> Invoice
  PFA --> Payment
  Invoice --> Payment
  Payment --> Allocation
  Invoice --> Allocation
  Allocation --> Settlement
  Payment --> Receipt
  Payment --> Refund
  Allocation --> Refund
  Refund --> Settlement
  Settlement --> Invoice
  Settlement --> PFA
  Payment --> Ledger
  Allocation --> Ledger
  Receipt --> Ledger
  Refund --> Ledger
  Invoice --> Ledger
```

Ownership rule:

- Each service owns its own business state.
- Cross-module workflows are coordinated through service orchestration.
- Repositories remain owned by their module services.
- Ledger records financial facts but does not decide source business behavior.

## 8. Cross Module Communication

### Recommended Pattern

Sprint 6 should use direct internal service calls for immediate consistency workflows.

Rationale:

- Financial operations require atomic consistency.
- Existing architecture is synchronous service/repository oriented.
- Event-driven infrastructure is not yet the approved financial consistency mechanism.
- Direct service calls are easier to test and govern in Sprint 6.

### Domain Orchestration

For workflows touching multiple financial modules, use a focused orchestration service or coordinating service method.

Examples:

- Payment creation with optional invoice validation.
- Allocation with settlement and ledger effect.
- Refund with settlement and ledger effect.

### Event-Driven Preparation

Sprint 6 should prepare event naming and source-event semantics conceptually, but should not require asynchronous event delivery for financial correctness.

Future event-driven expansion can support:

- Analytics
- Reporting
- Notifications
- External integrations
- Payment gateway callbacks

## 9. Failure Isolation

### Payments

| Area                | Architecture Direction                                                           |
| ------------------- | -------------------------------------------------------------------------------- |
| Rollback boundary   | Payment creation transaction                                                     |
| Failure propagation | Payment creation failure returns to caller; no allocation/receipt should proceed |
| Retry expectations  | Safe retry must detect duplicates where payment reference exists                 |
| Compensation        | Use refund/reversal/correction workflows, not direct payment mutation            |

### Allocation

| Area                | Architecture Direction                                         |
| ------------------- | -------------------------------------------------------------- |
| Rollback boundary   | Allocation + settlement + invoice payment state + ledger event |
| Failure propagation | Allocation failure prevents settlement and ledger event        |
| Retry expectations  | Retry must prevent duplicate allocation                        |
| Compensation        | Allocation reversal only if approved by business governance    |

### Receipts

| Area                | Architecture Direction                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| Rollback boundary   | Receipt issuance transaction                                                                          |
| Failure propagation | Receipt failure does not undo completed payment unless receipt is mandatory in same business workflow |
| Retry expectations  | Retry must detect existing receipt                                                                    |
| Compensation        | Reissue copy; do not mutate original receipt                                                          |

### Refunds

| Area                | Architecture Direction                                              |
| ------------------- | ------------------------------------------------------------------- |
| Rollback boundary   | Refund processing + settlement + ledger event                       |
| Failure propagation | Refund failure leaves original payment and receipt unchanged        |
| Retry expectations  | Retry must detect duplicate refund request or processed refund      |
| Compensation        | Refund reversal only through a future governed financial correction |

### Ledger

| Area                | Architecture Direction                                                                 |
| ------------------- | -------------------------------------------------------------------------------------- |
| Rollback boundary   | Same transaction as financially material source event                                  |
| Failure propagation | Ledger failure blocks the source financial event if ledger is required for correctness |
| Retry expectations  | Retry must prevent duplicate ledger entry for same source event                        |
| Compensation        | Reversal entry, never direct mutation                                                  |

### Outstanding Settlement

| Area                | Architecture Direction                                        |
| ------------------- | ------------------------------------------------------------- |
| Rollback boundary   | Same transaction as allocation/refund/payment lifecycle event |
| Failure propagation | Settlement failure blocks financial state change              |
| Retry expectations  | Retry must be idempotent by source financial event            |
| Compensation        | Governed correction/reversal event                            |

### Invoice Payment Lifecycle

| Area                | Architecture Direction                                          |
| ------------------- | --------------------------------------------------------------- |
| Rollback boundary   | Same transaction as allocation/refund settlement impact         |
| Failure propagation | Invoice lifecycle update failure blocks allocation/refund event |
| Retry expectations  | Retry must re-read latest invoice state                         |
| Compensation        | Correction event or governed state transition                   |

## 10. Reuse Analysis

| Sprint 5 Asset          | Reuse Decision | Reason                                                                          |
| ----------------------- | -------------- | ------------------------------------------------------------------------------- |
| IAM                     | Reuse          | Existing authentication and user context are approved                           |
| RBAC                    | Reuse          | Existing permission middleware is the security standard                         |
| Tenant/Hospital Context | Reuse          | Hospital-scoped isolation is frozen architecture                                |
| Audit                   | Reuse          | Financial operations require traceability through existing audit infrastructure |
| Structured Logging      | Reuse          | Existing Pino logging is approved and already integrated                        |
| Request Context         | Reuse          | Request and correlation IDs support diagnostics                                 |
| Transaction Runner      | Reuse          | Existing transaction infrastructure supports atomic workflows                   |
| Repository Pattern      | Reuse          | Frozen architecture requires repository-owned persistence                       |
| Validation Pattern      | Reuse          | Existing Zod/business validation pattern is established                         |
| PFA Module              | Reuse          | Required financial account anchor                                               |
| Charge Sheet Module     | Reuse          | Upstream source of billable posted charges                                      |
| Invoice Module          | Reuse          | Payment target and outstanding basis                                            |
| Billing Dashboard       | Reuse          | Sprint 6 modules should be enabled only after governance                        |
| Number Generation       | Reuse          | Financial document numbering should remain governed and consistent              |
| Error Handling          | Reuse          | Existing application error model preserves API consistency                      |

## 11. Future Extensibility

Sprint 6 should preserve extension seams for:

- Insurance Payments
- Payment Gateway
- Online Payments
- Installments
- Credit Notes
- Adjustments
- Write-offs
- Reports
- Analytics

### Extensibility Principles

- Payment method should be modeled as an extensible business concept.
- Payment source should not assume only cash or patient-paid workflows.
- Allocation should support one-to-many and many-to-one payment/invoice relationships if approved.
- Ledger should be source-event based, allowing future financial event types.
- Settlement should be source-neutral and consume payment, allocation, refund, and adjustment outcomes.
- Receipt should remain immutable and capable of future print/PDF/export integration.
- Refund workflow should allow approval stages without redesign.
- Payment gateway callbacks should be isolated behind future integration adapters.
- Reporting and analytics should consume ledger/read models rather than mutate operational state.

## 12. Architecture Risks

| Risk                                                     | Severity | Mitigation                                                           |
| -------------------------------------------------------- | -------- | -------------------------------------------------------------------- |
| Tight coupling between Payment, Invoice, PFA, and Ledger | High     | Use clear service ownership and orchestration boundaries             |
| Circular dependency between Invoice and Settlement       | High     | Settlement coordinates outcomes; Invoice owns invoice state mutation |
| Transaction explosion across too many modules            | High     | Keep transaction boundaries narrow and source-event scoped           |
| Ledger inconsistency                                     | High     | Ledger event must be atomic with financially material source event   |
| Duplicate financial events                               | High     | Source-event idempotency and duplicate guards are required           |
| Concurrency conflicts on payment allocation              | High     | Require latest state validation and optimistic conflict handling     |
| Refund creating negative balance                         | High     | Settlement validation must prevent negative financial states         |
| Receipt generated for invalid payment                    | Medium   | Receipt Service must validate completed payment state                |
| Performance bottlenecks from deep orchestration          | Medium   | Avoid broad read graphs and use focused repository methods           |
| Future gateway integration forcing redesign              | Medium   | Keep payment source/method extensible                                |
| Reporting needs driving operational schema pressure      | Medium   | Treat reporting/analytics as future read-model consumers             |

## 13. ADR Decisions

### ADR-001: Preserve Modular Billing Subdomain Ownership

Decision:

Payments, Allocations, Receipts, Refunds, Ledger, Settlement, and Invoice Payment Lifecycle remain separate ownership areas under the Billing architecture.

Reason:

Each subdomain has different business rules, states, and failure modes.

Tradeoffs:

More service coordination is required, but module boundaries remain clearer.

Alternatives Considered:

- Single monolithic Revenue Cycle Service.
- Direct repository access across modules.

### ADR-002: Use Synchronous Service Orchestration for Financial Consistency

Decision:

Sprint 6 uses direct internal service orchestration for financially material workflows.

Reason:

Payment, allocation, settlement, and ledger operations require immediate consistency.

Tradeoffs:

Synchronous orchestration can increase coupling, so ownership boundaries must remain explicit.

Alternatives Considered:

- Asynchronous event-driven financial updates.
- Controller-level orchestration.

### ADR-003: Ledger Records Facts, It Does Not Own Source Decisions

Decision:

Ledger Service records immutable financial events but does not decide payment, refund, allocation, or invoice business state.

Reason:

Ledger must be authoritative history, not an all-powerful business workflow owner.

Tradeoffs:

Source services must call ledger consistently.

Alternatives Considered:

- Ledger-driven state machine.
- Direct ledger mutation by all modules.

### ADR-004: Settlement Coordinates Balance Interpretation

Decision:

Outstanding Settlement owns cross-document balance interpretation and coordinates invoice/PFA/payment/refund effects.

Reason:

Balance logic spans multiple modules and should not be duplicated across Payment, Allocation, Refund, and Invoice services.

Tradeoffs:

Settlement becomes a critical orchestration dependency.

Alternatives Considered:

- Put settlement logic in Payment Service.
- Put settlement logic in Invoice Service.
- Duplicate balance logic in each workflow.

### ADR-005: Receipt Remains Immutable

Decision:

Receipt issuance creates immutable proof of payment. Reissue creates a copy rather than changing the original.

Reason:

Healthcare finance requires defensible financial records.

Tradeoffs:

Correction workflows require explicit financial events rather than edits.

Alternatives Considered:

- Editable receipts.
- Receipt cancellation as default correction mechanism.

### ADR-006: Refunds Are Source-Linked Financial Events

Decision:

Refunds must reference original payment context and feed settlement/ledger outcomes.

Reason:

Refunds affect money returned and must preserve traceability to original payment.

Tradeoffs:

Refunds require careful eligibility and duplicate prevention.

Alternatives Considered:

- Standalone negative payments.
- Direct payment amount mutation.

### ADR-007: Prepare for Event-Driven Future Without Requiring It

Decision:

Sprint 6 should define source-event concepts but not depend on asynchronous events for correctness.

Reason:

Future reporting, analytics, gateway integration, and notifications may benefit from events, but core financial consistency must remain immediate.

Tradeoffs:

Some future event refactoring may still be needed.

Alternatives Considered:

- Full event-driven architecture in Sprint 6.
- No event semantics at all.

## 14. Recommended Batch Plan

### Batch 1: Payment Foundation

Scope:

- Payment ownership.
- Payment lifecycle.
- Payment validation.
- Payment repository/service planning.

Why first:

Payments are the source of collected funds and required by allocation, receipt, refund, and ledger.

### Batch 2: Payment Allocation

Scope:

- Payment-to-invoice allocation.
- Available amount validation.
- Invoice outstanding validation.
- Allocation lifecycle.

Why second:

Allocation is the point where payment affects invoice outstanding state.

### Batch 3: Outstanding Settlement and Invoice Payment Lifecycle

Scope:

- Settlement interpretation.
- Invoice paid/partial/unpaid lifecycle.
- PFA balance impact direction.

Why third:

Settlement must be stable before receipt/refund logic depends on paid state.

### Batch 4: Receipts

Scope:

- Receipt generation.
- Receipt reissue/copy behavior.
- Receipt immutability.

Why fourth:

Receipt depends on completed payment and may depend on allocation/settlement policy.

### Batch 5: Refunds

Scope:

- Refund eligibility.
- Refund lifecycle.
- Refund settlement impact.

Why fifth:

Refund depends on completed payment, receipt context, allocation state, and settlement rules.

### Batch 6: Financial Ledger

Scope:

- Ledger event ownership.
- Immutable financial history.
- Source event traceability.

Why sixth:

Ledger architecture should align with all preceding financial source events.

### Batch 7: Audit and Compliance Hardening

Scope:

- Business audit coverage.
- Structured logging alignment.
- Compliance traceability.

Why seventh:

Audit must cover all finalized financial workflows.

### Batch 8: Security and Authorization Verification

Scope:

- Authorization verification.
- Hospital isolation.
- Tenant isolation.
- Negative access scenarios.

Why eighth:

Security must be validated across the full completed workflow surface.

### Batch 9: Enterprise Testing and Release Preparation

Scope:

- End-to-end revenue-cycle validation.
- Regression testing.
- Release readiness.
- Governance documentation.

Why ninth:

Final validation must cover integrated workflows after all modules are available.

## 15. Executive Recommendation

Sprint 6 should proceed to architecture review and planning alignment using this architecture plan as the business-to-technical ownership baseline.

Recommended architecture posture:

- Keep modules separated by ownership.
- Use service orchestration for immediate financial consistency.
- Keep repositories persistence-only.
- Make settlement the cross-document balance coordinator.
- Make ledger the immutable financial history recorder.
- Preserve Sprint 5 PFA, Charge Sheet, Invoice, IAM, RBAC, audit, logging, request context, transaction, validation, and dashboard foundations.
- Defer payment gateway, insurance, installments, credit notes, write-offs, reports, and analytics to future governed sprints unless explicitly approved.

Final architecture decision:

**Sprint 6 Architecture Planning is ready for governance review.**

No implementation is authorized by this document.
