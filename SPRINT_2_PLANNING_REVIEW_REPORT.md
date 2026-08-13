# Sprint 2 Planning Review Report

## Executive Summary

The Enterprise Engineering Review Board, Enterprise Architecture Review Board, Technical Governance Committee, Product Owner, Healthcare Domain Review, Database Architecture Review, Backend Architecture Review, Frontend Architecture Review, and Software Delivery Governance Board reviewed `SPRINT_2_PLANNING_v1.0.md` as the official planning baseline for Sprint 2.

Sprint 2 Planning v1.0 defines the Patient Financial Account (PFA) Foundation with sufficient scope, business context, frontend expectations, backend prerequisites, validation boundaries, testing strategy, risks, and delivery criteria to proceed to Planning Freeze.

Final decision:

✅ APPROVED FOR PLANNING FREEZE

## Planning Review Summary

| Review Area                   | Status                  | Summary                                                                                                                                            |
| ----------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Executive Summary             | PASS                    | Clearly identifies PFA as the first real Billing business function and context anchor for downstream modules.                                      |
| Sprint Objective              | PASS                    | Defines list, detail, search, balances, permissions, tenant-safe API use, audit-aware display, and regression coverage.                            |
| Business Scope                | PASS                    | Correctly includes PFA master record behavior and excludes downstream Billing workflows.                                                           |
| Functional Scope              | PASS                    | Defines list/detail/search/filter/pagination/loading/error/permission/navigation capabilities.                                                     |
| Non-Functional Scope          | PASS                    | Covers security, privacy, accessibility, performance, maintainability, reliability, and auditability.                                              |
| Business Workflow             | PASS                    | Provides a clear user-to-system flow from Billing entry to PFA review.                                                                             |
| PFA Lifecycle                 | PASS                    | Defines active, hold/restricted, and closed states with backend-authoritative status.                                                              |
| Permission Matrix             | PASS                    | Defines read/create/update/delete/ledger permissions with role expectations and guard principles.                                                  |
| Navigation Flow               | PASS                    | Preserves Sprint 1 Billing navigation and adds PFA flows without route redesign.                                                                   |
| Screen Definitions            | PASS                    | Defines list, detail, and patient-context entry screens.                                                                                           |
| Validation Rules              | PASS                    | Covers hospital scope, patient ownership, uniqueness, PFA number, status, balances, pagination, search, locking, and soft delete.                  |
| API Planning                  | PASS WITH CLARIFICATION | Identifies required API categories and response-shape verification as a prerequisite. Exact endpoints must be verified before implementation.      |
| Database Planning             | PASS                    | Identifies required tables, attributes, uniqueness, hospital scoping, ledger append-only behavior, and backend balance authority.                  |
| Integration Planning          | PASS                    | Correctly positions PFA as the parent financial context for future Billing modules.                                                                |
| Search Strategy               | PASS                    | Requires backend-driven search and rejects client-side financial filtering.                                                                        |
| Audit Requirements            | PASS                    | Defines read-only audit visibility and prohibits frontend audit-field mutation.                                                                    |
| Financial Integrity Rules     | PASS                    | Preserves immutable PFA number, backend balances, no hard delete, and no frontend calculations.                                                    |
| Security Requirements         | PASS                    | Covers authentication, authorization, tenant isolation, privacy, direct URL access, API usage, and error data.                                     |
| Error Handling                | PASS                    | Defines loading, empty, no results, access denied, not found, network, validation, conflict, and server errors.                                    |
| Testing Strategy              | PASS                    | Covers unit, integration, browser, negative, and regression tests.                                                                                 |
| Performance Considerations    | PASS                    | Requires backend pagination, sorting, filtering, debounce where appropriate, and no full dataset client loading.                                   |
| Accessibility Considerations  | PASS                    | Covers headings, landmarks, tables, controls, keyboard access, focus, status text, and responsive usability.                                       |
| Technical Risks               | PASS                    | Identifies backend contract, browser port, legacy typecheck, permission, scope, balance, and search risks.                                         |
| Technical Debt Considerations | PASS                    | Separates existing HMS debt from Sprint 2 deliverables.                                                                                            |
| Success Metrics               | PASS                    | Defines route, list, detail, search, tenant, balance, accessibility, regression, testing, and TypeScript targets.                                  |
| Acceptance Criteria           | PASS                    | Clear and testable enough for implementation planning.                                                                                             |
| Definition of Ready           | PASS                    | Identifies API, permission, DTO, hospital context, patient dependency, and QA environment prerequisites.                                           |
| Definition of Done            | PASS                    | Includes PFA workflows, API integration, guards, backend-driven search, accessibility, browser QA, regression, scope control, and validation.      |
| Future Sprint Dependencies    | PASS                    | Correctly maps Charge Sheets, Invoices, Payments, Receipts, Refunds, Adjustments, Collections, Insurance, Corporate Billing, and Reporting to PFA. |

