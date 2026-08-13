# SPRINT_3B_BACKEND_CONTRACT_PLANNING_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Activity: Backend Contract Planning  
Status: Planning Approved With Recommendations

---

## 1. Executive Summary

Sprint 3B Backend Contract Review confirmed that the current backend does not expose a public Billing Service or Billing Service Version search contract. The database and internal Charge Sheet service already contain the required service-version data and validation rules, but the search/select workflow required by Sprint 3B cannot proceed until a minimal lookup API is formally aligned and approved.

This planning document defines the smallest backend lookup contract needed to support Sprint 3B while preserving the existing Charge Sheet DTO, Charge Sheet lifecycle, pricing authority, hospital isolation, RBAC model, and database schema.

Final Decision: 🟡 Backend Contract Planning Approved With Recommendations

Authorized next governance activity: `SPRINT_3B_BACKEND_CONTRACT_ALIGNMENT_v1.0`

Implementation is not authorized.

---

## 2. Business Problem

Sprint 3A removed manual Patient UUID entry from the Charge Sheet create workflow. Sprint 3B must remove manual Service Version UUID entry from Charge Items.

The current operator workflow still requires:

`Service Version UUID`

This is not hospital-operator friendly. Operators need to search and select services by business-facing information such as service name, service code, category, price, unit, and approval status.

Backend review confirmed:

| Finding                                                                    | Status    |
| -------------------------------------------------------------------------- | --------- |
| `BillingService` model exists                                              | Confirmed |
| `BillingServiceVersion` model exists                                       | Confirmed |
| Charge Sheet DTO expects `items[].serviceVersionId`                        | Confirmed |
| Charge Sheet service validates approved active service versions internally | Confirmed |
| Public Billing Service Search endpoint                                     | Missing   |
| Public Billing Service Version Search DTO                                  | Missing   |

Sprint 3B requires only a lookup contract. It does not require redesigning billing, pricing, tax, discount, Charge Sheet lifecycle, or database schema.

---

## 3. Proposed Endpoint Inventory

### Recommended Endpoint

| Item              | Planned Contract                                                                 |
| ----------------- | -------------------------------------------------------------------------------- |
| Route             | `/billing/service-versions/search`                                               |
| HTTP Method       | `POST`                                                                           |
| Authentication    | Required                                                                         |
| Tenant Middleware | Required                                                                         |
| Hospital Scope    | Derived from authenticated hospital context                                      |
| Permission        | `billing.service-version.search`                                                 |
| Intended Purpose  | Search approved, active Billing Service Versions for Charge Sheet item selection |
| Response Wrapper  | Existing `sendSuccess` wrapper: `{ success, message, data }`                     |
| Audit Event       | `billing.service_version.search.request`                                         |

### Rationale

The Charge Sheet payload requires `serviceVersionId`, not only a service master ID. Searching service versions directly is the smallest compatible contract because the selected result can be stored internally and submitted through the unchanged DTO.

### Non-Recommended Alternatives

| Alternative                                              | Reason Not Recommended                                     |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| `/billing/services/search` returning service master only | Does not guarantee `serviceVersionId` for Charge Sheet DTO |
| Reusing `/billing/charge-sheets/search`                  | Charge Sheet search does not expose service catalog data   |
| Client-side full catalog loading                         | Violates performance and governance constraints            |
| Manual UUID fallback                                     | Fails Sprint 3B business objective                         |
| Mock or hardcoded services                               | Not allowed                                                |

---

## 4. Planned Request Contract

### Request DTO

`SearchBillingServiceVersionsDto`

