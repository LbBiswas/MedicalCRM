# SPRINT_3B_PLANNING_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Planning Activity: Billing Service Search and Charge Item UX Modernization  
Status: Planning Approved With Recommendations

---

## 1. Executive Summary

Sprint 3A is officially frozen and removed manual Patient UUID entry from the Billing Charge Sheet create workflow. Sprint 3B is planned as the next Billing UX enhancement sprint, focused on removing manual Service Version UUID entry from Charge Items.

The current Charge Sheet form still requires operators to enter `Service Version UUID` values manually. This is technically compatible with the backend DTO but not suitable for a hospital billing operator workflow. Sprint 3B should introduce a Billing Service Search and Selection experience that allows the operator to search by business-facing service information, select the correct approved service version, and store the existing `serviceVersionId` UUID internally without changing the backend payload.

Planning result: 🟡 Sprint 3B Planning Approved With Recommendations

Authorized next governance activity: `SPRINT_3B_BACKEND_CONTRACT_REVIEW_v1.0`

Implementation is not authorized.

---

## 2. Business Problem Statement

Sprint 3A solved patient selection by replacing manual Patient UUID entry with a patient search dialog. However, Charge Items still expose a technical field:

`Service Version UUID`

This creates several business and operational problems:

| Problem                                                   | Impact                                         |
| --------------------------------------------------------- | ---------------------------------------------- |
| Operators must know internal UUIDs                        | High risk of data entry failure                |
| Service selection is not business-readable                | Slows charge sheet creation                    |
| Duplicate service prevention is technical                 | Operator cannot easily see what was duplicated |
| Service price and category are invisible during selection | Operator lacks confirmation before submit      |
| Workflow is inconsistent with Sprint 3A patient selection | Mixed business/technical UX                    |

Sprint 3B should align Charge Item entry with the same operator-friendly pattern introduced by Sprint 3A.

---

## 3. Sprint Objectives

| Objective                         | Description                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Remove manual service UUID entry  | Operators should not manually type `serviceVersionId`                                                 |
| Add Billing Service Search Dialog | Search and select approved billing service versions using business fields                             |
| Preserve backend contract         | Existing Charge Sheet DTO must still send `serviceVersionId` internally                               |
| Improve charge item clarity       | Selected charge items should show service name, code, category, department, price, and version status |
| Preserve existing workflows       | Create/update Charge Sheet behavior, lifecycle, validation, and backend authority remain unchanged    |
| Reuse Sprint 3A patterns          | Follow the dialog/search/summary/state pattern already approved for patient selection                 |

---

## 4. Functional Scope

### In Scope

| Feature                       | Planning Scope                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| Billing Service Search Dialog | Modal/dialog for searching billing services                                                |
| Search by Service Name        | Backend-driven search, no client-side full catalog filtering                               |
| Search by Service Code        | Backend-driven service code lookup                                                         |
| Search by Category            | Backend-approved category filtering if contract supports it                                |
| Backend pagination            | Required to avoid loading entire service catalog                                           |
| Backend sorting               | Required where supported by backend contract                                               |
| Loading state                 | Search dialog must show loading feedback                                                   |
| Empty state                   | Before search and no-results states required                                               |
| Error state                   | Failed search must show retryable error state                                              |
| Billing Service Selection     | Store selected `serviceVersionId` internally                                               |
| Service Summary               | Display service name, code, category, department, price, version status                    |
| Charge Item UX update         | Replace `Service Version UUID` textbox with `Search Billing Service` action                |
| Duplicate prevention UX       | Duplicate selected service versions should remain blocked with operator-friendly messaging |
| Validation UX                 | Replace technical UUID wording where possible while preserving backend validation          |

### Explicitly Preserved

| Area                    | Requirement                                    |
| ----------------------- | ---------------------------------------------- |
| Charge Sheet DTO        | Preserve `items[].serviceVersionId` in payload |
| Charge Sheet create API | Preserve existing API contract                 |
| Charge Sheet update API | Preserve existing API contract                 |
| Pricing authority       | Backend remains source of truth                |
| Lifecycle               | No Charge Sheet lifecycle changes              |
| Permissions             | No permission redesign in planning             |

---

## 5. Proposed User Workflow

### Create Charge Sheet Flow

1. Operator opens Billing > Charge Sheets > Create Charge Sheet.
2. Operator searches and selects a patient using Sprint 3A patient search.
3. Operator opens `Search Billing Service` for the first charge item.
4. Dialog opens with search input and optional category/sort controls if backend supports them.
5. Operator searches by service name, service code, or category.
6. Dialog shows paginated service results with business-readable fields.
7. Operator selects a service.
8. Dialog closes.
9. Charge item row displays the selected service summary.
10. Internal form state stores the selected `serviceVersionId`.
11. Operator enters quantity and optional item source reference.
12. Operator can add or remove charge items.
13. Submit uses the unchanged Charge Sheet payload.
14. Backend validates service version, PFA, pricing, duplicates, and lifecycle rules.

### Change Service Flow

