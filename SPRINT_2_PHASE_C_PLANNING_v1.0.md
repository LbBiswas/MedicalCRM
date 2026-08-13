# SPRINT 2 PHASE C PLANNING v1.0

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Lifecycle and Mutation Workflows

Document Type: Official Sprint Planning

Planning Authority: Enterprise Architecture Board (EARB), Principal Frontend Architect, Principal Backend Architect, Healthcare Billing Domain Expert, Product Architect, QA Governance Board, Security Architect, and Enterprise Software Delivery Planner

Status: PLANNING BASELINE

Planning Date: 2026-07-25

## Executive Summary

Sprint 2 Phase C plans the next Billing frontend and workflow layer on top of the frozen Sprint 2 Phase B read-only Charge Sheet Foundation.

Phase B froze:

- Charge Sheet List
- Charge Sheet Detail
- Backend Search
- Backend Pagination
- Backend Sorting
- Read Permission
- Patient Context
- Charge Item Display
- Loading, Empty, Error, Not Found, and Access Denied states
- React Query Integration
- Approved Routing

Phase C plans Charge Sheet lifecycle and mutation workflows. It introduces governed planning for creating, updating, submitting, verifying, posting, and cancelling/deleting Charge Sheets, subject to verified backend rules and governance approval before implementation.

This document is planning only. It does not authorize implementation, code changes, backend changes, database changes, Prisma changes, API changes, or permission changes.

## Business Context

Charge Sheets are operational financial documents used to capture patient charges before downstream invoicing, ledger posting, payments, receipts, refunds, and financial adjustments.

The business need for Phase C is to allow authorized billing users to move a Charge Sheet from initial preparation through controlled review and posting readiness. The workflow must protect financial integrity, hospital tenant boundaries, patient context, auditability, and lifecycle correctness.

Phase C depends on the frozen PFA foundation from Sprint 2 Phase A and the frozen read-only Charge Sheet foundation from Sprint 2 Phase B. It must not alter those baselines except through an approved governance cycle.

## Planning Scope

In scope for planning:

- Create Charge Sheet
- Update Draft Charge Sheet
- Submit Charge Sheet
- Verify Charge Sheet
- Post Charge Sheet
- Cancel/Delete Charge Sheet, subject to backend rules
- Charge Item management
- Status transition workflow
- Permission-based actions
- Confirmation dialogs
- Form validation
- Audit information display
- Mutation loading, success, conflict, and error handling
- React Query cache refresh strategy
- Browser QA planning

Out of scope:

- Invoice
- Ledger
- Payments
- Refunds
- Financial adjustments
- Reports
- Dashboard analytics
- Advanced financial workflows
- Backend redesign
- Database redesign
- Prisma schema changes
- New API contract design beyond planning assumptions

## User Stories

| ID   | User Story                                                                                                                                                          | Priority |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| C-01 | As an authorized billing user, I can create a draft Charge Sheet for a patient so that billable services can be captured before invoicing.                          | High     |
| C-02 | As an authorized billing user, I can add, edit, and remove charge items while the Charge Sheet is in draft so that billing data remains accurate before submission. | High     |
| C-03 | As an authorized billing user, I can submit a draft Charge Sheet for verification so that it enters the financial review process.                                   | High     |
| C-04 | As an authorized verifier, I can verify a submitted Charge Sheet so that approved charges can move toward posting.                                                  | High     |
| C-05 | As an authorized billing user, I can post a verified Charge Sheet so that charges become ready for downstream financial processing.                                 | High     |
| C-06 | As an authorized billing user, I can cancel/delete an allowed Charge Sheet with a reason so that invalid or erroneous charge capture is controlled and audited.     | Medium   |
| C-07 | As an authorized user, I can see available actions based on status and permissions so that the UI prevents invalid lifecycle operations.                            | High     |
| C-08 | As an auditor or billing manager, I can view audit and lifecycle metadata so that financial accountability is traceable.                                            | High     |
| C-09 | As a user without mutation permissions, I can still view read-only Charge Sheet information when I have read permission, but cannot perform lifecycle actions.      | High     |

## Workflow Overview

