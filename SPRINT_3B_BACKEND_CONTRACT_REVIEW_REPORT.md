# SPRINT_3B_BACKEND_CONTRACT_REVIEW_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Activity: Backend Contract Review  
Status: Backend Contracts Require Backend Changes

---

## 1. Executive Summary

Sprint 3B planning requires an operator-facing Billing Service Search workflow that can replace manual `Service Version UUID` entry while preserving the existing Charge Sheet DTO.

The current backend contains Prisma models for `BillingService` and `BillingServiceVersion`, and the Charge Sheet service can internally validate submitted `serviceVersionId` values. However, the backend does not currently expose any public Billing Service, Billing Service Version, Service Catalog, or Charge Item lookup search endpoint.

Therefore, Sprint 3B frontend implementation cannot proceed safely using existing backend contracts.

Final Decision: ⚠ Sprint 3B Backend Contracts Require Backend Changes

No implementation is authorized.

---

## 2. Existing Backend Endpoint Inventory

### Billing Service / Service Version / Service Catalog Endpoints

| Area                     | Endpoint | Method | Exists  | Authentication | Permission | Hospital Scope | Notes                                            |
| ------------------------ | -------- | -----: | ------- | -------------- | ---------- | -------------- | ------------------------------------------------ |
| Billing Services         | None     |    N/A | Missing | N/A            | N/A        | N/A            | No billing service controller/routes file exists |
| Billing Service Versions | None     |    N/A | Missing | N/A            | N/A        | N/A            | No public service-version route exists           |
| Service Catalog Search   | None     |    N/A | Missing | N/A            | N/A        | N/A            | No catalog lookup endpoint exists                |
| Charge Item Lookup       | None     |    N/A | Missing | N/A            | N/A        | N/A            | Charge item lookup is not exposed                |

### Related Existing Billing Endpoints

These endpoints exist but do not provide Sprint 3B service search.

| Endpoint                            | Method | Purpose                   | Permission                      |
| ----------------------------------- | -----: | ------------------------- | ------------------------------- |
| `/billing/charge-sheets/search`     |   POST | Search charge sheets      | `billing.charge-sheet.read`     |
| `/billing/charge-sheets/:id`        |    GET | Charge sheet detail       | `billing.charge-sheet.read`     |
| `/billing/charge-sheets`            |   POST | Create charge sheet       | `billing.charge-sheet.create`   |
| `/billing/charge-sheets/:id`        |    PUT | Update draft charge sheet | `billing.charge-sheet.update`   |
| `/billing/charge-sheets/:id/submit` |  PATCH | Submit charge sheet       | `billing.charge-sheet.update`   |
| `/billing/charge-sheets/:id/verify` |  PATCH | Verify charge sheet       | `billing.charge-sheet.finalize` |
| `/billing/charge-sheets/:id/post`   |  PATCH | Post charge sheet         | `billing.charge-sheet.finalize` |
| `/billing/charge-sheets/:id`        | DELETE | Soft delete charge sheet  | `billing.charge-sheet.delete`   |

---

## 3. Search Capability Matrix

| Capability                | Backend Support         | Evidence                                                                                     |
| ------------------------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| Search by Service Name    | Missing                 | No public Billing Service search endpoint                                                    |
| Search by Service Code    | Missing                 | No public Billing Service search endpoint                                                    |
| Search by Category        | Missing                 | No public Billing Service search endpoint                                                    |
| Status filtering          | Missing                 | No public search filter contract                                                             |
| Department filtering      | Missing                 | No endpoint and no department field on `BillingService` model                                |
| Approval status filtering | Missing public contract | Internal Charge Sheet repository filters service versions by `approvalStatus: "APPROVED"`    |
| Active service filtering  | Missing public contract | Internal Charge Sheet repository filters service by `status: "ACTIVE"` and `deletedAt: null` |

Search capability result: Missing.

---

## 4. Pagination Review

| Pagination Field | Backend Contract for Service Search | Status  |
| ---------------- | ----------------------------------- | ------- |
| `page`           | No service search contract          | Missing |
| `size`           | No service search contract          | Missing |
| `totalElements`  | No service search contract          | Missing |
| `totalPages`     | No service search contract          | Missing |

Related pattern: Charge Sheet search supports `page`, `size`, `totalElements`, and `totalPages`, but this contract is only for charge sheet records and cannot be reused for Billing Service Search.

Pagination result: Missing for Sprint 3B service search.

---

## 5. Sorting Review

| Sorting Requirement  | Backend Contract for Service Search | Status  |
| -------------------- | ----------------------------------- | ------- |
| Sort by Service Name | No service search contract          | Missing |
| Sort by Service Code | No service search contract          | Missing |
| Sort by Category     | No service search contract          | Missing |
| Sort by Price        | No service search contract          | Missing |
| Default ordering     | No service search contract          | Missing |

Related pattern: Charge Sheet search supports sorting by `createdAt`, `updatedAt`, and `chargeSheetNumber`. This does not satisfy Sprint 3B.

Sorting result: Missing for Sprint 3B service search.

