# SPRINT_3B_FRONTEND_PLANNING_FREEZE_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Activity: Frontend Planning Freeze  
Status: Frontend Planning Frozen With Accepted Recommendations

---

## 1. Executive Summary

Sprint 3B Frontend Planning is officially frozen.

This freeze authorizes a narrow frontend implementation plan: replace manual `Service Version UUID` entry in the Charge Sheet item workflow with a backend-driven Billing Service Version search and selection experience.

Authoritative backend contract:

`POST /billing/service-versions/search`

The frontend implementation must preserve the existing Charge Sheet create/update DTO by storing the selected `serviceVersionId` internally and submitting the unchanged payload. No backend, API, database, pricing, tax, discount, lifecycle, or routing architecture changes are authorized.

Final Decision:

🟡 Sprint 3B Frontend Planning Frozen With Accepted Recommendations

Authorized next governance activity:

`SPRINT_3B_FRONTEND_IMPLEMENTATION_v1.0`

Frontend implementation must follow this frozen plan exactly. Any scope change after this freeze requires formal governance approval.

---

## 2. Backend Contract Freeze

Frozen endpoint:

`POST /billing/service-versions/search`

| Contract Rule                              | Freeze Status |
| ------------------------------------------ | ------------- |
| Frontend consumes only the frozen endpoint | FROZEN        |
| No alternate endpoint                      | FROZEN        |
| No mock API                                | FROZEN        |
| No temporary API                           | FROZEN        |
| No hardcoded service catalog               | FROZEN        |
| No client-side full catalog loading        | FROZEN        |

Explicitly prohibited endpoints:

- `/billing/services/search`
- `/billing/service-catalog/search`
- `/billing/charge-items/search`
- `/billing/charge-sheets/search` as a service lookup substitute

Backend contract freeze result: FROZEN.

---

## 3. Request Contract Freeze

Frozen frontend request fields:

| Field           | Status |
| --------------- | ------ |
| `search`        | FROZEN |
| `serviceName`   | FROZEN |
| `serviceCode`   | FROZEN |
| `category`      | FROZEN |
| `page`          | FROZEN |
| `size`          | FROZEN |
| `sortBy`        | FROZEN |
| `sortDirection` | FROZEN |

Frontend must not send:

| Field                   | Freeze Decision |
| ----------------------- | --------------- |
| `hospitalId`            | PROHIBITED      |
| `approvalStatus`        | PROHIBITED      |
| `status`                | PROHIBITED      |
| `deletedAt`             | PROHIBITED      |
| Audit fields            | PROHIBITED      |
| Internal backend fields | PROHIBITED      |

The existing API interceptor is responsible for hospital context through `X-Hospital-Id`. The backend remains responsible for enforcing `APPROVED` versions and `ACTIVE` services.

Request contract freeze result: FROZEN.

---

## 4. Response Contract Freeze

Frontend may depend only on the frozen lookup DTO fields:

| Field              | Status |
| ------------------ | ------ |
| `serviceVersionId` | FROZEN |
| `serviceId`        | FROZEN |
| `serviceName`      | FROZEN |
| `serviceCode`      | FROZEN |
| `category`         | FROZEN |
| `price`            | FROZEN |
| `unit`             | FROZEN |
| `approvalStatus`   | FROZEN |
| `status`           | FROZEN |
| `versionNumber`    | FROZEN |
| `effectiveFrom`    | FROZEN |
| `effectiveTo`      | FROZEN |

Frontend must not depend on:

- Department
- Pricing internals
- Discount internals
- Tax internals
- Audit fields
- Deleted state
- Prisma relation objects
- Backend persistence shape

Response contract freeze result: FROZEN.

---

## 5. UI Workflow Freeze

Frozen workflow:

```text
Billing
↓
Charge Sheet
↓
Add/Edit Charge Item
↓
Billing Service Search Dialog
↓
Search Backend
↓
Select Service Version
↓
Populate Charge Item
↓
Close Dialog
↓
Submit existing Charge Sheet DTO
```