### End-to-End Workflow

```text
Patient Financial Account Context
        |
        v
Create Draft Charge Sheet
        |
        v
Add / Update / Remove Charge Items
        |
        v
Submit Charge Sheet
        |
        v
Verify Charge Sheet
        |
        v
Post Charge Sheet
        |
        v
Downstream Billing Workflows
```

### Status Transition Model

Planned lifecycle transitions:

```text
DRAFT
  | submit
  v
SUBMITTED
  | verify
  v
VERIFIED
  | post
  v
POSTED
```

Cancellation/deletion planning:

```text
DRAFT or SUBMITTED
  | cancel/delete, subject to backend rules
  v
CANCELLED
```

Archived status remains out of Phase C implementation planning unless a verified backend endpoint and governance approval exist before Phase C implementation.

### Transition Rules

| Current Status | Action             | Target Status                            | Actor                       | Notes                                                      |
| -------------- | ------------------ | ---------------------------------------- | --------------------------- | ---------------------------------------------------------- |
| DRAFT          | Update             | DRAFT                                    | Authorized billing editor   | Draft-only update.                                         |
| DRAFT          | Submit             | SUBMITTED                                | Authorized billing editor   | Requires valid charge items and expected version.          |
| SUBMITTED      | Verify             | VERIFIED                                 | Authorized verifier         | Requires verification permission and expected version.     |
| VERIFIED       | Post               | POSTED                                   | Authorized poster/finalizer | Requires posting/finalize permission and expected version. |
| DRAFT          | Cancel/Delete      | CANCELLED                                | Authorized billing user     | Subject to backend rules.                                  |
| SUBMITTED      | Cancel/Delete      | CANCELLED                                | Authorized billing user     | Subject to backend rules.                                  |
| VERIFIED       | Cancel/Delete      | Blocked unless backend explicitly allows | N/A                         | Must follow backend rule.                                  |
| POSTED         | Edit/Cancel/Delete | Blocked unless backend explicitly allows | N/A                         | Financial finality must be preserved.                      |

## Functional Requirements

### Create Charge Sheet

- Provide a create workflow only if backend contract verification confirms the endpoint, DTO, validation rules, permission, and response shape.
- Patient context must be selected or resolved through existing approved patient/PFA context.
- User must add at least one charge item.
- Charge Sheet number must remain backend-generated.
- Hospital context must come from authenticated tenant context, not user input.

### Update Draft Charge Sheet

- Allow updates only for `DRAFT` status.
- Preserve optimistic locking with expected version if required by backend contract.
- Allow charge item add/update/remove only within backend-approved draft update rules.
- Refresh detail/list state after successful update.

### Submit Charge Sheet

- Show submit action only when status and permission allow.
- Require confirmation before mutation.
- Submit must use backend-approved version/conflict handling.
- On success, status must update to `SUBMITTED`.

### Verify Charge Sheet

- Show verify action only for authorized verifier role/permission and allowed status.
- Require confirmation before mutation.
- On success, status must update to `VERIFIED`.
- Audit information must display verifier/time fields if returned by backend.

### Post Charge Sheet

- Show post action only for authorized finalizer/poster role/permission and allowed status.
- Require confirmation before mutation.
- On success, status must update to `POSTED`.
- Posted Charge Sheet must be treated as non-editable by the UI unless future governance approves otherwise.

### Cancel/Delete Charge Sheet

- Allow only for backend-approved statuses.
- Require confirmation.
- Require cancellation reason if backend validation requires it.
- On success, status should show `CANCELLED` and audit/cancellation information should refresh.

### Charge Item Management

- Draft Charge Sheets may include charge item management subject to backend DTO rules.
- Charge item fields must follow backend-approved catalog/pricing model.
- UI must not calculate or persist financial values that backend owns unless backend explicitly requires client-provided values.
- Display charge item status and posting status.

### Permission-Based Actions

- Hide or disable actions that the current user cannot perform.
- Preserve read-only access for users with `billing.charge-sheet.read`.
- Do not infer permissions from role names only; use existing permission infrastructure.

## Non-Functional Requirements

