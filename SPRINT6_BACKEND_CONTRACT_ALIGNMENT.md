# Sprint 6 Backend Contract Alignment

## 1. Executive Summary

This document records Sprint 6 Backend Contract Alignment.

Sprint 6 has completed:

- Business Analysis
- Architecture Planning
- Architecture Review
- Architecture Alignment
- Architecture Freeze
- Database Planning
- Database Review
- Database Alignment
- Database Freeze
- Backend Contract Planning
- Backend Contract Review

The Backend Contract Review decision was:

🟡 APPROVED WITH MINOR CHANGES

This alignment exists only to resolve the three approved minor Backend Contract Review findings before Backend Contract Freeze. It preserves the frozen Architecture and Database baselines and does not redesign backend contracts, introduce implementation details, define endpoints, generate DTOs, generate Swagger, or authorize implementation.

All minor findings are resolved through governance clarification.

Final recommendation:

🟢 READY FOR BACKEND CONTRACT FREEZE

## 2. Resolution of Review Findings

### MIN-001: Refund Approval Separation

Review finding:

Refund approval authority is recognized in Backend Contract Planning, but it must become a mandatory contract governance checkpoint before freeze.

Alignment resolution:

Refund approval and refund processing are formally separated as independently governed responsibilities.

Governance clarification:

- Refund approval authority governs whether a refund is permitted.
- Refund processing authority governs execution of an approved or otherwise eligible refund.
- Refund approval and refund processing responsibilities must not overlap unless explicitly approved by later governance.
- Refund remains the owner of refund eligibility, reason, amount, lifecycle, and compensating event behavior.
- Approval authority does not own payment, allocation, settlement, invoice lifecycle, receipt, or ledger domains.
- Refund processing must preserve hospital isolation, PFA traceability, financial integrity, and auditability.
- Any contract that allows refund processing must explicitly account for approval governance where required.
- Refund approval decisions and refund processing actions must be auditable as separate governance-relevant events where both occur.

Status:

Resolved.

### MIN-002: Ledger Write Contract

Review finding:

Ledger write behavior is planned as internal to source financial command workflows, but this must be explicit before contract freeze.

Alignment resolution:

Ledger write behavior is formally clarified as internal-only and source-command governed.

Governance clarification:

- Ledger write behavior is internal-only.
- Ledger must not expose public financial write operations.
- Ledger records approved financial facts only.
- Ledger never owns source-module business decisions.
- Ledger never determines payment, allocation, receipt, refund, settlement, or invoice lifecycle eligibility.
- Ledger event posting must be initiated by the source-owning financial command service.
- Each source financial event maps to exactly one logical ledger fact.
- Ledger writes must preserve hospital, PFA, source event, actor where available, request/correlation context where available, and audit traceability.
- Any public or operator-facing ledger write contract is prohibited unless a future formal governance change approves it.

Status:

Resolved.

### MIN-003: Retry & Concurrency Governance

Review finding:

Idempotency expectations are planned, but concrete retry and concurrency governance must be confirmed before backend contract freeze.

Alignment resolution:

Retry safety, duplicate request governance, optimistic concurrency expectations, and financial consistency expectations are clarified at the governance level.

Governance clarification:

- Financial commands must remain retry-safe.
- Duplicate retries must never duplicate financial effects.
- Payment retries must not create duplicate payments.
- Allocation retries must not consume available payment value more than once.
- Receipt generation retries must not create duplicate original receipts.
- Receipt reprint retries must not mutate the original receipt.
- Refund retries must not refund value more than once.
- Ledger retries must not create duplicate logical ledger facts.
- Concurrent financial commands must preserve frozen financial invariants.
- Optimistic concurrency expectations apply where command execution depends on mutable financial state such as payment availability, invoice outstanding, refundable value, or lifecycle status.
- Transaction-scoped validation must preserve all-or-nothing financial consistency.
- Implementation mechanisms remain deferred to later governed contract and implementation phases.

Status:

Resolved.

## 3. Backend Governance Clarification Register

### GC-001: Refund Governance

Refund approval authority and refund processing authority remain independently governed.

The same role, actor, or workflow may perform both only if explicitly approved by later governance.

### GC-002: Refund Ownership

Refund owns compensating financial events.

Refund does not own Payment lifecycle, Allocation lifecycle, Receipt lifecycle, Invoice lifecycle, Ledger decisions, or Settlement ownership.

### GC-003: Refund Auditability

