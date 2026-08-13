# SPRINT_3B_FRONTEND_PLANNING_ALIGNMENT_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Activity: Frontend Planning Alignment  
Status: Frontend Planning Aligned With Recommendations

---

## 1. Executive Summary

Sprint 3B frontend planning has been reviewed against the final frozen backend contract and the current frontend Billing module.

Authoritative backend contract:

`POST /billing/service-versions/search`

The planned frontend work is aligned with the frozen backend contract if implementation remains limited to replacing manual `Service Version UUID` entry with a backend-driven Billing Service Version search and selection workflow. The frontend must store the selected `serviceVersionId` internally and continue submitting the unchanged Charge Sheet DTO.

Current frontend source confirms that `ChargeSheetForm` still renders a manual `Service Version UUID` input. That is the approved Sprint 3B UX target. Existing API infrastructure, auth/hospital interceptors, shared UI components, Billing folder structure, and React Query patterns are available and should be reused.

Final Decision:

🟡 Frontend Planning Aligned With Recommendations

Authorized next governance activity:

`SPRINT_3B_FRONTEND_PLANNING_FREEZE_v1.0`

Frontend implementation remains prohibited until planning freeze completes.

---

## 2. Backend Contract Alignment

| Alignment Item                   | Requirement                                          | Result  |
| -------------------------------- | ---------------------------------------------------- | ------- |
| Endpoint                         | Consume only `POST /billing/service-versions/search` | ALIGNED |
| Alternate endpoints              | Not allowed                                          | ALIGNED |
| Mock APIs                        | Not allowed                                          | ALIGNED |
| Temporary APIs                   | Not allowed                                          | ALIGNED |
| Hardcoded service data           | Not allowed                                          | ALIGNED |
| Client-side full catalog loading | Not allowed                                          | ALIGNED |
| Existing Charge Sheet DTO        | Preserve unchanged                                   | ALIGNED |

Planning certification:

Sprint 3B frontend may introduce a Billing Service Version API client only for the frozen endpoint. It must not use `/billing/services/search`, `/billing/service-catalog/search`, `/billing/charge-items/search`, or `/billing/charge-sheets/search` as substitutes.

Backend contract alignment result: PASS.

---

## 3. Request Contract Review

Frozen frontend request fields:

| Field           | Frontend Planning Decision |
| --------------- | -------------------------- |
| `search`        | Allowed                    |
| `serviceName`   | Allowed                    |
| `serviceCode`   | Allowed                    |
| `category`      | Allowed                    |
| `page`          | Allowed                    |
| `size`          | Allowed                    |
| `sortBy`        | Allowed                    |
| `sortDirection` | Allowed                    |

Fields the frontend must not send:

| Field                                | Reason                                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| `hospitalId`                         | Hospital context is injected by existing API interceptor/header and backend tenant middleware |
| `approvalStatus`                     | Backend enforces `APPROVED`; frontend must not attempt to control it                          |
| `status`                             | Backend enforces `ACTIVE`; frontend must not attempt to control it                            |
| `deletedAt`                          | Internal backend persistence concern                                                          |
| Internal pricing/tax/discount fields | Out of frozen response and request scope                                                      |
| Audit fields                         | Internal backend concern                                                                      |

Recommended frontend DTO:

`SearchBillingServiceVersionsDto`

It should include only the allowed frontend request fields listed above, even though the backend validator accepts status fields. This keeps the UI contract narrower and prevents accidental business-rule drift.

Request contract review result: PASS WITH RECOMMENDATION.

---

## 4. Response Contract Review

Frozen response DTO:

`BillingServiceVersionLookupDto`

Allowed fields:

| Field              | Frontend Use                                              |
| ------------------ | --------------------------------------------------------- |
| `serviceVersionId` | Internal value submitted as `items[].serviceVersionId`    |
| `serviceId`        | Internal/reference display only if needed                 |
| `serviceName`      | Primary operator-facing label                             |
| `serviceCode`      | Business code display                                     |
| `category`         | Result filtering/display                                  |
| `price`            | Informational display only; backend remains authoritative |
| `unit`             | Quantity/unit context                                     |
| `approvalStatus`   | Display confirmation; expected `APPROVED`                 |
| `status`           | Display confirmation; expected `ACTIVE`                   |
| `versionNumber`    | Version context                                           |
| `effectiveFrom`    | Version validity display                                  |
| `effectiveTo`      | Version validity display                                  |

Frontend must not depend on:

- Department
- Pricing internals
- Discount internals
- Tax internals
- Audit fields
- Deleted state
- Backend relation objects
- Prisma model shape

Response contract review result: PASS.

---

## 5. UI Workflow Review

Approved user journey:

1. Operator opens Billing.
2. Operator opens Charge Sheets.
3. Operator opens Create or Draft Update workflow.
4. Operator adds or edits a Charge Item.
5. Operator opens Billing Service Search Dialog.
6. Operator searches by supported backend fields.
7. Operator selects a Billing Service Version.
8. Dialog closes.
9. Charge Item displays the selected service summary.
10. Form state stores `serviceVersionId` internally.
11. Charge Sheet create/update submits the unchanged backend payload.

Workflow constraints:

| Constraint                                          | Result   |
| --------------------------------------------------- | -------- |
| Dialog does not calculate prices                    | REQUIRED |
| Dialog does not perform tax/discount logic          | REQUIRED |
| Dialog does not validate backend business lifecycle | REQUIRED |
| Dialog does not call Charge Sheet mutation APIs     | REQUIRED |
| Dialog only searches/selects service versions       | REQUIRED |

UI workflow review result: PASS.

---

## 6. Component Planning Review

Expected component plan:

| Component                    | Responsibility                                                       | Governance Assessment |
| ---------------------------- | -------------------------------------------------------------------- | --------------------- |
| `BillingServiceSearchDialog` | Own dialog shell, open/close, selected result handoff                | ALIGNED               |
| `BillingServiceSearchForm`   | Own search/filter inputs and submit/reset behavior                   | ALIGNED               |
| `BillingServiceResultsTable` | Render paginated lookup results                                      | ALIGNED               |
| `BillingServicePagination`   | Render backend pagination controls                                   | ALIGNED               |
| `BillingServiceRow`          | Render one selectable service-version row                            | ALIGNED               |
| `SelectedServiceSummary`     | Render selected service name/code/category/price/unit/status/version | ALIGNED               |

Recommended placement:

| Artifact Type   | Recommended Location               |
| --------------- | ---------------------------------- |
| Components      | `src/features/billing/components/` |
| API client      | `src/features/billing/api/`        |
| Types           | `src/features/billing/types/`      |
| Hook/query keys | `src/features/billing/hooks/`      |
| Constants       | `src/features/billing/constants/`  |

Shared components to reuse:

- `Button`
- `Dialog` or `Modal`
- `DataTable`
- `Pagination`
- `SearchBox` or `Input`
- `Select`
- `EmptyState`
- `ErrorState`
- `Spinner` / `Skeleton`

Component planning review result: PASS.

---

## 7. State Management Review

Expected state:

| State                       | Owner                                                |
| --------------------------- | ---------------------------------------------------- |
| Dialog open/closed state    | Charge Sheet form/page or charge item row controller |
| Search text                 | Billing Service Search Dialog/Form                   |
| Category filter             | Billing Service Search Dialog/Form                   |
| Sort field/direction        | Billing Service Search Dialog/Form                   |
| Page/size                   | Billing Service Search Dialog                        |
| Loading/error state         | React Query hook                                     |
| Selected service            | Charge Sheet form state or parent page               |
| Internal `serviceVersionId` | Charge item form state                               |
| Quantity/source reference   | Existing Charge Sheet item form state                |

State management constraints:

| Constraint                                           | Result   |
| ---------------------------------------------------- | -------- |
| Use React Query for backend lookup                   | REQUIRED |
| Do not duplicate global state                        | REQUIRED |
| Do not add Redux or new state library                | REQUIRED |
| Do not keep a full catalog in memory                 | REQUIRED |
| Selection should update local form state immediately | REQUIRED |

State management review result: PASS.

---

## 8. API Integration Review

Current frontend API infrastructure:

| Existing Infrastructure      | Status    |
| ---------------------------- | --------- |
| `axiosInstance`              | Available |
| Auth token interceptor       | Available |
| `X-Hospital-Id` interceptor  | Available |
| Response error normalization | Available |
| Billing API folder           | Available |
| Billing hooks folder         | Available |
| React Query usage            | Available |

Required API planning:

| Planned Item                                                       | Alignment |
| ------------------------------------------------------------------ | --------- |
| Add `billingServiceVersionsApi.ts` or equivalent                   | ALIGNED   |
| Export through `src/features/billing/api/index.ts`                 | ALIGNED   |
| Add typed API function for `POST /billing/service-versions/search` | ALIGNED   |
| Use existing `BillingApiResponse<T>` wrapper pattern               | ALIGNED   |
| Return `response.data.data` consistently                           | ALIGNED   |
| Add stable React Query keys under Billing                          | ALIGNED   |

Prohibited:

- Duplicate Axios instance
- Manual Authorization header wiring
- Manual hospital body field
- Mock data service
- Client-side full catalog filtering

API integration review result: PASS.

---

## 9. Permission Review

Frozen backend permission:

`billing.service-version.search`

Frontend permission planning:

| Area                                                                 | Decision |
| -------------------------------------------------------------------- | -------- |
| Backend remains source of truth                                      | REQUIRED |
| Frontend may hide/disable search action based on permission          | ALIGNED  |
| Frontend must not duplicate authorization decisions                  | REQUIRED |
| Unauthorized API responses must be shown gracefully                  | REQUIRED |
| Existing `hasPermission` / PermissionGuard patterns should be reused | ALIGNED  |

Recommended permission constant:

Add only if implementation needs a frontend constant for visibility checks. It must use the exact frozen backend string:

`billing.service-version.search`

Permission review result: PASS WITH RECOMMENDATION.

---

## 10. Architecture Review

| Architecture Area        | Assessment                                                |
| ------------------------ | --------------------------------------------------------- |
| Billing folder structure | Existing structure supports Sprint 3B additions           |
| Component organization   | Components can be added under Billing feature components  |
| Hooks                    | Existing Billing hook pattern should be extended          |
| Services/API layer       | Existing Billing API pattern should be extended           |
| Shared UI                | Required components already exist                         |
| Design system            | Existing shared components are sufficient                 |
| Query architecture       | Existing React Query usage is aligned                     |
| Routing                  | No new route required for Sprint 3B service search dialog |
| Backend                  | No frontend planning change may modify backend            |
| Database                 | No frontend planning change may modify database           |

Architecture constraints:

- Do not redesign Billing routes.
- Do not introduce a standalone service catalog page.
- Do not alter Charge Sheet lifecycle actions.
- Do not alter Charge Sheet calculations or totals.
- Do not alter create/update backend payloads except replacing manual UI entry with internally selected `serviceVersionId`.

Architecture review result: PASS.

---

## 11. Regression Review

Planned Sprint 3B frontend implementation must not modify:

| Area                                   | Governance Result |
| -------------------------------------- | ----------------- |
| Charge Sheet calculations              | MUST NOT MODIFY   |
| Billing totals                         | MUST NOT MODIFY   |
| Pricing engine                         | MUST NOT MODIFY   |
| Discount engine                        | MUST NOT MODIFY   |
| Tax engine                             | MUST NOT MODIFY   |
| Existing Billing lifecycle             | MUST NOT MODIFY   |
| Backend APIs                           | MUST NOT MODIFY   |
| Backend DTOs                           | MUST NOT MODIFY   |
| Database                               | MUST NOT MODIFY   |
| Charge Sheet status workflows          | MUST NOT MODIFY   |
| Patient Search workflow from Sprint 3A | MUST PRESERVE     |