---

## 6. Response DTO Review

No public Billing Service Search response DTO currently exists.

### Planned UI Field Availability

| Planned Field      | Public DTO Availability | Internal Data Availability                                     | Notes                                                  |
| ------------------ | ----------------------- | -------------------------------------------------------------- | ------------------------------------------------------ |
| `serviceVersionId` | Missing                 | Available internally as `BillingServiceVersion.id`             | Required for unchanged Charge Sheet DTO                |
| `serviceName`      | Missing                 | Available internally as `BillingService.serviceName`           | Internal repository selects it for mutation validation |
| `serviceCode`      | Missing                 | Available internally as `BillingService.serviceCode`           | Internal repository selects it for mutation validation |
| `category`         | Missing                 | Available internally as `BillingService.category`              | Internal repository selects it for mutation validation |
| `department`       | Missing                 | Missing in reviewed BillingService model                       | No department relation/field found on BillingService   |
| `price`            | Missing                 | Available internally as `BillingServiceVersion.price`          | Used by Charge Sheet service to calculate amount       |
| `versionStatus`    | Missing                 | Partially available as `approvalStatus`                        | Public DTO not available                               |
| `active flag`      | Missing                 | Partially available as `BillingService.status`                 | Uses catalog status, not a boolean active flag         |
| `approval status`  | Missing                 | Available internally as `BillingServiceVersion.approvalStatus` | Public DTO not available                               |
| `unit`             | Missing                 | Available internally as `BillingServiceVersion.unit`           | Could be useful but not exposed                        |

Response DTO result: Missing public DTO.

---

## 7. Charge Sheet Contract Review

The existing Charge Sheet contract remains compatible with Sprint 3B's desired internal storage model.

| Contract Item                       | Current Backend                                             | Status               |
| ----------------------------------- | ----------------------------------------------------------- | -------------------- |
| Create item payload                 | `items[].serviceVersionId: string`                          | Supported            |
| Update item payload                 | `items[].serviceVersionId: string`                          | Supported            |
| Quantity                            | `items[].quantity: number` positive                         | Supported            |
| Source reference                    | `items[].sourceReference?: string`                          | Supported            |
| Duplicate service versions          | Backend blocks duplicates                                   | Supported            |
| Missing service version             | Backend returns not found when service versions are absent  | Supported            |
| Approved service version validation | Internal repository only loads `approvalStatus: "APPROVED"` | Supported internally |
| Active service validation           | Internal repository only loads active, non-deleted services | Supported internally |

Charge Sheet contract result: Supported.

No Charge Sheet DTO change is required if the frontend can obtain the selected `serviceVersionId` from a verified search contract.

---

## 8. Workflow Compatibility Assessment

| Workflow Step                               | Backend Support                          | Status    |
| ------------------------------------------- | ---------------------------------------- | --------- |
| Search Billing Services                     | No public endpoint                       | Missing   |
| Search Billing Service Versions             | No public endpoint                       | Missing   |
| Display paginated service results           | No public response DTO                   | Missing   |
| Select service row                          | Cannot select from missing endpoint      | Missing   |
| Store `serviceVersionId` internally         | Frontend-compatible once ID is available | Supported |
| Submit existing Charge Sheet DTO            | Existing create/update DTO supports this | Supported |
| Backend validates service version on submit | Supported internally                     | Supported |

Workflow compatibility result: Partial.

The second half of the workflow is supported, but the search/select portion required by Sprint 3B is not currently available.

---

## 9. Security Review

| Security Area               | Current Backend                                                      | Status                        |
| --------------------------- | -------------------------------------------------------------------- | ----------------------------- |
| Authentication              | Existing billing routes use `authMiddleware`                         | Supported for existing routes |
| Tenant middleware           | Existing billing routes use `tenantMiddleware`                       | Supported for existing routes |
| Hospital scoping            | Internal service-version lookup filters through `service.hospitalId` | Supported internally          |
| RBAC                        | No billing service lookup permission exists                          | Missing for Sprint 3B search  |
| Authorized service results  | Internal lookup limits approved versions and active services         | Supported internally only     |
| Public service search audit | No route/audit event exists                                          | Missing                       |

Security result: Partial.

The backend has the internal rules needed to protect service-version usage during Charge Sheet mutation, but no public authenticated/RBAC-protected service search endpoint exists.

---

## 10. Performance Review

| Performance Requirement     | Current Backend                                                 | Status  |
| --------------------------- | --------------------------------------------------------------- | ------- |
| Backend pagination          | No service search contract                                      | Missing |
| Backend filtering           | No service search contract                                      | Missing |
| Backend sorting             | No service search contract                                      | Missing |
| Avoid full catalog loading  | Cannot verify without endpoint                                  | Missing |
| Avoid client-side filtering | Cannot be achieved with current frontend unless endpoint exists | Missing |
| Avoid N+1 requests          | No response DTO exists to confirm sufficient fields             | Missing |

Performance result: Missing for service search.

---

## 11. UI-to-Backend Mapping Matrix

