# SPRINT 2 PHASE B BACKEND CONTRACT REVIEW REPORT

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Foundation

Review Type: Backend Contract Review

Review Authority: Enterprise Backend Architecture Review Board (EBARB)

Review Inputs:

- `SPRINT_2_PHASE_B_PLANNING_v1.0.md`
- `SPRINT_2_PHASE_B_PLANNING_REVIEW_REPORT.md`
- `SPRINT_2_PHASE_B_PLANNING_FREEZE_v1.0.md`
- Current backend source code

Final Decision: READY AFTER MINOR CONTRACT ALIGNMENT

## Executive Summary

The backend currently contains a Charge Sheet implementation. It includes Prisma models, migration coverage, route registration, controller, service, repository, mapper, DTOs, validators, Swagger entries, RBAC permissions, unit tests, and protected endpoint security tests.

The planned Phase B Charge Sheet Foundation is mostly supported by the backend. The backend is broader than the frozen Phase B frontend planning scope: it already exposes create, update, submit, verify, post, and delete workflows in addition to search and detail. Those mutation capabilities are real backend contract, but they must not be automatically pulled into Phase B frontend implementation unless explicitly authorized by a later alignment and implementation scope.

Planning Alignment is required before implementation because the backend exposes exact endpoints, DTOs, permissions, lifecycle, pagination shape, sorting fields, search fields, and mutation capabilities that were intentionally left unfinalized in the planning freeze.

## Review Scope

Reviewed backend source areas:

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
- `backend/src/modules/billing/index.ts`
- `backend/src/routes/index.ts`
- `backend/src/modules/rbac/rbac.constants.ts`
- `backend/src/docs/openapi.ts`
- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/20260723231451_financial_billing_module/migration.sql`
- `backend/tests/unit/charge-sheets-service.test.ts`
- `backend/tests/unit/charge-sheets-validation.test.ts`
- `backend/tests/integration/billing-charge-sheets-security.test.ts`

No code, DTO, permission, route, Prisma, Swagger, test, frontend, or backend file was modified during this review.

## Backend Module Review

Status: Supported

The Charge Sheet backend module exists.

| Layer                | Exists | Evidence                                   |
| -------------------- | ------ | ------------------------------------------ |
| Controller           | Yes    | `charge-sheets.controller.ts`              |
| Routes               | Yes    | `charge-sheets.routes.ts`                  |
| Service              | Yes    | `charge-sheets.service.ts`                 |
| Repository           | Yes    | `charge-sheets.repository.ts`              |
| Repository Interface | Yes    | `charge-sheets.repository.interface.ts`    |
| Validators           | Yes    | `charge-sheets.validators.ts`              |
| DTOs                 | Yes    | `charge-sheets.dto.ts`                     |
| Mapper               | Yes    | `charge-sheets.mapper.ts`                  |
| Constants            | Yes    | `charge-sheets.constants.ts`               |
| Types                | Yes    | `charge-sheets.types.ts`                   |
| Prisma Models        | Yes    | `ChargeSheet`, `PatientCharge`             |
| Migrations           | Yes    | `20260723231451_financial_billing_module`  |
| Swagger              | Yes    | Charge Sheet paths in `openapi.ts`         |
| Tests                | Yes    | Unit and protected endpoint security tests |

## API Review

Actual endpoints are registered by `chargeSheetsRouter` and mounted through `apiRouter`.

| Method | Route                               | Purpose                         | Authentication                       | Permission                      | Request DTO                                 | Response DTO               | Pagination | Sorting | Search | Status Filtering | Hospital Scoping |
| ------ | ----------------------------------- | ------------------------------- | ------------------------------------ | ------------------------------- | ------------------------------------------- | -------------------------- | ---------- | ------- | ------ | ---------------- | ---------------- |
| POST   | `/billing/charge-sheets/search`     | Search/list charge sheets       | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.read`     | `SearchChargeSheetsDto`                     | `PaginatedChargeSheetsDto` | Yes        | Yes     | Yes    | Yes              | Yes              |
| GET    | `/billing/charge-sheets/:id`        | Get charge sheet detail         | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.read`     | Params: `id` UUID                           | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |
| POST   | `/billing/charge-sheets`            | Create draft charge sheet       | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.create`   | `CreateChargeSheetDto`                      | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |
| PUT    | `/billing/charge-sheets/:id`        | Update draft charge sheet       | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.update`   | Params: `id`; body: `UpdateChargeSheetDto`  | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |
| PATCH  | `/billing/charge-sheets/:id/submit` | Submit charge sheet             | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.update`   | Params: `id`; body: `ChargeSheetVersionDto` | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |
| PATCH  | `/billing/charge-sheets/:id/verify` | Verify charge sheet             | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.finalize` | Params: `id`; body: `ChargeSheetVersionDto` | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |
| PATCH  | `/billing/charge-sheets/:id/post`   | Post charge sheet               | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.finalize` | Params: `id`; body: `ChargeSheetVersionDto` | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |
| DELETE | `/billing/charge-sheets/:id`        | Soft delete/cancel charge sheet | `authMiddleware`, `tenantMiddleware` | `billing.charge-sheet.delete`   | Params: `id`; body: `ChargeSheetVersionDto` | `ChargeSheetResponseDto`   | No         | No      | No     | No               | Yes              |