Regression review result: PASS.

---

## 12. Risk Assessment

| Risk                                                                                    | Severity | Mitigation                                                                         |
| --------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------- |
| Frontend accidentally sends `hospitalId`, `approvalStatus`, or `status` in request body | Medium   | Freeze frontend request DTO to allowed UI fields only                              |
| Implementation depends on Department even though backend excludes it                    | Medium   | Do not render Department in Sprint 3B; use category/service metadata only          |
| Price display interpreted as authoritative by operator                                  | Medium   | Display as backend-provided reference; do not calculate totals client-side         |
| Duplicate selected service handling becomes inconsistent                                | Medium   | Keep existing duplicate prevention and improve operator-facing message only        |
| Dialog introduces full catalog loading                                                  | High     | Require backend pagination and React Query search parameters                       |
| Stale port 4000 during QA causes confusion                                              | Low      | Ensure implementation QA restarts backend from current build before browser/API QA |
| Unauthorized users see search action                                                    | Medium   | Reuse existing permission utilities and handle 403 responses                       |
| Search debounce/query key instability causes duplicate requests                         | Low      | Use stable query keys and existing React Query patterns                            |

Risk assessment result: ACCEPTABLE WITH RECOMMENDATIONS.

---

## 13. Technical Debt Review

Sprint-owned frontend technical debt to address in implementation:

| Item                                                                  | Classification | Required Treatment                          |
| --------------------------------------------------------------------- | -------------- | ------------------------------------------- |
| Manual `Service Version UUID` field still exists in `ChargeSheetForm` | Sprint target  | Replace with service search/select workflow |
| No Billing Service Version frontend API client exists                 | Sprint target  | Add typed client using frozen endpoint      |
| No Billing Service Version lookup hook/query key exists               | Sprint target  | Add React Query hook with stable keys       |
| Selected service presentation state does not exist                    | Sprint target  | Add selected service summary state/display  |

Non-Sprint-owned or accepted debt:

| Item                                                               | Classification        | Treatment                                       |
| ------------------------------------------------------------------ | --------------------- | ----------------------------------------------- |
| Backend OpenAPI 404 empty-search wording                           | Backend accepted debt | Do not fix in frontend implementation           |
| Current QA environment may need backend restart from current build | Environment note      | Handle during QA, not implementation            |
| Legacy frontend technical debt outside Billing Service Search      | Legacy                | Ignore unless directly caused by Sprint 3B work |

Technical debt review result: MINOR, SPRINT-OWNED ITEMS ARE IMPLEMENTATION TARGETS.

---

## 14. Final Recommendation

Final Decision:

🟡 Frontend Planning Aligned With Recommendations

Sprint 3B frontend planning is aligned with the frozen backend contract and existing frontend architecture, provided implementation follows these binding recommendations:

1. Consume only `POST /billing/service-versions/search`.
2. Do not send `hospitalId`, `approvalStatus`, `status`, `deletedAt`, or internal backend fields.
3. Expect only the frozen lookup DTO fields.
4. Replace manual `Service Version UUID` entry with a search/select dialog.
5. Preserve the unchanged Charge Sheet create/update payload using internal `serviceVersionId`.
6. Reuse existing `axiosInstance`, React Query, Billing folders, shared UI components, and permission utilities.
7. Do not modify backend, APIs, DTOs, database, routing architecture, pricing, tax, discount, totals, or lifecycle logic.

Authorized next governance activity:

`SPRINT_3B_FRONTEND_PLANNING_FREEZE_v1.0`

Frontend implementation remains prohibited until planning freeze completes.