Planning status:

COMPLETE

## Architecture Compliance

The planning aligns with frozen Billing architecture and Sprint 1 foundation rules.

| Architecture Rule                          | Review Result           |
| ------------------------------------------ | ----------------------- |
| No architecture drift                      | PASS                    |
| No duplicate Billing foundation            | PASS                    |
| No duplicate navigation                    | PASS                    |
| No duplicate permissions                   | PASS                    |
| No duplicate layouts                       | PASS                    |
| No duplicate shared components             | PASS                    |
| No improper financial ownership            | PASS                    |
| No client-side financial calculations      | PASS                    |
| No unverified backend contract assumptions | PASS WITH CLARIFICATION |

Clarification:

The planning intentionally identifies backend API availability and DTO/response-shape verification as prerequisites. This is acceptable and should become the first Sprint 2 implementation pre-flight task.

Architecture status:

COMPLIANT

## Business Review

Sprint 2 Planning correctly defines PFA as:

- The patient-level financial source of truth.
- The anchor for downstream Charge Sheet, Invoice, Payment, Receipt, Refund, Adjustment, Collection, Insurance, Corporate Billing, and Reporting workflows.
- A financial master record, not a charge capture or invoice workflow.
- A context-preserving patient billing record.

The planning preserves BPFA principles:

- PFA-first financial ownership.
- No department-owned invoices.
- No frontend financial calculations.
- No hard delete of financial evidence.
- Backend-authoritative lifecycle and balances.
- Future corrections through governed workflows, not destructive edits.

Business status:

APPROVED

## Backend Readiness Review

| Backend Area        | Review Result           | Notes                                                                                        |
| ------------------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| Expected APIs       | PASS WITH CLARIFICATION | Required API categories are identified; exact routes must be verified before implementation. |
| Expected DTOs       | PASS WITH CLARIFICATION | Planning requires DTO and wrapped/unwrapped response-shape verification.                     |
| Pagination          | PASS                    | Backend-driven pagination required.                                                          |
| Sorting             | PASS                    | Sorting allowed only where backend supports it.                                              |
| Filtering           | PASS                    | Status, balance state, patient/account filters are backend-approved only.                    |
| Hospital Context    | PASS                    | Must reuse existing hospital context/header infrastructure.                                  |
| Audit Fields        | PASS                    | Read-only audit display planned; frontend must not write audit fields.                       |
| Optimistic Locking  | PASS                    | Included only for update operations if update is approved.                                   |
| Number Generation   | PASS                    | PFA number must be backend-generated through governed numbering.                             |
| Versioning          | PASS                    | Version field planned where required for backend contract.                                   |
| Ledger Dependencies | PASS                    | Ledger visibility is conditional on approved backend support.                                |

Backend readiness:

READY FOR PRE-FLIGHT CONTRACT VERIFICATION

Required backend clarifications before implementation:

- Confirm exact PFA endpoints.
- Confirm exact PFA request and response DTOs.
- Confirm list response envelope shape.
- Confirm pagination field names and indexing.
- Confirm PFA permissions are seeded/assigned.
- Confirm whether create/update/archive are in Sprint 2 or read-only PFA is the approved implementation slice.
- Confirm ledger endpoint availability and permission.

## Frontend Readiness Review

| Frontend Area                 | Review Result | Notes                                                                                                                                 |
| ----------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Routing Strategy              | PASS          | Reuses Sprint 1 Billing route foundation and avoids redesign.                                                                         |
| Module Structure              | PASS          | Keeps PFA in `src/features/billing`.                                                                                                  |
| State Management Expectations | PASS          | Implies server-state handling without duplicating API clients; React Query use should follow existing project pattern if implemented. |
| Shared Components Reuse       | PASS          | Requires Sprint 1 and existing shared UI reuse.                                                                                       |
| Error Handling                | PASS          | Defines all required states and raw error protection.                                                                                 |
| Loading States                | PASS          | Planned with shared loading patterns.                                                                                                 |
| Accessibility                 | PASS          | Covers headings, landmarks, keyboard, labels, tables, and status text.                                                                |
| Responsive Expectations       | PASS          | Requires mobile/tablet usability.                                                                                                     |
| Caching Expectations          | PASS          | Caching must be safe and invalidated only for approved mutations.                                                                     |
| Query Strategy                | PASS          | Backend-driven pagination/search/filtering required.                                                                                  |
| Regression Impact             | PASS          | Existing HMS and Sprint 1 Billing regression checks are listed.                                                                       |