1. Operator clicks `Change Service` on a selected charge item.
2. Existing service search dialog opens.
3. Operator selects a replacement service.
4. Item state updates with new internal `serviceVersionId`.
5. Duplicate prevention validates against other selected services.

### Clear Service Flow

1. Operator clicks `Clear` or removes the charge item.
2. Selected service summary is removed.
3. Item returns to unselected state.
4. Validation requires selecting a service before submit.

---

## 6. UI/UX Planning

### Billing Service Search Dialog

| UI Element      | Planned Behavior                                                    |
| --------------- | ------------------------------------------------------------------- |
| Search input    | Accept service name, service code, or supported backend search term |
| Category filter | Include only if backend contract supports category filtering        |
| Sort control    | Include only if backend contract supports sorting                   |
| Results table   | Display service business fields                                     |
| Pagination      | Use backend pagination                                              |
| Select action   | Stores internal service version UUID and closes dialog              |
| Loading state   | Display while query is pending                                      |
| Empty state     | Display before search and when no services match                    |
| Error state     | Display search failure and retry action                             |
| Close behavior  | Escape and close button should dismiss dialog                       |

### Result Columns

Planned result display:

| Field          | Purpose                                                       |
| -------------- | ------------------------------------------------------------- |
| Service Name   | Primary operator-facing identifier                            |
| Service Code   | Business code confirmation                                    |
| Category       | Service grouping                                              |
| Department     | Operational owner/context                                     |
| Price          | Operator confirmation                                         |
| Version Status | Confirms approved/current usability where backend supports it |

### Charge Item Row

Planned charge item row after Sprint 3B:

| Existing Field               | Sprint 3B UX                                                    |
| ---------------------------- | --------------------------------------------------------------- |
| Service Version UUID textbox | Replace with `Search Billing Service` / `Change Service` action |
| Quantity                     | Preserve                                                        |
| Item Source Reference        | Preserve                                                        |
| Remove                       | Preserve                                                        |
| Selected service summary     | Add business-readable display                                   |

---

## 7. Backend Contract Assumptions

Sprint 3B planning assumes a backend-approved way to search Billing Services or Billing Service Versions exists or can be identified during Backend Contract Review.

The implementation must not proceed until the contract review verifies:

| Contract Area         | Required Verification                                        |
| --------------------- | ------------------------------------------------------------ |
| Endpoint availability | Exact endpoint for service/service-version search            |
| HTTP method           | Actual method, route, and payload/query structure            |
| Search support        | Service name, service code, category                         |
| Pagination            | Page, size, total elements, total pages                      |
| Sorting               | Supported sort fields and direction                          |
| Status filtering      | Approved/current service version filtering                   |
| Response DTO          | Fields available for display and selected `serviceVersionId` |
| Permissions           | Actual permission required                                   |
| Hospital scoping      | Tenant/hospital isolation                                    |
| Response wrapper      | Actual API response shape                                    |

If no approved backend search API exists, implementation must stop and document the mismatch. No frontend assumptions, mock search, hardcoded services, or client-side catalog filtering are approved by this planning report.

---

## 8. Architecture Impact Assessment

| Area                    | Impact       | Planning Direction                                                                 |
| ----------------------- | ------------ | ---------------------------------------------------------------------------------- |
| Frontend Billing module | Moderate     | Add service search dialog, service summary component, and hook if contract exists  |
| Shared components       | Low          | Reuse existing Modal, DataTable, Pagination, Input, Button, EmptyState, ErrorState |
| Charge Sheet form state | Moderate     | Continue storing `serviceVersionId`; add selected service presentation state       |
| API layer               | Conditional  | Add/reuse API client only after backend contract review                            |
| React Query             | Moderate     | Use existing query patterns and keys                                               |
| Backend                 | None planned | No backend changes authorized in planning                                          |
| Database                | None planned | No schema changes authorized                                                       |
| DTOs                    | None planned | Existing Charge Sheet DTO preserved                                                |
| Permissions             | None planned | Existing permission model preserved unless review identifies a contract            |

Architecture impact is acceptable if backend contract verification passes.

---

## 9. Security Assessment

| Security Rule      | Planning Requirement                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| Internal IDs       | Do not expose service version UUID as an operator-entered field                                 |
| Backend authority  | Backend remains source of truth for price, tax, discount, service validity, and lifecycle rules |
| Hospital isolation | Search results must be hospital scoped                                                          |
| RBAC               | Reuse existing permissions verified by backend contract review                                  |
| PHI                | No new PHI exposure; service catalog is non-patient data                                        |
| Data integrity     | Prevent duplicate selected service versions before submit and preserve backend duplicate checks |
| Over-disclosure    | Display only business fields needed for service selection                                       |

Security risk is low if service search uses existing authenticated, hospital-scoped APIs.

---

## 10. Performance Assessment

| Performance Goal            | Planning Requirement                                    |
| --------------------------- | ------------------------------------------------------- |
| Avoid full catalog load     | Must use backend pagination                             |
| Avoid client-side filtering | Backend search/filter only                              |
| Avoid duplicate requests    | Debounce search input and use stable query keys         |
| Avoid N+1 requests          | Search results should include fields needed for display |
| Fast selection              | Selection should update local form state immediately    |
| Large catalog readiness     | Pagination and backend sorting required                 |