| Field            | Type                    | Required | Planned Behavior                                                                 |
| ---------------- | ----------------------- | -------: | -------------------------------------------------------------------------------- |
| `search`         | string                  |       No | Searches service name and service code                                           |
| `serviceName`    | string                  |       No | Optional explicit service name filter if implementation chooses separate filters |
| `serviceCode`    | string                  |       No | Optional explicit service code filter if implementation chooses separate filters |
| `category`       | string                  |       No | Filters by existing `BillingService.category`                                    |
| `approvalStatus` | `BillingApprovalStatus` |       No | Defaults to `APPROVED` for Charge Sheet selection                                |
| `status`         | `BillingCatalogStatus`  |       No | Defaults to `ACTIVE` for service master status                                   |
| `page`           | number                  |      Yes | Zero-based page number; default `0`                                              |
| `size`           | number                  |      Yes | Page size; default `20`, maximum `100`                                           |
| `sortBy`         | enum                    |       No | Supported fields listed in Sorting Contract                                      |
| `sortDirection`  | `asc` / `desc`          |       No | Default `asc`                                                                    |

### Required Defaults

| Field            | Default       |
| ---------------- | ------------- |
| `approvalStatus` | `APPROVED`    |
| `status`         | `ACTIVE`      |
| `page`           | `0`           |
| `size`           | `20`          |
| `sortBy`         | `serviceName` |
| `sortDirection`  | `asc`         |

### Validation Planning

| Rule             | Planned Validation                    |
| ---------------- | ------------------------------------- |
| `search`         | Trimmed, optional, max 120 characters |
| `serviceName`    | Trimmed, optional, max 200 characters |
| `serviceCode`    | Trimmed, optional, max 50 characters  |
| `category`       | Trimmed, optional, max 100 characters |
| `approvalStatus` | Must be valid `BillingApprovalStatus` |
| `status`         | Must be valid `BillingCatalogStatus`  |
| `page`           | Integer, minimum `0`                  |
| `size`           | Integer, minimum `1`, maximum `100`   |
| `sortBy`         | Must be one of supported sort fields  |
| `sortDirection`  | `asc` or `desc`                       |

---

## 5. Planned Response DTO

### Response DTO

`BillingServiceVersionLookupDto`

| Field              | Type                    | Source                                 | Exposure Rationale                                         |
| ------------------ | ----------------------- | -------------------------------------- | ---------------------------------------------------------- |
| `serviceVersionId` | string UUID             | `BillingServiceVersion.id`             | Required for unchanged Charge Sheet DTO                    |
| `serviceId`        | string UUID             | `BillingService.id`                    | Useful internal reference; not operator primary display    |
| `serviceName`      | string                  | `BillingService.serviceName`           | Primary operator-facing display                            |
| `serviceCode`      | string                  | `BillingService.serviceCode`           | Business code confirmation                                 |
| `category`         | string                  | `BillingService.category`              | Service grouping                                           |
| `price`            | number                  | `BillingServiceVersion.price`          | Informational price display; backend remains authoritative |
| `unit`             | string                  | `BillingServiceVersion.unit`           | Quantity/unit context                                      |
| `approvalStatus`   | `BillingApprovalStatus` | `BillingServiceVersion.approvalStatus` | Confirms version approval status                           |
| `status`           | `BillingCatalogStatus`  | `BillingService.status`                | Confirms service master status                             |
| `versionNumber`    | number                  | `BillingServiceVersion.versionNumber`  | Distinguishes versions                                     |
| `effectiveFrom`    | date                    | `BillingServiceVersion.effectiveFrom`  | Version validity context                                   |
| `effectiveTo`      | date/null               | `BillingServiceVersion.effectiveTo`    | Version validity context                                   |

### Explicitly Excluded Fields

| Field                        | Reason                                                             |
| ---------------------------- | ------------------------------------------------------------------ |
| Department                   | Current `BillingService` model has no department field or relation |
| Pricing rule internals       | Not needed for selection; backend pricing authority preserved      |
| Discount rule internals      | Out of Sprint 3B scope                                             |
| Tax internals                | Out of Sprint 3B scope                                             |
| Created/updated audit fields | Not needed for operator lookup                                     |
| Deleted state                | Endpoint should exclude deleted services                           |

### Paginated Response DTO

`PaginatedBillingServiceVersionsDto`

| Field           | Type                               |
| --------------- | ---------------------------------- |
| `content`       | `BillingServiceVersionLookupDto[]` |
| `page`          | number                             |
| `size`          | number                             |
| `totalElements` | number                             |
| `totalPages`    | number                             |

---

## 6. Pagination Contract