Frontend readiness:

READY FOR PLANNING FREEZE

## Security Review

Security planning is sufficient for Planning Freeze.

Covered:

- Authentication for all PFA routes.
- Billing permissions for pages and actions.
- Hospital-scoped data.
- Direct URL protections.
- Sensitive patient/financial data visibility.
- Existing token and hospital header infrastructure.
- Error data sanitation.
- Backend-owned audit for mutations.

Security status:

APPROVED

## Testing Review

The testing strategy is complete enough for implementation planning.

Required coverage includes:

- Unit tests for route constants, query keys, DTO mappers, status mapping, search builder, permissions, and states.
- Integration tests for list, detail, search/filter/pagination, patient-context route, and access denied behavior.
- Browser QA for login, Billing navigation, PFA search/filter/detail, refresh, back/forward, direct URL, unauthorized access, and responsive layout.
- Negative tests for hospital context, unauthorized access, not found, validation, network failure, empty results, and invalid parameters.
- Regression tests for completed HMS modules and Sprint 1 Billing routes.

Testing status:

APPROVED

## Risk Assessment

| Risk                                                      | Impact                                  | Mitigation                                                                       | Priority |
| --------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------- | -------- |
| Exact backend API contract is not confirmed before coding | Implementation rework or DTO mismatch   | Run Sprint 2 API contract pre-flight before implementation.                      | P1       |
| PFA create/update/archive scope is conditional            | Scope ambiguity                         | Freeze exact Sprint 2 API slice before coding starts.                            | P1       |
| Ledger availability is conditional                        | Detail page may overpromise history     | Treat ledger as optional until backend endpoint is verified.                     | P2       |
| Permission names may not be seeded for test users         | UI access may fail in QA                | Verify RBAC seed and SUPER_ADMIN behavior before browser QA.                     | P1       |
| In-app browser blocks backend port `4000`                 | Authenticated browser QA may be partial | Resolve environment/proxy before final Sprint 2 QA or formally document blocker. | P2       |
| Existing legacy TypeScript debt remains                   | Full project typecheck may stay red     | Require Sprint-owned files have zero errors and track legacy debt separately.    | P2       |
| Frontend accidentally calculates balances                 | Financial integrity risk                | Enforce backend-authoritative display-only balance rule in code review.          | P1       |
| Future workflows leak into Sprint 2                       | Architecture drift                      | Enforce out-of-scope list and review changed files.                              | P1       |
| PFA UI depends on legacy Bills components                 | Maintainability and architecture risk   | Keep implementation under `src/features/billing`; disallow legacy Bills imports. | P2       |

## Implementation Readiness Assessment

Implementation can begin after Planning Freeze with a mandatory pre-flight verification step.

Prerequisites:

- Verify exact PFA backend API routes.
- Verify PFA DTO response shape.
- Verify list pagination/search/filter contract.
- Verify PFA permissions exist and are assigned to test roles.
- Verify current hospital context headers work for PFA APIs.
- Verify whether Sprint 2 includes create/update/archive or read-only list/detail only.
- Verify QA browser can reach backend or establish an approved proxy/testing workaround.

Implementation readiness:

READY AFTER MINOR PRE-FLIGHT CLARIFICATIONS

## Planning Strengths

- Clear PFA-first business ownership.
- Strong separation from downstream Charge Sheet/Invoice/Payment workflows.
- Explicit prohibition on frontend financial calculations.
- Good tenant, permission, and audit boundaries.
- Strong testing and regression strategy.
- Clear DoR and DoD.
- Future sprint dependencies are correctly mapped.
- Existing Sprint 1 foundation is preserved.

## Planning Gaps

No blocking planning gaps were found.

Minor gaps to clarify before coding:

- Exact backend endpoints are not listed.
- Exact DTO field names are not listed.
- Exact response envelope shape is not listed.
- Create/update/archive scope is conditional and should be fixed before implementation.
- Ledger endpoint availability is conditional.
- QA environment backend-port issue remains known.

