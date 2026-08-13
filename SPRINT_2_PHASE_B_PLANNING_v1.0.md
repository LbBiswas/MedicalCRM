# SPRINT 2 PHASE B PLANNING v1.0

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Foundation

Document Type: Sprint Planning

Status: PLANNING BASELINE

Date: 2026-07-25

Source Baseline: Sprint 2 Phase A Officially Frozen; `SPRINT_2_PHASE_A_FREEZE_v1.0.md`

Implementation Status: NOT STARTED

## Executive Summary

Sprint 2 Phase B plans the next functional Billing slice after the frozen Patient Financial Account foundation. The proposed Phase B scope is Charge Sheet Foundation planning only.

Charge Sheets are planned as the first downstream financial document connected to a Patient Financial Account. They represent hospital-approved charge capture before later invoice, payment, receipt, refund, adjustment, reporting, insurance, or corporate billing workflows.

This document does not approve implementation. It defines scope, dependencies, UI expectations, backend contract assumptions, security, validation, risks, and readiness criteria for a future implementation sprint. All backend endpoints, DTOs, permissions, lifecycle behavior, and mutation rules remain subject to Backend Contract Review.

## Objectives

- Preserve the frozen Sprint 2 Phase A PFA baseline.
- Define Charge Sheet Foundation scope without introducing unsupported Billing functionality.
- Establish the relationship between Patient, Patient Financial Account, and Charge Sheet.
- Plan read-oriented and workflow-oriented UI surfaces for Charge Sheets.
- Identify backend contract inputs required before implementation.
- Mark all endpoint, DTO, permission, lifecycle, and audit assumptions as subject to backend verification.
- Prevent architecture drift into invoices, payments, receipts, ledger, refunds, adjustments, insurance, reports, or database redesign.

## Business Scope

In scope:

- Charge Sheet as a financial charge-capture document associated with a patient financial context.
- Charge Sheet relationship with Patient Financial Account.
- Charge Sheet lifecycle planning.
- Charge Sheet status model planning.
- Charge Sheet numbering strategy planning.
- Charge Sheet business ownership planning.
- Charge Sheet list, detail, summary within PFA, and search screen planning.
- Backend dependency planning for future contract review.
- Permission namespace planning pending backend verification.
- Validation, audit, security, performance, accessibility, and QA planning.

Out of scope:

- Actual Charge Sheet implementation.
- Charge item implementation details beyond planning-level business validation.
- Invoice generation.
- Payment collection.
- Receipt issuance.
- Refunds.
- Financial adjustments.
- Ledger UI or ledger APIs.
- Insurance billing.
- Corporate billing.
- Reports.
- Financial calculations in the frontend.
- Backend, Prisma, database, Swagger, route, permission, DTO, or API changes.

## Functional Scope

| Capability                      | Phase B Planning Scope                                                                                                    | Contract Status                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Charge Sheet List               | Plan paginated list of charge sheets with patient/PFA context, status, amount summary, and dates.                         | Subject to Backend Contract Review |
| Charge Sheet Detail             | Plan read-focused detail page showing document identity, patient/PFA context, status, audit metadata, and charge summary. | Subject to Backend Contract Review |
| Charge Sheet Summary inside PFA | Plan a PFA detail subsection that summarizes related charge sheets without changing the frozen Phase A PFA baseline.      | Subject to Backend Contract Review |
| Charge Sheet Search             | Plan backend-driven search by charge sheet number, patient, status, and date range.                                       | Subject to Backend Contract Review |
| Lifecycle Visibility            | Plan status display and transition visibility only after backend contract confirms supported lifecycle operations.        | Subject to Backend Contract Review |
| Permission Guarding             | Plan RBAC expectations without finalizing permission names.                                                               | Pending Backend Verification       |
| Audit Display                   | Plan read-only audit metadata display where backend exposes fields.                                                       | Subject to Backend Contract Review |

## Out of Scope

The following must not be planned as Phase B implementation work:

- Ledger
- Ledger route
- Ledger API integration
- Ledger permissions
- Payments
- Receipts
- Refunds
- Financial adjustments
- Insurance billing
- Corporate billing
- Reports
- Invoice screens
- Payment screens
- Receipt screens
- Backend implementation
- Frontend implementation
- Database design changes
- Prisma changes
- Swagger changes
- Mock financial data
- Frontend financial calculations

## Charge Sheet Overview

Business purpose:

Charge Sheet is the controlled financial document used to capture services, procedures, consultations, tests, medicines, or other billable activities before they are invoiced or settled in downstream Billing workflows.

Relationship with PFA:

```text
Patient
  -> Patient Financial Account
  -> Charge Sheet
```

The Patient remains the clinical and demographic subject. The Patient Financial Account remains the financial master context. The Charge Sheet belongs to the patient financial context and must not create a parallel financial account.

Business ownership:

- The hospital owns the charge sheet as a financial record.
- The patient is the responsible clinical/financial subject.
- The Patient Financial Account is the parent financial context.
- Backend services must remain authoritative for charge sheet number generation, status, totals, audit, tenant scope, and lifecycle rules.

Numbering strategy:

- Charge Sheet numbers must be backend-generated.
- No frontend-generated numbers are allowed.
- Number generation must use the governed HMS numbering mechanism if supported by backend architecture.
- Exact prefix, sequence entity, and format are subject to Backend Contract Review.

Status model:

The expected business lifecycle is planning-only and must be verified against backend implementation before coding:

```text
DRAFT
  -> SUBMITTED
  -> VERIFIED
  -> POSTED
  -> CANCELLED
  -> ARCHIVED
```

No status label, transition action, mutation endpoint, or UI workflow may be implemented until backend contract review confirms the approved lifecycle and permissions.

## User Workflow

Primary workflow:

1. Authorized user opens Billing.
2. User opens Patient Financial Accounts.
3. User opens a PFA detail page.
4. User reviews the Charge Sheet summary area inside the PFA context.
5. User opens Charge Sheets from the Billing hierarchy when available.
6. System displays hospital-scoped charge sheets using backend pagination.
7. User searches by approved filters.
8. User opens a Charge Sheet detail page.
9. System displays patient, PFA, charge sheet number, status, amount summary, audit metadata, and related readonly context where supported by backend.

Expected outcome:

- User can discover charge sheets from Billing.
- User can understand which patient and PFA a charge sheet belongs to.
- User can search and review charge sheets without losing financial context.
- No invoice, payment, receipt, refund, ledger, adjustment, or reporting behavior is introduced.

## Navigation Plan

Preserve existing Billing hierarchy:

```text
Billing
  -> Patient Financial Accounts
  -> Charge Sheets
```

Planned routes are conceptual only and must be validated by frontend architecture and backend contract review before implementation:

| Planned Navigation Surface               | Purpose                                                              | Status        |
| ---------------------------------------- | -------------------------------------------------------------------- | ------------- |
| Billing -> Charge Sheets                 | Opens Charge Sheet List.                                             | Planning only |
| PFA Detail -> Charge Sheet Summary       | Shows related charge sheet summary inside financial account context. | Planning only |
| Charge Sheet List -> Charge Sheet Detail | Opens read-focused charge sheet detail.                              | Planning only |
| Patient/PFA Context -> Charge Sheets     | Preserves patient/PFA context where supported.                       | Planning only |

Navigation constraints:

- Do not redesign Billing navigation.
- Do not introduce a separate Billing portal hierarchy.
- Do not introduce invoice or payment navigation in Phase B.
- Preserve existing Phase A PFA routes.
- Preserve direct URL reload, back, forward, and permission guard expectations.

## UI Planning

### Charge Sheet List

Purpose:

Allow authorized users to find and review charge sheets.

Planned content:

- Charge Sheet Number
- Patient display
- PFA number or account reference
- Status
- Date
- Total amount or backend-provided amount summary
- Last updated date
- View details action

