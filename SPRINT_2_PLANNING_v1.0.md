# Sprint 2 Planning v1.0

## Document Metadata

| Attribute             | Value                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Project               | Hospital Management System                                                                                                     |
| Module                | Billing Frontend                                                                                                               |
| Sprint                | Sprint 2                                                                                                                       |
| Sprint Name           | Patient Financial Account (PFA) Foundation                                                                                     |
| Document Type         | Sprint Planning                                                                                                                |
| Version               | v1.0                                                                                                                           |
| Status                | PLANNING BASELINE                                                                                                              |
| Date                  | 2026-07-25                                                                                                                     |
| Source Baseline       | Sprint 1 Officially Frozen; BPFA v1.2; FBR-1 v1.2; DM-1 v1.1; LDM v1.0; PDM v1.0; Billing Frontend Architecture v1.1 documents |
| Implementation Status | NOT STARTED                                                                                                                    |

## Executive Summary

Sprint 2 begins actual Billing business functionality by implementing the Patient Financial Account foundation. The PFA is the patient-level financial source of truth and the context anchor for future Charge Sheets, Invoices, Payments, Receipts, Refunds, Adjustments, Collections, Insurance, and Corporate Billing.

This sprint must preserve Sprint 1 as the frozen frontend foundation and extend it only through approved PFA functionality. It must not introduce downstream financial workflows that belong to later sprints.

## Sprint Objective

Implement the PFA foundation so authorized users can find, review, and navigate patient financial accounts safely.

The sprint must establish:

- Patient Financial Account list and search experience
- Patient Financial Account detail experience
- Account summary and balance presentation
- Ledger/history visibility where backend supports it
- Related financial context placeholders or links where approved
- Permission-aware access
- Tenant-safe API usage
- Audit-aware display
- Accessibility and regression coverage

## Business Scope

In scope:

- PFA as the financial master record for a patient within a hospital.
- Account identity through PFA number.
- Patient and hospital context.
- Account status visibility.
- Balance snapshots: current balance, outstanding amount, advance balance.
- Read-only ledger/history visibility where backend APIs exist.
- Role-aware access for authorized users.
- Navigation from Billing to PFA and from patient context to PFA where already approved.
- Search, filter, pagination, and sorting using backend-approved contracts.

Out of scope:

- Charge Sheet creation or lifecycle.
- Charge posting to PFA.
- Invoice generation.
- Payment collection.
- Receipt issuance.
- Refund workflow.
- Financial adjustment workflow.
- Financial calculations in frontend.
- Backend API redesign.
- Database migrations.
- Mock financial records.

## Functional Scope

| Capability          | Scope                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| PFA List            | Display paginated account records with patient context, PFA number, status, and balance summaries.                    |
| PFA Search          | Search by approved patient/account identifiers only.                                                                  |
| PFA Filters         | Status and balance-state filters where backend supports them.                                                         |
| PFA Detail          | Display account summary, patient context, balances, status, audit fields, and related financial context.              |
| Ledger Visibility   | Display ledger entries if a backend endpoint is already available or explicitly approved for Sprint 2 implementation. |
| Empty State         | Show clear state when no accounts exist or search returns no results.                                                 |
| Error State         | Show retryable error feedback without exposing raw transport details.                                                 |
| Loading State       | Use Sprint 1 foundation and shared loading patterns.                                                                  |
| Permission Guarding | Use existing route and component permission patterns.                                                                 |
| Navigation          | Reuse Billing routes and layout; do not redesign Billing navigation.                                                  |

## Non-Functional Scope

| Area            | Requirement                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| Security        | Enforce authentication, RBAC, and hospital scoping.                                                  |
| Privacy         | Treat account and balance details as sensitive financial/PHI-adjacent data.                          |
| Accessibility   | Keyboard navigation, labelled regions, accessible tables/lists, clear errors, focus-safe navigation. |
| Performance     | Backend pagination and filtering; avoid client-side filtering of large financial datasets.           |
| Maintainability | Keep PFA under `src/features/billing`; do not depend on legacy `src/components/Bills`.               |
| Reliability     | Preserve session, refresh, direct URL reload, and route guard behavior.                              |
| Auditability    | Display audit fields where approved; never mutate audit fields from frontend.                        |

## Business Workflow