Reuse the established enterprise pagination pattern already used by Billing search endpoints.

| Field           | Contract                   |
| --------------- | -------------------------- |
| `page`          | Zero-based page number     |
| `size`          | Number of results per page |
| `totalElements` | Total matching records     |
| `totalPages`    | Total result pages         |

Page size must be capped at `100` to prevent full catalog loading.

---

## 7. Sorting Contract

### Supported Sort Fields

| Sort Field      | Source                                |
| --------------- | ------------------------------------- |
| `serviceName`   | `BillingService.serviceName`          |
| `serviceCode`   | `BillingService.serviceCode`          |
| `category`      | `BillingService.category`             |
| `price`         | `BillingServiceVersion.price`         |
| `effectiveFrom` | `BillingServiceVersion.effectiveFrom` |

### Default Sort

| Field         | Direction |
| ------------- | --------- |
| `serviceName` | `asc`     |

Sorting must be backend-driven. Client-side sorting of full catalog data is not approved.

---

## 8. Filtering Contract

### Supported Filters

| Filter           | Source                                 | Planned Support               |
| ---------------- | -------------------------------------- | ----------------------------- |
| `search`         | `serviceName`, `serviceCode`           | Supported                     |
| `serviceName`    | `BillingService.serviceName`           | Supported                     |
| `serviceCode`    | `BillingService.serviceCode`           | Supported                     |
| `category`       | `BillingService.category`              | Supported                     |
| `approvalStatus` | `BillingServiceVersion.approvalStatus` | Supported, default `APPROVED` |
| `status`         | `BillingService.status`                | Supported, default `ACTIVE`   |

### Excluded Filters

| Filter                       | Reason                                                                |
| ---------------------------- | --------------------------------------------------------------------- |
| Department                   | No department field/relation exists in current `BillingService` model |
| Tax                          | Out of Sprint 3B lookup scope                                         |
| Discount                     | Out of Sprint 3B lookup scope                                         |
| Pricing rule                 | Out of Sprint 3B lookup scope                                         |
| Insurance/package attributes | Out of scope                                                          |

### Required Base Filters

The endpoint must always apply:

| Filter                                | Purpose                                             |
| ------------------------------------- | --------------------------------------------------- |
| `hospitalId` from context             | Hospital isolation                                  |
| `deletedAt: null` on service          | Exclude soft-deleted services                       |
| `status: ACTIVE` by default           | Only active service masters for charge selection    |
| `approvalStatus: APPROVED` by default | Only approved service versions for charge selection |

---

## 9. Permission Planning

### Recommended Permission

`billing.service-version.search`

### Rationale

| Consideration                          | Decision                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------- |
| Aligns with existing permission naming | Existing billing permissions use `billing.<domain>.<action>`              |
| Minimizes access                       | Search-only permission is narrower than create/update catalog permissions |
| Supports Charge Sheet operators        | Can be assigned to users who create or update charge sheets               |
| Avoids permission redesign             | Adds only the minimum permission needed                                   |

### Alternative Permission

`billing.charge-sheet.read` could be reused, but it is less precise because reading charge sheets and searching chargeable service versions are different concerns. The recommended contract should introduce a narrow lookup permission if governance approves permission expansion.

---

## 10. Security Assessment

| Security Area         | Planned Control                                                                     |
| --------------------- | ----------------------------------------------------------------------------------- |
| Authentication        | Required via existing auth middleware                                               |
| Tenant isolation      | Required via existing tenant middleware                                             |
| Hospital scoping      | Derived from request hospital context                                               |
| RBAC                  | Require `billing.service-version.search`                                            |
| Audit logging         | Audit search request with billing service-version lookup event                      |
| PHI exposure          | None; service catalog is non-patient data                                           |
| Internal ID exposure  | `serviceVersionId` returned for internal frontend state, not operator manual entry  |
| Backend authority     | Price shown as informational; Charge Sheet service still recalculates and validates |
| Soft delete           | Exclude deleted services                                                            |
| Unauthorized services | Exclude inactive service masters and non-approved versions by default               |

Security assessment result: Acceptable with explicit RBAC and hospital scoping.

