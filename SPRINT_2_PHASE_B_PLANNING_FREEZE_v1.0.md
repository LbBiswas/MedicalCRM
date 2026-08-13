# SPRINT 2 PHASE B PLANNING FREEZE v1.0

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Foundation

Document Type: Official Planning Freeze Baseline

Freeze Status: PLANNING OFFICIALLY FROZEN

Date: 2026-07-25

Source Baseline:

- `SPRINT_2_PHASE_A_FREEZE_v1.0.md`
- `SPRINT_2_PHASE_B_PLANNING_v1.0.md`
- `SPRINT_2_PHASE_B_PLANNING_REVIEW_REPORT.md`

Implementation Status: NOT APPROVED

Next Authorized Governance Activity: Backend Contract Review

## Executive Summary

Sprint 2 Phase B Planning is officially frozen as the Charge Sheet Foundation planning baseline.

This freeze locks the approved planning scope for Charge Sheet Foundation while preserving the Sprint 2 Phase A Patient Financial Account baseline. Phase B planning defines Charge Sheet business purpose, PFA relationship, lifecycle planning, UI planning, backend dependency planning, permission planning, validation planning, security, performance, accessibility, risks, technical debt, and future governance gates.

This freeze does not authorize implementation. Backend APIs, DTOs, permissions, response wrapper, pagination, sorting, lifecycle, audit fields, and error handling remain unfinalized and must be verified during Backend Contract Review.

## Freeze Scope

Frozen planning scope:

- Charge Sheet Foundation
- Charge Sheet List planning
- Charge Sheet Detail planning
- Charge Sheet Summary inside PFA planning
- Charge Sheet Search planning
- Charge Sheet relationship with Patient Financial Account
- Charge Sheet lifecycle planning
- Charge Sheet status model planning
- Charge Sheet numbering strategy planning
- Backend dependency planning
- Permission planning
- Validation planning
- Security planning
- Performance planning
- Accessibility planning
- Risk planning
- Technical debt separation
- Future governance gates

Implementation remains prohibited.

## Governance Validation

| Governance Item                 | Status       | Evidence                                                                        |
| ------------------------------- | ------------ | ------------------------------------------------------------------------------- |
| Phase A Freeze Exists           | PASS         | `SPRINT_2_PHASE_A_FREEZE_v1.0.md` exists and remains the official PFA baseline. |
| Phase B Planning Exists         | PASS         | `SPRINT_2_PHASE_B_PLANNING_v1.0.md` exists as the planning baseline.            |
| Phase B Planning Review Exists  | PASS         | `SPRINT_2_PHASE_B_PLANNING_REVIEW_REPORT.md` exists.                            |
| Planning Review Approved Freeze | PASS         | Review final decision: APPROVED FOR PLANNING FREEZE.                            |
| Phase A Baseline Preserved      | PASS         | Phase B planning extends PFA conceptually and does not reopen Phase A.          |
| Implementation Authorization    | NOT APPROVED | Planning document and review both prohibit implementation.                      |
| Next Governance Gate            | PASS         | Backend Contract Review is the only next authorized governance activity.        |

## Planning Validation

Status: PASS

Planning covers only:

- Charge Sheet Foundation
- Charge Sheet List
- Charge Sheet Detail
- Charge Sheet Summary inside PFA
- Charge Sheet Search

Confirmed exclusions:

- Ledger
- Invoice
- Payments
- Receipts
- Refunds
- Adjustments
- Insurance
- Corporate Billing
- Reports
- Backend implementation
- Frontend implementation
- Prisma changes
- Database changes
- API creation
- DTO creation
- Permission implementation
- Route changes
- Swagger updates

Planning remains bounded to Charge Sheet Foundation and does not introduce unsupported Billing functionality.

## Architecture Validation

Status: PASS

Frozen relationship model:

```text
Patient
  -> Patient Financial Account
  -> Charge Sheet
```

Validation findings:

- Patient remains the clinical and demographic subject.
- Patient Financial Account remains the financial master context.
- Charge Sheet is planned as a downstream financial document under the PFA context.
- No duplicate financial master is introduced.
- No parallel patient financial context is introduced.
- No architecture redesign is authorized.
- No routing redesign is authorized.
- Existing Billing hierarchy remains preserved.
- Phase A PFA list/detail baseline remains unchanged.

## Backend Dependency Validation

Status: PASS

All backend assumptions remain subject to Backend Contract Review.

Backend areas requiring verification:

| Backend Area                      | Freeze Status                      |
| --------------------------------- | ---------------------------------- |
| APIs                              | Subject to Backend Contract Review |
| DTOs                              | Subject to Backend Contract Review |
| Permissions                       | Pending Backend Verification       |
| Response wrapper                  | Subject to Backend Contract Review |
| Pagination                        | Subject to Backend Contract Review |
| Sorting                           | Subject to Backend Contract Review |
| Lifecycle                         | Subject to Backend Contract Review |
| Audit                             | Subject to Backend Contract Review |
| Error handling                    | Subject to Backend Contract Review |
| Tenant scoping                    | Subject to Backend Contract Review |
| Amount precision and formatting   | Subject to Backend Contract Review |
| Numbering strategy implementation | Subject to Backend Contract Review |

Nothing in Phase B Planning is treated as finalized backend contract.

## Technical Debt Validation

Status: PASS

Phase A technical debt carried separately:

- Dedicated Patient ID filter exists in API/hook capability but is not visibly exposed in Phase A PFA list UI.
- Browser QA remains pending before production release validation.
- Full-project typecheck remains blocked by non-PFA legacy debt.

Phase B planning debt identified separately:

- Charge Sheet backend contract is not yet verified.
- Charge Sheet permission namespace is not yet verified.
- Charge Sheet lifecycle operation availability is not yet verified.
- Charge Sheet summary inside PFA depends on backend support.

Legacy HMS debt remains separate and must not be mixed into Phase B planning or implementation unless directly caused by future Billing work.

## Risk Validation

Status: PASS

Frozen risk register:

| Risk                                                                               | Category            | Severity | Frozen Mitigation                                                          |
| ---------------------------------------------------------------------------------- | ------------------- | -------- | -------------------------------------------------------------------------- |
| Backend Charge Sheet contract does not exist or differs from planning assumptions. | Backend Dependency  | High     | Perform Backend Contract Review before implementation.                     |
| Permission names are guessed during implementation.                                | Governance/Security | High     | Keep all permissions Pending Backend Verification.                         |
| Lifecycle model differs from planning assumptions.                                 | Business/Technical  | Medium   | Verify status model and lifecycle operations before exposing actions.      |
| Phase B drifts into invoice, payment, ledger, or reporting scope.                  | Architecture        | High     | Enforce frozen out-of-scope register.                                      |
| Frontend calculates charge totals.                                                 | Financial Integrity | High     | Display backend-provided values only.                                      |
| PFA summary requires unsupported backend query.                                    | Dependency          | Medium   | Defer summary or align to verified backend endpoint after contract review. |

The planning records sufficient mitigations for the identified business, technical, governance, backend dependency, and architecture risks.

## Frozen Planning Baseline Manifest

This manifest is the official reference for Sprint 2 Phase B Backend Contract Review.

### Frozen Business Scope

- Charge Sheet is the first downstream financial document planned after PFA.
- Charge Sheet captures hospital-approved charges before downstream invoice or settlement workflows.
- Charge Sheet belongs to the patient financial context.
- Patient Financial Account remains the financial master record.
- Charge Sheet numbers must be backend-generated.
- Financial totals must be backend-authoritative.

### Frozen Functional Scope

- Charge Sheet List planning.
- Charge Sheet Detail planning.
- Charge Sheet Summary inside PFA planning.
- Charge Sheet Search planning.
- Lifecycle visibility planning only.
- Permission guarding planning only.
- Audit display planning only.

### Frozen Navigation

```text
Billing
  -> Patient Financial Accounts
  -> Charge Sheets
```

Navigation constraints:

- Existing Billing hierarchy is preserved.
- Phase A PFA routes remain unchanged.
- Charge Sheet navigation is conceptual until implementation is authorized.
- Invoice and payment navigation are excluded.
- No routing redesign is authorized.

### Frozen Relationship Model

```text
Patient
  -> Patient Financial Account
  -> Charge Sheet
```

Relationship rules:

- Patient Financial Account is the parent financial context.
- Charge Sheet must not create a parallel account or duplicate financial context.
- Charge Sheet must remain hospital-scoped.
- Charge Sheet must preserve patient/PFA context where backend supports it.

### Frozen Search Scope

Supported planned search scenarios:

- Charge Sheet Number
- Patient
- Status
- Date Range

Search rules:

- Search must be backend-driven.
- Sorting must be backend-driven.
- Pagination must be backend-driven.
- Client-side filtering of all charge sheets is prohibited.
- Invoice, payment, ledger, refund, adjustment, insurance, corporate billing, and report searches are excluded.

### Frozen Security Expectations

- All Charge Sheet screens require authentication.
- RBAC is required for routes and actions.
- Permission names remain Pending Backend Verification.
- Tenant isolation must use existing hospital context infrastructure.
- Frontend must not inject arbitrary hospital identifiers.
- PHI and financial data must be protected.
- Error messages must not expose stack traces, SQL, tokens, or raw internals.
- Audit actor fields must not be written by frontend.

