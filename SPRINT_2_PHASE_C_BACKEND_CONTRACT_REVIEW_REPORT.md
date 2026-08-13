# SPRINT 2 PHASE C BACKEND CONTRACT REVIEW REPORT

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Lifecycle and Mutation Workflows

Review Type: Backend Contract Review

Review Authority: Enterprise Backend Architecture Review Board (EBARB), Enterprise Architecture Review Board (EARB), API Contract Review Board, Database Architecture Review, QA Governance Board, and Enterprise Software Delivery Governance Committee

Review Date: 2026-07-25

Source of Truth:

- `docs/ARCHITECTURE_FREEZE_v1.0.md`
- `SPRINT_2_PHASE_B_FREEZE_v1.0.md`
- `SPRINT_2_PHASE_C_PLANNING_v1.0.md`
- Current backend source code
- Current Prisma schema
- Backend routes, controllers, services, validators, DTOs, repository, mapper, and OpenAPI

Final Decision: READY AFTER MINOR PLANNING ALIGNMENT

## Executive Summary

The current backend contains an implemented Charge Sheet mutation contract that substantially supports the planned Sprint 2 Phase C scope.

Fully supported workflows:

- Create Charge Sheet
- Update Draft Charge Sheet
- Submit Charge Sheet
- Verify Charge Sheet
- Post Charge Sheet
- Soft delete/cancel Charge Sheet
- Charge item replacement during draft update
- Status transition validation
- Hospital-scoped access
- Permission enforcement
- Audit fields
- Optimistic locking through `expectedVersion`
- Backend-generated Charge Sheet and Patient Charge numbers

Planning alignment is required before implementation because several backend realities differ from Phase C planning assumptions:

- There are no separate submit, verify, or post permissions.
- Submit uses `billing.charge-sheet.update`.
- Verify and post use `billing.charge-sheet.finalize`.
- Cancel and delete are implemented as one soft-delete endpoint.
- The soft-delete request DTO accepts only `expectedVersion`; no cancellation reason is accepted from the client.
- `REJECTED` and `REOPENED` do not exist for Charge Sheets.
- `ARCHIVED` exists in the enum and service transition map, but no archive endpoint exists.
- Posting transitions Charge Sheet status to `POSTED` and Patient Charge status to `POSTED`, but does not update the separate `postingStatus` field to `POSTED`.

No backend, frontend, Prisma, database, route, DTO, Swagger, or implementation file was modified during this review.

## Review Scope

Reviewed backend files:

- `backend/src/modules/billing/charge-sheets.routes.ts`
- `backend/src/modules/billing/charge-sheets.controller.ts`
- `backend/src/modules/billing/charge-sheets.service.ts`
- `backend/src/modules/billing/charge-sheets.repository.ts`
- `backend/src/modules/billing/charge-sheets.repository.interface.ts`
- `backend/src/modules/billing/charge-sheets.dto.ts`
- `backend/src/modules/billing/charge-sheets.validators.ts`
- `backend/src/modules/billing/charge-sheets.mapper.ts`
- `backend/src/modules/billing/charge-sheets.constants.ts`
- `backend/src/modules/billing/charge-sheets.types.ts`
- `backend/src/modules/rbac/rbac.constants.ts`
- `backend/prisma/schema.prisma`
- `backend/src/docs/openapi.ts`

## Workflow Verification

### Create Charge Sheet

Backend support: Fully Supported.

Actual endpoint:

- `POST /billing/charge-sheets`

Actual permission:

- `billing.charge-sheet.create`

Request DTO:

- `CreateChargeSheetDto`

Validation:

- `patientId` required UUID.
- `sourceDepartmentId` optional UUID.
- `sourceModule` required `BillingSourceModule`.
- `sourceReference` optional trimmed string, 1-120 characters.
- `items` required array, minimum 1 and maximum 100.
- Each item requires `serviceVersionId` UUID and positive `quantity`.

Business rules:

- Hospital context required.
- Actor context required.
- Patient must exist in hospital.
- Active Patient Financial Account is required.
- Source department must exist when supplied.
- Duplicate service version items are blocked.
- Billing service versions must exist, be approved, and belong to active hospital-scoped billing services.
- Charge Sheet number and Patient Charge numbers are generated server-side.
- Amount is backend-derived from approved service version price times quantity.
- Create executes inside a Prisma transaction.

### Update Charge Sheet

Backend support: Fully Supported for draft Charge Sheets only.

Actual endpoint:

- `PUT /billing/charge-sheets/:id`

Actual permission:

- `billing.charge-sheet.update`

Request DTO:

- `UpdateChargeSheetDto`

Validation:

- `expectedVersion` required integer >= 1.
- `sourceDepartmentId` optional nullable UUID.
- `sourceReference` optional nullable trimmed string, 1-120 characters.
- `items` required array, minimum 1 and maximum 100.
- Each item requires `serviceVersionId` UUID and positive `quantity`.

Business rules:

- Existing Charge Sheet must be hospital-scoped and not soft deleted.
- Expected version must match.
- Only `DRAFT` Charge Sheets can be updated.
- Duplicate service version items are blocked.
- Existing charges are replaced through nested `deleteMany` plus create.
- Amounts remain backend-derived.
- Update executes inside a Prisma transaction.

### Submit Charge Sheet

Backend support: Fully Supported.

Actual endpoint:

- `PATCH /billing/charge-sheets/:id/submit`

Actual permission:

- `billing.charge-sheet.update`

Request DTO:

- `ChargeSheetVersionDto`

Business rules:

- Expected version required.
- Valid transition: `DRAFT -> SUBMITTED`.
- Charge Sheet must contain at least one charge.
- Patient Charge statuses are updated to `SUBMITTED`.
- Version increments.

### Verify Charge Sheet

Backend support: Fully Supported.

Actual endpoint:

- `PATCH /billing/charge-sheets/:id/verify`

Actual permission:

- `billing.charge-sheet.finalize`

Request DTO:

- `ChargeSheetVersionDto`

Business rules:

- Expected version required.
- Valid transition: `SUBMITTED -> VERIFIED`.
- Charge Sheet must contain at least one charge.
- Charge Sheet `verifiedBy` and `verifiedAt` are set.
- Patient Charge statuses are updated to `VERIFIED`.
- Version increments.

### Post Charge Sheet

Backend support: Partially Supported.

Actual endpoint:

- `PATCH /billing/charge-sheets/:id/post`

Actual permission:

- `billing.charge-sheet.finalize`

Request DTO:

- `ChargeSheetVersionDto`

Business rules:

- Expected version required.
- Valid transition: `VERIFIED -> POSTED`.
- Charge Sheet must contain at least one charge.
- Patient Charge statuses are updated to `POSTED`.
- Version increments.

Planning alignment required:

- Prisma includes a separate `postingStatus` field on `PatientCharge`, but the Charge Sheet post workflow updates `PatientCharge.status` only. It does not set `PatientCharge.postingStatus` to `POSTED`, and it does not set Patient Charge `postedBy` or `postedAt`.

### Cancel / Delete Charge Sheet

Backend support: Fully Supported as soft delete/cancel.

Actual endpoint:

- `DELETE /billing/charge-sheets/:id`

Actual permission:

- `billing.charge-sheet.delete`

Request DTO:

- `ChargeSheetVersionDto`

Business rules:

- Expected version required.
- Only `DRAFT` or `SUBMITTED` Charge Sheets can be deleted.
- Deletion is blocked when invoice line activity exists.
- Charge Sheet status is set to `CANCELLED`.
- Charge Sheet `cancelledBy`, `cancelledAt`, `deletedAt`, and `updatedBy` are set.
- Patient Charge statuses are set to `CANCELLED`.
- Patient Charge cancellation reason is hardcoded to `Charge sheet deleted`.
- Version increments.

Planning alignment required:

- The backend does not accept a client-provided cancellation reason for Charge Sheet delete/cancel.

## API Contract Review

All Phase C mutation endpoints exist except archive. The existing backend also preserves the Phase B read endpoints.

Response wrapper:

- Success responses use `sendSuccess`, returning `{ success, message, data }`.

Authentication and tenancy:

- All Charge Sheet routes use `authMiddleware` and `tenantMiddleware`.
- Hospital scope is derived from request context, not from client body.

Authorization:

- Each endpoint applies `requirePermission(...)` with concrete backend permission constants.

## DTO Review

Actual backend DTOs:

- `CreateChargeSheetItemDto`
- `CreateChargeSheetDto`
- `UpdateChargeSheetDto`
- `SearchChargeSheetsDto`
- `ChargeSheetVersionDto`
- `ChargeSheetPatientDto`
- `ChargeSheetItemResponseDto`
- `ChargeSheetResponseDto`
- `PaginatedChargeSheetsDto`

There are no separate submit, verify, or post DTOs. Submit, verify, post, and delete use `ChargeSheetVersionDto`.

There is no cancellation reason DTO for Charge Sheet delete/cancel.