1. Authorized user enters Billing.
2. User opens Patient Financial Accounts.
3. System loads hospital-scoped PFA records using backend pagination.
4. User searches or filters by approved account/patient criteria.
5. User opens a PFA detail page.
6. System displays patient identity, PFA number, status, balance summary, and available financial history.
7. User reviews account context and navigates to related financial areas that are available or intentionally marked for future sprint.
8. User exits back to PFA list, Billing dashboard, or patient context.

Expected outcome:

- The user can identify the correct patient financial account.
- The user can understand current financial position.
- The user can navigate without losing patient/account context.
- No financial mutation occurs unless explicitly approved by backend PFA contract.

## Patient Financial Account Lifecycle

Approved lifecycle states derive from the frozen financial model:

| State                           | Meaning                                        | Sprint 2 Behavior                                 |
| ------------------------------- | ---------------------------------------------- | ------------------------------------------------- |
| ACTIVE                          | Account is usable for financial participation. | Display as normal operational account.            |
| ON_HOLD / Restricted equivalent | Account has a financial restriction or hold.   | Display warning/status; block unapproved actions. |
| CLOSED                          | Account is closed but retained for history.    | Display read-only; no destructive behavior.       |

Lifecycle rules:

- PFA must never be hard-deleted from the UI.
- PFA status is backend-authoritative.
- Balance changes must not be calculated or mutated in the frontend.
- Closed or held accounts remain reviewable according to permission.
- Any status change capability must be implemented only if explicitly supported by existing backend contract.

## Permission Matrix

| Permission                             | Purpose                                                                   | Expected User Roles                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `billing.read`                         | Access Billing module shell.                                              | Billing users, managers, admins, auditors, SUPER_ADMIN.                                             |
| `billing.patient_accounts.read`        | View PFA list and details.                                                | Receptionist where authorized, Billing Executive, Cashier, Billing Manager, Administrator, Auditor. |
| `billing.patient_accounts.create`      | Create or initialize PFA if backend-approved.                             | Billing Executive, Billing Manager, Administrator.                                                  |
| `billing.patient_accounts.update`      | Update allowed non-financial account metadata/status if backend-approved. | Billing Manager, Administrator.                                                                     |
| `billing.patient_accounts.delete`      | Soft-delete/archive only if backend-approved.                             | Administrator or governance role only.                                                              |
| `billing.patient_accounts.ledger.read` | View ledger entries if separately governed.                               | Billing Executive, Cashier, Billing Manager, Administrator, Auditor.                                |

Rules:

- SUPER_ADMIN access follows existing HMS permission equivalence.
- UI visibility must never replace backend enforcement.
- Unauthorized users must not see PFA routes or actions.
- Direct URL access must route to login or access denied according to existing guard behavior.

## Navigation Flow

Primary approved flow:

```text
HMS Sidebar
  -> Billing
  -> Patient Accounts
  -> Patient Financial Account Detail
```

Contextual approved flow:

```text
Patient Detail
  -> Patient Financial Account
  -> PFA Detail
```

Future contextual flow:

```text
PFA Detail
  -> Charge Sheets
  -> Invoices
  -> Payments
  -> Receipts
  -> Refunds
  -> Adjustments
```

Navigation constraints:

- Reuse Sprint 1 Billing layout and route constants.
- Preserve Billing sidebar integration.
- Do not introduce unrelated sidebar entries.
- Preserve breadcrumbs.
- Preserve direct URL reload for PFA list and detail pages.
- Preserve browser back/forward behavior.

## Screen Definitions

### Patient Financial Accounts List

Purpose:

Find and review patient financial account records.

Primary content:

- PFA number
- Patient display name / patient identifier
- Account status
- Current balance
- Outstanding amount
- Advance balance
- Last updated date

Controls:

- Search
- Status filter
- Balance-state filter if backend-approved
- Pagination
- Sorting where backend-approved
- View details action

### Patient Financial Account Detail

Purpose:

Present complete patient financial context.

Primary content:

- PFA number
- Patient identity
- Hospital context
- Account status
- Current balance
- Outstanding amount
- Advance balance
- Opening/created date
- Updated date
- Version if needed for optimistic locking
- Audit metadata where approved

Secondary content:

- Ledger/history section
- Related charge sheets placeholder/link
- Related invoices placeholder/link
- Related payments/receipts placeholder/link
- Related refund/adjustment placeholder/link

### Patient Context Entry

Purpose:

Allow authorized users reviewing a patient to open that patient’s PFA.

