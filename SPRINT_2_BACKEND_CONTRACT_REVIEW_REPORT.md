# SPRINT 2 BACKEND CONTRACT REVIEW REPORT

Project: Hospital Management System (HMS)

Module: Billing - Patient Financial Account (PFA)

Review Type: Backend Contract Review

Status: READY AFTER MAJOR CONTRACT ALIGNMENT

## Executive Summary

Sprint 2 Phase A was correctly stopped at the backend contract gate. The current backend contains a functional Patient Financial Account implementation with routes, DTOs, validation, repository/service/controller layers, tenant scoping, optimistic locking, number generation, database models, and OpenAPI entries.

However, the actual backend contract does not fully satisfy the approved Sprint 2 Planning Baseline. The most important mismatches are permission naming, missing ledger API/permission support, and missing hospital/audit actor fields in the public PFA response needed by the planned frontend detail view.

Phase A may restart only after planning is updated to accept the existing backend contract, or the backend is updated to expose the planning-approved contract.

## Review Scope

Reviewed:

- `SPRINT_2_PLANNING_v1.0.md`
- `SPRINT_2_PLANNING_REVIEW_REPORT.md`
- `SPRINT_2_PHASE_A_IMPLEMENTATION_REPORT.md`
- `backend/src/modules/billing/patient-financial-accounts.routes.ts`
- `backend/src/modules/billing/patient-financial-accounts.controller.ts`
- `backend/src/modules/billing/patient-financial-accounts.dto.ts`
- `backend/src/modules/billing/patient-financial-accounts.validators.ts`
- `backend/src/modules/billing/patient-financial-accounts.mapper.ts`
- `backend/src/modules/billing/patient-financial-accounts.service.ts`
- `backend/src/modules/billing/patient-financial-accounts.repository.ts`
- `backend/src/modules/rbac/rbac.constants.ts`
- `backend/src/docs/openapi.ts`
- `backend/prisma/schema.prisma`

No code or schema changes were made.

## Backend Contract Summary

Actual backend PFA capabilities:

| Capability              | Backend Status                                                        |
| ----------------------- | --------------------------------------------------------------------- |
| Search/list PFA         | Present: `POST /billing/patient-financial-accounts/search`            |
| Get PFA by ID           | Present: `GET /billing/patient-financial-accounts/:id`                |
| Get PFA by patient      | Present: `GET /billing/patient-financial-accounts/patient/:patientId` |
| Create PFA              | Present: `POST /billing/patient-financial-accounts`                   |
| Update PFA status       | Present: `PATCH /billing/patient-financial-accounts/:id/status`       |
| Soft delete PFA         | Present: `DELETE /billing/patient-financial-accounts/:id`             |
| Ledger history endpoint | Missing                                                               |
| Ledger read permission  | Missing                                                               |
| Tenant scoping          | Present                                                               |
| Optimistic locking      | Present for status update and delete                                  |
| PFA number generation   | Present through NumberGeneratorService                                |
| Public response wrapper | Present: `{ success, message, data }`                                 |

## Permission Review

| Planning                               | Backend              | Mismatch           | Recommendation                                         |
| -------------------------------------- | -------------------- | ------------------ | ------------------------------------------------------ |
| `billing.patient_accounts.read`        | `billing.pfa.read`   | Naming mismatch    | A. Update Sprint 2 Planning, or B. Update Backend      |
| `billing.patient_accounts.create`      | `billing.pfa.create` | Naming mismatch    | A. Update Sprint 2 Planning, or B. Update Backend      |
| `billing.patient_accounts.update`      | `billing.pfa.update` | Naming mismatch    | A. Update Sprint 2 Planning, or B. Update Backend      |
| `billing.patient_accounts.delete`      | `billing.pfa.delete` | Naming mismatch    | A. Update Sprint 2 Planning, or B. Update Backend      |
| `billing.patient_accounts.ledger.read` | No equivalent found  | Missing permission | C. Move Feature to Future Sprint, or B. Update Backend |