## Response Contract Review

Actual success wrapper:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

`meta` is supported by the shared response helper but Charge Sheet endpoints place pagination inside `data`, not top-level `meta`.

Actual error wrapper:

```json
{
  "success": false,
  "message": "...",
  "errors": [],
  "requestId": ""
}
```

Actual paginated Charge Sheet search response:

```json
{
  "success": true,
  "message": "Charge sheets loaded",
  "data": {
    "content": [],
    "page": 0,
    "pageNumber": 0,
    "size": 20,
    "pageSize": 20,
    "totalElements": 0,
    "totalPages": 1,
    "first": true,
    "last": true,
    "hasNext": false,
    "hasPrevious": false
  }
}
```

## DTO Review

| DTO         | Exists | Notes                                                                                                                |
| ----------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| Search DTO  | Yes    | `SearchChargeSheetsDto`: `search`, `patientId`, `sourceModule`, `status`, `page`, `size`, `sortBy`, `sortDirection`. |
| List DTO    | Yes    | Search returns `PaginatedChargeSheetsDto` containing `ChargeSheetResponseDto[]`. There is no separate slim list DTO. |
| Detail DTO  | Yes    | `ChargeSheetResponseDto`.                                                                                            |
| Summary DTO | No     | No dedicated Charge Sheet Summary DTO for PFA context exists.                                                        |
| Create DTO  | Yes    | `CreateChargeSheetDto`.                                                                                              |
| Update DTO  | Yes    | `UpdateChargeSheetDto`.                                                                                              |
| Version DTO | Yes    | `ChargeSheetVersionDto` for submit, verify, post, delete.                                                            |

Actual `ChargeSheetResponseDto` fields:

- `id`
- `chargeSheetNumber`
- `patientId`
- `sourceDepartmentId`
- `sourceModule`
- `sourceReference`
- `status`
- `totalAmount`
- `verifiedBy`
- `verifiedAt`
- `cancellationReason`
- `cancelledBy`
- `cancelledAt`
- `createdAt`
- `updatedAt`
- `version`
- `patient`
- `items`

Actual item response fields:

- `id`
- `chargeNumber`
- `serviceVersionId`
- `serviceSnapshot`
- `quantity`
- `amount`
- `status`
- `postingStatus`
- `invoiceCoverageStatus`
- `sourceReference`
- `createdAt`
- `updatedAt`
- `version`

## Permission Review

Actual permission strings from backend RBAC constants:

| Permission Constant             | Actual Permission               |
| ------------------------------- | ------------------------------- |
| `BILLING_CHARGE_SHEET_READ`     | `billing.charge-sheet.read`     |
| `BILLING_CHARGE_SHEET_CREATE`   | `billing.charge-sheet.create`   |
| `BILLING_CHARGE_SHEET_UPDATE`   | `billing.charge-sheet.update`   |
| `BILLING_CHARGE_SHEET_DELETE`   | `billing.charge-sheet.delete`   |
| `BILLING_CHARGE_SHEET_FINALIZE` | `billing.charge-sheet.finalize` |

There are no separate backend permissions for `submit`, `verify`, `post`, or `archive`. Submit uses update permission. Verify and post use finalize permission. Archive exists as a status transition in service but no dedicated archive endpoint is exposed.

## Lifecycle Review

Actual Prisma enum:

- `DRAFT`
- `SUBMITTED`
- `VERIFIED`
- `POSTED`
- `CANCELLED`
- `ARCHIVED`

Actual service transitions:

| Current Status | Allowed Next Status      |
| -------------- | ------------------------ |
| `DRAFT`        | `SUBMITTED`, `CANCELLED` |
| `SUBMITTED`    | `VERIFIED`, `CANCELLED`  |
| `VERIFIED`     | `POSTED`                 |
| `POSTED`       | `ARCHIVED`               |
| `CANCELLED`    | None                     |
| `ARCHIVED`     | None                     |

Actual exposed lifecycle endpoints:

- `PATCH /billing/charge-sheets/:id/submit` moves `DRAFT` to `SUBMITTED`.
- `PATCH /billing/charge-sheets/:id/verify` moves `SUBMITTED` to `VERIFIED`.
- `PATCH /billing/charge-sheets/:id/post` moves `VERIFIED` to `POSTED`.
- `DELETE /billing/charge-sheets/:id` cancels draft/submitted charge sheets by setting `CANCELLED`, `deletedAt`, `cancelledBy`, and `cancelledAt`.

No archive endpoint is exposed even though `POSTED -> ARCHIVED` is allowed inside the service transition map.

## Search Review

Actual supported search/filter fields:

| Capability                | Supported | Notes                                                            |
| ------------------------- | --------- | ---------------------------------------------------------------- |
| Charge Sheet Number       | Yes       | `search` matches `chargeSheetNumber` contains, case-insensitive. |
| Patient ID exact filter   | Yes       | `patientId` field.                                               |
| Patient identifier search | Yes       | `search` matches `patient.patientId`.                            |
| Patient first name search | Yes       | `search` matches `patient.firstName`.                            |
| Patient last name search  | Yes       | `search` matches `patient.lastName`.                             |
| PFA filter                | No        | No `pfaId` filter; ChargeSheet model has no direct `pfaId`.      |
| Status filter             | Yes       | `status`.                                                        |
| Source module filter      | Yes       | `sourceModule`.                                                  |
| Date range filter         | No        | No `dateFrom` or `dateTo` in validator/repository.               |
| Pagination                | Yes       | `page`, `size`.                                                  |
| Sorting                   | Yes       | `createdAt`, `updatedAt`, `chargeSheetNumber`; `asc` or `desc`.  |

## Validation Review

Actual request validation:

| Validation                                              | Backend                                         | Status    |
| ------------------------------------------------------- | ----------------------------------------------- | --------- |
| `id` param is UUID                                      | `chargeSheetIdParamsSchema`                     | Supported |
| Create requires `patientId` UUID                        | `createChargeSheetSchema`                       | Supported |
| Create optional `sourceDepartmentId` UUID               | `createChargeSheetSchema`                       | Supported |
| Create requires `sourceModule` enum                     | `createChargeSheetSchema`                       | Supported |
| Create optional `sourceReference` min 1 max 120         | `createChargeSheetSchema`                       | Supported |
| Create requires 1-100 items                             | `createChargeSheetSchema`                       | Supported |
| Item requires `serviceVersionId` UUID                   | `chargeSheetItemSchema`                         | Supported |
| Item requires positive `quantity`                       | `chargeSheetItemSchema`                         | Supported |
| Update requires `expectedVersion` int min 1             | `updateChargeSheetSchema`                       | Supported |
| Lifecycle endpoints require `expectedVersion` int min 1 | `chargeSheetVersionSchema`                      | Supported |
| Search `search` min 1 max 120                           | `searchChargeSheetsSchema`                      | Supported |
| Search `patientId` UUID                                 | `searchChargeSheetsSchema`                      | Supported |
| Search `sourceModule` enum                              | `searchChargeSheetsSchema`                      | Supported |
| Search `status` enum                                    | `searchChargeSheetsSchema`                      | Supported |
| Search page min 0                                       | `searchChargeSheetsSchema`                      | Supported |
| Search size 1-100                                       | `searchChargeSheetsSchema`                      | Supported |
| Duplicate item prevention                               | Service `ensureNoDuplicateItems`                | Supported |
| Patient exists in hospital                              | Service `validatePatientAndPfa`                 | Supported |
| Active PFA required                                     | Service `validatePatientAndPfa`                 | Supported |
| Department exists in hospital                           | Service `validateDepartment`                    | Supported |
| Approved billing service versions only                  | Repository `findServiceVersions`                | Supported |
| Draft-only update                                       | Service `update`                                | Supported |
| Optimistic locking                                      | Version check and update where includes version | Supported |
| Invalid lifecycle transition rejection                  | Service `assertTransition`                      | Supported |
| Delete blocked by invoice activity                      | Service `countInvoiceLines`                     | Supported |
| Date range validation                                   | No field exists                                 | Missing   |

