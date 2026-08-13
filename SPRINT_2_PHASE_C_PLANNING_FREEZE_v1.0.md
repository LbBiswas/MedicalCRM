# Sprint 2 Phase C Planning Freeze v1.0

## Document Metadata

| Field                    | Value                                       |
| ------------------------ | ------------------------------------------- |
| Project                  | Hospital Management System (HMS)            |
| Module                   | Billing                                     |
| Sprint                   | Sprint 2 Phase C                            |
| Document Type            | Planning Freeze                             |
| Version                  | v1.0                                        |
| Status                   | OFFICIALLY FROZEN                           |
| Freeze Date              | 2026-07-25                                  |
| Governance Authority     | Enterprise Architecture Review Board (EARB) |
| Implementation Baseline  | SPRINT_2_PHASE_C_PLANNING_ALIGNMENT_v1.0.md |
| Next Governance Activity | SPRINT_2_PHASE_C_IMPLEMENTATION_v1.0        |

## Executive Summary

Sprint 2 Phase C planning is officially frozen for the Charge Sheet lifecycle and mutation workflows. The planning baseline has completed architecture review, backend contract verification, and planning alignment. The aligned planning scope is now locked for implementation.

This freeze authorizes implementation to proceed only within the approved baseline. No additional endpoints, DTOs, permissions, lifecycle states, validation rules, frontend workflows, backend assumptions, or deferred features may be introduced without an approved governance change or hotfix.

## Source Documents

| Document                                           | Role                                       |
| -------------------------------------------------- | ------------------------------------------ |
| ARCHITECTURE_FREEZE_v1.0.md                        | Frozen architecture baseline               |
| SPRINT_2_PHASE_B_FREEZE_v1.0.md                    | Read-only Charge Sheet foundation baseline |
| SPRINT_2_PHASE_C_PLANNING_v1.0.md                  | Initial Phase C planning                   |
| SPRINT_2_PHASE_C_BACKEND_CONTRACT_REVIEW_REPORT.md | Backend source-of-truth verification       |
| SPRINT_2_PHASE_C_PLANNING_ALIGNMENT_v1.0.md        | Final aligned planning baseline            |

## Governance Gate Matrix

| Governance Gate                          | Status |
| ---------------------------------------- | ------ |
| Architecture Freeze                      | PASS   |
| Sprint 0 Freeze                          | PASS   |
| Sprint 1 Freeze                          | PASS   |
| Sprint 2 Phase A Freeze                  | PASS   |
| Sprint 2 Phase B Freeze                  | PASS   |
| Sprint 2 Phase C Planning                | PASS   |
| Sprint 2 Phase C Backend Contract Review | PASS   |
| Sprint 2 Phase C Planning Alignment      | PASS   |

## Frozen Scope Matrix

| Feature                            | Status |
| ---------------------------------- | ------ |
| Create Charge Sheet                | FROZEN |
| Update Draft Charge Sheet          | FROZEN |
| Submit Charge Sheet                | FROZEN |
| Verify Charge Sheet                | FROZEN |
| Post Charge Sheet                  | FROZEN |
| Soft Delete / Cancel Charge Sheet  | FROZEN |
| Charge Item Replacement            | FROZEN |
| Optimistic Locking                 | FROZEN |
| Audit Information Display          | FROZEN |
| Backend-Derived Amount Calculation | FROZEN |
| Permission-Based Actions           | FROZEN |
| Confirmation Dialogs               | FROZEN |
| React Query Mutation Planning      | FROZEN |
| Browser QA Planning                | FROZEN |

## Frozen API Matrix

| Endpoint                          | Method | Status |
| --------------------------------- | ------ | ------ |
| /billing/charge-sheets            | POST   | FROZEN |
| /billing/charge-sheets/:id        | PUT    | FROZEN |
| /billing/charge-sheets/:id/submit | PATCH  | FROZEN |
| /billing/charge-sheets/:id/verify | PATCH  | FROZEN |
| /billing/charge-sheets/:id/post   | PATCH  | FROZEN |
| /billing/charge-sheets/:id        | DELETE | FROZEN |
| /billing/charge-sheets/search     | POST   | FROZEN |
| /billing/charge-sheets/:id        | GET    | FROZEN |

No additional Charge Sheet Phase C endpoints are approved.

## Frozen DTO Matrix

| DTO                      | Status |
| ------------------------ | ------ |
| CreateChargeSheetDto     | FROZEN |
| UpdateChargeSheetDto     | FROZEN |
| ChargeSheetVersionDto    | FROZEN |
| SearchChargeSheetsDto    | FROZEN |
| ChargeSheetResponseDto   | FROZEN |
| PaginatedChargeSheetsDto | FROZEN |

