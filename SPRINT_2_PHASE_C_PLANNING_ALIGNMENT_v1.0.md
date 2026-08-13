# SPRINT 2 PHASE C PLANNING ALIGNMENT v1.0

Project: Hospital Management System (HMS)

Module: Billing - Charge Sheet Lifecycle and Mutation Workflows

Document Type: Planning Alignment

Governance Authority: Enterprise Architecture Review Board (EARB), Enterprise Backend Architecture Review Board (EBARB), Principal Frontend Architect, Principal Backend Architect, Healthcare Billing Domain Expert, API Contract Reviewer, Product Architect, QA Governance Board, Security Architect, and Enterprise Software Delivery Governance Committee

Status: PLANNING ALIGNED

Alignment Date: 2026-07-25

Final Decision: MINOR ALIGNMENT COMPLETED

## Executive Summary

Sprint 2 Phase C Planning has been aligned to the verified backend Charge Sheet mutation contract.

The original Phase C planning intent is preserved: implement Charge Sheet lifecycle and mutation workflows on top of the frozen Phase B read-only foundation. No implementation scope is expanded. No backend redesign, frontend redesign, API redesign, Prisma change, database change, or new feature is introduced by this alignment.

This alignment replaces planning assumptions with verified backend facts:

- Actual permissions are `billing.charge-sheet.read`, `billing.charge-sheet.create`, `billing.charge-sheet.update`, `billing.charge-sheet.delete`, and `billing.charge-sheet.finalize`.
- Submit, verify, post, and delete all use `ChargeSheetVersionDto`.
- Cancel/delete is implemented as a soft delete endpoint requiring only `expectedVersion`.
- Archive UI and archive action remain deferred because no endpoint exists.
- Rejected and reopened workflows are not part of the Charge Sheet backend lifecycle.
- Frontend must send service version and quantity only for charge items; backend calculates amounts and generates charge numbers.
- Post updates Charge Sheet status and Patient Charge status to `POSTED`; it does not update `PatientCharge.postingStatus`.

The aligned planning baseline is ready for Planning Freeze.

## Alignment Scope

This document aligns:

- Permission planning
- DTO planning
- Workflow planning
- Lifecycle planning
- Cancel/delete planning
- Posting behavior
- Amount calculation behavior
- Validation planning
- Deferred scope

This document does not authorize implementation.

## Permission Alignment

Final approved backend permissions for Phase C planning:

- `billing.charge-sheet.read`
- `billing.charge-sheet.create`
- `billing.charge-sheet.update`
- `billing.charge-sheet.delete`
- `billing.charge-sheet.finalize`

The following permissions must not be referenced or implemented:

- `billing.charge-sheet.submit`
- `billing.charge-sheet.verify`
- `billing.charge-sheet.post`
- `billing.charge-sheet.archive`

Aligned workflow permission mapping:

| Workflow                          | Final Permission                |
| --------------------------------- | ------------------------------- |
| Read Charge Sheet                 | `billing.charge-sheet.read`     |
| Create Charge Sheet               | `billing.charge-sheet.create`   |
| Update Draft Charge Sheet         | `billing.charge-sheet.update`   |
| Submit Charge Sheet               | `billing.charge-sheet.update`   |
| Verify Charge Sheet               | `billing.charge-sheet.finalize` |
| Post Charge Sheet                 | `billing.charge-sheet.finalize` |
| Soft Delete / Cancel Charge Sheet | `billing.charge-sheet.delete`   |

## DTO Alignment

Final approved backend DTOs for Phase C planning:

- `CreateChargeSheetDto`
- `UpdateChargeSheetDto`
- `ChargeSheetVersionDto`
- `SearchChargeSheetsDto`
- `ChargeSheetResponseDto`
- `PaginatedChargeSheetsDto`

Workflow DTO mapping:

| Workflow                  | Final DTO                  |
| ------------------------- | -------------------------- |
| Create                    | `CreateChargeSheetDto`     |
| Update Draft              | `UpdateChargeSheetDto`     |
| Submit                    | `ChargeSheetVersionDto`    |
| Verify                    | `ChargeSheetVersionDto`    |
| Post                      | `ChargeSheetVersionDto`    |
| Soft Delete / Cancel      | `ChargeSheetVersionDto`    |
| Search/List               | `SearchChargeSheetsDto`    |
| Detail/Mutation Response  | `ChargeSheetResponseDto`   |
| Paginated Search Response | `PaginatedChargeSheetsDto` |

The following DTO names must not be used in Phase C planning or implementation:

- `SubmitChargeSheetDto`
- `VerifyChargeSheetDto`
- `PostChargeSheetDto`
- `DeleteChargeSheetDto`

## Workflow Alignment

Supported Phase C workflows:

- Create Charge Sheet
- Update Draft Charge Sheet
- Submit Charge Sheet
- Verify Charge Sheet
- Post Charge Sheet
- Soft Delete / Cancel Charge Sheet
- Charge Item Replacement during draft update
- Optimistic Locking
- Audit Fields
- Backend Amount Calculation
- Hospital Scope
- Permission Enforcement

Unsupported workflows remain excluded:

- Archive action
- Rejected workflow
- Reopened workflow
- Date range search
- Direct PFA filter
- Invoice
- Ledger
- Payments
- Refunds
- Financial Adjustments
- Reports

## Lifecycle Alignment

Actual Charge Sheet states:

```text
DRAFT
SUBMITTED
VERIFIED
POSTED
CANCELLED
ARCHIVED
```

Endpoint-backed lifecycle transitions:

```text
DRAFT -> SUBMITTED
SUBMITTED -> VERIFIED
VERIFIED -> POSTED
DRAFT -> CANCELLED
SUBMITTED -> CANCELLED
```

Archive alignment:

- `ARCHIVED` exists as a backend enum state.
- `POSTED -> ARCHIVED` exists in the service transition map.
- No archive endpoint exists.
- Phase C must not implement Archive UI or Archive action.

Unsupported states:

- `REJECTED`
- `REOPENED`

Phase C planning and implementation must not include rejected or reopened workflows.

## Cancel/Delete Alignment

Final backend contract:

- Method: `DELETE`
- Endpoint: `/billing/charge-sheets/:id`
- Request DTO: `ChargeSheetVersionDto`
- Client sends only: `expectedVersion`

Backend behavior:

- Soft deletes Charge Sheet.
- Sets Charge Sheet status to `CANCELLED`.
- Sets `cancelledBy`, `cancelledAt`, `deletedAt`, and `updatedBy`.
- Sets Patient Charge status to `CANCELLED`.
- Blocks delete if invoice line activity exists.
- Allows delete/cancel only for `DRAFT` and `SUBMITTED`.

Planning alignment:

- Cancellation reason must not be required by frontend Phase C.
- Frontend must not send cancellation reason unless a future backend governance change approves it.

## Posting Alignment

Final backend posting behavior:

- Post endpoint updates Charge Sheet status to `POSTED`.
- Post endpoint updates Patient Charge status to `POSTED`.
- Post endpoint increments Charge Sheet version.
- Post endpoint does not update `PatientCharge.postingStatus`.
- Post endpoint does not set Patient Charge `postedBy`.
- Post endpoint does not set Patient Charge `postedAt`.

Planning alignment:

- Frontend must not assume `postingStatus` changes after Charge Sheet post.
- UI copy and assertions must distinguish Charge Sheet/Patient Charge status from `postingStatus`.

## Amount Calculation Alignment

Final backend amount behavior:

- Frontend sends service version and quantity.
- Backend calculates charge item amount from approved service version price times quantity.
- Backend generates Charge Sheet number.
- Backend generates Patient Charge numbers.
- Backend builds service snapshot.

Planning alignment:

- Frontend must never calculate authoritative financial amounts.
- Frontend must not send Charge Sheet number.
- Frontend must not send Patient Charge number.
- Frontend must not send amount unless a future backend contract explicitly requires it.

## Validation Alignment

Final backend-supported validations:

- Active PFA required.
- Patient must exist in hospital.
- Optional source department must exist in hospital.
- Source module required.
- Minimum one charge item.
- Maximum 100 charge items.
- Positive quantity required.
- Approved service version required.
- Duplicate service version prevention.
- Draft-only update.
- Expected version required.
- Valid lifecycle transitions required.
- Delete blocked by invoice activity.
- Hospital scope required.
- Actor context required.
- Strict request bodies.

Unsupported validations removed from Phase C assumptions:

- Cancellation reason required.
- Client-side financial amount validation as authoritative persistence input.
- Date range search validation.
- Direct PFA filter validation.
- Rejected/reopened lifecycle validations.
- Archive action validation.

## Planning Alignment Matrix