| Planned UI Element            | Required Backend Field              | Current Availability        | Status             |
| ----------------------------- | ----------------------------------- | --------------------------- | ------------------ |
| Search Billing Service action | Search endpoint                     | No endpoint                 | Missing            |
| Search input                  | `search` or equivalent filter       | No contract                 | Missing            |
| Service Name display          | `serviceName`                       | Internal only               | Missing public DTO |
| Service Code display          | `serviceCode`                       | Internal only               | Missing public DTO |
| Category display              | `category`                          | Internal only               | Missing public DTO |
| Department display            | Department field/relation           | Not found on BillingService | Missing            |
| Price display                 | `price`                             | Internal only               | Missing public DTO |
| Version Status display        | `approvalStatus` or response status | Internal only               | Missing public DTO |
| Internal selected ID          | `serviceVersionId`                  | Internal model ID exists    | Missing public DTO |
| Submit Charge Sheet           | `items[].serviceVersionId`          | Existing DTO supports       | Supported          |

UI mapping result: Missing public lookup contract, supported final mutation contract.

---

## 12. Contract Gap Analysis

### Supported

| Area                               | Finding                                                             |
| ---------------------------------- | ------------------------------------------------------------------- |
| Charge Sheet create/update DTO     | Existing payload supports `items[].serviceVersionId`                |
| Backend service-version validation | Internal repository validates approved versions and active services |
| Backend pricing authority          | Charge Sheet service calculates amount from service version price   |
| Hospital scope during mutation     | Internal lookup filters service by hospital                         |

### Partial

| Area                   | Finding                                                                                  | Impact                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Security               | Auth/RBAC/tenant patterns exist for billing routes but no service search route uses them | New public contract would need explicit permission/audit governance |
| Data availability      | Service name/code/category/price/status exist internally                                 | Frontend cannot access them through an approved endpoint            |
| Workflow compatibility | Submit after selection is supported                                                      | Search/select before submit is missing                              |

### Missing

| Missing Contract                        | Evidence                                                  | Impact                                                   |
| --------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| Billing Service Search endpoint         | No controller/routes/OpenAPI entry found                  | Blocks Sprint 3B implementation                          |
| Billing Service Version Search endpoint | No controller/routes/OpenAPI entry found                  | Blocks selecting `serviceVersionId` without manual entry |
| Service Search DTO                      | No DTO exists                                             | Blocks frontend typing and mapping                       |
| Search filters                          | No name/code/category/status filter contract              | Blocks approved backend-driven search                    |
| Pagination contract                     | No page/size/total contract for service search            | Blocks large catalog-safe UX                             |
| Sorting contract                        | No service sort contract                                  | Blocks planned sorting                                   |
| Permission string                       | No `billing.service.*` or catalog lookup permission found | Blocks RBAC mapping                                      |
| Department field                        | No BillingService department field found                  | Planned Department display cannot be mapped              |

---

## 13. Architecture Impact Assessment

| Architecture Area                   | Assessment                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------------- |
| Existing backend preservation       | Current backend cannot fully support Sprint 3B without an additional approved lookup contract |
| Charge Sheet DTO preservation       | Can be preserved                                                                              |
| Charge Sheet lifecycle preservation | Can be preserved                                                                              |
| Existing module boundaries          | Can be preserved if a Billing Service Catalog contract is added through governance            |
| Existing APIs                       | Current APIs are insufficient for Sprint 3B service search                                    |
| Frontend implementation readiness   | Not ready                                                                                     |
| Backend redesign risk               | Backend redesign is not required, but backend contract addition is required                   |

Architecture impact result: Backend contract gap blocks implementation.

---

## 14. Risks

| Risk                                                      | Severity | Notes                                                                        |
| --------------------------------------------------------- | -------- | ---------------------------------------------------------------------------- |
| Frontend implementation proceeds without backend endpoint | Critical | Would force hardcoded data, client-side assumptions, or manual UUID fallback |
| Service Search uses Charge Sheet search incorrectly       | High     | Charge Sheet endpoints do not expose service catalog data                    |
| Frontend displays stale or unofficial price               | High     | Price must come from approved backend service-version data                   |
| Department display cannot be implemented                  | Medium   | No department field was found on BillingService                              |
| Missing permission governance                             | Medium   | No service catalog lookup permission exists                                  |
| QA data missing approved service versions                 | Medium   | Prior QA evidence showed zero approved Billing Service Version records       |

---

## 15. Final Recommendation

Final Decision: ⚠ Sprint 3B Backend Contracts Require Backend Changes

The existing backend does not currently provide a public, authenticated, hospital-scoped, paginated Billing Service or Billing Service Version search endpoint that can power the planned Sprint 3B Billing Service Search workflow.

Sprint 3B implementation must not begin.

Required governance outcome:

- Planning Alignment must document that backend support is missing.
- Backend contract work must be approved before frontend implementation.
- No mock data, hardcoded services, full catalog client-side loading, or manual UUID continuation is authorized as a workaround.

No downstream implementation activity is authorized by this report.
