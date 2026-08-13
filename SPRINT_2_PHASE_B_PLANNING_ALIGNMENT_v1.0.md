# SPRINT 2 PHASE B PLANNING ALIGNMENT v1.0

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Foundation

Document Type: Planning Alignment

Status: MINOR ALIGNMENT COMPLETED

Date: 2026-07-25

Source Baseline:

- `SPRINT_2_PHASE_B_PLANNING_v1.0.md`
- `SPRINT_2_PHASE_B_PLANNING_REVIEW_REPORT.md`
- `SPRINT_2_PHASE_B_PLANNING_FREEZE_v1.0.md`
- `SPRINT_2_PHASE_B_BACKEND_CONTRACT_REVIEW_REPORT.md`

Backend Source of Truth: `SPRINT_2_PHASE_B_BACKEND_CONTRACT_REVIEW_REPORT.md`

Implementation Status: AUTHORIZED AFTER ALIGNMENT

## Executive Summary

Sprint 2 Phase B Planning is aligned to the verified backend Charge Sheet contract.

This alignment does not redesign Billing architecture and does not expand the frozen Phase B scope. It replaces planning placeholders with actual backend facts, removes unsupported assumptions from the Phase B implementation scope, and defers backend-supported mutation workflows that are outside the approved frontend implementation slice.

The final Phase B implementation scope is read-focused Charge Sheet Foundation:

- Charge Sheet List
- Charge Sheet Detail
- Backend-driven search
- Backend-driven pagination
- Backend-driven sorting
- Status display
- Patient context display
- Permission guarding with verified read permission
- Response wrapper and DTO mapping

Create, update, submit, verify, post, delete, archive, PFA summary widget, direct PFA filtering, and date range search remain deferred unless separately approved.

## Alignment Scope

In scope:

- API endpoint alignment.
- DTO alignment.
- Permission alignment.
- Search/filter/sort/pagination alignment.
- Relationship alignment.
- Lifecycle alignment.
- Response wrapper alignment.
- Charge Sheet Summary alignment.
- Scope narrowing.
- Risk alignment.
- Deferred scope registration.
- Final implementation scope definition.

Out of scope:

- Frontend implementation.
- Backend implementation.
- Prisma changes.
- Database changes.
- API changes.
- DTO changes.
- Route changes.
- Swagger changes.
- Permission changes.
- Architecture redesign.
- Scope expansion.

## API Alignment

Verified read endpoints adopted for Phase B implementation:

| Capability               | Method | Endpoint                        | Final Decision |
| ------------------------ | ------ | ------------------------------- | -------------- |
| Charge Sheet Search/List | `POST` | `/billing/charge-sheets/search` | Included       |
| Charge Sheet Detail      | `GET`  | `/billing/charge-sheets/:id`    | Included       |

Verified mutation endpoints documented but deferred:

| Capability                 | Method   | Endpoint                            | Final Decision |
| -------------------------- | -------- | ----------------------------------- | -------------- |
| Create Charge Sheet        | `POST`   | `/billing/charge-sheets`            | Deferred       |
| Update Draft Charge Sheet  | `PUT`    | `/billing/charge-sheets/:id`        | Deferred       |
| Submit Charge Sheet        | `PATCH`  | `/billing/charge-sheets/:id/submit` | Deferred       |
| Verify Charge Sheet        | `PATCH`  | `/billing/charge-sheets/:id/verify` | Deferred       |
| Post Charge Sheet          | `PATCH`  | `/billing/charge-sheets/:id/post`   | Deferred       |
| Delete/Cancel Charge Sheet | `DELETE` | `/billing/charge-sheets/:id`        | Deferred       |

Unavailable endpoints:

- No `/billing/charge-sheets/patient/:patientId` endpoint.
- No `/billing/charge-sheets/pfa/:pfaId` endpoint.
- No `/billing/charge-sheets/:id/archive` endpoint.

## DTO Alignment

Adopted DTOs:

- `SearchChargeSheetsDto`
- `PaginatedChargeSheetsDto`
- `ChargeSheetResponseDto`

Documented but deferred DTOs:

- `CreateChargeSheetDto`
- `UpdateChargeSheetDto`
- `ChargeSheetVersionDto`

Unavailable DTOs:

- `ChargeSheetSummaryDto`

Phase B frontend must map only backend-exposed fields from `ChargeSheetResponseDto` and must not invent PFA, summary, date range, actor-name, or archive DTO fields.

## Permission Alignment

Actual backend permissions:

| Permission            | Backend                         | Adopt         |
| --------------------- | ------------------------------- | ------------- |
| Charge Sheet Read     | `billing.charge-sheet.read`     | Yes           |
| Charge Sheet Create   | `billing.charge-sheet.create`   | No - Deferred |
| Charge Sheet Update   | `billing.charge-sheet.update`   | No - Deferred |
| Charge Sheet Delete   | `billing.charge-sheet.delete`   | No - Deferred |
| Charge Sheet Finalize | `billing.charge-sheet.finalize` | No - Deferred |

Phase B implementation must use only:

- `billing.charge-sheet.read`

No new permissions may be invented.

## Search Alignment

Supported and adopted:

- Generic `search`
- Patient through `patientId`
- Status
- Source Module
- Pagination
- Sorting

Supported search behavior:

- `search` matches Charge Sheet Number.
- `search` matches patient identifier.
- `search` matches patient first name.
- `search` matches patient last name.
- `patientId` provides exact patient filter.
- `status` filters by `ChargeSheetStatus`.
- `sourceModule` filters by `BillingSourceModule`.
- `page` and `size` drive pagination.
- `sortBy` supports `createdAt`, `updatedAt`, `chargeSheetNumber`.
- `sortDirection` supports `asc`, `desc`.

Not supported and removed from Phase B implementation:

- Date Range filter.
- Direct PFA filter.

## Relationship Alignment

Planning assumption:

```text
Patient
  -> Patient Financial Account
  -> Charge Sheet
```

Backend reality:

- Charge Sheet relates directly to Hospital and Patient.
- Charge Sheet does not expose `pfaId`.
- Active PFA is validated internally during Charge Sheet creation by deriving PFA from `(hospitalId, patientId)`.

Aligned frontend assumption:

- Frontend must display Patient and Charge Sheet context from the backend DTO.
- Frontend must not model or require `pfaId` on Charge Sheet.
- Frontend may preserve PFA navigation context where already known, but must not send or display unsupported direct PFA relation fields.
- Charge Sheet remains a downstream financial document conceptually tied to PFA through patient/hospital financial context.

## Lifecycle Alignment

Actual backend lifecycle:

```text
DRAFT
  -> SUBMITTED
  -> VERIFIED
  -> POSTED
  -> ARCHIVED
```

Cancellation path:

```text
DRAFT / SUBMITTED
  -> CANCELLED
```

Backend-supported lifecycle endpoints:

- Submit: `PATCH /billing/charge-sheets/:id/submit`
- Verify: `PATCH /billing/charge-sheets/:id/verify`
- Post: `PATCH /billing/charge-sheets/:id/post`
- Cancel/Delete: `DELETE /billing/charge-sheets/:id`

Archive:

- `ARCHIVED` exists in enum and service transition map.
- No archive endpoint exists.
- Phase B must treat archive as display-only/future.

Phase B implementation decision:

- Display lifecycle status.
- Do not implement lifecycle mutations.

## Response Contract Alignment

Success wrapper:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Error wrapper:

```json
{
  "success": false,
  "message": "...",
  "errors": [],
  "requestId": ""
}
```

Pagination structure is inside `data` for search responses:

```json
{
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
```

Frontend must unwrap `response.data.data` using the existing API client convention.

## Summary Alignment

Planning included Charge Sheet Summary inside PFA.

Backend reality:

- No dedicated Charge Sheet Summary endpoint exists.
- No dedicated `ChargeSheetSummaryDto` exists.
- No direct PFA filter exists.

Final decision:

- Defer Charge Sheet Summary inside PFA.
- Phase B may not implement a PFA summary widget.
- A future sprint may revisit summary support if backend exposes a dedicated endpoint or if governance approves a patient-based read workflow.

## Scope Alignment

Backend supports more than Phase B will implement.

Phase B remains limited and read-focused. Backend-supported mutation capabilities are intentionally excluded from this implementation slice.

Included:

- Search/list.
- Detail.
- Status display.
- Patient context display.
- Item display from response.
- Backend-driven search/filter/sort/pagination.
- Read permission guard.
- Loading, empty, error, and access-denied states.

Deferred:

- Create.
- Update.
- Submit.
- Verify.
- Post.
- Delete/cancel.
- Archive.
- PFA summary.
- Date range search.
- Direct PFA filter.

## Risk Alignment

Resolved risks:

- Backend module existence is confirmed.
- Read endpoint availability is confirmed.
- Read permission is confirmed.
- Response wrapper is confirmed.
- Pagination and sorting shape are confirmed.
- Lifecycle enum is confirmed.