Refund approval decisions and refund processing actions must be traceable and auditable where both are part of the governed workflow.

### GC-004: Ledger Governance

Ledger write behavior is internal-only.

Ledger cannot expose public financial write operations.

Ledger records approved financial facts supplied by source-owning financial command services.

### GC-005: Ledger Source Ownership

Ledger does not decide source event validity.

The source-owning command service remains responsible for business validation, transaction ownership, and command authorization.

### GC-006: Ledger Duplicate Governance

Each source financial event maps to exactly one logical ledger fact.

Duplicate retries must never create duplicate ledger facts.

### GC-007: Retry Governance

Financial commands must remain retry-safe.

Duplicate retries must never duplicate payment, allocation, receipt, refund, or ledger effects.

### GC-008: Concurrency Governance

Concurrent financial commands must preserve financial integrity.

No governance-approved workflow may violate frozen financial invariants.

### GC-009: Optimistic Concurrency Expectation

Optimistic concurrency must be considered where commands depend on mutable financial state, including payment availability, invoice outstanding, refundable amount, lifecycle status, and source-event uniqueness.

### GC-010: Implementation Boundary

This alignment defines governance expectations only.

It does not define endpoint design, request bodies, response bodies, DTOs, validation code, routes, Swagger, Prisma, SQL, migrations, or implementation mechanisms.

## 4. Governance Validation

| Governance Area           | Alignment Validation                                                           |
| ------------------------- | ------------------------------------------------------------------------------ |
| Architecture Freeze       | Aligned. No architecture decision is changed.                                  |
| Database Freeze           | Aligned. No database ownership or aggregate boundary is changed.               |
| Backend Contract Planning | Aligned. Planning scope is preserved.                                          |
| Backend Contract Review   | Aligned. All three minor findings are resolved.                                |
| Domain Ownership          | Aligned. Source-domain ownership remains intact.                               |
| DDD                       | Aligned. Bounded contexts and aggregate ownership remain preserved.            |
| Financial Invariants      | Aligned. Retry and concurrency clarifications strengthen invariant protection. |
| Transaction Ownership     | Aligned. Source-command transaction ownership remains authoritative.           |
| Hospital Isolation        | Aligned. All commands remain hospital-scoped.                                  |
| Settlement Guardrails     | Aligned. Settlement remains balance interpretation only.                       |
| Ledger Guardrails         | Aligned. Ledger remains immutable and internal-write governed.                 |

No remaining governance conflict was identified.

## 5. Backend Contract Freeze Readiness Matrix

| Area                    | Readiness | Assessment                                                                                                                             |
| ----------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture Compliance | Ready     | Backend contract alignment preserves the Architecture Freeze.                                                                          |
| Database Compliance     | Ready     | Backend contract alignment preserves the Database Freeze.                                                                              |
| Contract Ownership      | Ready     | Command and resource ownership are clear.                                                                                              |
| Resource Planning       | Ready     | Logical resources remain domain-owned and non-overloaded.                                                                              |
| Command Planning        | Ready     | All planned commands have owners and transaction owners.                                                                               |
| Query Planning          | Ready     | Query planning preserves authorization, filtering, sorting, pagination, and hospital scope.                                            |
| Validation Strategy     | Ready     | Business, financial, ownership, hospital, lifecycle, reference, duplicate, retry, and concurrency validation expectations are aligned. |
| Authorization           | Ready     | Refund approval separation and ledger internal-write governance are clarified.                                                         |
| Error Contracts         | Ready     | Error categories remain complete for contract freeze.                                                                                  |
| Response Contracts      | Ready     | Response philosophy remains consistent, traceable, paginated where applicable, and version-ready.                                      |
| Audit & Observability   | Ready     | Audit expectations are clarified for refunds, ledger, retry, and financial command traceability.                                       |
| Financial Integrity     | Ready     | Frozen financial invariants are preserved.                                                                                             |
| Governance              | Ready     | Review findings are resolved and contract freeze can proceed.                                                                          |

## 6. Final Recommendation

🟢 READY FOR BACKEND CONTRACT FREEZE

Sprint 6 Backend Contract Alignment is complete.

All minor findings from Backend Contract Review have been resolved through governance clarification.

Recommended next activity:

SPRINT6_BACKEND_CONTRACT_FREEZE_v1.0

No APIs, endpoints, controllers, services, repositories, DTOs, validators, Swagger/OpenAPI, routes, Prisma, SQL, migrations, or implementation work is authorized by this alignment.