Submit, Verify, Post, and Delete workflows must use ChargeSheetVersionDto. No separate Submit, Verify, Post, Delete, Archive, Reject, or Reopen DTOs are approved.

## Frozen Permission Matrix

| Permission                    | Status |
| ----------------------------- | ------ |
| billing.charge-sheet.read     | FROZEN |
| billing.charge-sheet.create   | FROZEN |
| billing.charge-sheet.update   | FROZEN |
| billing.charge-sheet.delete   | FROZEN |
| billing.charge-sheet.finalize | FROZEN |

No additional Charge Sheet permissions are approved for Sprint 2 Phase C.

## Frozen Lifecycle Matrix

| State / Transition     | Status                         |
| ---------------------- | ------------------------------ |
| DRAFT                  | FROZEN                         |
| SUBMITTED              | FROZEN                         |
| VERIFIED               | FROZEN                         |
| POSTED                 | FROZEN                         |
| CANCELLED              | FROZEN                         |
| ARCHIVED               | FROZEN AS READ-ONLY ENUM STATE |
| DRAFT -> SUBMITTED     | FROZEN                         |
| SUBMITTED -> VERIFIED  | FROZEN                         |
| VERIFIED -> POSTED     | FROZEN                         |
| DRAFT -> CANCELLED     | FROZEN                         |
| SUBMITTED -> CANCELLED | FROZEN                         |
| REJECTED               | NOT APPROVED                   |
| REOPENED               | NOT APPROVED                   |
| Archive UI Action      | NOT APPROVED                   |

ARCHIVED may be displayed if returned by the backend, but no archive workflow or UI action is approved in Sprint 2 Phase C.

## Frozen Validation Matrix

| Validation                                | Status |
| ----------------------------------------- | ------ |
| Active Patient Financial Account required | FROZEN |
| Approved Service Version required         | FROZEN |
| Duplicate Service Version prevention      | FROZEN |
| Draft-only update                         | FROZEN |
| Expected Version required                 | FROZEN |
| Valid lifecycle transitions only          | FROZEN |
| Delete blocked by invoice activity        | FROZEN |
| Maximum 100 charge items                  | FROZEN |
| Hospital scope enforcement                | FROZEN |
| Actor context required                    | FROZEN |

## Deferred Scope Matrix

| Deferred Feature                          | Reason                                                                              |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| Archive UI                                | Backend exposes ARCHIVED as a read-only enum state; no archive endpoint is approved |
| Date Range Search                         | Not supported by the verified backend contract                                      |
| Direct PFA Filter                         | Not supported by the verified backend contract                                      |
| Invoice                                   | Explicitly out of scope for Phase C                                                 |
| Ledger                                    | Explicitly out of scope for Phase C                                                 |
| Payments                                  | Explicitly out of scope for Phase C                                                 |
| Refunds                                   | Explicitly out of scope for Phase C                                                 |
| Financial Adjustments                     | Explicitly out of scope for Phase C                                                 |
| Reports                                   | Explicitly out of scope for Phase C                                                 |
| Rejected Workflow                         | Not approved by backend lifecycle contract                                          |
| Reopened Workflow                         | Not approved by backend lifecycle contract                                          |
| Cancellation Reason Requirement           | Not supported by the verified backend delete contract                               |
| Frontend Authoritative Amount Calculation | Backend owns authoritative financial amount calculation                             |

## Implementation Readiness Matrix

| Area             | Status    |
| ---------------- | --------- |
| Planning         | FROZEN    |
| Backend Contract | VERIFIED  |
| Alignment        | COMPLETED |
| API              | READY     |
| DTO              | READY     |
| Permissions      | READY     |
| Validation       | READY     |
| Lifecycle        | READY     |
| Scope            | FROZEN    |

## Freeze Declaration

Sprint 2 Phase C Planning is officially frozen.

SPRINT_2_PHASE_C_PLANNING_ALIGNMENT_v1.0.md is the implementation baseline for Sprint 2 Phase C.

After this freeze, no planning changes are permitted unless approved through governance change control or a formally approved hotfix. Implementation must follow the frozen planning baseline exactly.

Sprint 2 Phase C implementation may proceed only within the frozen scope, APIs, DTOs, permissions, lifecycle states, validation rules, deferred scope, and implementation readiness constraints defined in this document.

## Next Governance Activity

The next approved governance activity is:

SPRINT_2_PHASE_C_IMPLEMENTATION_v1.0

No implementation work is authorized outside this frozen planning baseline.

## Final Decision

✅ SPRINT 2 PHASE C PLANNING OFFICIALLY FROZEN
