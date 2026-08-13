# Sprint 6 Architecture Alignment

## 1. Executive Summary

Sprint 6 Architecture Alignment has been completed using the following source-of-truth governance artifacts:

- `SPRINT6_BUSINESS_ANALYSIS.md`
- `SPRINT6_ARCHITECTURE_PLAN.md`
- `SPRINT6_ARCHITECTURE_REVIEW.md`

The Architecture Review decision was:

🟡 APPROVED WITH MINOR CHANGES

This alignment resolves the minor governance findings without redesigning Sprint 6, expanding scope, designing database/API/DTO/Prisma/Swagger artifacts, or authorizing implementation.

The approved Sprint 6 architecture remains focused on:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding Settlement
- Invoice Payment Lifecycle

Final recommendation:

🟢 READY FOR ARCHITECTURE FREEZE

## 2. Alignment Decisions

The Architecture Review minor findings are resolved as follows:

| Finding                                                                | Alignment Decision                                                                                                                                   | Status   |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| MIN-001: Outstanding Settlement requires ownership guardrails          | Settlement is clarified as a balance interpretation and coordination boundary only.                                                                  | Resolved |
| MIN-002: Refund impact on allocated invoices requires clarification    | Refund semantics are clarified as compensating financial behavior that must preserve allocation, invoice, receipt, settlement, and ledger integrity. | Resolved |
| MIN-003: Command-level transaction ownership must be explicit          | Command ownership and transaction ownership are frozen in the matrix below.                                                                          | Resolved |
| MIN-004: Idempotency strategy should be captured before implementation | Duplicate protection, retry behavior, and idempotency ownership are clarified by domain.                                                             | Resolved |

No architecture redesign is required.

No additional module is introduced.

No implementation is authorized.

## 3. Settlement Guardrails

Outstanding Settlement remains an architectural coordination capability for financial balance interpretation.

Settlement Service MAY:

- Interpret balances across Patient Financial Account, Invoice, Payment, Allocation, Refund, and Ledger context.
- Coordinate balance calculations requested by source-owning services.
- Expose settlement state or settlement interpretation to approved collaborating services.
- Provide consistent outstanding, paid, allocated, available, refundable, and settled balance interpretation.
- Support invoice payment lifecycle decisions through calculated state only.

Settlement Service MUST NOT:

- Own Payment lifecycle.
- Own Invoice lifecycle.
- Own Refund lifecycle.
- Own Receipt lifecycle.
- Own Ledger ownership.
- Own Patient Financial Account lifecycle.
- Persist source financial facts as its own records unless separately governed.
- Initiate source-module business decisions.
- Become the transaction owner for source financial commands.
- Become a God Service.

Settlement remains coordination-only. Source modules continue to own their own business decisions, lifecycle transitions, and transaction boundaries.

## 4. Refund Semantics

Refunds are frozen architecturally as compensating financial events.

### Allocated Payment Refund Behavior

Refunding an allocated payment must not silently mutate historical allocation records.

For an allocated payment, refund behavior must preserve:

- Original payment history.
- Original allocation history.
- Original receipt history.
- Source financial traceability.
- Hospital and PFA consistency.

If refunding affects invoice paid/outstanding interpretation, the effect must be represented through governed compensation and invoice payment lifecycle handling rather than direct historical mutation.

### Settlement Impact

Refunds reduce refundable/settled value according to source-owner rules.

Settlement may interpret the refund impact on:

- refundable balance
- paid balance
- outstanding balance
- settlement state

Settlement must not own the refund lifecycle or invoice lifecycle transition.

### Invoice Payment Lifecycle Impact

Refunds may require invoice payment lifecycle re-evaluation when a refunded amount changes the effective paid state.

Invoice payment lifecycle remains owned by the Invoice domain or by the source-owning command service that caused the financial state change, as governed by transaction ownership.

### Ledger Impact

A processed refund must produce a traceable immutable financial ledger fact when ledger posting is in scope.

Ledger records the approved refund fact. Ledger does not approve the refund, calculate refund eligibility, mutate payment history, mutate receipts, or decide invoice lifecycle.

### Receipt Impact

Refunds must not mutate original receipts.

Receipt history remains immutable. Any refund-related receipt presentation or future refund receipt behavior must be separately governed.

## 5. Command Ownership Matrix

| Command                          | Primary Owner                                 | Collaborating Services                                                                                                                                       | Transaction Owner                                                                         |
| -------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Create Payment                   | Payment Service                               | PFA Service, Invoice Service when invoice-linked, Settlement Service for balance interpretation, Ledger Service for financial event recording, Audit/Logging | Payment Service                                                                           |
| Allocate Payment                 | Allocation Service                            | Payment Service, Invoice Service, Settlement Service, Ledger Service, Audit/Logging                                                                          | Allocation Service                                                                        |
| Generate Receipt                 | Receipt Service                               | Payment Service, Allocation Service when receipt policy requires allocation context, Ledger Service where receipt event is ledger-worthy, Audit/Logging      | Receipt Service                                                                           |
| Reprint Receipt                  | Receipt Service                               | Audit/Logging, Ledger Service only if reprint is governed as a ledger-trace event                                                                            | Receipt Service                                                                           |
| Process Refund                   | Refund Service                                | Payment Service, Allocation Service for allocated-payment context, Settlement Service, Invoice Payment Lifecycle owner, Ledger Service, Audit/Logging        | Refund Service                                                                            |
| Post Ledger Event                | Ledger Service receives approved source facts | Source-owning financial command service supplies source event metadata                                                                                       | Source-owning financial command service                                                   |
| Update Invoice Payment Lifecycle | Invoice Service                               | Settlement Service, Allocation Service, Refund Service, Ledger Service where lifecycle change is financially material                                        | Source-owning command service that caused the lifecycle change unless separately governed |