## Security Review

Status: Supported

Actual security controls:

- `authMiddleware` is applied to all Charge Sheet routes.
- `tenantMiddleware` is applied to all Charge Sheet routes.
- `requirePermission` is applied per endpoint.
- Hospital scope is derived from `request.context.hospital.id`.
- Actor scope is derived from `request.context.user.id`.
- Repository queries include `hospitalId`.
- Detail/search exclude soft-deleted records using `deletedAt: null`.
- Audit middleware records request audit events.
- Business operations require hospital context and actor context where mutation occurs.

## Audit Review

Actual audit fields in `ChargeSheet`:

- `createdBy`
- `updatedBy`
- `createdAt`
- `updatedAt`
- `version`
- `verifiedBy`
- `verifiedAt`
- `cancelledBy`
- `cancelledAt`
- `cancellationReason`
- `deletedAt`

Actual audit fields in `PatientCharge`:

- `createdBy`
- `updatedBy`
- `createdAt`
- `updatedAt`
- `version`
- `verifiedBy`
- `verifiedAt`
- `postedBy`
- `postedAt`
- `cancellationReason`
- `deletedAt`

Actual behavior:

- Create populates `createdBy` and `updatedBy`.
- Update increments `version` and sets `updatedBy`.
- Submit/post update `updatedBy` and increment `version`.
- Verify sets `verifiedBy`, `verifiedAt`, `updatedBy`, and increments `version`.
- Soft delete sets `cancelledBy`, `cancelledAt`, `deletedAt`, `updatedBy`, and increments `version`.
- Audit middleware is attached to all routes.

## Database Review

Actual Prisma objects:

| Object                     | Exists | Notes                                                                                                                             |
| -------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `ChargeSheetStatus` enum   | Yes    | `DRAFT`, `SUBMITTED`, `VERIFIED`, `POSTED`, `CANCELLED`, `ARCHIVED`.                                                              |
| `PatientChargeStatus` enum | Yes    | Includes `DRAFT`, `SUBMITTED`, `VERIFIED`, `POSTED`, `PARTIALLY_INVOICED`, `FULLY_INVOICED`, `CANCELLED`, `ADJUSTED`, `REVERSED`. |
| `ChargeSheet` model        | Yes    | Mapped to `charge_sheets`.                                                                                                        |
| `PatientCharge` model      | Yes    | Mapped to `patient_charges`.                                                                                                      |
| Number sequence entity     | Yes    | `CHARGE_SHEET`, `PATIENT_CHARGE`.                                                                                                 |

Actual Charge Sheet relationships:

- `hospitalId` -> `Hospital`
- `patientId` -> `Patient`
- `sourceDepartmentId` -> `Department`
- `charges` -> `PatientCharge[]`

Actual Charge Sheet constraints and indexes:

- Primary key: `id`
- Unique: `[hospitalId, chargeSheetNumber]`
- Index: `[hospitalId, patientId]`
- Index: `[hospitalId, sourceModule]`
- Index: `[hospitalId, status]`
- Index: `[sourceDepartmentId]`
- Index: `[deletedAt]`

Actual Patient Charge relationships:

- `hospitalId` -> `Hospital`
- `chargeSheetId` -> `ChargeSheet`
- `patientId` -> `Patient`
- `serviceVersionId` -> `BillingServiceVersion`
- `invoiceLines` -> `InvoiceLine[]`

Actual Patient Charge constraints and indexes:

- Primary key: `id`
- Unique: `[hospitalId, chargeNumber]`
- Unique: `[hospitalId, sourceModule, sourceReference]`
- Index: `[hospitalId, patientId]`
- Index: `[hospitalId, status, postingStatus]`
- Index: `[hospitalId, postingStatus, invoiceCoverageStatus]`
- Index: `[chargeSheetId]`
- Index: `[serviceVersionId]`
- Index: `[deletedAt]`