| Planning Item                            | Backend Reality                                          | Alignment                                        |
| ---------------------------------------- | -------------------------------------------------------- | ------------------------------------------------ |
| Charge Sheet lifecycle mutations         | Backend supports create/update/submit/verify/post/delete | Keep in Phase C                                  |
| Dedicated submit/verify/post permissions | Not present                                              | Use update/finalize permissions                  |
| Dedicated submit/verify/post/delete DTOs | Not present                                              | Use `ChargeSheetVersionDto`                      |
| Cancellation reason                      | Not accepted by backend                                  | Remove as required frontend field                |
| Archive action                           | No endpoint                                              | Defer                                            |
| Rejected/Reopened workflow               | No Charge Sheet states                                   | Remove                                           |
| Amount input/calculation                 | Backend calculates amount                                | Frontend sends service version and quantity only |
| Posting status                           | Backend does not update `postingStatus`                  | Do not assume `postingStatus` changes            |

## Workflow Alignment Matrix

| Workflow             | Planned          | Backend                                                      | Final                            |
| -------------------- | ---------------- | ------------------------------------------------------------ | -------------------------------- |
| Create               | In scope         | Supported by `POST /billing/charge-sheets`                   | In scope                         |
| Update Draft         | In scope         | Supported by `PUT /billing/charge-sheets/:id` for DRAFT only | In scope                         |
| Submit               | In scope         | Supported by `PATCH /billing/charge-sheets/:id/submit`       | In scope                         |
| Verify               | In scope         | Supported by `PATCH /billing/charge-sheets/:id/verify`       | In scope                         |
| Post                 | In scope         | Supported by `PATCH /billing/charge-sheets/:id/post`         | In scope with postingStatus note |
| Soft Delete / Cancel | In scope         | Supported by `DELETE /billing/charge-sheets/:id`             | In scope                         |
| Archive              | Potential future | No endpoint                                                  | Deferred                         |
| Rejected workflow    | Not final        | Not supported                                                | Excluded                         |
| Reopened workflow    | Not final        | Not supported                                                | Excluded                         |

## Permission Alignment Matrix

| Permission                      | Planned             | Backend | Final                      |
| ------------------------------- | ------------------- | ------- | -------------------------- |
| `billing.charge-sheet.read`     | Yes                 | Yes     | Use                        |
| `billing.charge-sheet.create`   | Yes                 | Yes     | Use                        |
| `billing.charge-sheet.update`   | Yes                 | Yes     | Use for update and submit  |
| `billing.charge-sheet.delete`   | Yes                 | Yes     | Use for soft delete/cancel |
| `billing.charge-sheet.finalize` | Yes                 | Yes     | Use for verify and post    |
| `billing.charge-sheet.submit`   | Possible assumption | No      | Remove                     |
| `billing.charge-sheet.verify`   | Possible assumption | No      | Remove                     |
| `billing.charge-sheet.post`     | Possible assumption | No      | Remove                     |
| `billing.charge-sheet.archive`  | Possible assumption | No      | Remove                     |

## DTO Alignment Matrix

| DTO                        | Planned             | Backend | Final                                |
| -------------------------- | ------------------- | ------- | ------------------------------------ |
| `CreateChargeSheetDto`     | Yes                 | Yes     | Use                                  |
| `UpdateChargeSheetDto`     | Yes                 | Yes     | Use                                  |
| `ChargeSheetVersionDto`    | Yes                 | Yes     | Use for submit, verify, post, delete |
| `SearchChargeSheetsDto`    | Existing Phase B    | Yes     | Reuse                                |
| `ChargeSheetResponseDto`   | Existing Phase B    | Yes     | Reuse                                |
| `PaginatedChargeSheetsDto` | Existing Phase B    | Yes     | Reuse                                |
| `SubmitChargeSheetDto`     | Possible assumption | No      | Remove                               |
| `VerifyChargeSheetDto`     | Possible assumption | No      | Remove                               |
| `PostChargeSheetDto`       | Possible assumption | No      | Remove                               |
| `DeleteChargeSheetDto`     | Possible assumption | No      | Remove                               |

## Lifecycle Alignment Matrix

| State     | Planned         | Backend                                | Final                                          |
| --------- | --------------- | -------------------------------------- | ---------------------------------------------- |
| DRAFT     | Yes             | Yes                                    | Include                                        |
| SUBMITTED | Yes             | Yes                                    | Include                                        |
| VERIFIED  | Yes             | Yes                                    | Include                                        |
| POSTED    | Yes             | Yes                                    | Include                                        |
| CANCELLED | Yes             | Yes                                    | Include through soft delete/cancel             |
| ARCHIVED  | Future/possible | Enum and service map only; no endpoint | Display/read-only if encountered, no UI action |
| REJECTED  | Not approved    | No                                     | Exclude                                        |
| REOPENED  | Not approved    | No                                     | Exclude                                        |

## Validation Alignment Matrix

