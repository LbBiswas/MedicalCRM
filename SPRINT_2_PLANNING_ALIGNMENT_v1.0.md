# SPRINT 2 PLANNING ALIGNMENT v1.0

Project: Hospital Management System (HMS)

Module: Billing - Patient Financial Account (PFA)

Document Type: Planning Alignment

Status: PLANNING ALIGNED

## Executive Summary

Sprint 2 Planning v1.0 has been aligned with the verified backend Patient Financial Account contract documented in `SPRINT_2_BACKEND_CONTRACT_REVIEW_REPORT.md`.

This alignment does not redesign Sprint 2. It preserves the approved Sprint 2 objective while correcting implementation assumptions that differed from the actual backend contract. The backend remains unchanged. The frontend implementation must now use the verified backend endpoints, permission names, response wrapper, DTO shape, search fields, pagination shape, and sorting options.

Sprint 2 Phase A may restart after this alignment is approved.

## Purpose of Alignment

The purpose of this document is to convert backend contract mismatches into official planning alignment decisions so Sprint 2 Phase A can proceed without assumptions.

Backend Contract Review is the source of truth for this alignment.

## Alignment Scope

In scope:

- Permission naming alignment
- API endpoint alignment
- DTO and response wrapper alignment
- Hospital context alignment
- Audit response alignment
- Search, pagination, and sorting alignment
- Ledger deferral
- Sprint 2 Phase A implementation scope update
- Acceptance criteria, Definition of Ready, and Definition of Done updates

Out of scope:

- Backend changes
- Prisma changes
- Database changes
- Route changes
- Swagger changes
- React implementation
- Frontend architecture redesign
- Billing navigation redesign
- Sprint 1 changes

## Summary of Backend Contract Review

The backend contains a functional PFA implementation:

| Area              | Verified Backend Contract                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Search/List       | `POST /billing/patient-financial-accounts/search`                                                                             |
| Detail by ID      | `GET /billing/patient-financial-accounts/:id`                                                                                 |
| Detail by Patient | `GET /billing/patient-financial-accounts/patient/:patientId`                                                                  |
| Create            | `POST /billing/patient-financial-accounts`                                                                                    |
| Status Update     | `PATCH /billing/patient-financial-accounts/:id/status`                                                                        |
| Soft Delete       | `DELETE /billing/patient-financial-accounts/:id`                                                                              |
| Permissions       | `billing.pfa.read`, `billing.pfa.create`, `billing.pfa.update`, `billing.pfa.delete`                                          |
| Ledger API        | Not available                                                                                                                 |
| Ledger Permission | Not available                                                                                                                 |
| Response Envelope | `{ success, message, data }`                                                                                                  |
| Pagination        | `content`, `page`, `pageNumber`, `size`, `pageSize`, `totalElements`, `totalPages`, `first`, `last`, `hasNext`, `hasPrevious` |
| Tenant Scope      | Derived from authenticated hospital context                                                                                   |

## Alignment Principles

- Use verified backend contracts exactly.
- Do not rename backend permissions.
- Do not invent missing ledger APIs or permissions.
- Do not require hospital fields that are not present in the PFA response.
- Use authenticated current hospital context for hospital display.
- Keep Sprint 2 Phase A focused on PFA list/detail foundation.
- Keep all financial mutation, ledger visibility, and downstream billing workflows out of Phase A unless explicitly supported by verified backend scope.

## Planning Changes

Sprint 2 Planning is aligned as follows:

- Replace `billing.patient_accounts.*` permission references with `billing.pfa.*`.
- Remove ledger UI, ledger route expectations, and ledger permission from Sprint 2 Phase A scope.
- Treat ledger visibility as a future sprint dependency.
- Use current authenticated hospital context instead of requiring a hospital object from PFA response DTOs.
- Treat PFA update as status-only, not generic metadata update.
- Display only audit fields exposed by backend: `createdAt`, `updatedAt`, and `version`.
- Use backend response envelope `{ success, message, data }`.
- Use only verified backend search, pagination, and sorting fields.

## Permission Alignment