## Planning Comparison

The frozen Phase B planning deliberately avoided finalizing backend contract details. The actual backend now provides those details.

Key comparison:

- Charge Sheet List: Supported through search endpoint.
- Charge Sheet Detail: Supported through detail endpoint.
- Charge Sheet Summary inside PFA: Partially supported; no dedicated summary or by-PFA endpoint exists.
- Charge Sheet Search: Partially supported; search/status/patient/sourceModule are supported, but date range is missing.
- Permissions: Supported with concrete backend names.
- Lifecycle: Supported with concrete statuses and lifecycle endpoints, but archive has no route.
- Numbering: Supported through shared number generator entities and prefixes.

## Gap Analysis

| Gap                             | Planning                                        | Backend                                                                                                                                                                      | Impact                                                                                                  | Recommendation                                                                                                      | Severity      |
| ------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------- |
| Date Range Search               | Planned search scenario includes Date Range.    | No `dateFrom` or `dateTo` in validator/repository.                                                                                                                           | Frontend cannot implement planned date range filter against current backend.                            | Planning Alignment should remove date range from Phase B implementation or mark backend enhancement separately.     | MAJOR         |
| Charge Sheet Summary inside PFA | Planned summary inside PFA.                     | No dedicated summary DTO or endpoint; no direct PFA relation/filter.                                                                                                         | PFA detail cannot efficiently show Charge Sheet summary unless using patient search or future endpoint. | Planning Alignment required; either defer summary or define a verified backend endpoint in a future backend sprint. | MAJOR         |
| PFA Relationship                | Planning states Patient -> PFA -> Charge Sheet. | ChargeSheet relates to Hospital and Patient, not direct PFA. Active PFA is validated on create by deriving from patient/hospital.                                            | Frontend must not assume `pfaId` on Charge Sheet DTO.                                                   | Align implementation to patient/hospital-derived PFA context.                                                       | MAJOR         |
| Lifecycle Scope                 | Planning expected lifecycle verification only.  | Backend exposes submit, verify, post, delete, create, and update endpoints.                                                                                                  | Backend contract is broader than planned frontend Phase B scope.                                        | Alignment must decide which backend-supported actions are in/out for Phase B implementation.                        | MINOR         |
| Archive Action                  | Planned status model includes ARCHIVED.         | Service allows `POSTED -> ARCHIVED`, but no archive endpoint exists.                                                                                                         | UI cannot expose archive action.                                                                        | Treat archive as backend-internal/future until endpoint exists.                                                     | MINOR         |
| Pagination DTO                  | Planning required verification.                 | Backend returns pagination inside `data` with `content`, `page`, `pageNumber`, `size`, `pageSize`, `totalElements`, `totalPages`, `first`, `last`, `hasNext`, `hasPrevious`. | Frontend must unwrap and consume exact shape.                                                           | Align frontend DTOs exactly.                                                                                        | INFORMATIONAL |
| Permission Names                | Planning used placeholders.                     | Backend uses `billing.charge-sheet.*` with read/create/update/delete/finalize.                                                                                               | Implementation must not invent names.                                                                   | Use actual backend names after alignment.                                                                           | INFORMATIONAL |

## Backend Contract Matrix

| Area                            | Planning                            | Backend                                                               | Status    |
| ------------------------------- | ----------------------------------- | --------------------------------------------------------------------- | --------- |
| Charge Sheet Module             | Required verification               | Exists with full backend module                                       | Supported |
| Charge Sheet List               | Planned                             | `POST /billing/charge-sheets/search`                                  | Supported |
| Charge Sheet Detail             | Planned                             | `GET /billing/charge-sheets/:id`                                      | Supported |
| Charge Sheet Summary inside PFA | Planned                             | No dedicated endpoint/DTO                                             | Partial   |
| Charge Sheet Search             | Number, Patient, Status, Date Range | Number/search, patientId, status, sourceModule; no date range         | Partial   |
| Backend Response Wrapper        | Subject to review                   | `{ success, message, data }`                                          | Supported |
| Pagination                      | Subject to review                   | Pagination object inside `data`                                       | Supported |
| Sorting                         | Subject to review                   | `createdAt`, `updatedAt`, `chargeSheetNumber`                         | Supported |
| Permissions                     | Pending verification                | `billing.charge-sheet.read/create/update/delete/finalize`             | Supported |
| Lifecycle                       | Subject to review                   | DRAFT, SUBMITTED, VERIFIED, POSTED, CANCELLED, ARCHIVED               | Supported |
| Numbering                       | Backend generated                   | Shared NumberGenerator for `CHARGE_SHEET` and `PATIENT_CHARGE`        | Supported |
| Tenant Isolation                | Required                            | `authMiddleware`, `tenantMiddleware`, repository `hospitalId` filters | Supported |
| Audit                           | Subject to review                   | Route audit middleware and model audit fields                         | Supported |