| Validation                               | Planned             | Backend                        | Final         |
| ---------------------------------------- | ------------------- | ------------------------------ | ------------- |
| Active PFA required                      | Yes                 | Yes                            | Include       |
| Approved Service Version required        | Yes                 | Yes                            | Include       |
| Duplicate Service Version prevention     | Yes                 | Yes                            | Include       |
| Draft-only update                        | Yes                 | Yes                            | Include       |
| Expected Version required                | Yes                 | Yes                            | Include       |
| Valid lifecycle transitions              | Yes                 | Yes                            | Include       |
| Delete blocked by invoice activity       | Yes                 | Yes                            | Include       |
| Maximum 100 charge items                 | Yes                 | Yes                            | Include       |
| Cancellation reason required             | Yes/conditional     | No                             | Remove        |
| Frontend authoritative amount validation | Possible assumption | No amount input in backend DTO | Remove        |
| Date range search validation             | Deferred            | No                             | Keep deferred |
| Direct PFA filter validation             | Deferred            | No                             | Keep deferred |

## Deferred Scope Matrix

| Feature               | Deferred | Reason                                                     |
| --------------------- | -------- | ---------------------------------------------------------- |
| Archive UI            | Yes      | No archive endpoint exists.                                |
| Date Range Search     | Yes      | Backend does not support date range search.                |
| Direct PFA Filter     | Yes      | Backend does not expose direct PFA filter on Charge Sheet. |
| Rejected workflow     | Yes      | Charge Sheet status does not include `REJECTED`.           |
| Reopened workflow     | Yes      | Charge Sheet status does not include `REOPENED`.           |
| Invoice               | Yes      | Outside Phase C lifecycle scope.                           |
| Ledger                | Yes      | Outside Phase C lifecycle scope.                           |
| Payments              | Yes      | Outside Phase C lifecycle scope.                           |
| Refunds               | Yes      | Outside Phase C lifecycle scope.                           |
| Financial Adjustments | Yes      | Outside Phase C lifecycle scope.                           |
| Reports               | Yes      | Outside Phase C lifecycle scope.                           |

## Gap Resolution Matrix

| Backend Difference                             | Resolution                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| Submit uses update permission.                 | Plan submit action with `billing.charge-sheet.update`.             |
| Verify uses finalize permission.               | Plan verify action with `billing.charge-sheet.finalize`.           |
| Post uses finalize permission.                 | Plan post action with `billing.charge-sheet.finalize`.             |
| Submit/verify/post/delete use one version DTO. | Use `ChargeSheetVersionDto`.                                       |
| Cancel/delete does not accept reason.          | Do not require or send cancellation reason.                        |
| Archive has no endpoint.                       | Defer archive UI/action.                                           |
| Rejected/reopened states do not exist.         | Exclude rejected/reopened workflows.                               |
| Backend calculates amounts.                    | Frontend sends service version and quantity only.                  |
| Post does not update `postingStatus`.          | Do not assert or display post success as `postingStatus` mutation. |

## Final Aligned Scope

Sprint 2 Phase C final aligned scope:

- Create Charge Sheet.
- Update Draft Charge Sheet.
- Submit Charge Sheet.
- Verify Charge Sheet.
- Post Charge Sheet.
- Soft Delete / Cancel Charge Sheet.
- Charge item replacement in draft update.
- Permission-based actions using actual backend permissions.
- Confirmation dialogs.
- Form validation aligned to backend validators.
- Optimistic locking with `expectedVersion`.
- Audit information display from `ChargeSheetResponseDto`.
- Backend-derived financial values.
- React Query mutation and cache refresh planning.
- Browser QA planning.

Final aligned exclusions:

- Archive action.
- Rejected workflow.
- Reopened workflow.
- Cancellation reason requirement.
- Frontend amount calculation.
- Date range search.
- Direct PFA filter.
- Invoice, Ledger, Payments, Refunds, Financial Adjustments, Reports.

## Recommendations

1. Proceed to `SPRINT_2_PHASE_C_PLANNING_FREEZE_v1.0`.
2. Treat this alignment document as the implementation baseline after Planning Freeze approval.
3. Do not start implementation until Planning Freeze is approved.
4. During implementation, stop and report if backend endpoint, DTO, permission, validation, or response structure differs from this aligned contract.

## Final Decision

MINOR ALIGNMENT COMPLETED

## Next Governance Activity

Authorized next governance activity:

`SPRINT_2_PHASE_C_PLANNING_FREEZE_v1.0`

No implementation work is authorized until the Planning Freeze is approved.