Performance readiness depends on the backend search contract supporting paginated service lookup.

---

## 11. Risk Assessment

| Risk                                                | Severity | Impact                                      | Mitigation                                                           |
| --------------------------------------------------- | -------- | ------------------------------------------- | -------------------------------------------------------------------- |
| No backend service search endpoint exists           | High     | Sprint 3B implementation blocked            | Backend Contract Review must verify before implementation            |
| Response lacks department or version status         | Medium   | Summary may be incomplete                   | Planning Alignment must adjust display fields to actual contract     |
| Backend returns service master but not version UUID | High     | Cannot preserve Charge Sheet DTO            | Contract review must confirm selected row exposes `serviceVersionId` |
| Price shown in UI differs from backend calculation  | Medium   | Operator confusion                          | Display price as informational only; backend remains authoritative   |
| Existing QA data lacks approved service versions    | Medium   | Browser QA may be environment-blocked       | Prepare governed billing service version data before QA              |
| Technical wording remains in validation             | Low      | Operator UX friction                        | Plan operator-friendly validation copy                               |
| Duplicate service display ambiguity                 | Low      | Operator may not know which item duplicates | Highlight selected duplicate item clearly                            |

---

## 12. Dependencies

| Dependency                                              | Type             | Required For                                             |
| ------------------------------------------------------- | ---------------- | -------------------------------------------------------- |
| Sprint 3A frozen patient selection                      | Functional       | Charge Sheet create baseline                             |
| Existing Charge Sheet create/update DTO                 | Backend contract | Preserve payload                                         |
| Billing service/service-version backend search contract | Backend/API      | Service search dialog                                    |
| Existing shared component library                       | Frontend         | Modal, table, pagination, states                         |
| Existing React Query infrastructure                     | Frontend         | Backend search integration                               |
| Governed QA data                                        | QA               | Browser QA with active PFA and approved service versions |
| Backend Contract Review                                 | Governance       | Verify exact endpoint, DTO, permission, pagination       |

---

## 13. Out-of-Scope Items

Sprint 3B must not include:

| Item                      | Status       |
| ------------------------- | ------------ |
| Backend redesign          | Out of scope |
| Database redesign         | Out of scope |
| DTO changes               | Out of scope |
| API redesign              | Out of scope |
| Permission redesign       | Out of scope |
| Billing lifecycle changes | Out of scope |
| Pricing engine redesign   | Out of scope |
| Tax engine redesign       | Out of scope |
| Billing discounts         | Out of scope |
| Insurance                 | Out of scope |
| Package billing           | Out of scope |
| Multi-service templates   | Out of scope |
| Bulk charge items         | Out of scope |
| Appointment integration   | Out of scope |

---

## 14. Technical Debt Considerations

| Technical Debt                                           | Classification          | Sprint 3B Treatment                                                           |
| -------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| Service Version UUID textbox remains in current UI       | Sprint 3B target        | Replace with service search workflow                                          |
| Missing governed approved service-version QA data        | Environment debt        | Must be prepared before Browser QA                                            |
| No frontend billing-service API client currently present | Planning dependency     | Create only after contract review verifies endpoint                           |
| Legacy full-project TypeScript errors                    | Legacy                  | Do not fix unless directly caused by Sprint 3B work                           |
| Sprint 3A technical Patient UUID copy                    | Accepted Sprint 3A debt | Not in Sprint 3B scope unless touched naturally by charge item UX copy review |

---

## 15. Sprint Success Criteria

Sprint 3B implementation will be successful only if:

| Criteria                          | Required Outcome                                                            |
| --------------------------------- | --------------------------------------------------------------------------- |
| Backend contract verified         | Exact endpoint, DTO, permission, pagination, and sorting contract confirmed |
| Manual service UUID entry removed | Operators no longer type `serviceVersionId`                                 |
| Service search works              | Search by approved backend-supported fields works                           |
| Service selection works           | Selected service stores `serviceVersionId` internally                       |
| Service summary renders           | Business information displayed for selected charge item                     |
| Duplicate prevention preserved    | Duplicate service versions remain blocked                                   |
| Charge Sheet DTO preserved        | Create/update payload remains unchanged                                     |
| Backend authority preserved       | Price and validation remain backend-owned                                   |
| No unauthorized scope             | No pricing, tax, discount, lifecycle, API, or permission redesign           |
| Browser QA passes                 | Real browser validation confirms workflow                                   |

---

## 16. Final Recommendation

Final Decision: 🟡 Sprint 3B Planning Approved With Recommendations

Sprint 3B should proceed to Backend Contract Review before implementation. The planning is approved because the business problem is valid, the UX objective is aligned with Sprint 3A, and the architecture can remain intact if an approved backend service search contract exists.

Recommendation:

Proceed only to:

`SPRINT_3B_BACKEND_CONTRACT_REVIEW_v1.0`

Do not authorize implementation. Backend Contract Review must complete before Planning Alignment.