## Permission Review

Actual backend permissions:

- `billing.charge-sheet.read`
- `billing.charge-sheet.create`
- `billing.charge-sheet.update`
- `billing.charge-sheet.delete`
- `billing.charge-sheet.finalize`

There are no actual backend permissions named:

- `billing.charge-sheet.submit`
- `billing.charge-sheet.verify`
- `billing.charge-sheet.post`
- `billing.charge-sheet.archive`

## Status Lifecycle Review

Actual Charge Sheet statuses:

- `DRAFT`
- `SUBMITTED`
- `VERIFIED`
- `POSTED`
- `CANCELLED`
- `ARCHIVED`

Actual supported transitions in service:

- `DRAFT -> SUBMITTED`
- `DRAFT -> CANCELLED`
- `SUBMITTED -> VERIFIED`
- `SUBMITTED -> CANCELLED`
- `VERIFIED -> POSTED`
- `POSTED -> ARCHIVED`

Endpoint-backed transitions:

- `DRAFT -> SUBMITTED`
- `SUBMITTED -> VERIFIED`
- `VERIFIED -> POSTED`
- `DRAFT -> CANCELLED`
- `SUBMITTED -> CANCELLED`

Planning alignment required:

- `POSTED -> ARCHIVED` exists in the service transition map but has no route/controller method.
- `REJECTED` does not exist.
- `REOPENED` does not exist.

## Validation Review

Supported validation:

- UUID route params.
- Required create fields.
- Required update fields.
- Required version fields.
- Maximum 100 charge items.
- Positive item quantity.
- Strict request bodies.
- Valid enum values for source module and status.
- Active PFA required on create.
- Patient existence required.
- Department existence required when supplied.
- Service version existence and approval required.
- Duplicate charge item prevention by service version id.
- Draft-only update.
- Valid lifecycle transition enforcement.
- At least one charge required for lifecycle transition.
- DRAFT/SUBMITTED-only soft delete.
- Delete blocked by invoice line activity.
- Version conflict detection.

Unsupported or absent validation:

- Client-provided cancellation reason is not accepted.
- Separate submit/verify/post notes are not accepted.
- Date range search remains unsupported.
- Direct PFA filter remains unsupported.

## Database Support Review

Prisma support exists for:

- `ChargeSheet`
- `PatientCharge`
- `PatientFinancialAccount`
- `BillingServiceVersion`
- `BillingService`
- `InvoiceLine` dependency check for delete restrictions
- `NumberSequence` through shared number generation

Audit/version fields:

- `ChargeSheet`: `createdBy`, `updatedBy`, `verifiedBy`, `verifiedAt`, `cancelledBy`, `cancelledAt`, `deletedAt`, `createdAt`, `updatedAt`, `version`.
- `PatientCharge`: `createdBy`, `updatedBy`, `verifiedBy`, `verifiedAt`, `postedBy`, `postedAt`, `deletedAt`, `createdAt`, `updatedAt`, `version`.

Indexes and constraints:

- `ChargeSheet`: unique `(hospitalId, chargeSheetNumber)`, indexes for patient, source module, status, source department, deletedAt.
- `PatientCharge`: unique `(hospitalId, chargeNumber)`, unique `(hospitalId, sourceModule, sourceReference)`, indexes for patient, status/postingStatus, postingStatus/invoiceCoverageStatus, chargeSheet, serviceVersion, deletedAt.

Planning alignment required:

- The unique constraint `(hospitalId, sourceModule, sourceReference)` on `PatientCharge` may affect create/update workflows when `sourceReference` is reused. Frontend should not assume arbitrary duplicated source references are allowed.

## Error Contract Review

Actual error categories:

- `400`: Invalid request body/params through validation middleware.
- `401`: Authentication required through auth middleware.
- `403`: Permission or hospital access denied.
- `404`: Charge Sheet, patient, department, or billing service version not found.
- `409`: Version conflict, invalid lifecycle transition, duplicate charge item, non-draft update, invoice activity blocking deletion.
- `422`: Active Patient Financial Account required, represented by `BusinessRuleError`.
- `500`: Unhandled server errors through global error handling.

OpenAPI documents the main Charge Sheet error statuses, including validation, auth, permission, not found, conflict, and active PFA requirement.

## Frontend Readiness

Sprint 2 Phase C frontend can be implemented directly after minor planning alignment. The backend has the required endpoints and contracts for the core Phase C lifecycle, but frontend planning must match the actual permission names, DTOs, cancellation behavior, archive absence, and post/postingStatus behavior.