Classification:

- Permission naming mismatch: BLOCKER for frontend integration unless planning is updated.
- Missing ledger permission: MAJOR if ledger is required in Phase A; non-blocking only if ledger is explicitly deferred.

## API Review

| Planning                            | Backend                                                             | Mismatch                                                                                            | Recommendation                                         |
| ----------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| List/search endpoint category       | `POST /billing/patient-financial-accounts/search`                   | None; exact endpoint was intentionally deferred to verification                                     | D. Clarify Documentation Only                          |
| Get by ID endpoint category         | `GET /billing/patient-financial-accounts/:id`                       | None                                                                                                | D. Clarify Documentation Only                          |
| Get by patient endpoint category    | `GET /billing/patient-financial-accounts/patient/:patientId`        | None                                                                                                | D. Clarify Documentation Only                          |
| Create endpoint if approved         | `POST /billing/patient-financial-accounts`                          | None                                                                                                | D. Clarify Documentation Only                          |
| Update endpoint if approved         | Backend exposes status-only `PATCH /:id/status`, not general update | Planning says update non-financial metadata/status if backend-approved; actual scope is status only | A. Update Sprint 2 Planning                            |
| Soft delete/archive if approved     | `DELETE /billing/patient-financial-accounts/:id`                    | None                                                                                                | D. Clarify Documentation Only                          |
| Ledger history endpoint if approved | No endpoint found                                                   | Missing API                                                                                         | C. Move Feature to Future Sprint, or B. Update Backend |
| API version                         | Routes mounted under both `/hms/api` and `/hms/api/v1`              | No functional mismatch                                                                              | D. Clarify Documentation Only                          |

## DTO Review

### Request DTOs

| Area   | Planning                                              | Backend                                                                    | Status                 | Severity      | Recommendation                |
| ------ | ----------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------- | ------------- | ----------------------------- |
| Search | Backend-approved search, filters, pagination, sorting | `search`, `patientId`, `status`, `page`, `size`, `sortBy`, `sortDirection` | PASS                   | INFORMATIONAL | D. Clarify Documentation Only |
| Create | `patientId`, server-generated PFA number              | `patientId` only                                                           | PASS                   | INFORMATIONAL | D. Clarify Documentation Only |
| Update | Optimistic locking where supported                    | Status update requires `status`, `expectedVersion`                         | PASS for status update | INFORMATIONAL | D. Clarify Documentation Only |
| Delete | No hard delete; expectedVersion where supported       | `expectedVersion` required                                                 | PASS                   | INFORMATIONAL | D. Clarify Documentation Only |

### Response DTOs

| Field Area       | Planning                                   | Backend                                                          | Status           | Severity                             | Recommendation                                                           |
| ---------------- | ------------------------------------------ | ---------------------------------------------------------------- | ---------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| PFA identity     | PFA number and ID                          | `id`, `pfaNumber`                                                | PASS             | INFORMATIONAL                        | D. Clarify Documentation Only                                            |
| Patient object   | Patient context                            | `patient: { id, patientId, firstName, lastName, phone } \| null` | PASS             | INFORMATIONAL                        | D. Clarify Documentation Only                                            |
| Hospital object  | Hospital context/display                   | No `hospital` object or hospital name in response                | FAIL             | MAJOR                                | A. Update Planning to use current hospital context, or B. Update Backend |
| Balances         | Current, outstanding, advance              | `currentBalance`, `outstandingAmount`, `advanceBalance`          | PASS             | INFORMATIONAL                        | D. Clarify Documentation Only                                            |
| Status           | Backend-authoritative status               | `ACTIVE`, `ON_HOLD`, `CLOSED` via `PfaStatus`                    | PASS             | INFORMATIONAL                        | D. Clarify Documentation Only                                            |
| Ledger           | Read-only visibility where endpoint exists | No ledger DTO returned in PFA response                           | CONDITIONAL FAIL | MAJOR                                | C. Move Feature to Future Sprint                                         |
| Audit timestamps | created/updated/opened/closed              | `openedAt`, `closedAt`, `createdAt`, `updatedAt`                 | PASS             | INFORMATIONAL                        | D. Clarify Documentation Only                                            |
| Audit actors     | createdBy/updatedBy display                | Not exposed in public DTO                                        | FAIL             | MINOR/MAJOR depending UI requirement | A. Update Planning, or B. Update Backend                                 |
| Version          | Needed for optimistic locking              | `version` present                                                | PASS             | INFORMATIONAL                        | D. Clarify Documentation Only                                            |
| Correlation ID   | Audit traceability                         | Not exposed                                                      | FAIL             | MINOR                                | D. Clarify Documentation Only unless UI requires display                 |