Constraints:

- Must preserve patient context.
- Must not create PFA implicitly unless backend contract explicitly supports create-on-demand.
- Must route to unavailable/not-found state when no PFA exists and creation is not authorized.

## Validation Rules

| Rule               | Requirement                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------- |
| Hospital scope     | Every request must use current hospital context through existing infrastructure.            |
| Patient reference  | PFA must belong to an existing patient in the same hospital.                                |
| PFA uniqueness     | One active financial account per patient/hospital context where backend policy enforces it. |
| PFA number         | Must be immutable and generated by governed number generation, not frontend-generated.      |
| Status validity    | UI must display only backend-approved statuses.                                             |
| Balance values     | Must be non-negative or signed exactly as backend returns; frontend must not recalculate.   |
| Pagination         | Page and size must stay within backend-approved limits.                                     |
| Search             | Search must use backend-approved parameters only.                                           |
| Optimistic locking | Include version only for update operations if update is in scope and backend requires it.   |
| Soft delete        | Delete action must map to backend-approved soft delete/archive only, never hard delete.     |

## API Planning

Expected API capabilities for Sprint 2:

| Capability              | Expected Endpoint Category          | Notes                                                                                    |
| ----------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| List PFAs               | Search/list endpoint                | Must support hospital scoping, pagination, filters, and sorting.                         |
| Get PFA by ID           | Detail endpoint                     | Must return patient context, balances, status, audit metadata, and version where needed. |
| Get PFA by patient      | Patient-context lookup endpoint     | Required for patient detail navigation.                                                  |
| Create PFA              | Create endpoint if approved         | Must generate PFA number server-side using governed number generation.                   |
| Update PFA              | Update endpoint if approved         | Must use optimistic locking and backend validation.                                      |
| Soft delete/archive PFA | Delete/archive endpoint if approved | Must not hard-delete financial evidence.                                                 |
| Ledger history          | Ledger endpoint if approved         | Read-only chronological ledger visibility.                                               |

Frontend API constraints:

- Reuse existing Axios instance.
- Reuse existing auth token and hospital header infrastructure.
- Use shared API error normalization.
- Do not create duplicate API clients.
- Do not assume wrapped/unwrapped response shape without verifying actual contract.
- Do not perform client-side financial calculations.

## Database Planning

Sprint 2 depends on existing backend/database support for:

- `patient_financial_accounts`
- `patient_financial_ledger_entries` if ledger display is included
- `financial_transactions` if transaction history display is included
- Existing `patients`
- Existing `hospitals`
- Existing user/audit references
- Existing `number_sequences` entry type support for PFA numbering

Expected PFA attributes:

- `id`
- `hospital_id`
- `patient_id`
- `pfa_number`
- `status`
- `current_balance`
- `outstanding_amount`
- `advance_balance`
- `created_by`
- `updated_by`
- `created_at`
- `updated_at`
- `deleted_at`
- `version`
- `correlation_id`

Database rules for implementation verification:

- `hospital_id + pfa_number` unique.
- Patient relation must not permit destructive loss of financial history.
- PFA records must be hospital-scoped.
- Ledger and transaction records must be append-only where included.
- Balance snapshots are backend-authoritative.

## Integration Planning

Existing dependencies:

- Authentication
- Authorization/RBAC
- Hospital context
- Patient module
- Billing Sprint 1 foundation
- Shared UI components
- Shared API infrastructure

Future dependencies on PFA:

- Charge Sheets
- Patient Charges
- Invoices
- Payments
- Receipts
- Refunds
- Financial Adjustments
- Collections
- Insurance billing
- Corporate billing
- Reporting and statements

Integration principles:

- PFA is the parent financial context.
- Downstream modules must reference PFA, not create parallel patient financial records.
- Patient identity must remain visible during financial navigation.
- Audit and ledger evidence must remain accessible according to role.

## Search Strategy

Supported search must be backend-driven.

Allowed search dimensions:

- PFA number
- Patient identifier
- Patient name where backend supports it
- Account status
- Balance state where backend supports it
- Created/updated date range where backend supports it

Not allowed:

- Client-side filtering of full datasets
- Fuzzy search invented by frontend
- Searching by unsupported internal IDs
- Combining unsupported filters locally

## Audit Requirements

Audit display should include, where backend exposes it:

- Created by
- Created at
- Updated by
- Updated at
- Status change evidence
- Ledger entry actor and timestamp
- Source transaction reference
- Correlation ID where useful for support/audit

Audit rules:

- Frontend must not write audit fields directly.
- Audit evidence must be read-only.
- Audit display must not expose unauthorized user-sensitive details.
- Financial evidence must remain traceable from PFA detail.

## Financial Integrity Rules

- PFA number is immutable.
- Patient and hospital ownership are immutable after account creation.
- PFA is the source of patient financial truth.
- Ledger entries must not be modified or deleted by frontend.
- Balance values are backend-authoritative.
- Future corrections must use adjustment/reversal/refund workflows, not destructive edits.
- No hard delete of financial evidence.
- No frontend calculation of current balance, outstanding amount, or advance balance.

## Security Requirements

| Security Area         | Requirement                                                                      |
| --------------------- | -------------------------------------------------------------------------------- |
| Authentication        | All PFA routes require authenticated user.                                       |
| Authorization         | PFA pages/actions require Billing permissions.                                   |
| Tenant Isolation      | All data must remain hospital-scoped.                                            |
| PHI/Financial Privacy | Patient and balance data visible only to authorized users.                       |
| Direct URL Access     | Unauthorized access must route to login/access denied.                           |
| API Requests          | Must use existing token and hospital header handling.                            |
| Error Data            | Must not expose raw stack traces, SQL, tokens, or sensitive financial internals. |
| Audit                 | Mutations, if in scope, must be backend-audited.                                 |

## Error Handling

Required UI states:

- Loading
- Empty
- No results
- Access denied
- Not found
- Network error
- Backend validation error
- Conflict/version error if update is in scope
- Unexpected server error

Error handling rules:

- Use shared error presentation patterns.
- Provide retry where safe.
- Keep user in patient/account context after recoverable failures.
- Do not hide failed state behind infinite loading.
- Do not expose raw transport objects.

## Testing Strategy

### Unit Tests

- PFA route constants.
- PFA query key constants.
- PFA DTO mappers.
- Status label/tone mapping.
- Search parameter builder.
- Permission helper usage.
- Empty/error/loading components.

### Integration Tests

- PFA list renders with API data.
- PFA detail renders with API data.
- Search/filter/pagination call approved backend parameters.
- Direct patient context route resolves to PFA detail or approved unavailable state.
- Access denied behavior works for unauthorized users.

### Browser QA

- Login.
- Navigate Billing -> Patient Accounts.
- Search PFA.
- Filter PFA.
- Open PFA detail.
- Refresh PFA list and detail.
- Browser back/forward.
- Direct URL reload.
- Unauthorized route access.
- Responsive behavior.

### Negative Tests

- Missing hospital context.
- Unauthorized access.
- PFA not found.
- Patient not found.
- Backend validation error.
- Network failure.
- Empty search results.
- Invalid page/filter values.

### Regression Tests

- Dashboard.
- Patients.
- Doctors.
- Departments.
- Appointments.
- Laboratory.
- Prescriptions.
- Billing Sprint 1 sidebar and placeholder routes.

## Performance Considerations

- Use backend pagination for account lists and ledger history.
- Use backend sorting/filtering.
- Keep page size aligned with backend defaults.
- Avoid fetching all PFAs into client memory.
- Debounce search where existing project pattern supports it.
- Avoid duplicate requests on route mount.
- Cache read queries safely with invalidation only for approved mutations.
- Keep detail page sections independently resilient to partial data where backend permits.

## Accessibility Considerations

- Use semantic headings.
- Keep Billing and PFA landmarks labelled.
- Ensure tables/lists have accessible headers.
- Ensure search/filter controls have labels.
- Provide keyboard access to all navigation and row actions.
- Preserve visible focus.
- Announce loading and error states.
- Ensure status is represented by text, not color alone.
- Keep responsive layouts usable on mobile/tablet.

## Technical Risks

| Risk                                                         | Impact                     | Mitigation                                                    |
| ------------------------------------------------------------ | -------------------------- | ------------------------------------------------------------- |
| Backend PFA contract differs from planning assumptions       | Implementation ambiguity   | Verify backend APIs before coding.                            |
| Existing in-app browser blocks backend port `4000`           | Browser QA may be partial  | Use environment remediation or proxy before final QA.         |
| Legacy typecheck debt remains                                | Full typecheck remains red | Track separately; ensure Sprint-owned files have zero errors. |
| Permission names not assigned to real users                  | PFA hidden or inaccessible | Validate RBAC seed/assignment before browser QA.              |
| PFA create/update scope expands into charge/invoice behavior | Architecture drift         | Enforce out-of-scope list.                                    |
| Frontend recalculates balances                               | Financial integrity risk   | Display backend values only.                                  |
| Client-side search of financial data                         | Performance/privacy risk   | Use backend-approved filters only.                            |