## Workflow Support Matrix

| Workflow               | Backend Support                                                 | Status              |
| ---------------------- | --------------------------------------------------------------- | ------------------- |
| Create Charge Sheet    | `POST /billing/charge-sheets`                                   | Fully Supported     |
| Update Charge Sheet    | `PUT /billing/charge-sheets/:id`, draft only                    | Fully Supported     |
| Submit Charge Sheet    | `PATCH /billing/charge-sheets/:id/submit`                       | Fully Supported     |
| Verify Charge Sheet    | `PATCH /billing/charge-sheets/:id/verify`                       | Fully Supported     |
| Post Charge Sheet      | `PATCH /billing/charge-sheets/:id/post`                         | Partially Supported |
| Cancel Charge Sheet    | `DELETE /billing/charge-sheets/:id` soft deletes to `CANCELLED` | Fully Supported     |
| Delete Charge Sheet    | Soft delete only                                                | Fully Supported     |
| Archive Charge Sheet   | Service transition exists, no endpoint                          | Missing Endpoint    |
| Charge Item Management | Create/update replaces draft items                              | Fully Supported     |
| Audit Information      | Response includes major audit/status fields                     | Fully Supported     |

## API Matrix

| Endpoint                             | Method | Status              |
| ------------------------------------ | ------ | ------------------- |
| `/billing/charge-sheets/search`      | POST   | Fully Supported     |
| `/billing/charge-sheets/:id`         | GET    | Fully Supported     |
| `/billing/charge-sheets`             | POST   | Fully Supported     |
| `/billing/charge-sheets/:id`         | PUT    | Fully Supported     |
| `/billing/charge-sheets/:id/submit`  | PATCH  | Fully Supported     |
| `/billing/charge-sheets/:id/verify`  | PATCH  | Fully Supported     |
| `/billing/charge-sheets/:id/post`    | PATCH  | Partially Supported |
| `/billing/charge-sheets/:id`         | DELETE | Fully Supported     |
| `/billing/charge-sheets/:id/archive` | PATCH  | Missing             |

## DTO Matrix

| DTO                        | Available                                     | Status                      |
| -------------------------- | --------------------------------------------- | --------------------------- |
| `CreateChargeSheetDto`     | Yes                                           | Fully Supported             |
| `CreateChargeSheetItemDto` | Yes                                           | Fully Supported             |
| `UpdateChargeSheetDto`     | Yes                                           | Fully Supported             |
| `ChargeSheetVersionDto`    | Yes                                           | Fully Supported             |
| Submit DTO                 | No separate DTO; uses `ChargeSheetVersionDto` | Requires Planning Alignment |
| Verify DTO                 | No separate DTO; uses `ChargeSheetVersionDto` | Requires Planning Alignment |
| Post DTO                   | No separate DTO; uses `ChargeSheetVersionDto` | Requires Planning Alignment |
| Delete DTO                 | No separate DTO; uses `ChargeSheetVersionDto` | Requires Planning Alignment |
| Cancellation reason DTO    | No                                            | Missing                     |
| `SearchChargeSheetsDto`    | Yes                                           | Fully Supported             |
| `ChargeSheetResponseDto`   | Yes                                           | Fully Supported             |
| `PaginatedChargeSheetsDto` | Yes                                           | Fully Supported             |

## Permission Matrix

| Permission                      | Available | Status                      |
| ------------------------------- | --------- | --------------------------- |
| `billing.charge-sheet.read`     | Yes       | Fully Supported             |
| `billing.charge-sheet.create`   | Yes       | Fully Supported             |
| `billing.charge-sheet.update`   | Yes       | Fully Supported             |
| `billing.charge-sheet.delete`   | Yes       | Fully Supported             |
| `billing.charge-sheet.finalize` | Yes       | Fully Supported             |
| `billing.charge-sheet.submit`   | No        | Requires Planning Alignment |
| `billing.charge-sheet.verify`   | No        | Requires Planning Alignment |
| `billing.charge-sheet.post`     | No        | Requires Planning Alignment |
| `billing.charge-sheet.archive`  | No        | Missing                     |

## Validation Matrix