| Original Planning                      | Verified Backend     | Alignment Decision | Action                                                                          |
| -------------------------------------- | -------------------- | ------------------ | ------------------------------------------------------------------------------- |
| `billing.patient_accounts.read`        | `billing.pfa.read`   | Accepted           | Update Sprint 2 implementation instructions to use backend permission.          |
| `billing.patient_accounts.create`      | `billing.pfa.create` | Accepted           | Use only if create UI/action is explicitly in an approved implementation slice. |
| `billing.patient_accounts.update`      | `billing.pfa.update` | Accepted           | Use only for status-only update if approved.                                    |
| `billing.patient_accounts.delete`      | `billing.pfa.delete` | Accepted           | Use only for soft delete/archive if approved.                                   |
| `billing.patient_accounts.ledger.read` | Not available        | Deferred           | Move ledger permission to future sprint.                                        |

Governance classification:

- PFA CRUD permission namespace: Accepted
- Ledger permission: Deferred

## API Alignment

Frontend implementation must use these verified endpoints:

| Capability         | Method   | Endpoint                                                 | Alignment                                                                             |
| ------------------ | -------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Search/List PFAs   | `POST`   | `/billing/patient-financial-accounts/search`             | Accepted                                                                              |
| Get PFA by ID      | `GET`    | `/billing/patient-financial-accounts/:id`                | Accepted                                                                              |
| Get PFA by Patient | `GET`    | `/billing/patient-financial-accounts/patient/:patientId` | Accepted                                                                              |
| Create PFA         | `POST`   | `/billing/patient-financial-accounts`                    | Accepted but not required for Phase A read-only foundation unless separately approved |
| Update PFA Status  | `PATCH`  | `/billing/patient-financial-accounts/:id/status`         | Clarified as status-only                                                              |
| Soft Delete PFA    | `DELETE` | `/billing/patient-financial-accounts/:id`                | Accepted but out of Phase A read-only foundation unless separately approved           |
| Ledger History     | N/A      | No endpoint                                              | Deferred                                                                              |

API versioning:

- Backend mounts routes under both `/hms/api` and `/hms/api/v1`.
- Frontend must continue using the existing shared Axios base URL infrastructure.

Governance classification:

- PFA search/detail endpoints: Accepted
- Status-only update: Clarified
- Ledger endpoint: Deferred

## DTO Alignment

### Search Request DTO

Use only verified fields:

| Field           | Type                 | Rule                                                                         |
| --------------- | -------------------- | ---------------------------------------------------------------------------- |
| `search`        | string optional      | Trimmed, min 1, max 120                                                      |
| `patientId`     | UUID optional        | Exact patient ID filter                                                      |
| `status`        | `PfaStatus` optional | Backend enum                                                                 |
| `page`          | number               | Integer, min 0                                                               |
| `size`          | number               | Integer, min 1, max 100                                                      |
| `sortBy`        | enum optional        | `createdAt`, `updatedAt`, `pfaNumber`, `currentBalance`, `outstandingAmount` |
| `sortDirection` | enum optional        | `asc`, `desc`                                                                |

### Response DTO

Use only verified fields:

| Field               | Availability     |
| ------------------- | ---------------- |
| `id`                | Present          |
| `pfaNumber`         | Present          |
| `patientId`         | Present          |
| `status`            | Present          |
| `currentBalance`    | Present          |
| `outstandingAmount` | Present          |
| `advanceBalance`    | Present          |
| `openedAt`          | Present          |
| `closedAt`          | Present nullable |
| `createdAt`         | Present          |
| `updatedAt`         | Present          |
| `version`           | Present          |
| `patient`           | Present nullable |
| `hospital`          | Not present      |
| `ledger`            | Not present      |
| `createdBy`         | Not present      |
| `updatedBy`         | Not present      |
| `correlationId`     | Not present      |

Governance classification:

- Verified PFA DTO fields: Accepted
- Missing hospital object: Clarified
- Missing ledger DTO: Deferred
- Missing audit actor/correlation fields: Clarified

## Hospital Context Alignment

Original planning expected a hospital object in the PFA response.

Verified backend behavior:

- Hospital scope is enforced server-side through authentication and tenant middleware.
- PFA response does not include a hospital object.
- Current hospital data is available through authenticated application context.

Alignment decision:

- Sprint 2 Phase A frontend must display hospital context from existing authenticated current hospital context.
- Frontend must not require `data.hospital` from PFA responses.

Governance classification: Clarified.

## Audit Alignment

Original planning referenced visible audit fields including createdBy, updatedBy, and correlation ID.

Verified backend response exposes:

- `createdAt`
- `updatedAt`
- `version`

Verified backend response does not expose:

- `createdBy`
- `updatedBy`
- actor names
- `correlationId`