## Technical Debt Considerations

Existing HMS technical debt remains separate from Sprint 2.

Sprint 2 must not fix unrelated Doctors, Patients, Laboratory, Appointments, or legacy Bills issues unless directly caused by PFA work.

Sprint 2 must record:

- New PFA technical debt, if any.
- Existing non-PFA blockers.
- Any backend contract gaps.
- Any QA environment blockers.

Sprint-owned files must have zero TypeScript errors.

## Success Metrics

| Metric                    | Target                                                             |
| ------------------------- | ------------------------------------------------------------------ |
| PFA list access           | Authorized users can open list.                                    |
| PFA detail access         | Authorized users can open detail.                                  |
| Search/filter correctness | Requests match backend-approved contract.                          |
| Route guard correctness   | Unauthorized users are blocked.                                    |
| Tenant safety             | No cross-hospital data visibility.                                 |
| Balance integrity         | UI displays backend balances without recalculation.                |
| Accessibility             | Keyboard and screen-reader baseline passes.                        |
| Regression                | Existing completed modules remain stable.                          |
| Testing                   | Unit/integration/browser tests pass within environment capability. |
| TypeScript                | Sprint-owned TypeScript errors = 0.                                |

## Acceptance Criteria

- Billing Patient Accounts route is discoverable for authorized users.
- PFA list displays real backend account records.
- PFA detail displays real backend account information.
- PFA number, patient, status, and balance summaries are visible.
- Search, filter, sort, and pagination follow backend contract.
- Loading, empty, error, access denied, and not found states are implemented.
- Patient context navigation is preserved where approved.
- Unauthorized users cannot access PFA pages or actions.
- No Billing downstream workflows are implemented.
- No frontend financial calculations are introduced.
- Lint and build pass.
- Tests pass.
- Sprint-owned TypeScript errors are zero.

## Definition of Ready

Sprint 2 is ready to implement when:

- Sprint 1 is officially frozen.
- PFA backend API contract is verified.
- PFA permission names are confirmed.
- PFA response DTOs and wrapped/unwrapped response shape are verified.
- Current hospital context behavior is verified.
- Patient lookup/navigation dependency is verified.
- Shared Billing foundation from Sprint 1 is available.
- QA environment can access frontend and backend.
- Acceptance criteria and scope boundaries are approved.

## Definition of Done

Sprint 2 is complete when:

- PFA frontend list and detail workflows are implemented.
- Approved PFA API integration is complete.
- Route and permission guards are working.
- Search/filter/pagination behavior is backend-driven.
- Accessibility baseline passes.
- Browser QA with real database is completed or environment blockers are formally recorded.
- Existing HMS modules regressions are checked.
- No out-of-scope Billing workflows are added.
- Documentation/reporting for Sprint 2 implementation is complete.
- Lint, build, tests, and Sprint-owned typecheck validation pass.

## Future Sprint Roadmap

| Future Sprint Area    | Dependency on Sprint 2 PFA                                    |
| --------------------- | ------------------------------------------------------------- |
| Charge Sheets         | Requires PFA context before charge document workflows.        |
| Patient Charges       | Requires account context for posting eligibility.             |
| Invoices              | Requires PFA and posted charges.                              |
| Payments              | Requires invoice and PFA context.                             |
| Receipts              | Requires completed payment and PFA traceability.              |
| Refunds               | Requires payment/invoice/PFA source evidence.                 |
| Financial Adjustments | Requires mature PFA and affected financial object references. |
| Collections           | Requires PFA outstanding amount and invoice state.            |
| Insurance Billing     | Extends PFA responsibility model.                             |
| Corporate Billing     | Extends PFA payer/responsibility model.                       |
| Reporting             | Requires reliable PFA, ledger, and transaction history.       |

## Final Planning Decision

Sprint 2 planning is complete for:

Patient Financial Account (PFA) Foundation.

Implementation may begin only after this planning baseline is approved and backend PFA API availability is verified.