Workflow constraints:

| Rule                                         | Status |
| -------------------------------------------- | ------ |
| Replace manual service UUID entry            | FROZEN |
| Store selected `serviceVersionId` internally | FROZEN |
| Display selected service summary             | FROZEN |
| Submit unchanged Charge Sheet DTO            | FROZEN |
| Do not calculate prices in dialog            | FROZEN |
| Do not perform tax/discount logic in dialog  | FROZEN |
| Do not mutate Charge Sheets from dialog      | FROZEN |

UI workflow freeze result: FROZEN.

---

## 6. Component Freeze

Frozen planned components:

| Component                    | Frozen Responsibility                                 |
| ---------------------------- | ----------------------------------------------------- |
| `BillingServiceSearchDialog` | Dialog shell, open/close behavior, selection callback |
| `BillingServiceSearchForm`   | Search/filter/sort input controls                     |
| `BillingServiceResultsTable` | Paginated service-version results display             |
| `BillingServicePagination`   | Backend-driven pagination controls                    |
| `BillingServiceRow`          | Single selectable result row                          |
| `SelectedServiceSummary`     | Selected service display inside charge item           |

Frozen component location:

`src/features/billing/components/`

Shared components must be reused where appropriate:

- `Button`
- `Dialog` or `Modal`
- `DataTable`
- `Pagination`
- `Input` / `SearchBox`
- `Select`
- `EmptyState`
- `ErrorState`
- `Spinner` / `Skeleton`

Component freeze result: FROZEN.

---

## 7. State Management Freeze

Frozen state ownership:

| State                       | Owner                                            |
| --------------------------- | ------------------------------------------------ |
| Dialog open/closed state    | Charge Sheet form/page or charge item controller |
| Search text                 | Billing Service Search form/dialog               |
| Category filter             | Billing Service Search form/dialog               |
| Sort field/direction        | Billing Service Search form/dialog               |
| Page/size                   | Billing Service Search dialog                    |
| Loading state               | React Query hook                                 |
| Error state                 | React Query hook and dialog error state          |
| Selected service            | Charge Sheet form/page state                     |
| Internal `serviceVersionId` | Charge item form state                           |

Frozen state rules:

- Reuse existing React Query patterns.
- Do not introduce Redux or a new state library.
- Do not store a full service catalog client-side.
- Do not duplicate server validation state.
- Update selected service state immediately after selection.

State management freeze result: FROZEN.

---

## 8. API Integration Freeze

Frozen API integration rules:

| Integration Area   | Freeze Decision                               |
| ------------------ | --------------------------------------------- |
| API client         | Reuse existing `axiosInstance`                |
| Authentication     | Reuse existing auth interceptor               |
| Hospital context   | Reuse existing hospital interceptor           |
| Response handling  | Reuse existing response wrapper pattern       |
| Billing API folder | Extend existing `src/features/billing/api/`   |
| Billing hooks      | Extend existing `src/features/billing/hooks/` |
| React Query        | Reuse existing query patterns                 |

Required implementation artifacts:

- Typed service-version API client.
- Typed service-version DTOs.
- Stable Billing service-version query keys.
- Hook for backend-driven lookup.

Prohibited:

- Duplicate API client.
- Manual auth header plumbing.
- Manual hospital body field.
- Mock data service.
- Client-side full catalog filtering.

API integration freeze result: FROZEN.

---

## 9. Permission Freeze

Frozen permission:

`billing.service-version.search`

Frontend permission rules:

| Rule                                                             | Freeze Decision |
| ---------------------------------------------------------------- | --------------- |
| Backend remains source of truth                                  | FROZEN          |
| Frontend may hide/disable search action using existing utilities | FROZEN          |
| Reuse `PermissionGuard` / `hasPermission` patterns               | FROZEN          |
| Do not duplicate backend authorization logic                     | FROZEN          |
| Handle `403` gracefully                                          | FROZEN          |

