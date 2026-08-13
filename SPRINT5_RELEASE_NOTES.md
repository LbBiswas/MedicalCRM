# Sprint 5 Release Notes

## Overview

Sprint 5 prepares the Billing revenue-cycle foundation for Release Candidate 1 by stabilizing Patient Financial Account provisioning and validating the completed Billing navigation baseline.

The release candidate includes:

- Patient Registration integration with PFA provisioning
- Patient Financial Account search, detail, create, status update, and soft delete
- Charge Sheet workflow support
- Invoice generation and invoice detail support
- Enterprise audit and structured logging for PFA provisioning
- RBAC hardening and authorization verification
- Billing dashboard navigation polish

No Payment, Receipt, Refund, or Financial Ledger business implementation is added by this RC preparation batch.

## Implemented Features

### Patient Registration Integration

- Patient registration now provisions or reuses an ACTIVE Patient Financial Account internally.
- Registration and PFA provisioning execute atomically.
- Provisioning failure prevents partial patient-financial state.
- The patient registration API contract remains unchanged.

### Patient Financial Accounts

- PFA search
- PFA detail
- PFA create
- PFA status update with expected version
- PFA soft delete with expected version and financial activity guard
- Duplicate-safe create-or-reuse behavior
- Hospital-scoped repository access
- Transaction-aware repository execution

### Charge Sheets

- Charge Sheet list/search
- Charge Sheet detail
- Charge Sheet create/update
- Submit, verify, post, and delete workflow coverage
- Integration with active PFA requirement

### Invoices

- Invoice search
- Invoice detail
- Invoice generation from posted charge sheet
- Invoice cancellation
- Invoice totals and outstanding calculation covered by backend regression tests

### Billing Dashboard

- Replaced the generic Billing placeholder with Sprint 5 navigation cards.
- Enabled cards:
  - Patient Financial Accounts
  - Charge Sheets
  - Invoices
- Disabled future cards:
  - Payments: Coming in Sprint 6
  - Receipts: Coming in Sprint 6
  - Refunds: Coming in Future Sprint
  - Financial Ledger: Coming in Future Sprint

## Architecture Improvements

- PFA provisioning is centralized in the billing service layer.
- Patient registration remains the owner of patient creation.
- PFA remains the owner of financial account provisioning.
- Registration does not directly access PFA repositories or Prisma.
- Transaction orchestration preserves repository and service boundaries.
- Existing architecture, DTOs, Prisma schema, routes, and business contracts were preserved.

## Security Improvements

- PFA route authorization was verified against the existing IAM/RBAC framework.
- Existing middleware stack is reused:
  - Authentication middleware
  - Tenant/hospital middleware
  - Permission middleware
- Verified PFA permissions:
  - `billing.pfa.read`
  - `billing.pfa.create`
  - `billing.pfa.update`
  - `billing.pfa.delete`
- Registration-triggered provisioning remains internal and uses authenticated actor/hospital context.

## Audit & Logging

Implemented structured audit/logging for:

- `PFA_CREATED`
- `PFA_REUSED`
- `PFA_PROVISION_FAILED`
- `REGISTRATION_PFA_SUCCESS`
- `REGISTRATION_PFA_FAILED`

Audit/logging uses the existing audit repository and Pino logger. Logging failures are best-effort and do not alter business outcomes.

## RBAC

Batch 7 confirmed:

- Authorized PFA access works with required permissions.
- Unauthorized requests are rejected.
- Forbidden access is rejected.
- Super Admin bypass follows existing middleware behavior.
- Missing actor and missing hospital context are rejected.
- PFA provisioning through registration does not expose a new authorization path.

## UI Improvements

- Billing dashboard now provides actionable navigation to completed Sprint 5 modules.
- Future billing modules are visible but disabled.
- Dashboard layout is responsive and uses existing shared UI primitives.
- Legacy `/billing/patient-accounts` route remains supported for compatibility.
- Governed PFA route `/billing/patient-financial-accounts` is available.

## Testing Summary

Backend:

- Full backend test suite passed.
- 57 suites passed.
- 368 tests passed.
- 7 todo tests remain.

Frontend:

- Billing dashboard focused test passed.
- Billing focused regression tests passed.
- Frontend lint passed.
- Frontend build passed.
- Frontend typecheck remains blocked by legacy unrelated TypeScript debt.

## Known Issues

- Legacy frontend TypeScript issues remain outside Sprint 5 scope.
- Some legacy unsupported module pages remain in the frontend route table.
- PFA schema uniqueness is stronger than the active/non-deleted duplicate wording in governance documents.
- PFA service-level validation helper does not preserve detailed field-level errors if used outside route middleware.
- Registration patient ID duplicate checks remain legacy-adjacent and occur before the registration transaction.
- OpenAPI route entries exist, but full reusable DTO schema definitions are incomplete.

## Deferred Features

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding settlement
- Invoice payment lifecycle
- Reports
- PDF / Print / Export
- Payment gateway
- Dashboard widgets

## Future Sprint Plan

Recommended Sprint 6 scope:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding Settlement
- Invoice Payment Lifecycle

Sprint 6 must start with governed planning and contract review. Sprint 6 implementation is not authorized by these release notes.

## Final Release Decision

**🟡 Sprint 5 Release Candidate Approved with Minor Documentation Fixes**

Reason:

Sprint 5 backend, PFA stabilization, audit/logging, RBAC hardening, and Billing dashboard polish are release-candidate ready. Remaining issues are documented as known legacy, documentation, or future-sprint debt and do not block RC1 preparation.