## Database Review

| Planning                                                      | Backend               | Mismatch                                                 | Recommendation                   |
| ------------------------------------------------------------- | --------------------- | -------------------------------------------------------- | -------------------------------- |
| `patient_financial_accounts`                                  | Present               | None                                                     | D. Clarify Documentation Only    |
| `patient_financial_ledger_entries` if ledger display included | Present               | Table exists, but no public endpoint                     | C. Move Feature to Future Sprint |
| Hospital scoping                                              | `hospitalId` required | Present with hospital relation and indexes               | None                             |
| Patient relation                                              | Required              | Present with patient relation                            | None                             |
| Unique PFA number per hospital                                | Required              | `@@unique([hospitalId, pfaNumber])`                      | None                             |
| One PFA per patient/hospital                                  | Required              | `@@unique([hospitalId, patientId])`                      | None                             |
| Soft delete                                                   | Required              | `deletedAt` present and query filters use it             | None                             |
| Versioning                                                    | Required              | `version` present                                        | None                             |
| Number sequence support                                       | Required              | `NumberSequenceEntity.PATIENT_FINANCIAL_ACCOUNT` present | None                             |

Database contract classification: PASS for PFA foundation; MAJOR gap for exposing ledger read contract.

## RBAC Review

Backend has PFA CRUD permissions and route-level checks. Super Admin behavior is handled by existing RBAC utilities/middleware, but the planning permission names are not present.

| Area                   | Planning                               | Backend              | Status | Severity | Recommendation |
| ---------------------- | -------------------------------------- | -------------------- | ------ | -------- | -------------- |
| Read permission        | `billing.patient_accounts.read`        | `billing.pfa.read`   | FAIL   | BLOCKER  | A or B         |
| Create permission      | `billing.patient_accounts.create`      | `billing.pfa.create` | FAIL   | MAJOR    | A or B         |
| Update permission      | `billing.patient_accounts.update`      | `billing.pfa.update` | FAIL   | MAJOR    | A or B         |
| Delete permission      | `billing.patient_accounts.delete`      | `billing.pfa.delete` | FAIL   | MAJOR    | A or B         |
| Ledger read permission | `billing.patient_accounts.ledger.read` | Missing              | FAIL   | MAJOR    | C or B         |

## Hospital Context Review

Backend derives hospital context from authenticated request context through `authMiddleware` and `tenantMiddleware`. PFA service methods require `context.hospitalId`, and repository queries are hospital-scoped.

Mismatch:

- Public PFA response does not expose hospital display information even though Sprint 2 detail planning includes Hospital context.

Recommendation:

- A. Update Sprint 2 Planning to render hospital from existing frontend/auth current-hospital context, or
- B. Update Backend to add an approved hospital summary to the PFA public response DTO.

## Ledger Review

Backend database includes `PatientFinancialLedgerEntry`.

Backend PFA repository counts ledger entries to prevent deleting accounts with financial activity.

No ledger route, controller method, response DTO, validator, OpenAPI path, or dedicated ledger permission was found.

Classification: MAJOR.

Recommendation: C. Move ledger UI to a future sprint unless backend ledger API and permission are explicitly approved for Sprint 2.