## Endpoint Matrix

| Method | Endpoint                                    | Exists | Notes                                                                       |
| ------ | ------------------------------------------- | ------ | --------------------------------------------------------------------------- |
| POST   | `/billing/charge-sheets/search`             | Yes    | Search/list with pagination, status, patientId, sourceModule, search, sort. |
| GET    | `/billing/charge-sheets/:id`                | Yes    | Detail by id, hospital-scoped.                                              |
| GET    | `/billing/charge-sheets/patient/:patientId` | No     | Not present. Search endpoint supports `patientId`.                          |
| GET    | `/billing/charge-sheets/pfa/:pfaId`         | No     | No direct PFA relation or endpoint.                                         |
| POST   | `/billing/charge-sheets`                    | Yes    | Creates draft charge sheet and patient charges.                             |
| PUT    | `/billing/charge-sheets/:id`                | Yes    | Updates draft charge sheet with optimistic locking.                         |
| PATCH  | `/billing/charge-sheets/:id/submit`         | Yes    | DRAFT to SUBMITTED.                                                         |
| PATCH  | `/billing/charge-sheets/:id/verify`         | Yes    | SUBMITTED to VERIFIED.                                                      |
| PATCH  | `/billing/charge-sheets/:id/post`           | Yes    | VERIFIED to POSTED.                                                         |
| PATCH  | `/billing/charge-sheets/:id/archive`        | No     | Service transition map supports `POSTED -> ARCHIVED`, but no route exists.  |
| DELETE | `/billing/charge-sheets/:id`                | Yes    | Soft delete/cancel draft or submitted charge sheets.                        |

## DTO Matrix

| DTO                        | Exists | Notes                                                                                       |
| -------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| `SearchChargeSheetsDto`    | Yes    | `search`, `patientId`, `sourceModule`, `status`, `page`, `size`, `sortBy`, `sortDirection`. |
| `PaginatedChargeSheetsDto` | Yes    | Search response DTO with `content`, pagination fields.                                      |
| `ChargeSheetResponseDto`   | Yes    | Used for list content and detail response.                                                  |
| `ChargeSheetSummaryDto`    | No     | No dedicated summary DTO.                                                                   |
| `CreateChargeSheetDto`     | Yes    | Includes patient/source/items fields.                                                       |
| `UpdateChargeSheetDto`     | Yes    | Draft update with expected version and items.                                               |
| `ChargeSheetVersionDto`    | Yes    | Lifecycle/delete expected version DTO.                                                      |

## Permission Matrix

| Planned                    | Actual                          | Status                            |
| -------------------------- | ------------------------------- | --------------------------------- |
| Charge Sheet Read          | `billing.charge-sheet.read`     | Supported                         |
| Charge Sheet Create        | `billing.charge-sheet.create`   | Supported                         |
| Charge Sheet Update        | `billing.charge-sheet.update`   | Supported                         |
| Charge Sheet Submit        | `billing.charge-sheet.update`   | Supported via update permission   |
| Charge Sheet Verify        | `billing.charge-sheet.finalize` | Supported via finalize permission |
| Charge Sheet Post          | `billing.charge-sheet.finalize` | Supported via finalize permission |
| Charge Sheet Cancel/Delete | `billing.charge-sheet.delete`   | Supported                         |
| Charge Sheet Archive       | No dedicated permission         | Partial                           |

## Lifecycle Matrix