| Area            | Requirement                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| Reliability     | Mutations must handle network failure, validation failure, authorization failure, conflict, and server error states.  |
| Integrity       | Backend remains source of truth for numbering, totals, lifecycle transitions, audit, hospital scope, and concurrency. |
| Usability       | Actions must be visible, clear, permission-aware, and guarded by confirmations where financial state changes occur.   |
| Accessibility   | Forms, dialogs, error messages, tables, and actions must support keyboard navigation and screen readers.              |
| Security        | No client-supplied hospital or audit fields. Existing auth, tenant, and permission infrastructure must be reused.     |
| Performance     | List/detail cache refresh must be targeted. Avoid unnecessary duplicate fetches after mutation.                       |
| Maintainability | Reuse existing Billing Phase A/B structure, shared components, axios instance, query keys, and route hierarchy.       |

## Permission Planning

Phase C must verify backend permission names before implementation. Planning assumes the following existing backend permission categories from Phase B contract context:

| Workflow                   | Planned Permission                                                                |
| -------------------------- | --------------------------------------------------------------------------------- |
| Read Charge Sheet          | `billing.charge-sheet.read`                                                       |
| Create Charge Sheet        | `billing.charge-sheet.create`                                                     |
| Update Draft Charge Sheet  | `billing.charge-sheet.update`                                                     |
| Submit Charge Sheet        | `billing.charge-sheet.update` or backend-approved submit permission if verified   |
| Verify Charge Sheet        | `billing.charge-sheet.finalize` or backend-approved verify permission if verified |
| Post Charge Sheet          | `billing.charge-sheet.finalize` or backend-approved post permission if verified   |
| Cancel/Delete Charge Sheet | `billing.charge-sheet.delete`                                                     |

Implementation must stop and document a mismatch if actual backend permission names differ.

## Validation Planning

Validation planning must be contract-driven. Before implementation, verify backend validators and DTO rules.

Expected validation categories:

- Required patient context
- Required source module/source reference if backend requires them
- Minimum one charge item
- Valid service/catalog reference where required
- Valid quantity
- Valid amount if amount is client-supplied by the approved contract
- Draft-only update
- Valid lifecycle status transition
- Expected version required for optimistic locking
- Cancellation reason required when applicable
- Hospital tenant ownership
- Patient ownership within hospital
- Active PFA/business eligibility if backend enforces it
- Duplicate or invalid charge item handling
- Authorization failure handling
- Validation error display per field when backend returns structured errors

Frontend validation should prevent obvious invalid submissions but must not replace backend validation.

## UI Planning

### New or Enhanced Screens

| Screen               | Planned Scope                                                                        |
| -------------------- | ------------------------------------------------------------------------------------ |
| Charge Sheet Create  | Create draft Charge Sheet, select patient/context, manage charge items, save draft.  |
| Charge Sheet Edit    | Update draft Charge Sheet only.                                                      |
| Charge Sheet Detail  | Add lifecycle action bar, status-aware actions, audit/cancellation metadata refresh. |
| Charge Item Editor   | Add/edit/remove charge items in draft context only.                                  |
| Confirmation Dialogs | Submit, verify, post, cancel/delete confirmations.                                   |
| Mutation Feedback    | Success, validation, conflict, forbidden, and server error states.                   |

### UI State Planning

- Loading state for create/edit/detail mutations.
- Disabled buttons while mutation is pending.
- Field-level validation messages where applicable.
- Form-level backend error summary.
- Conflict message when expected version is stale.
- Access denied state for users without required mutation permissions.
- Read-only detail view for statuses that cannot be edited.

### Navigation Planning

Phase C must preserve existing Billing route hierarchy.

Potential route planning, subject to route governance and existing patterns:

- `/billing/charge-sheets/new`
- `/billing/charge-sheets/:id/edit`
- Existing `/billing/charge-sheets`
- Existing `/billing/charge-sheets/:id`

No route may be added during implementation unless Phase C implementation approval confirms it.

## API Planning Assumptions

Implementation must verify the actual backend API contract before integration.

Planning assumptions based on Phase B backend contract review context:

| Workflow                   | Method   | Endpoint                            | Status                                       |
| -------------------------- | -------- | ----------------------------------- | -------------------------------------------- |
| Create Charge Sheet        | `POST`   | `/billing/charge-sheets`            | Planning assumption                          |
| Update Draft Charge Sheet  | `PUT`    | `/billing/charge-sheets/:id`        | Planning assumption                          |
| Submit Charge Sheet        | `PATCH`  | `/billing/charge-sheets/:id/submit` | Planning assumption                          |
| Verify Charge Sheet        | `PATCH`  | `/billing/charge-sheets/:id/verify` | Planning assumption                          |
| Post Charge Sheet          | `PATCH`  | `/billing/charge-sheets/:id/post`   | Planning assumption                          |
| Cancel/Delete Charge Sheet | `DELETE` | `/billing/charge-sheets/:id`        | Planning assumption subject to backend rules |

API integration rules:

- Use existing shared axios instance.
- Use existing auth/tenant handling.
- Use backend response wrapper exactly.
- Do not invent endpoints.
- Do not send hospitalId, createdBy, updatedBy, audit fields, or generated numbers from the frontend.
- Stop implementation if backend endpoint, DTO, response structure, permission name, or pagination/response wrapper differs from this planning baseline.

## Risk Register

| Risk                                                           | Impact | Mitigation                                                                       |
| -------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------- |
| Backend mutation contract differs from planning assumptions.   | High   | Verify contract before implementation and stop on mismatch.                      |
| Lifecycle action visibility diverges from backend rules.       | High   | Drive action availability from status plus verified permissions.                 |
| Optimistic locking not handled clearly in UI.                  | High   | Plan explicit stale-version conflict messaging and refresh path.                 |
| UI calculates financial totals incorrectly.                    | High   | Treat backend as source of truth for totals unless contract requires otherwise.  |
| Posted/verified data accidentally remains editable.            | High   | Enforce status-based read-only UI states.                                        |
| Cancellation/deletion semantics are ambiguous.                 | Medium | Verify backend rules before implementation.                                      |
| Billing landing navigation minor UX debt remains from Phase B. | Medium | Consider surfacing Charge Sheet navigation if approved in Phase C UI scope.      |
| Select label accessibility debt remains from Phase B.          | Low    | Improve explicit label association during Phase C form/control work if approved. |
| Project-wide TypeScript legacy debt affects validation gates.  | Medium | Separate Sprint-owned errors from legacy technical debt.                         |

## Dependency Register

| Dependency                                    | Required For                           | Status                            |
| --------------------------------------------- | -------------------------------------- | --------------------------------- |
| Sprint 2 Phase A PFA Foundation               | Patient financial account context      | Frozen                            |
| Sprint 2 Phase B Charge Sheet Read Foundation | List/detail/routing/query baseline     | Frozen                            |
| Existing auth flow                            | All protected workflows                | Existing                          |
| Existing tenant context                       | Hospital scoping                       | Existing                          |
| Existing permission infrastructure            | Action visibility and route protection | Existing                          |
| Existing shared components                    | Forms, tables, dialogs, states         | Existing                          |
| Verified backend Charge Sheet mutation APIs   | Phase C implementation                 | Must verify before implementation |
| Backend validation and error wrapper          | Form and mutation errors               | Must verify before implementation |

## Testing Strategy

### Unit and Component Tests

- Form validation tests.
- Charge item editor tests.
- Status action visibility tests.
- Permission-based action tests.
- Confirmation dialog tests.
- Error state and conflict state tests.

### Hook and API Tests

- Mutation hook request payload tests.
- Query invalidation/refetch behavior.
- Wrapped response handling.
- Validation error mapping.
- Conflict error mapping.

### Routing Tests

- Create route.
- Edit route.
- Detail route action visibility.
- Access denied for missing mutation permissions.
- Direct URL handling.

### Browser QA

Run application in browser and verify:

- Create draft Charge Sheet.
- Add/update/remove charge items.
- Submit.
- Verify.
- Post.
- Cancel/delete where allowed.
- Invalid transitions are blocked.
- Refresh preserves backend state.
- Back/forward navigation works.
- No console errors.
- No duplicate requests.
- Responsive usability.