If a frontend permission constant is required, it must use the exact frozen backend value:

`billing.service-version.search`

Permission freeze result: FROZEN.

---

## 10. Regression Freeze

Sprint 3B frontend implementation must not modify:

| Area                      | Freeze Decision |
| ------------------------- | --------------- |
| Charge Sheet calculations | PROHIBITED      |
| Billing totals            | PROHIBITED      |
| Pricing                   | PROHIBITED      |
| Discount                  | PROHIBITED      |
| Tax                       | PROHIBITED      |
| Existing Charge Sheet DTO | PROHIBITED      |
| Backend APIs              | PROHIBITED      |
| Backend models            | PROHIBITED      |
| Database                  | PROHIBITED      |
| Billing lifecycle         | PROHIBITED      |
| Sprint 3A Patient Search  | MUST PRESERVE   |

Regression freeze result: FROZEN.

---

## 11. Architecture Freeze

Implementation must preserve:

| Architecture Area           | Freeze Decision |
| --------------------------- | --------------- |
| Billing feature structure   | FROZEN          |
| Shared UI usage             | FROZEN          |
| React Query usage           | FROZEN          |
| Existing API layer          | FROZEN          |
| Existing folder structure   | FROZEN          |
| Existing coding conventions | FROZEN          |
| Existing route architecture | FROZEN          |

No architectural redesign is authorized.

Architecture freeze result: FROZEN.

---

## 12. Risk Acceptance

| Recommendation / Risk                                                       | Classification | Freeze Disposition                                          |
| --------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------- |
| Frontend request DTO must omit `hospitalId`, `approvalStatus`, and `status` | Accepted       | Binding implementation rule                                 |
| Department is excluded from backend response                                | Accepted       | Do not render Department in Sprint 3B                       |
| Price is informational only                                                 | Accepted       | Backend remains authoritative                               |
| Duplicate selected service handling must remain consistent                  | Accepted       | Preserve duplicate prevention                               |
| Full catalog loading risk                                                   | Accepted       | Backend pagination required                                 |
| Port `4000` stale-process QA issue                                          | Accepted       | Restart current backend before QA; no implementation change |
| Unauthorized visibility risk                                                | Accepted       | Reuse existing permission utilities                         |
| Search query key/debounce risk                                              | Accepted       | Use stable React Query keys and controlled search behavior  |

No blocking risks remain.

Risk acceptance result: ACCEPTED.

---

## 13. Implementation Readiness

| Readiness Area                    | Status |
| --------------------------------- | ------ |
| Backend contract frozen           | READY  |
| Frontend request contract frozen  | READY  |
| Frontend response contract frozen | READY  |
| UI workflow frozen                | READY  |
| Component plan frozen             | READY  |
| State ownership frozen            | READY  |
| API integration plan frozen       | READY  |
| Permission plan frozen            | READY  |
| Regression boundaries frozen      | READY  |
| Architecture constraints frozen   | READY  |

Implementation team has sufficient information to begin Sprint 3B frontend development without additional planning.

Implementation readiness result: READY.

---

## 14. Final Recommendation

Final Decision:

🟡 Sprint 3B Frontend Planning Frozen With Accepted Recommendations

Sprint 3B frontend implementation is authorized only for the frozen scope:

- Add backend-driven Billing Service Version search and selection.
- Replace manual `Service Version UUID` entry in Charge Sheet items.
- Store selected `serviceVersionId` internally.
- Submit the unchanged Charge Sheet DTO.
- Reuse existing frontend architecture, shared UI, API client, React Query, and permission utilities.

Authorized next governance activity:

`SPRINT_3B_FRONTEND_IMPLEMENTATION_v1.0`

No backend modifications are authorized.

Any scope change after this freeze requires formal governance approval.