| Validation                           | Supported | Status          |
| ------------------------------------ | --------- | --------------- |
| Required patient ID                  | Yes       | Fully Supported |
| Active PFA required                  | Yes       | Fully Supported |
| Required source module               | Yes       | Fully Supported |
| Optional source department ownership | Yes       | Fully Supported |
| Minimum one charge item              | Yes       | Fully Supported |
| Maximum 100 charge items             | Yes       | Fully Supported |
| Positive quantity                    | Yes       | Fully Supported |
| Approved service version required    | Yes       | Fully Supported |
| Duplicate service version prevention | Yes       | Fully Supported |
| Draft-only update                    | Yes       | Fully Supported |
| Expected version required            | Yes       | Fully Supported |
| Version conflict handling            | Yes       | Fully Supported |
| Valid lifecycle transition           | Yes       | Fully Supported |
| Delete blocked by invoice activity   | Yes       | Fully Supported |
| Cancellation reason required         | No        | Missing         |
| Date range search                    | No        | Missing         |
| Direct PFA filter                    | No        | Missing         |

## Status Transition Matrix

| From      | To        | Allowed                       |
| --------- | --------- | ----------------------------- |
| DRAFT     | SUBMITTED | Yes, endpoint-backed          |
| DRAFT     | CANCELLED | Yes, via soft delete          |
| SUBMITTED | VERIFIED  | Yes, endpoint-backed          |
| SUBMITTED | CANCELLED | Yes, via soft delete          |
| VERIFIED  | POSTED    | Yes, endpoint-backed          |
| POSTED    | ARCHIVED  | Service map only, no endpoint |
| CANCELLED | Any       | No                            |
| ARCHIVED  | Any       | No                            |
| Any       | REJECTED  | No such Charge Sheet status   |
| Any       | REOPENED  | No such Charge Sheet status   |

## Database Support Matrix

| Entity                    | Supported | Notes                                                                                     |
| ------------------------- | --------- | ----------------------------------------------------------------------------------------- |
| `ChargeSheet`             | Yes       | Core lifecycle entity with status, audit, soft delete, version.                           |
| `PatientCharge`           | Yes       | Charge item entity with amount, status, posting status, invoice coverage, audit, version. |
| `PatientFinancialAccount` | Yes       | Active PFA validation occurs through patient/hospital lookup.                             |
| `BillingServiceVersion`   | Yes       | Approved service version drives charge item amount and snapshot.                          |
| `BillingService`          | Yes       | Service must be active and hospital-scoped.                                               |
| `InvoiceLine`             | Yes       | Used to block Charge Sheet deletion when invoice activity exists.                         |
| `NumberSequence`          | Yes       | Shared number generation for Charge Sheet and Patient Charge numbers.                     |

## Gap Analysis Matrix

| Planned Feature                   | Backend Reality                                                                     | Action Required                                                                        |
| --------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Dedicated submit permission       | Submit uses `billing.charge-sheet.update`.                                          | Align frontend permission planning.                                                    |
| Dedicated verify permission       | Verify uses `billing.charge-sheet.finalize`.                                        | Align frontend permission planning.                                                    |
| Dedicated post permission         | Post uses `billing.charge-sheet.finalize`.                                          | Align frontend permission planning.                                                    |
| Cancel/delete with reason         | DELETE accepts only `expectedVersion`; reason is hardcoded for charges.             | Align UI; do not build required reason unless backend changes are separately approved. |
| Archive lifecycle                 | `ARCHIVED` exists and service map allows `POSTED -> ARCHIVED`, but no route exists. | Keep archive out of Phase C implementation or run separate backend governance.         |
| Rejected/Reopened states          | Not present in Charge Sheet enum.                                                   | Do not plan UI states/actions for them.                                                |
| Posting status display after post | Post sets Patient Charge `status` to `POSTED`, not `postingStatus`.                 | Align UI labels and expectations to backend reality.                                   |
| Client-side amount entry          | Backend derives amount from approved service version price and quantity.            | Do not design amount input unless backend contract changes.                            |
| Direct PFA filter                 | Not present.                                                                        | Keep out of Phase C.                                                                   |
| Date range search                 | Not present.                                                                        | Keep out of Phase C.                                                                   |

## Recommendations

1. Proceed to Sprint 2 Phase C Planning Alignment before implementation.
2. Align frontend action permissions to actual backend permissions.
3. Use `ChargeSheetVersionDto` for submit, verify, post, and delete.
4. Do not implement cancellation reason UI unless a backend contract change is separately approved.
5. Do not implement archive UI in Phase C.
6. Do not implement rejected or reopened UI states.
7. Treat backend-derived amounts as authoritative; frontend should send service version and quantity only.
8. Clarify in planning that post updates charge status to `POSTED`; it does not update separate `postingStatus`.
9. After planning alignment, frontend implementation can proceed against the current backend contract.

## Final Decision

READY AFTER MINOR PLANNING ALIGNMENT