Planned controls:

- Search by Charge Sheet Number
- Patient filter/search
- Status filter
- Date From
- Date To
- Pagination
- Backend-supported sorting

### Charge Sheet Detail

Purpose:

Display one charge sheet in a read-focused financial context.

Planned content:

- Charge Sheet Number
- Patient context
- PFA context
- Status
- Created/submitted/verified/posted dates where exposed
- Amount summary where backend exposes it
- Audit metadata where backend exposes it
- Read-only charge content where backend exposes it

### Charge Sheet Summary inside PFA

Purpose:

Let users reviewing a Patient Financial Account see related charge sheet activity without replacing or changing the frozen Phase A PFA detail baseline.

Planned content:

- Recent charge sheets or summary count where backend supports it
- Status summary where backend supports it
- Link to Charge Sheet List filtered by PFA/patient context where backend supports it

### Charge Sheet Search

Purpose:

Support backend-driven search only.

Supported planned search scenarios:

- Charge Sheet Number
- Patient
- Status
- Date Range

Not allowed:

- Client-side filtering of all charge sheets.
- Unsupported fuzzy search.
- Invoice search.
- Payment search.
- Ledger search.

## Backend Dependency Planning

Backend capability planning is not a contract approval. Every item below is subject to Backend Contract Review.

Expected backend capabilities:

| Capability                          | Expected Endpoint Category                                                                    | Status                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------- |
| Search Charge Sheets                | Search/list endpoint supporting pagination, sorting, search, status, patient, and date range. | Subject to Backend Contract Review      |
| Get Charge Sheet by ID              | Detail endpoint returning one hospital-scoped charge sheet.                                   | Subject to Backend Contract Review      |
| Get Charge Sheets by PFA or Patient | Contextual lookup for PFA detail summary or patient financial context.                        | Subject to Backend Contract Review      |
| Lifecycle Actions                   | Status mutation endpoints only if backend contract supports them.                             | Subject to Backend Contract Review      |
| Create or Draft Charge Sheet        | Not approved for Phase B implementation by this planning document.                            | Future scope unless separately approved |

Required DTO categories:

- Charge Sheet Search Request DTO
- Charge Sheet List Item DTO
- Charge Sheet Detail DTO
- Charge Sheet Pagination DTO
- Charge Sheet Status DTO or enum
- Charge Sheet Audit Metadata DTO
- Charge Sheet Summary DTO for PFA context, if backend exposes it

Contract review must confirm:

- Exact endpoint paths.
- HTTP methods.
- Request body shape.
- Response envelope shape.
- Pagination fields.
- Sorting fields.
- Status enum values.
- Amount field precision and format.
- Audit fields.
- Tenant scoping behavior.
- Error response format.
- Permission names.

## Permission Planning

All permission names are planning placeholders and remain Pending Backend Verification.

| Planned Permission Capability | Purpose                                                        | Status                       |
| ----------------------------- | -------------------------------------------------------------- | ---------------------------- |
| Charge Sheet Read             | Access list, detail, and PFA summary.                          | Pending Backend Verification |
| Charge Sheet Create           | Create/draft charge sheet if later approved.                   | Pending Backend Verification |
| Charge Sheet Update           | Edit draft or allowed metadata if later approved.              | Pending Backend Verification |
| Charge Sheet Submit           | Submit draft charge sheet if lifecycle action is approved.     | Pending Backend Verification |
| Charge Sheet Verify           | Verify submitted charge sheet if lifecycle action is approved. | Pending Backend Verification |
| Charge Sheet Post             | Post verified charge sheet if lifecycle action is approved.    | Pending Backend Verification |
| Charge Sheet Cancel           | Cancel eligible charge sheet if lifecycle action is approved.  | Pending Backend Verification |
| Charge Sheet Archive          | Archive eligible charge sheet if lifecycle action is approved. | Pending Backend Verification |

Rules:

- UI permission checks must never replace backend enforcement.
- Direct URL access must be guarded.
- Missing permission must result in access denied or hidden action according to existing HMS patterns.
- No permission string may be finalized until Backend Contract Review.

## Validation Planning

Required field planning:

- Patient or PFA context must be present for any charge sheet operation.
- Charge Sheet Number is required for display but must be backend-generated.
- Status must be a backend-approved value.
- Date range filters must have valid date values.
- Page and size must follow backend limits.
- Sort fields must be backend-approved.

Read-only field planning:

- Charge Sheet Number
- Patient ownership
- PFA ownership
- Hospital ownership
- Audit metadata
- Backend-calculated totals
- Posted financial evidence

Business validation planning:

- Charge sheet must belong to the same hospital as the authenticated context.
- Charge sheet must belong to the selected patient/PFA.
- Charge sheet status transitions must follow backend lifecycle rules.
- Posted or archived charge sheets must not be editable unless backend explicitly allows a governed correction workflow.
- Cancelled charge sheets must not be posted.
- Charge sheet totals must be backend-authoritative.
- Frontend must not calculate or persist financial totals.

State transition planning:

All transitions are subject to backend verification. The UI may only expose transition actions that backend contract and RBAC permit.

## Security Planning

Authentication:

- All Charge Sheet screens must require an authenticated session.

Authorization:

- Route and action visibility must use verified Billing permissions.
- Permission names remain Pending Backend Verification.

Tenant isolation:

- All Charge Sheet data must be hospital-scoped.
- Frontend must use existing Axios and hospital-context infrastructure.
- Frontend must not accept or inject arbitrary hospital identifiers.

PHI and financial privacy:

- Patient identifiers and financial amounts are sensitive.
- Screens must avoid exposing unnecessary internal IDs where not needed.
- Error states must not expose tokens, stack traces, SQL, or raw transport internals.

Audit:

- Audit metadata must be displayed only where backend exposes it.
- Frontend must never write audit actor fields directly.
- Mutation workflows, if later implemented, must preserve backend audit authority.

## Performance Planning

- Use backend pagination for Charge Sheet lists.
- Use backend sorting for supported columns only.
- Use backend search and filters only.
- Avoid fetching all charge sheets into client memory.
- Use centralized React Query keys when implementation begins.
- Keep Charge Sheet pages lazy-loaded like other page-level Billing screens.
- Avoid duplicate requests on mount, filter change, and navigation.
- Use stable search parameters for cache keys.
- Preserve PFA detail performance by loading Charge Sheet summary only if backend supports efficient contextual query.

## Accessibility Planning

- Use semantic page headings.
- Preserve Billing landmarks and content hierarchy.
- Ensure Charge Sheet tables have accessible names and column headers.
- Ensure filters have visible labels or accessible labels.
- Ensure status is communicated by text, not color alone.
- Ensure row actions are keyboard-accessible.
- Ensure loading, empty, and error states are announced clearly.
- Preserve focus order across list, filters, pagination, and detail navigation.
- Ensure responsive layout keeps actions discoverable on tablet and mobile.

## Risk Assessment

| Risk                                                                               | Category            | Severity | Mitigation                                                                 |
| ---------------------------------------------------------------------------------- | ------------------- | -------- | -------------------------------------------------------------------------- |
| Backend Charge Sheet contract does not exist or differs from planning assumptions. | Dependency          | High     | Perform Backend Contract Review before implementation.                     |
| Permission names are guessed during implementation.                                | Security/Governance | High     | Mark all names Pending Backend Verification and stop if mismatch is found. |
| Phase B drifts into invoice or payment workflows.                                  | Architecture        | High     | Enforce out-of-scope list and keep planning limited to Charge Sheets.      |
| Frontend calculates charge totals.                                                 | Financial Integrity | High     | Display backend-provided values only.                                      |
| Charge Sheet lifecycle differs from expected lifecycle.                            | Business            | Medium   | Verify exact status model before exposing actions.                         |
| PFA summary requires unsupported backend query.                                    | Technical           | Medium   | Defer summary or use only verified endpoint after contract review.         |
| Legacy TypeScript debt affects validation.                                         | Technical Debt      | Medium   | Classify separately unless directly caused by Billing work.                |
| Browser QA environment is not ready.                                               | QA                  | Medium   | Validate frontend/backend startup before release-readiness testing.        |