Alignment decision:

- Sprint 2 Phase A may display only `createdAt`, `updatedAt`, and `version`.
- Actor-level audit display and correlation ID display are deferred unless a future backend contract exposes them.

Governance classification:

- Timestamp/version display: Accepted
- Actor/correlation display: Deferred

## Search Alignment

Use verified backend search only.

Supported search/filter behavior:

- `search` may match PFA number, patient ID, patient first name, patient last name, or phone as implemented by backend.
- `patientId` exact filter is supported.
- `status` filter is supported.

Unsupported for Sprint 2 Phase A:

- Client-side filtering
- Unsupported internal ID searches
- Balance state filters not exposed by backend
- Ledger-specific searches

Governance classification: Accepted.

## Pagination Alignment

Frontend must consume the verified backend paginated DTO:

| Field           | Meaning                       |
| --------------- | ----------------------------- |
| `content`       | Current page records          |
| `page`          | Current zero-based page       |
| `pageNumber`    | Current zero-based page alias |
| `size`          | Requested page size           |
| `pageSize`      | Requested page size alias     |
| `totalElements` | Total matching records        |
| `totalPages`    | Total pages                   |
| `first`         | Current page is first         |
| `last`          | Current page is last          |
| `hasNext`       | More pages available          |
| `hasPrevious`   | Previous pages available      |

Frontend must send:

- `page`
- `size`

Governance classification: Accepted.

## Sorting Alignment

Frontend must expose only verified backend-supported sorting fields:

- `createdAt`
- `updatedAt`
- `pfaNumber`
- `currentBalance`
- `outstandingAmount`

Allowed directions:

- `asc`
- `desc`

Unsupported:

- Patient name sorting
- Hospital sorting
- Status sorting unless backend later supports it
- Ledger sorting in Phase A

Governance classification: Accepted.

## Ledger Deferral

Ledger UI, ledger endpoint integration, and ledger-specific permissions are removed from Sprint 2 Phase A implementation scope.

Deferred features:

- Ledger list/history UI
- Ledger endpoint
- Ledger response DTO
- Ledger query keys
- Ledger pagination
- Ledger filters
- Ledger permission
- Ledger-specific access control

Future sprint dependency:

- A backend ledger API contract must be approved before frontend ledger visibility is implemented.

Governance classification: Deferred.

## Implementation Scope Update

Sprint 2 Phase A approved implementation scope after alignment:

- PFA frontend module folder additions as needed under existing Billing structure.
- PFA constants, route helpers, query keys, API endpoint constants, DTOs, and types matching verified backend contract.
- PFA list page using `POST /billing/patient-financial-accounts/search`.
- PFA detail page using `GET /billing/patient-financial-accounts/:id`.
- Patient-context lookup using `GET /billing/patient-financial-accounts/patient/:patientId` only where already approved.
- Permission-aware access using `billing.pfa.read`.
- Search using verified backend fields only.
- Pagination and sorting using verified backend fields only.
- Detail display using verified PFA fields plus authenticated current hospital context.
- Loading, empty, error, not-found, and permission-denied states.
- Accessibility and routing validation.

Sprint 2 Phase A must remain read-focused unless a later implementation instruction explicitly approves create/status/delete UI.

## Out-of-Scope Update

The following are explicitly out of scope for Sprint 2 Phase A:

- Ledger UI
- Ledger API integration
- Ledger permissions
- Charge Sheets
- Invoices
- Payments
- Receipts
- Refunds
- Financial Adjustments
- Financial calculations
- Ledger mutation
- Posting charges
- Balance calculations
- Generic PFA update
- Backend changes
- Prisma changes
- Permission renaming
- OpenAPI changes

## Impact Analysis

| Area             | Impact                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| Backend          | No change required.                                                                                    |
| Frontend         | Must use verified backend names and shapes.                                                            |
| RBAC             | Must use `billing.pfa.*`.                                                                              |
| Ledger           | Deferred.                                                                                              |
| Hospital display | Use authenticated current hospital context.                                                            |
| Audit display    | Limited to `createdAt`, `updatedAt`, and `version`.                                                    |
| Testing          | Must validate wrapped responses, verified permissions, backend-driven search, pagination, and sorting. |

## Architecture Compliance

This alignment complies with frozen Billing architecture because:

- PFA remains the financial master context.
- Backend remains source of truth for balances, status, number generation, and tenant scope.
- No new backend behavior is invented.
- No route or navigation architecture is redesigned.
- Missing ledger support is deferred instead of simulated on the frontend.
- The frontend remains constrained to verified API contracts.

## Risk Assessment

| Risk                                                       | Severity | Mitigation                                                                                       |
| ---------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| Frontend uses old `billing.patient_accounts.*` permissions | High     | Use `billing.pfa.*` constants only.                                                              |
| Ledger UI accidentally implemented without API             | High     | Keep ledger out of Phase A.                                                                      |
| Hospital object expected from PFA response                 | Medium   | Use current hospital context.                                                                    |
| Audit actor display expected by QA                         | Medium   | Document actor display as deferred.                                                              |
| Search UI exposes unsupported filters                      | Medium   | Restrict controls to `search`, `patientId`, `status`, `page`, `size`, `sortBy`, `sortDirection`. |
| Status mutation scope expands into generic update          | Medium   | Treat update as status-only if implemented later.                                                |

## Implementation Readiness

Can Sprint 2 Phase A restart?

YES AFTER ALIGNMENT APPROVAL

Reason:

The backend contract is usable for the aligned Phase A scope. Remaining gaps have been either clarified or deferred.

## Updated Sprint 2 Scope

Sprint 2 Phase A shall implement a read-focused PFA frontend foundation using the verified backend contract:

- PFA list
- PFA search/filter
- PFA pagination/sorting
- PFA detail
- Patient context lookup where approved
- Permission guarding with `billing.pfa.read`
- Current hospital context display from authenticated session
- Verified response wrapper handling
- Verified DTO mapping

## Updated Acceptance Criteria

| Acceptance Criteria              | Aligned Requirement                                                |
| -------------------------------- | ------------------------------------------------------------------ |
| Authorized user opens PFA list   | Uses `billing.pfa.read`.                                           |
| PFA list displays real records   | Uses `POST /billing/patient-financial-accounts/search`.            |
| PFA detail displays real account | Uses `GET /billing/patient-financial-accounts/:id`.                |
| Patient context resolves account | Uses `GET /billing/patient-financial-accounts/patient/:patientId`. |
| Search is backend-driven         | Uses verified `search`, `patientId`, and `status` fields only.     |
| Pagination is backend-driven     | Uses verified pagination DTO.                                      |
| Sorting is backend-driven        | Uses verified sort fields only.                                    |
| Hospital context visible         | Uses authenticated current hospital context.                       |
| Audit metadata visible           | Displays `createdAt`, `updatedAt`, and `version`.                  |
| Ledger not shown                 | Deferred until backend ledger API exists.                          |
| No financial calculations        | Frontend displays backend values only.                             |

## Updated Definition of Ready

Sprint 2 Phase A is ready when:

- This alignment document is approved.
- Implementation uses `billing.pfa.read` for PFA list/detail access.
- Ledger is removed from Phase A implementation scope.
- Backend PFA endpoints listed in this document are treated as the only approved endpoints.
- Frontend DTOs match verified backend DTOs.
- Frontend response handling expects `{ success, message, data }`.
- Current hospital context source is confirmed from existing auth/session infrastructure.

## Updated Definition of Done

Sprint 2 Phase A is done when:

- PFA list and detail work against verified backend endpoints.
- Permission guards use `billing.pfa.read`.
- No ledger UI/API/permission is implemented.
- PFA search/filter/sort/pagination match verified backend contract.
- Hospital display uses authenticated current hospital context.
- Audit display uses only exposed fields.
- No backend, Prisma, route, permission, or OpenAPI changes are introduced.
- TypeScript, lint, build, tests, and browser QA pass or pre-existing unrelated debt is documented separately.

## Updated Future Sprint Dependencies

Deferred to future sprint:

- Ledger read endpoint
- Ledger read permission
- Ledger list/history UI
- Actor-level audit response display
- Correlation ID display
- Generic PFA update, if ever approved
- PFA create/status/delete UI if not explicitly included in a later implementation slice

Future billing modules continue to depend on PFA:

- Charge Sheets
- Invoices
- Payments
- Receipts
- Refunds
- Financial Adjustments
- Collections
- Insurance Billing
- Corporate Billing
- Reporting

## Planning Alignment Matrix