### Frozen Performance Expectations

- Backend pagination is required.
- Backend sorting is required.
- Backend search is required.
- React Query strategy is expected for future implementation.
- Page-level lazy loading is expected for future Charge Sheet screens.
- Duplicate requests must be avoided.
- PFA detail summary must only use efficient backend-supported contextual queries.

### Frozen Accessibility Expectations

- Semantic headings and landmarks.
- Accessible tables and column headers.
- Visible or accessible labels for filters.
- Keyboard-accessible row actions.
- Text status labels, not color-only status communication.
- Clear loading, empty, and error states.
- Responsive layout with discoverable actions.
- Future browser accessibility smoke test required before production release validation.

### Frozen Backend Assumptions

All items in this list remain unverified until Backend Contract Review:

- Charge Sheet search/list endpoint.
- Charge Sheet detail endpoint.
- Charge Sheet by PFA or patient context endpoint.
- Lifecycle action endpoints, if supported.
- Search request DTO.
- List item DTO.
- Detail DTO.
- Pagination DTO.
- Status enum/DTO.
- Audit metadata DTO.
- Summary DTO for PFA context, if supported.
- Response envelope shape.
- Pagination fields.
- Sorting fields.
- Error response format.
- Tenant scoping behavior.
- Permission names.
- Numbering strategy implementation.

### Frozen Out-of-Scope List

- Ledger
- Ledger API
- Ledger route
- Ledger permission
- Invoice screens
- Invoice APIs
- Payment screens
- Payment APIs
- Receipt screens
- Receipt APIs
- Refunds
- Financial adjustments
- Insurance billing
- Corporate billing
- Reports
- Backend implementation
- Frontend implementation
- Prisma changes
- Database changes
- DTO creation
- API creation
- Permission implementation
- React Query implementation
- UI implementation
- Route changes
- Swagger updates
- Architecture redesign
- Scope expansion

## Deferred Scope Register

| Deferred Area               | Reason                                                             |
| --------------------------- | ------------------------------------------------------------------ |
| Ledger                      | Deferred by Phase A Freeze and Phase B Planning scope.             |
| Invoice                     | Downstream dependency after Charge Sheet maturity.                 |
| Payments                    | Requires invoice/payment architecture and contract.                |
| Receipts                    | Requires payment completion workflow.                              |
| Refunds                     | Requires payment and refund governance.                            |
| Financial Adjustments       | Requires adjustment workflow and audit contract.                   |
| Insurance Billing           | Future payer/responsibility workflow.                              |
| Corporate Billing           | Future payer/responsibility workflow.                              |
| Reports                     | Requires stable financial transactions and reporting contracts.    |
| Charge Sheet Implementation | Requires Backend Contract Review and implementation authorization. |

## Future Governance Gates

Required next governance activities:

1. Sprint 2 Phase B Backend Contract Review.
2. Sprint 2 Phase B Planning Alignment if backend contract differs from the frozen planning baseline.
3. Sprint 2 Phase B Implementation Authorization.
4. Sprint 2 Phase B Implementation Review.
5. Sprint 2 Phase B Freeze after implementation and review, if approved.

Backend Contract Review is the only immediately authorized next activity.

## Post-Freeze Rules

Allowed after this Planning Freeze:

- Backend Contract Review
- Documentation updates
- Governance reporting

Not allowed after this Planning Freeze:

- Frontend implementation
- Backend implementation
- Prisma changes
- Database changes
- API creation
- DTO creation
- Permission implementation
- React Query implementation
- UI implementation
- Route changes
- Swagger updates
- Architecture redesign
- Scope expansion

## Planning Freeze Record

| Field                    | Value                                        |
| ------------------------ | -------------------------------------------- |
| Sprint                   | Sprint 2 Phase B                             |
| Module                   | Billing - Charge Sheet Foundation            |
| Freeze Version           | v1.0                                         |
| Planning Baseline        | `SPRINT_2_PHASE_B_PLANNING_v1.0.md`          |
| Review Authority         | `SPRINT_2_PHASE_B_PLANNING_REVIEW_REPORT.md` |
| Source Baseline          | `SPRINT_2_PHASE_A_FREEZE_v1.0.md`            |
| Planning Review Decision | APPROVED FOR PLANNING FREEZE                 |
| Freeze Decision          | PLANNING OFFICIALLY FROZEN                   |
| Implementation Status    | NOT APPROVED                                 |
| Next Authorized Activity | Backend Contract Review                      |
| Planning Alignment       | Required only if backend contract differs    |

## Final Decision

✅ PLANNING OFFICIALLY FROZEN