### Regression Tests

- PFA list/detail remains functional.
- Charge Sheet list/detail from Phase B remains functional.
- Billing root remains accessible.
- Existing non-Billing modules are not regressed by Phase C changes.

## Security Considerations

- Reuse existing authentication.
- Reuse existing tenant isolation.
- Reuse existing permission guard infrastructure.
- Do not expose mutation actions to unauthorized users.
- Do not rely only on hidden buttons for security; backend remains enforcement authority.
- Do not send client-controlled hospital or audit fields.
- Do not expose raw backend stack traces or sensitive financial/PHI data in UI errors.
- Preserve audit metadata display where backend returns it.
- Treat patient and billing data as sensitive healthcare financial data.

## Performance Considerations

- Use targeted React Query invalidation after mutation.
- Refresh detail after lifecycle transition.
- Refresh list only when needed.
- Avoid duplicate mutation requests by disabling buttons while pending.
- Avoid client-side financial recalculation loops.
- Keep charge item forms efficient for moderate item counts.
- Preserve backend pagination for list view.

## Acceptance Criteria

Phase C implementation may be accepted only if all criteria pass:

- Create Charge Sheet works through verified backend API.
- Update Draft Charge Sheet works only for draft status.
- Charge item management works only in allowed states.
- Submit transitions `DRAFT` to `SUBMITTED`.
- Verify transitions `SUBMITTED` to `VERIFIED`.
- Post transitions `VERIFIED` to `POSTED`.
- Cancel/delete follows verified backend rules.
- Invalid transitions are not available in UI and are rejected by backend.
- Permission-based actions are correctly shown or hidden.
- Confirmation dialogs appear for lifecycle mutations.
- Validation messages are clear and field-level where possible.
- Optimistic locking conflicts are handled.
- Audit information refreshes after mutation.
- Phase B read-only list/detail workflows remain intact.
- No out-of-scope Billing modules are implemented.
- Browser QA passes.
- Lint, build, tests pass.
- Sprint-owned TypeScript errors are zero or explicitly governed if project-wide legacy debt remains.

## Open Questions

| Question                                                                                 | Why It Matters                              | Required Resolution Before Implementation     |
| ---------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------- |
| What is the exact backend create DTO and required charge item payload?                   | Prevents client payload mismatch.           | Verify backend validators/DTOs.               |
| Is source module/source reference required for manual UI-created Charge Sheets?          | Determines create form fields.              | Verify backend validation and business rules. |
| Are amounts client-supplied or backend-derived from service catalog/pricing?             | Prevents unsafe financial calculation.      | Verify backend contract.                      |
| Which statuses allow cancel/delete?                                                      | Prevents invalid action visibility.         | Verify backend lifecycle rules.               |
| Is cancellation reason required?                                                         | Determines dialog validation.               | Verify backend validator.                     |
| Does submit use update permission or a dedicated submit permission?                      | Determines permission guard.                | Verify backend permission middleware.         |
| Does verify/post use finalize permission or separate permissions?                        | Determines action authorization.            | Verify backend permission middleware.         |
| What fields are returned after mutations?                                                | Determines cache update and detail refresh. | Verify response DTO.                          |
| Is archive intentionally excluded due missing endpoint?                                  | Prevents accidental archive UI.             | Confirm before implementation.                |
| Should Billing landing page expose Charge Sheets navigation more prominently in Phase C? | Addresses Phase B UX note.                  | Governance decision required.                 |

## Recommendations

1. Approve Sprint 2 Phase C Planning for review.
2. Require backend contract verification before implementation begins.
3. Keep Phase C limited to Charge Sheet lifecycle and mutation workflows.
4. Do not include invoice, ledger, payments, refunds, adjustments, reporting, or analytics.
5. Preserve Sprint 2 Phase A and Phase B frozen baselines.
6. Require browser QA with real backend execution before Phase C freeze.
7. Track Phase B UX and accessibility minor notes as potential Phase C polish only if approved by implementation scope.

## Final Planning Decision

Sprint 2 Phase C Planning is prepared for governance review.

No implementation is authorized by this document.