Command ownership rules:

- Every financial command has one primary owner.
- Every financial command has one transaction owner.
- Collaborating services do not take over lifecycle ownership.
- Ledger records immutable facts but does not decide source-module behavior.
- Settlement interprets balances but does not initiate lifecycle transitions.

## 6. Idempotency Principles

Idempotency is an architectural expectation for retried financial commands and duplicate-submission scenarios.

### Payment

Payment duplicate protection is owned by Payment Service.

Expected behavior:

- Duplicate payment reference handling must prevent duplicate received-money records where the same hospital-scoped financial reference is retried.
- Retried payment creation must not duplicate payment value.
- Payment idempotency must preserve PFA and hospital scope.

### Allocation

Allocation duplicate protection is owned by Allocation Service.

Expected behavior:

- Retried allocation must not consume payment available amount more than once.
- Allocation must not exceed payment availability or invoice outstanding.
- Duplicate payment-to-invoice allocation must be governed by explicit allocation policy.

### Receipt

Receipt duplicate protection is owned by Receipt Service.

Expected behavior:

- Original receipt generation must not create multiple originals for the same governed payment event.
- Receipt reprint creates a governed copy and must not mutate the original receipt.
- Retried reprint behavior must preserve original receipt immutability.

### Refund

Refund duplicate protection is owned by Refund Service.

Expected behavior:

- Retried refund request or processing must not exceed refundable amount.
- Duplicate active refund requests for the same payment, amount, and reason must be prevented where governed.
- Refund processing must not silently rewrite payment, allocation, receipt, or invoice history.

### Ledger

Ledger duplicate protection is owned by Ledger Service in collaboration with the source-owning command service.

Expected behavior:

- One approved source financial event maps to one logical ledger fact.
- Retried source commands must not create duplicate ledger facts.
- Ledger idempotency must be source-event based.
- Ledger remains immutable after posting.

## 7. Dependency Validation

The approved dependency direction remains:

Patient

↓

Patient Financial Account

↓

Charge Sheet

↓

Invoice

↓

Payment

↓

Allocation

↓

Receipt

↓

Refund

↓

Ledger

Settlement and Invoice Payment Lifecycle remain approved collaborators, not ownership replacements.

Validation result:

- No circular dependency is approved.
- Orchestration ownership remains clear through the command ownership matrix.
- Repositories remain persistence-only.
- Ledger remains immutable and source-event driven.
- Settlement remains coordination-only.
- Source modules retain lifecycle ownership.
- Cross-module workflows must follow command-owned transaction boundaries.

## 8. Updated Governance Clarifications

The following clarifications are now part of the aligned Sprint 6 architecture baseline:

1. Settlement cannot own source financial lifecycles.
2. Refunds are compensating financial events, not historical mutation mechanisms.
3. Receipts remain immutable; refund and reprint behavior must not rewrite originals.
4. Ledger records facts supplied by source-owning commands and never initiates source decisions.
5. Every financial command has exactly one transaction owner.
6. Idempotency must be source-command-owned and supported by duplicate guards.
7. Transaction-scoped revalidation is required for money-moving commands during implementation planning.
8. Deferred scope must not enter Sprint 6 write workflows.

Deferred scope remains excluded:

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
- Dashboard analytics
- External reconciliation
- Cashier closing
- Settlement with external systems

## 9. Remaining Risks

No architecture blockers remain.

Residual non-blocking risks:

| Risk                                                | Classification | Mitigation                                                                   |
| --------------------------------------------------- | -------------- | ---------------------------------------------------------------------------- |
| Settlement service drift into over-ownership        | Medium         | Enforce settlement guardrails during contract and implementation governance. |
| Refund implementation ambiguity                     | Medium         | Backend contract freeze must encode refund semantics from this alignment.    |
| Duplicate financial events under retry              | Medium         | Backend contract review must verify idempotency and duplicate-guard design.  |
| Long multi-module transactions                      | Low            | Implementation planning must keep transactions narrow and command-owned.     |
| Future reporting pressure contaminating write model | Low            | Keep reporting and analytics out of Sprint 6 implementation.                 |

## 10. Freeze Readiness Assessment

### Business Alignment

Ready.

The aligned architecture supports the Sprint 6 revenue-cycle workflow without adding scope.

### Module Boundaries

Ready.

Payment, Allocation, Receipt, Refund, Ledger, Settlement, Invoice Lifecycle, and PFA ownership remain bounded.

### Service Ownership

Ready.

Source-owning services remain responsible for their commands, while collaborators remain bounded.

### Transaction Ownership

Ready.

Transaction ownership is now explicit for every listed financial command.

### Financial Consistency

Ready.

Money conservation, receipt immutability, ledger immutability, refund compensation, and allocation integrity are preserved at architecture level.

### Future Extensibility

Ready.

The aligned architecture preserves future paths for insurance, gateways, reporting, analytics, adjustments, and write-offs without implementing deferred scope.

## 11. Final Recommendation

Sprint 6 Architecture Alignment is complete.

All minor Architecture Review findings have been resolved through governance clarification.

No redesign is required.

No additional alignment phase is required.

Final recommendation:

🟢 READY FOR ARCHITECTURE FREEZE

Recommended next governance activity:

SPRINT6_ARCHITECTURE_FREEZE_v1.0