Remaining risks:

| Risk                                             | Status | Mitigation                                                |
| ------------------------------------------------ | ------ | --------------------------------------------------------- |
| Date range search unsupported                    | Active | Do not implement Date Range in Phase B.                   |
| PFA summary unsupported                          | Active | Defer summary widget.                                     |
| Backend mutation endpoints exceed frontend scope | Active | Keep mutations deferred unless separately approved.       |
| No direct `pfaId` on Charge Sheet                | Active | Model relationship through patient/hospital context only. |
| Archive endpoint missing                         | Active | Treat archive as display-only/future.                     |

## Deferred Scope Register

| Feature                                      | Backend                                               | Deferred Reason                                                 |
| -------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------- |
| Create Charge Sheet                          | Exists                                                | Not approved for Phase B read-focused implementation.           |
| Update Charge Sheet                          | Exists                                                | Not approved for Phase B read-focused implementation.           |
| Submit Charge Sheet                          | Exists                                                | Lifecycle mutation deferred.                                    |
| Verify Charge Sheet                          | Exists                                                | Lifecycle mutation deferred.                                    |
| Post Charge Sheet                            | Exists                                                | Lifecycle mutation deferred.                                    |
| Delete/Cancel Charge Sheet                   | Exists                                                | Mutation deferred.                                              |
| Archive Endpoint                             | Missing                                               | Cannot implement without backend endpoint.                      |
| PFA Summary                                  | Missing dedicated endpoint/DTO                        | Deferred until backend support or separate governance approval. |
| Date Range Search                            | Missing                                               | Removed from Phase B implementation scope.                      |
| Direct PFA Filter                            | Missing                                               | Removed from Phase B implementation scope.                      |
| Ledger                                       | Exists outside Phase B scope as deferred Billing area | Not part of Phase B.                                            |
| Invoice/Payment/Receipt/Refund/Adjustment UI | Backend may include modules                           | Not part of Phase B.                                            |

## Final Implementation Scope

Frontend WILL implement:

- Charge Sheet List page.
- Charge Sheet Detail page.
- API integration for `POST /billing/charge-sheets/search`.
- API integration for `GET /billing/charge-sheets/:id`.
- DTOs for `SearchChargeSheetsDto`, `PaginatedChargeSheetsDto`, and `ChargeSheetResponseDto`.
- Permission guard using `billing.charge-sheet.read`.
- Backend-driven generic search.
- Patient filter by `patientId` where UI pattern supports verified patient selection.
- Status filter.
- Source Module filter if UI scope approves exposing backend-supported source module.
- Backend pagination.
- Backend sorting by `createdAt`, `updatedAt`, `chargeSheetNumber`.
- Status display for all backend lifecycle values.
- Patient context display.
- Charge item read-only display.
- Response wrapper unwrapping.
- Loading, empty, error, not-found, and access-denied states.
- Existing Billing hierarchy preservation.

Frontend WILL NOT implement:

- Create Charge Sheet.
- Update Charge Sheet.
- Submit.
- Verify.
- Post.
- Delete/cancel.
- Archive.
- Date Range filter.
- Direct PFA filter.
- Charge Sheet Summary inside PFA.
- Invoice integration.
- Payment integration.
- Receipt integration.
- Refund integration.
- Financial adjustment integration.
- Ledger UI.
- Frontend financial calculations.
- New backend APIs.
- New DTO contracts.
- New permissions.
- Route architecture redesign.

## Planning Alignment Matrix

| Planning Item                     | Backend Reality                                                                          | Final Decision                     |
| --------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------- |
| Charge Sheet List                 | `POST /billing/charge-sheets/search` exists                                              | Include                            |
| Charge Sheet Detail               | `GET /billing/charge-sheets/:id` exists                                                  | Include                            |
| Charge Sheet Summary inside PFA   | No dedicated endpoint or DTO                                                             | Defer                              |
| Charge Sheet Search by Number     | Supported via `search`                                                                   | Include                            |
| Charge Sheet Search by Patient    | Supported via `search` and `patientId`                                                   | Include                            |
| Charge Sheet Search by Status     | Supported via `status`                                                                   | Include                            |
| Charge Sheet Search by Date Range | Not supported                                                                            | Remove from Phase B implementation |
| Direct PFA relationship           | Not exposed; backend uses Patient/Hospital and validates active PFA internally on create | Do not model `pfaId`               |
| Lifecycle display                 | Status enum exists                                                                       | Include display only               |
| Lifecycle mutations               | Backend endpoints exist                                                                  | Defer                              |
| Archive                           | Enum/service transition exists; no endpoint                                              | Display/future only                |