## Audit Review

Backend model contains:

- `createdBy`
- `updatedBy`
- `deletedAt`
- `createdAt`
- `updatedAt`
- `version`

Public response exposes:

- `createdAt`
- `updatedAt`
- `version`

Public response does not expose:

- `createdBy`
- `updatedBy`
- `deletedAt`
- actor display names
- correlation ID

Classification:

- Timestamps and version: PASS.
- Actor/correlation display: MINOR to MAJOR depending whether Sprint 2 UI requires visible audit actors.

Recommendation:

- A. Update Sprint 2 Planning if only timestamp audit display is required.
- B. Update Backend if visible audit actor/correlation evidence is required.

## Security Review

| Security Area           | Backend Status                                               |
| ----------------------- | ------------------------------------------------------------ |
| Authentication          | Present on PFA router                                        |
| Tenant middleware       | Present on PFA router                                        |
| RBAC                    | Present, but permission names differ from planning           |
| Hospital scoping        | Present in service/repository                                |
| Request validation      | Present through Zod schemas                                  |
| Financial privacy       | PFA routes protected; no unauthenticated exposure identified |
| Sensitive data exposure | Public DTO does not expose raw Prisma entity                 |
| Optimistic locking      | Present for status update/delete                             |
| Audit middleware        | Present on PFA routes                                        |

Security classification: PASS with RBAC naming blocker.

## Swagger Review

OpenAPI includes:

- Search PFA
- Create PFA
- Get by patient
- Get by ID
- Delete PFA
- Update PFA status

OpenAPI descriptions include backend permissions using `billing.pfa.*`.

OpenAPI does not include:

- Ledger endpoint
- Detailed PFA response schema fields
- Hospital response object
- Audit actor response fields

Classification:

- Endpoint coverage: PASS for current backend.
- Response schema depth: MINOR.
- Ledger documentation: MAJOR if ledger is expected in Sprint 2 Phase A.

## Contract Comparison Matrix

| Area                        | Planning                                | Backend                                                                                                       | Status                  | Severity      | Recommendation                                        |
| --------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------- | ----------------------------------------------------- |
| Permission names            | `billing.patient_accounts.*`            | `billing.pfa.*`                                                                                               | FAIL                    | BLOCKER       | A. Update Sprint 2 Planning or B. Update Backend      |
| Ledger permission           | `billing.patient_accounts.ledger.read`  | Missing                                                                                                       | FAIL                    | MAJOR         | C. Move Feature to Future Sprint or B. Update Backend |
| PFA search API              | Search/list category                    | `POST /billing/patient-financial-accounts/search`                                                             | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| PFA detail API              | Detail category                         | `GET /billing/patient-financial-accounts/:id`                                                                 | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| PFA by patient API          | Patient lookup category                 | `GET /billing/patient-financial-accounts/patient/:patientId`                                                  | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Create PFA API              | If approved                             | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Update PFA API              | If approved                             | Status-only update                                                                                            | PASS WITH CLARIFICATION | MINOR         | A. Update Sprint 2 Planning                           |
| Delete/archive API          | If approved                             | Soft delete with expectedVersion                                                                              | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Search filters              | PFA number, patient identifiers, status | `search`, `patientId`, `status`                                                                               | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Patient-name search         | If backend supports                     | Supported through `search` against first/last name                                                            | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Pagination                  | Backend-driven                          | `page`, `size`, response includes `content`, `page`, `size`, `totalElements`, `totalPages` plus helper fields | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Sorting                     | Backend-approved only                   | `createdAt`, `updatedAt`, `pfaNumber`, `currentBalance`, `outstandingAmount`                                  | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Response wrapper            | Verify wrapped/unwrapped                | `{ success, message, data }`                                                                                  | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Patient response object     | Required                                | Present, nullable                                                                                             | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Hospital response object    | Planned detail display                  | Missing                                                                                                       | FAIL                    | MAJOR         | A. Update Planning or B. Update Backend               |
| Balance fields              | Required                                | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Status lifecycle            | ACTIVE, hold/restricted, closed         | `ACTIVE`, `ON_HOLD`, `CLOSED`                                                                                 | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Audit timestamps            | Required                                | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Audit actor fields          | Planned audit fields                    | Not public                                                                                                    | FAIL                    | MINOR         | A. Update Planning or B. Update Backend               |
| Correlation ID              | Requested in review checklist           | Not public on PFA response                                                                                    | FAIL                    | MINOR         | D. Clarify Documentation Only                         |
| Database PFA table          | Required                                | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Ledger table                | Required if ledger visible              | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Ledger API                  | Required if ledger visible              | Missing                                                                                                       | FAIL                    | MAJOR         | C. Move Feature to Future Sprint                      |
| Tenant isolation            | Required                                | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Number generation           | Governed backend generation             | Present                                                                                                       | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Optimistic locking          | Required for updates                    | Present for status/delete                                                                                     | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Swagger endpoint coverage   | Required                                | Present for current PFA endpoints                                                                             | PASS                    | INFORMATIONAL | D. Clarify Documentation Only                         |
| Swagger DTO schema coverage | Required                                | Response schema fields not deeply documented                                                                  | PARTIAL                 | MINOR         | B. Update Backend docs or D. Clarify Documentation    |