## Technical Debt Considerations

Sprint-owned technical debt must be recorded separately from existing HMS legacy debt.

Known Phase A carry-forward notes:

- Dedicated Patient ID filter exists in API/hook capability but is not visibly exposed in Phase A PFA list UI.
- Browser QA remains pending before production release validation.
- Full-project typecheck remains blocked by non-PFA legacy debt.

Phase B planning debt:

- Charge Sheet backend contract is not yet verified.
- Charge Sheet permission namespace is not yet verified.
- Charge Sheet lifecycle operation availability is not yet verified.
- Charge Sheet summary inside PFA depends on backend support.

No Phase B implementation may begin until these are resolved through the required contract review.

## Future Sprint Dependencies

Future modules depending on Charge Sheet Foundation:

- Patient Charges
- Invoice generation
- Payments
- Receipts
- Refunds
- Financial adjustments
- Collections
- Insurance billing
- Corporate billing
- Billing reports
- Patient financial statements

Future dependencies required by Charge Sheet Foundation:

- Frozen PFA baseline
- Verified Charge Sheet backend contract
- Verified permission model
- Verified lifecycle/status model
- Verified pagination/search/sorting contract
- Verified audit metadata contract

## Acceptance Criteria

Phase B planning is accepted when:

- Charge Sheet business purpose is clearly defined.
- Charge Sheet relationship to PFA is clearly defined.
- Charge Sheet lifecycle is planned and marked subject to backend verification.
- Charge Sheet screens are planned without invoice or payment screens.
- Navigation preserves the existing Billing hierarchy.
- Backend endpoint, DTO, response, pagination, sorting, and permission assumptions are explicitly marked for Backend Contract Review.
- Search scenarios are limited to Charge Sheet Number, Patient, Status, and Date Range.
- Validation, audit, security, performance, accessibility, and risk planning are complete.
- Phase A frozen baseline remains unchanged.
- No implementation, schema, route, API, or frontend changes are introduced.

## Definition of Ready

Sprint 2 Phase B implementation is ready only when:

- This planning document is approved.
- A Phase B Planning Review is completed.
- A Backend Contract Review verifies exact Charge Sheet APIs, DTOs, permissions, response wrapper, lifecycle, pagination, sorting, and errors.
- Any planning/backend mismatches are resolved through a Planning Alignment document.
- Phase A PFA baseline remains frozen.
- The implementation scope is narrowed to the verified backend contract.
- Out-of-scope modules remain deferred.

## Definition of Done

Sprint 2 Phase B planning is done when:

- `SPRINT_2_PHASE_B_PLANNING_v1.0.md` exists as the planning baseline.
- The document preserves Sprint 2 Phase A Freeze.
- The document defines Charge Sheet Foundation scope only.
- Backend assumptions are not treated as finalized contract.
- Permission names are not finalized before backend verification.
- Out-of-scope Billing features are explicitly excluded.
- Future governance gates are identified.

## Governance Gates Before Implementation

Required before Phase B implementation:

1. Sprint 2 Phase B Planning Review.
2. Sprint 2 Phase B Planning Freeze.
3. Sprint 2 Phase B Backend Contract Review.
4. Sprint 2 Phase B Planning Alignment if backend contract differs.
5. Implementation authorization.

## Final Planning Decision

Sprint 2 Phase B planning is complete for:

Charge Sheet Foundation.

Implementation is NOT approved by this document. The next required activity is Sprint 2 Phase B Planning Review, followed by Backend Contract Review before any implementation begins.
