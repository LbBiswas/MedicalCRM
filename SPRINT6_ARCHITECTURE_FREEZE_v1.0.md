# Sprint 6 Architecture Freeze v1.0

## 1. Executive Summary

This document records the official Sprint 6 Architecture Freeze.

Sprint 6 has completed:

- Business Analysis
- Architecture Planning
- Architecture Review
- Architecture Alignment

The architecture is now frozen as the enterprise baseline for all remaining Sprint 6 governance, planning, contract, implementation, testing, and release activities.

This freeze does not redesign Sprint 6, introduce new modules, define APIs, design database changes, generate DTOs, or authorize implementation.

Final freeze status:

🟢 ARCHITECTURE FROZEN

## 2. Architecture Baseline

The approved Sprint 6 architecture is frozen.

Frozen architectural scope:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding Settlement
- Invoice Payment Lifecycle

Frozen architectural principles:

- Existing modular billing architecture is preserved.
- Existing Controller -> Service -> Repository -> Persistence layering is preserved.
- Domain ownership remains explicit and bounded.
- Repositories remain persistence-only.
- Services own business decisions.
- Orchestration remains command-owned and transaction-aware.
- Ledger records immutable facts and does not own source-module decisions.
- Settlement interprets balances and does not own source-module lifecycle.
- Sprint 5 foundations remain the upstream baseline for PFA, Charge Sheet, Invoice, audit, logging, RBAC, request context, and billing navigation.

DDD alignment is frozen as approved. Each module owns its domain behavior and collaborates only through governed service boundaries.

## 3. Financial Invariants

The following financial invariants are frozen for Sprint 6:

1. Money must never disappear.
2. Money must never duplicate.
3. Ledger entries are immutable.
4. Receipts are immutable.
5. Refunds are compensating financial events.
6. Every financial command has exactly one transaction owner.
7. Settlement interprets balances but does not own source-module lifecycle.
8. Repositories never contain business logic.
9. Every financial event must be traceable.
10. Hospital isolation must always be preserved.
11. Payment value must remain traceable to the Patient Financial Account.
12. Allocation must not consume more than the available payment amount.
13. Allocation must not exceed invoice outstanding amount.
14. Refunds must not produce negative refundable balances.
15. Invoice payment state must remain consistent with allocation and refund outcomes.
16. Original receipts must not be rewritten by refund or reprint behavior.
17. Ledger facts must be tied to their source financial event.
18. Corrections must be represented through governed financial events, not silent mutation.

These invariants are mandatory for all downstream Sprint 6 activities.

## 4. Domain Ownership Freeze

| Domain                    | Frozen Ownership                                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Patient Financial Account | Owns patient financial identity, active account validation, account lifecycle context, and financial account boundary.                 |
| Charge Sheet              | Owns charge capture and posted charge-sheet source behavior from the Sprint 5 baseline.                                                |
| Invoice                   | Owns invoice identity, invoice details, payable status, payment lifecycle state, and invoice-level billing constraints.                |
| Payment                   | Owns received money, payment method, payment reference, payment status, payer context, available payment value, and payment lifecycle. |
| Allocation                | Owns application of completed payment value to payable invoice balances.                                                               |
| Receipt                   | Owns issued proof of payment, receipt immutability, and receipt reprint/copy behavior.                                                 |
| Refund                    | Owns refund eligibility, refund amount, refund reason, refund lifecycle, and refund compensation behavior.                             |
| Ledger                    | Owns immutable financial event history and source-event traceability.                                                                  |
| Settlement                | Owns balance interpretation, outstanding amount interpretation, available amount interpretation, and refundable amount interpretation. |
| Invoice Payment Lifecycle | Owns invoice payment-state changes caused by allocation, refund, and settlement outcomes.                                              |

Ownership is final for Sprint 6 unless a formal governance change request is approved.

## 5. Command Ownership Freeze

The following command ownership matrix is frozen.

| Command                          | Primary Owner      | Collaborating Services                                                                                                    | Transaction Owner                                              |
| -------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Create Payment                   | Payment Service    | PFA Service, Invoice Service, Settlement Service, Ledger Service, Audit/Logging                                           | Payment Service                                                |
| Allocate Payment                 | Allocation Service | Payment Service, Invoice Service, Settlement Service, Ledger Service, Audit/Logging                                       | Allocation Service                                             |
| Generate Receipt                 | Receipt Service    | Payment Service, Allocation Service if required, Ledger Service if receipt event is financial or auditable, Audit/Logging | Receipt Service                                                |
| Reprint Receipt                  | Receipt Service    | Audit/Logging, Ledger Service only if reprint is governed as a ledger-trace event                                         | Receipt Service                                                |
| Process Refund                   | Refund Service     | Payment Service, Allocation Service, Settlement Service, Invoice Payment Lifecycle owner, Ledger Service, Audit/Logging   | Refund Service                                                 |
| Post Ledger Event                | Ledger Service     | Source-owning service supplies approved event facts                                                                       | Source-owning financial command service                        |
| Update Invoice Payment Lifecycle | Invoice Service    | Settlement Service, Allocation Service, Refund Service, Ledger Service if lifecycle change is financially material        | Source-owning command service that caused the lifecycle change |