## Endpoint Adoption Matrix

| Endpoint                                    | Backend Exists | Phase B Uses |
| ------------------------------------------- | -------------- | ------------ |
| `POST /billing/charge-sheets/search`        | Yes            | Yes          |
| `GET /billing/charge-sheets/:id`            | Yes            | Yes          |
| `POST /billing/charge-sheets`               | Yes            | No           |
| `PUT /billing/charge-sheets/:id`            | Yes            | No           |
| `PATCH /billing/charge-sheets/:id/submit`   | Yes            | No           |
| `PATCH /billing/charge-sheets/:id/verify`   | Yes            | No           |
| `PATCH /billing/charge-sheets/:id/post`     | Yes            | No           |
| `DELETE /billing/charge-sheets/:id`         | Yes            | No           |
| `PATCH /billing/charge-sheets/:id/archive`  | No             | No           |
| `/billing/charge-sheets/pfa/:pfaId`         | No             | No           |
| `/billing/charge-sheets/patient/:patientId` | No             | No           |

## DTO Adoption Matrix

| DTO                        | Backend Exists | Frontend Uses |
| -------------------------- | -------------- | ------------- |
| `SearchChargeSheetsDto`    | Yes            | Yes           |
| `PaginatedChargeSheetsDto` | Yes            | Yes           |
| `ChargeSheetResponseDto`   | Yes            | Yes           |
| `ChargeSheetSummaryDto`    | No             | No            |
| `CreateChargeSheetDto`     | Yes            | No            |
| `UpdateChargeSheetDto`     | Yes            | No            |
| `ChargeSheetVersionDto`    | Yes            | No            |

## Permission Adoption Matrix

| Permission                      | Backend | Adopt |
| ------------------------------- | ------- | ----- |
| `billing.charge-sheet.read`     | Exists  | Yes   |
| `billing.charge-sheet.create`   | Exists  | No    |
| `billing.charge-sheet.update`   | Exists  | No    |
| `billing.charge-sheet.delete`   | Exists  | No    |
| `billing.charge-sheet.finalize` | Exists  | No    |

## Search Capability Matrix

| Capability              | Backend                       | Adopt |
| ----------------------- | ----------------------------- | ----- |
| Generic search          | Supported                     | Yes   |
| Charge Sheet Number     | Supported through `search`    | Yes   |
| Patient identifier/name | Supported through `search`    | Yes   |
| Exact Patient ID        | Supported through `patientId` | Yes   |
| Status                  | Supported                     | Yes   |
| Source Module           | Supported                     | Yes   |
| Pagination              | Supported                     | Yes   |
| Sorting                 | Supported                     | Yes   |
| Date Range              | Not supported                 | No    |
| Direct PFA filter       | Not supported                 | No    |

## Deferred Feature Matrix

| Feature           | Backend                        | Deferred Reason                              |
| ----------------- | ------------------------------ | -------------------------------------------- |
| Create            | Exists                         | Outside read-focused Phase B implementation. |
| Update            | Exists                         | Outside read-focused Phase B implementation. |
| Submit            | Exists                         | Lifecycle mutation deferred.                 |
| Verify            | Exists                         | Lifecycle mutation deferred.                 |
| Post              | Exists                         | Lifecycle mutation deferred.                 |
| Delete/Cancel     | Exists                         | Mutation deferred.                           |
| Archive endpoint  | Missing                        | Cannot be implemented.                       |
| PFA Summary       | Missing dedicated endpoint/DTO | Unsupported by current backend contract.     |
| Date Range Search | Missing                        | Unsupported by current backend contract.     |
| Direct PFA Filter | Missing                        | Charge Sheet has no direct PFA relation.     |

## Recommendations

1. Proceed to Sprint 2 Phase B Implementation using this alignment as the source of truth.
2. Implement only the read-focused Charge Sheet List and Detail workflows.
3. Use only `billing.charge-sheet.read` in Phase B.
4. Use only verified read endpoints.
5. Do not expose backend mutation endpoints in Phase B UI.
6. Do not implement Date Range filtering.
7. Do not implement PFA Summary inside PFA.
8. Do not add `pfaId` to frontend Charge Sheet models.
9. Treat all deferred backend capabilities as future sprint candidates requiring separate governance approval.

## Final Decision

🟡 MINOR ALIGNMENT COMPLETED