---

## 11. Frontend Compatibility

The planned contract enables the Sprint 3B workflow:

| Frontend Step           | Backend Contract Support                                               |
| ----------------------- | ---------------------------------------------------------------------- |
| Search Billing Service  | `POST /billing/service-versions/search`                                |
| Display service results | `BillingServiceVersionLookupDto` fields                                |
| Select service          | Use selected row                                                       |
| Store internal ID       | Store `serviceVersionId` in existing charge item form state            |
| Show summary            | Use service name, code, category, price, unit, approval status, status |
| Submit Charge Sheet     | Existing `items[].serviceVersionId` DTO remains unchanged              |
| Backend validation      | Existing Charge Sheet service remains authoritative                    |

No Charge Sheet DTO change is required.

No frontend mock data or hardcoded service catalog is permitted.

---

## 12. Architecture Preservation Matrix

| Architecture Area           | Planned Result                                     |
| --------------------------- | -------------------------------------------------- |
| Billing module              | Preserved                                          |
| Charge Sheet API            | Preserved                                          |
| Charge Sheet DTO            | Preserved                                          |
| Charge Sheet lifecycle      | Preserved                                          |
| BillingService model        | Preserved                                          |
| BillingServiceVersion model | Preserved                                          |
| Database schema             | Preserved                                          |
| Prisma schema               | Preserved                                          |
| Pricing engine              | Preserved                                          |
| Tax engine                  | Preserved                                          |
| Discount engine             | Preserved                                          |
| Hospital isolation          | Preserved                                          |
| RBAC model                  | Preserved, with minimum lookup permission planning |
| Validation authority        | Preserved                                          |

Architecture preservation result: PASS.

---

## 13. Risk Assessment

| Risk                                    | Severity | Mitigation                                                      |
| --------------------------------------- | -------- | --------------------------------------------------------------- |
| Over-fetching service catalog           | High     | Require pagination and page size cap                            |
| Permission leakage                      | High     | Use explicit search permission and tenant middleware            |
| Large catalog performance               | Medium   | Backend search/filter/sort only                                 |
| Response versioning                     | Medium   | Keep DTO minimal and stable                                     |
| Price display confusion                 | Medium   | Treat price as informational; backend recalculates on submit    |
| Department display expectation          | Medium   | Explicitly exclude Department because model does not support it |
| Future catalog complexity               | Low      | Keep lookup contract version-neutral and minimal                |
| Frontend assumes fields not in contract | Medium   | Planning Alignment must freeze exact DTO before implementation  |

---

## 14. Out-of-Scope Items

The backend lookup contract must not include:

| Item                     | Status                                  |
| ------------------------ | --------------------------------------- |
| Billing redesign         | Out of scope                            |
| Charge Sheet redesign    | Out of scope                            |
| Charge Sheet DTO changes | Out of scope                            |
| Database schema changes  | Out of scope                            |
| Prisma model changes     | Out of scope                            |
| Pricing engine changes   | Out of scope                            |
| Tax engine changes       | Out of scope                            |
| Discount engine changes  | Out of scope                            |
| Package Billing          | Out of scope                            |
| Insurance                | Out of scope                            |
| Frontend implementation  | Out of scope                            |
| Backend implementation   | Out of scope for this planning document |
| Service catalog CRUD     | Out of scope                            |
| Bulk charge templates    | Out of scope                            |

---

## 15. Final Recommendation

Final Decision: 🟡 Backend Contract Planning Approved With Recommendations

The minimum viable backend contract for Sprint 3B is a hospital-scoped, authenticated, RBAC-protected, paginated `POST /billing/service-versions/search` endpoint returning approved active service versions with the business fields required for operator selection and the `serviceVersionId` required by the unchanged Charge Sheet DTO.

This contract preserves existing architecture and requires no database, Prisma, Charge Sheet DTO, lifecycle, pricing, tax, or discount redesign.

Recommended next governance activity:

`SPRINT_3B_BACKEND_CONTRACT_ALIGNMENT_v1.0`

Implementation is not authorized. The planned backend contract must be aligned with the frozen architecture before any implementation work begins.