| Planned                      | Backend                                     | Status    |
| ---------------------------- | ------------------------------------------- | --------- |
| `DRAFT`                      | `DRAFT`                                     | Supported |
| `SUBMITTED`                  | `SUBMITTED`                                 | Supported |
| `VERIFIED`                   | `VERIFIED`                                  | Supported |
| `POSTED`                     | `POSTED`                                    | Supported |
| `CANCELLED`                  | `CANCELLED`                                 | Supported |
| `ARCHIVED`                   | `ARCHIVED` enum exists; no archive endpoint | Partial   |
| DRAFT -> SUBMITTED           | Submit endpoint                             | Supported |
| SUBMITTED -> VERIFIED        | Verify endpoint                             | Supported |
| VERIFIED -> POSTED           | Post endpoint                               | Supported |
| POSTED -> ARCHIVED           | Service map only; no route                  | Partial   |
| DRAFT/SUBMITTED -> CANCELLED | DELETE endpoint                             | Supported |

## Search Matrix

| Capability          | Supported | Notes                                                      |
| ------------------- | --------- | ---------------------------------------------------------- |
| Charge Sheet Number | Yes       | Via `search`.                                              |
| Patient             | Yes       | Via `patientId` filter and patient identifier/name search. |
| PFA                 | No        | No `pfaId` field or endpoint.                              |
| Status              | Yes       | Via `status`.                                              |
| Date Range          | No        | Missing `dateFrom` and `dateTo`.                           |
| Source Module       | Yes       | Via `sourceModule`.                                        |
| Pagination          | Yes       | `page`, `size`.                                            |
| Sorting             | Yes       | `createdAt`, `updatedAt`, `chargeSheetNumber`.             |

## Validation Matrix

| Validation                              | Backend                                                         | Status    |
| --------------------------------------- | --------------------------------------------------------------- | --------- |
| Hospital context required               | Service checks `hospitalId`; tenant middleware supplies context | Supported |
| Actor context required for mutations    | Service checks `actorUserId`                                    | Supported |
| Patient exists in hospital              | Service validates via PatientsRepository                        | Supported |
| Active PFA required                     | Service validates via PFA repository by patient/hospital        | Supported |
| Department exists in hospital           | Service validates optional department                           | Supported |
| At least one item                       | Zod min 1                                                       | Supported |
| Maximum 100 items                       | Zod max 100                                                     | Supported |
| Positive quantity                       | Zod positive number                                             | Supported |
| Duplicate items rejected                | Service duplicate serviceVersion check                          | Supported |
| Service version exists and is approved  | Repository filters approved active service versions             | Supported |
| Charge Sheet Number backend generated   | NumberGeneratorService                                          | Supported |
| Patient Charge Number backend generated | NumberGeneratorService                                          | Supported |
| Draft-only update                       | Service status check                                            | Supported |
| Optimistic locking                      | `expectedVersion` and version increment                         | Supported |
| Invalid transition blocked              | Service transition map                                          | Supported |
| Delete blocked by invoice activity      | Service invoice line count                                      | Supported |
| Date range validation                   | No date fields                                                  | Missing   |

## Implementation Readiness

Can implementation start immediately?

No.

Reason:

Planning Alignment is required before Phase B frontend implementation because the backend contract is now concrete and differs from the frozen planning assumptions in several important ways:

- Actual endpoint paths and permissions are known.
- Backend supports broader mutation/lifecycle operations than the Phase B planning scope.
- Date range search is planned but not supported.
- PFA summary inside PFA has no dedicated endpoint or DTO.
- Charge Sheet is linked to Hospital and Patient, not directly to PFA.
- Archive status exists but no archive endpoint exists.

Implementation can begin only after a Planning Alignment document narrows Phase B implementation to the verified backend contract.

## Recommendations

1. Create Sprint 2 Phase B Planning Alignment before implementation.
2. Use actual backend endpoints from this report.
3. Use actual permission strings:
   - `billing.charge-sheet.read`
   - `billing.charge-sheet.create`
   - `billing.charge-sheet.update`
   - `billing.charge-sheet.delete`
   - `billing.charge-sheet.finalize`
4. Remove or defer Date Range filter from Phase B frontend unless backend support is separately approved.
5. Do not implement a PFA summary widget unless it can use verified backend search by `patientId` or a future approved endpoint.
6. Do not assume a direct `pfaId` relation on Charge Sheet.
7. Do not expose create/update/submit/verify/post/delete UI unless the aligned Phase B implementation scope explicitly includes those workflows.
8. Treat `ARCHIVED` as display-only/future unless an archive endpoint is approved.

## Final Decision

🟡 READY AFTER MINOR CONTRACT ALIGNMENT