## Implementation Blockers

1. Permission naming mismatch blocks safe frontend permission integration.
2. Ledger permission and ledger API are missing while planning includes ledger visibility where available and the Phase A prompt explicitly mentioned ledger permission.
3. Hospital display data is not included in the PFA response DTO, while the planned detail page includes Hospital context.

## Required Actions

Before Sprint 2 Phase A restarts, governance must choose one aligned path:

1. Planning Alignment Path:
   - Update Sprint 2 frontend implementation instructions to use `billing.pfa.read`, `billing.pfa.create`, `billing.pfa.update`, and `billing.pfa.delete`.
   - Defer ledger UI and `billing.patient_accounts.ledger.read` to a future sprint.
   - Use authenticated current-hospital context for hospital display, not PFA response DTO.

2. Backend Alignment Path:
   - Add/alias planning-approved `billing.patient_accounts.*` permissions.
   - Add approved ledger read permission and ledger endpoint if ledger is required in Phase A.
   - Add hospital summary and audit actor fields to the public PFA response if the UI must display them from the PFA API.

## Architecture Recommendations

- Prefer one canonical permission namespace before frontend implementation restarts.
- Treat ledger history as a separate API contract unless Sprint 2 Phase A is explicitly expanded.
- Keep PFA list/detail read-only in Phase A unless mutation workflows are explicitly approved.

## Planning Recommendations

- Update Sprint 2 Planning to list exact backend endpoints now verified.
- Update the permission matrix to either use `billing.pfa.*` or explicitly require backend aliases.
- Mark ledger visibility as deferred unless a ledger API contract is approved.
- Clarify that Hospital context may come from authenticated tenant context if backend PFA DTO remains unchanged.
- Clarify that backend PFA update is status-only.

## Backend Recommendations

- If planning is not revised, update backend permissions and OpenAPI to match `billing.patient_accounts.*`.
- Add a ledger endpoint and `ledger.read` permission only through an approved backend sprint.
- Consider adding OpenAPI schemas for PFA response DTOs to remove frontend ambiguity.

## Restart Readiness

Can Sprint 2 Phase A restart?

YES WITH PLANNING UPDATE

Reason:

The backend PFA foundation is implemented and usable for a read-only PFA list/detail frontend if the frontend is allowed to use the actual backend contract: `billing.pfa.*`, `POST /billing/patient-financial-accounts/search`, wrapped response data, and no ledger/hospital object in the PFA response.

If the planning baseline must remain unchanged, restart requires backend updates first.

## Final Decision

⚠ READY AFTER MAJOR CONTRACT ALIGNMENT