These are implementation pre-flight clarifications, not reasons to reject Planning Freeze.

## Recommendations

1. Approve Sprint 2 Planning v1.0 for Planning Freeze.
2. Make API contract verification the first Sprint 2 implementation task.
3. Freeze exact PFA route, DTO, permissions, and response-envelope details before writing React code.
4. Keep Sprint 2 implementation focused on PFA foundation only.
5. Preserve Sprint 1 layout, navigation, shell, and permission patterns.
6. Track existing HMS TypeScript debt separately from Sprint 2 delivery.

## Required Clarifications

| Clarification                               | Required Before  | Priority |
| ------------------------------------------- | ---------------- | -------- |
| Exact PFA API endpoints                     | Implementation   | P1       |
| Exact DTOs and response shape               | Implementation   | P1       |
| Create/update/archive inclusion             | Implementation   | P1       |
| Ledger endpoint and permission availability | Implementation   | P2       |
| PFA permission seed/role assignment         | Browser QA       | P1       |
| Backend browser access/proxy approach       | Final browser QA | P2       |

## Governance Scores

| Category                        |  Score |
| ------------------------------- | -----: |
| Business Planning               | 94/100 |
| Architecture Alignment          | 95/100 |
| Backend Readiness               | 88/100 |
| Frontend Readiness              | 93/100 |
| Security Planning               | 94/100 |
| Testing Strategy                | 93/100 |
| Documentation Quality           | 92/100 |
| Scalability                     | 93/100 |
| Maintainability                 | 94/100 |
| Implementation Readiness        | 90/100 |
| Overall Sprint 2 Planning Score | 93/100 |

## Approval Decision

✅ APPROVED FOR PLANNING FREEZE

Rationale:

Sprint 2 Planning v1.0 is complete enough to proceed to Planning Freeze. It aligns with frozen Billing architecture, preserves Sprint 1 foundation, defines the PFA scope and exclusions, addresses backend/frontend/security/testing considerations, and identifies remaining API contract details as pre-flight clarifications rather than unresolved architecture decisions.

## SPRINT 2 PLANNING REVIEW RECORD

| Attribute                | Value                                                                                                                                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sprint Name              | Sprint 2 - Patient Financial Account (PFA) Foundation                                                                                                                                                                                                                                            |
| Sprint Version           | v1.0                                                                                                                                                                                                                                                                                             |
| Planning Version         | SPRINT_2_PLANNING_v1.0                                                                                                                                                                                                                                                                           |
| Review Date              | 2026-07-25                                                                                                                                                                                                                                                                                       |
| Review Authority         | Enterprise Engineering Review Board, Enterprise Architecture Review Board, Principal Solution Architect, Principal Backend Architect, Principal React Architect, Healthcare Domain Expert, Database Architect, Technical Governance Committee, Product Owner, Software Delivery Governance Board |
| Planning Status          | APPROVED FOR PLANNING FREEZE                                                                                                                                                                                                                                                                     |
| Architecture Status      | COMPLIANT                                                                                                                                                                                                                                                                                        |
| Business Status          | APPROVED                                                                                                                                                                                                                                                                                         |
| Backend Readiness        | READY FOR PRE-FLIGHT CONTRACT VERIFICATION                                                                                                                                                                                                                                                       |
| Frontend Readiness       | READY                                                                                                                                                                                                                                                                                            |
| Security Status          | APPROVED                                                                                                                                                                                                                                                                                         |
| Testing Status           | APPROVED                                                                                                                                                                                                                                                                                         |
| Implementation Readiness | READY AFTER MINOR PRE-FLIGHT CLARIFICATIONS                                                                                                                                                                                                                                                      |
| Known Risks              | Backend contract verification, conditional mutation/ledger scope, permission seed verification, in-app browser backend-port access, existing legacy TypeScript debt                                                                                                                              |
| Required Actions         | Verify exact PFA APIs, DTOs, response envelope, permission seeds, hospital context, mutation scope, ledger availability, and QA browser backend access before implementation                                                                                                                     |
| Final Recommendation     | ✅ APPROVED FOR PLANNING FREEZE                                                                                                                                                                                                                                                                  |
| Next Approved Step       | Sprint 2 Planning Freeze                                                                                                                                                                                                                                                                         |

## Final Statement

Sprint 2 Planning v1.0 is approved for Planning Freeze. The next approved step is Sprint 2 Planning Freeze.