| Area                    | Original Planning                      | Verified Backend                                                             | Alignment Decision | Action                                       |
| ----------------------- | -------------------------------------- | ---------------------------------------------------------------------------- | ------------------ | -------------------------------------------- |
| Read permission         | `billing.patient_accounts.read`        | `billing.pfa.read`                                                           | Accepted           | Use backend permission.                      |
| Create permission       | `billing.patient_accounts.create`      | `billing.pfa.create`                                                         | Accepted           | Use only when create UI is approved.         |
| Update permission       | `billing.patient_accounts.update`      | `billing.pfa.update`                                                         | Accepted           | Limit to status-only operation.              |
| Delete permission       | `billing.patient_accounts.delete`      | `billing.pfa.delete`                                                         | Accepted           | Use only when delete/archive UI is approved. |
| Ledger permission       | `billing.patient_accounts.ledger.read` | Not available                                                                | Deferred           | Move to future sprint.                       |
| Search endpoint         | Endpoint category only                 | `POST /billing/patient-financial-accounts/search`                            | Accepted           | Use exact endpoint.                          |
| Detail endpoint         | Endpoint category only                 | `GET /billing/patient-financial-accounts/:id`                                | Accepted           | Use exact endpoint.                          |
| Patient lookup endpoint | Endpoint category only                 | `GET /billing/patient-financial-accounts/patient/:patientId`                 | Accepted           | Use exact endpoint where approved.           |
| Generic update          | Possible update endpoint               | Status-only `PATCH /:id/status`                                              | Clarified          | Do not implement generic update.             |
| Ledger API              | If approved                            | Not available                                                                | Deferred           | Do not implement ledger UI/API.              |
| Hospital object         | Expected in PFA response               | Not present                                                                  | Clarified          | Use authenticated hospital context.          |
| Audit actors            | CreatedBy/UpdatedBy expected           | Not present in response                                                      | Deferred           | Display only exposed audit fields.           |
| Correlation ID          | Expected in review checklist           | Not present                                                                  | Deferred           | Exclude from Phase A UI.                     |
| Response wrapper        | Needed verification                    | `{ success, message, data }`                                                 | Accepted           | Unwrap `data`.                               |
| Search fields           | PFA number, patient, status            | `search`, `patientId`, `status`                                              | Accepted           | Do not add unsupported filters.              |
| Pagination              | Backend-driven                         | Verified paginated DTO                                                       | Accepted           | Match backend response.                      |
| Sorting                 | Backend-approved only                  | `createdAt`, `updatedAt`, `pfaNumber`, `currentBalance`, `outstandingAmount` | Accepted           | Expose only these fields.                    |

## Alignment Summary

| Alignment Area                          | Classification |
| --------------------------------------- | -------------- |
| Permission namespace `billing.pfa.*`    | Accepted       |
| Verified endpoint paths                 | Accepted       |
| Wrapped response shape                  | Accepted       |
| Verified DTO fields                     | Accepted       |
| Current hospital context source         | Clarified      |
| Audit response fields                   | Clarified      |
| Status-only update                      | Clarified      |
| Ledger UI/API/permission                | Deferred       |
| Missing actor/correlation audit display | Deferred       |
| Backend changes                         | Not Required   |

## SPRINT 2 PLANNING ALIGNMENT RECORD

| Field                    | Value                                                                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planning Version         | `SPRINT_2_PLANNING_v1.0.md`                                                                                                                         |
| Alignment Version        | `SPRINT_2_PLANNING_ALIGNMENT_v1.0.md`                                                                                                               |
| Backend Contract Version | `SPRINT_2_BACKEND_CONTRACT_REVIEW_REPORT.md`                                                                                                        |
| Architecture Status      | Frozen                                                                                                                                              |
| Planning Status          | Aligned to Verified Backend Contract                                                                                                                |
| Alignment Status         | Approved for Phase A restart after governance approval                                                                                              |
| Outstanding Risks        | Frontend must not use old permission names; ledger must not be implemented in Phase A; hospital/audit fields must not be assumed from PFA response. |
| Deferred Features        | Ledger API/UI/permission; actor-level audit display; correlation ID display; generic PFA update; optional mutation UI.                              |
| Approved Scope           | PFA read-focused list/detail foundation using verified backend contract.                                                                            |
| Implementation Readiness | YES AFTER ALIGNMENT APPROVAL                                                                                                                        |
| Next Approved Step       | Sprint 2 Phase A implementation may restart using this alignment baseline.                                                                          |

## Final Decision

✅ PLANNING ALIGNED — PHASE A MAY RESTART