Command ownership rules:

- Each command has one primary owner.
- Each command has one transaction owner.
- Collaborating services do not take over source-module lifecycle ownership.
- Ledger does not initiate business decisions.
- Settlement does not initiate lifecycle transitions.

## 6. Dependency Freeze

The approved dependency direction is frozen:

Patient -> Patient Financial Account -> Charge Sheet -> Invoice -> Payment -> Allocation -> Receipt -> Refund -> Ledger

Settlement and Invoice Payment Lifecycle are approved collaborators for balance interpretation and invoice payment-state consistency.

Dependency constraints:

- No circular dependency is approved.
- No hidden ownership is approved.
- No God Service is approved.
- Repositories remain persistence-only.
- Ledger remains immutable and source-event driven.
- Settlement remains coordination-only.
- Source modules retain lifecycle ownership.
- Cross-module workflows must follow the frozen command ownership matrix.

## 7. Governance Constraints

All future Sprint 6 activities must obey the following frozen constraints:

### DDD Boundaries

- Each financial module must preserve its domain ownership.
- Shared orchestration must not erase bounded contexts.
- Future features must not backdoor new ownership into existing modules.

### Layering Rules

- Controllers may coordinate request handling only.
- Services own business decisions.
- Repositories own persistence access only.
- Persistence models must not drive business behavior directly.

### Orchestration Rules

- Multi-module financial workflows must use the command owner as the orchestration owner.
- Collaborating services must remain bounded to their approved responsibilities.
- Orchestration must not create circular dependencies.

### Transaction Ownership

- Every financial command must have exactly one transaction owner.
- Transaction boundaries must preserve all-or-nothing financial consistency.
- Nested transaction behavior must not be introduced without governance approval.

### Financial Consistency Rules

- Payment, allocation, refund, settlement, invoice lifecycle, and ledger behavior must remain consistent.
- Duplicate financial effects must be prevented.
- Retried commands must not duplicate money movement or ledger facts.

### Immutability Rules

- Ledger entries are immutable.
- Original receipts are immutable.
- Historical financial facts must not be silently rewritten.

### Auditability Requirements

- Every material financial event must be traceable.
- Source event identity must be preserved.
- Hospital isolation must be preserved.
- Actor and request context must be reused where available.

### Extensibility Principles

- Sprint 6 must not hard-code assumptions that block insurance, gateway, installments, adjustments, write-offs, reporting, or analytics.
- Future extension points may be preserved, but deferred features must not be implemented in Sprint 6.

## 8. Deferred Scope Register

The following items are frozen as out of scope for Sprint 6 implementation and must not influence Sprint 6 delivery beyond preserving future extensibility:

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

No deferred item may be introduced into Sprint 6 implementation without formal governance approval.

## 9. Architecture Compliance Requirements

The frozen architecture is mandatory for all future Sprint 6 phases.

### Database Planning

Database planning must preserve domain ownership, financial invariants, traceability, hospital isolation, immutability, and command ownership. Database planning must not redefine architecture ownership.

### Database Review

Database review must verify schema proposals against the frozen architecture. Any schema proposal that causes ownership drift, ledger mutation, receipt mutation, or settlement God Service behavior must be rejected or escalated.

### Backend Contract Planning

Backend contract planning must map commands, DTOs, validation, errors, permissions, and response behavior to the frozen command ownership and domain ownership baseline.

### Contract Review

Contract review must verify no API, DTO, permission, or workflow contract violates the frozen architecture.

### Implementation

Implementation must follow the frozen domain boundaries, service ownership, repository ownership, dependency direction, transaction ownership, and financial invariants.

### Testing

Testing must validate:

- financial consistency
- duplicate prevention
- retry safety
- hospital isolation
- immutable receipts
- immutable ledger entries
- refund compensation behavior
- invoice payment lifecycle consistency
- no unauthorized deferred scope

Any later phase that cannot comply with this frozen architecture must stop and raise a formal governance exception.

## 10. Freeze Certification

| Certification Field           | Value                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture Version          | Sprint 6 Architecture Freeze v1.0                                                                                                     |
| Sprint                        | Sprint 6                                                                                                                              |
| Status                        | Frozen                                                                                                                                |
| Freeze Date                   | 2026-07-28                                                                                                                            |
| Approved Governance Artifacts | `SPRINT6_BUSINESS_ANALYSIS.md`, `SPRINT6_ARCHITECTURE_PLAN.md`, `SPRINT6_ARCHITECTURE_REVIEW.md`, `SPRINT6_ARCHITECTURE_ALIGNMENT.md` |
| Applicable Scope              | Payments, Payment Allocation, Receipts, Refunds, Financial Ledger, Outstanding Settlement, Invoice Payment Lifecycle                  |
| Implementation Authorization  | Not authorized by this freeze                                                                                                         |
| Change Control                | Required for any deviation                                                                                                            |

## 11. Final Governance Decision

🟢 ARCHITECTURE FROZEN

Sprint 6 architecture is officially frozen as the enterprise architectural baseline.

All remaining Sprint 6 planning, contract, implementation, QA, release, and closure activities must comply with this frozen architecture.

No implementation is authorized by this architecture freeze.
