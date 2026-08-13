# SPRINT_3B_BACKEND_CONTRACT_FREEZE_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Activity: Backend Lookup Contract Freeze  
Status: Backend Contract Officially Frozen

---

## 1. Executive Summary

Sprint 3B Backend Contract Review identified that the current backend lacked a public Billing Service Version lookup endpoint required for the Billing Service Search workflow. Sprint 3B Backend Contract Planning and Alignment approved the smallest additive lookup contract needed to support Sprint 3B while preserving all existing Billing architecture.

This document officially freezes the Sprint 3B Backend Lookup Contract.

The frozen contract introduces only an additive service-version lookup endpoint. It does not redesign Billing, Charge Sheets, DTOs, Prisma models, database schema, lifecycle, pricing, tax, or discount behavior.

Final Decision: 🟢 Backend Contract Officially Frozen

Authorized next governance activity: `SPRINT_3B_BACKEND_CONTRACT_IMPLEMENTATION_v1.0`

Frontend implementation is not authorized.

---

## 2. Endpoint Freeze

| Contract Item     | Frozen Value                                                                    |
| ----------------- | ------------------------------------------------------------------------------- |
| Route             | `POST /billing/service-versions/search`                                         |
| Authentication    | Required                                                                        |
| Tenant Middleware | Required                                                                        |
| Hospital Scope    | Derived from authenticated tenant context                                       |
| Response Wrapper  | Existing `sendSuccess()` response wrapper                                       |
| Intended Purpose  | Search approved active Billing Service Versions for Charge Sheet item selection |
| Audit Event       | `billing.service_version.search.request`                                        |

No alternative endpoint names are approved.

Explicitly not approved:

| Alternative                             | Freeze Decision |
| --------------------------------------- | --------------- |
| `/billing/services/search`              | Not approved    |
| `/billing/service-catalog/search`       | Not approved    |
| `/billing/charge-items/search`          | Not approved    |
| Reusing `/billing/charge-sheets/search` | Not approved    |
| Client-side full catalog loading        | Not approved    |
| Mock or hardcoded services              | Not approved    |

Endpoint freeze status: FROZEN.

---

## 3. Request DTO Freeze

Frozen request DTO:

`SearchBillingServiceVersionsDto`

| Field            | Status |
| ---------------- | ------ |
| `search`         | Frozen |
| `serviceName`    | Frozen |
| `serviceCode`    | Frozen |
| `category`       | Frozen |
| `approvalStatus` | Frozen |
| `status`         | Frozen |
| `page`           | Frozen |
| `size`           | Frozen |
| `sortBy`         | Frozen |
| `sortDirection`  | Frozen |

### Frozen Defaults

| Field            | Frozen Default |
| ---------------- | -------------- |
| `approvalStatus` | `APPROVED`     |
| `status`         | `ACTIVE`       |
| `page`           | `0`            |
| `size`           | `20`           |
| `sortBy`         | `serviceName`  |
| `sortDirection`  | `asc`          |

Request DTO freeze status: FROZEN.

---

## 4. Response DTO Freeze

Frozen response DTO:

`BillingServiceVersionLookupDto`

| Field              | Status |
| ------------------ | ------ |
| `serviceVersionId` | Frozen |
| `serviceId`        | Frozen |
| `serviceName`      | Frozen |
| `serviceCode`      | Frozen |
| `category`         | Frozen |
| `price`            | Frozen |
| `unit`             | Frozen |
| `approvalStatus`   | Frozen |
| `status`           | Frozen |
| `versionNumber`    | Frozen |
| `effectiveFrom`    | Frozen |
| `effectiveTo`      | Frozen |

### Frozen Exclusions

The following fields must remain excluded from the Sprint 3B lookup DTO:

| Excluded Field     | Freeze Reason                                   |
| ------------------ | ----------------------------------------------- |
| Department         | Not available in current `BillingService` model |
| Pricing internals  | Backend pricing authority remains internal      |
| Discount internals | Out of Sprint 3B scope                          |
| Tax internals      | Out of Sprint 3B scope                          |
| Audit fields       | Not required for operator service selection     |
| Deleted state      | Endpoint must filter deleted services out       |

Response DTO freeze status: FROZEN.

---

## 5. Pagination Freeze

Frozen pagination response contract:

`PaginatedBillingServiceVersionsDto`

| Field           | Status |
| --------------- | ------ |
| `content`       | Frozen |
| `page`          | Frozen |
| `size`          | Frozen |
| `totalElements` | Frozen |
| `totalPages`    | Frozen |

Page size maximum: `100`

Frontend full catalog loading is not approved.

Pagination freeze status: FROZEN.

---

## 6. Sorting Freeze

### Frozen Supported Sort Fields

| Sort Field      | Status |
| --------------- | ------ |
| `serviceName`   | Frozen |
| `serviceCode`   | Frozen |
| `category`      | Frozen |
| `price`         | Frozen |
| `effectiveFrom` | Frozen |

### Frozen Default Sort

| Field         | Direction |
| ------------- | --------- |
| `serviceName` | `asc`     |

Sorting must be backend-driven.

Sorting freeze status: FROZEN.

---

## 7. Filtering Freeze

### Frozen Supported Filters

| Filter           | Status |
| ---------------- | ------ |
| `search`         | Frozen |
| `serviceName`    | Frozen |
| `serviceCode`    | Frozen |
| `category`       | Frozen |
| `approvalStatus` | Frozen |
| `status`         | Frozen |

### Frozen Required Base Filters

The endpoint must always enforce:

| Required Filter  | Frozen Behavior                                   |
| ---------------- | ------------------------------------------------- |
| `hospitalId`     | Derived from authenticated tenant context         |
| `status`         | Default `ACTIVE`                                  |
| `approvalStatus` | Default `APPROVED`                                |
| `deletedAt`      | Service records with `deletedAt != null` excluded |

### Frozen Excluded Filters

| Filter                       | Status   |
| ---------------------------- | -------- |
| Department                   | Excluded |
| Tax                          | Excluded |
| Discount                     | Excluded |
| Pricing rule                 | Excluded |
| Insurance/package attributes | Excluded |

Filtering freeze status: FROZEN.

---

## 8. Permission Freeze

Frozen permission:

`billing.service-version.search`

This is the approved permission name for the Sprint 3B backend lookup contract.

| Permission Area   | Frozen Decision                                                |
| ----------------- | -------------------------------------------------------------- |
| Permission naming | `billing.service-version.search`                               |
| Permission scope  | Search-only lookup                                             |
| RBAC model        | Existing RBAC model preserved                                  |
| Role assignment   | Additive assignment through existing role-permission mechanism |

Permission freeze status: FROZEN.

---

## 9. Security Freeze

| Security Control                       | Frozen Decision                           |
| -------------------------------------- | ----------------------------------------- |
| Authentication                         | Required                                  |
| Tenant isolation                       | Required                                  |
| Hospital scope                         | Derived from authenticated tenant context |
| RBAC                                   | `billing.service-version.search` required |
| Audit logging                          | Required                                  |
| Backend pricing authority              | Preserved                                 |
| Soft-delete exclusion                  | Required                                  |
| PHI exposure                           | None                                      |
| Internal pricing/tax/discount exposure | Excluded                                  |
| Client-side authority                  | Not allowed                               |

Security freeze status: FROZEN.

---

## 10. Architecture Preservation Matrix

| Architecture Object                     | Freeze Validation |
| --------------------------------------- | ----------------- |
| Billing module                          | Preserved         |
| BillingService model                    | Preserved         |
| BillingServiceVersion model             | Preserved         |
| Prisma schema                           | Preserved         |
| Database schema                         | Preserved         |
| Charge Sheet APIs                       | Preserved         |
| Charge Sheet DTO                        | Preserved         |
| Billing lifecycle                       | Preserved         |
| Pricing engine                          | Preserved         |
| Tax engine                              | Preserved         |
| Discount engine                         | Preserved         |
| Existing validation rules               | Preserved         |
| Existing response wrapper               | Preserved         |
| Existing API prefix/versioning strategy | Preserved         |

Architecture preservation status: FROZEN AND COMPLIANT.

---

## 11. Frontend Contract Freeze

Sprint 3B frontend must consume only the frozen lookup contract:

`POST /billing/service-versions/search`

Frontend obligations:

| Obligation                                   | Freeze Decision |
| -------------------------------------------- | --------------- |
| Use frozen lookup endpoint only              | Required        |
| Store selected `serviceVersionId` internally | Required        |
| Submit unchanged Charge Sheet DTO            | Required        |
| Display business-facing service information  | Required        |
| No mock service data                         | Required        |
| No hardcoded services                        | Required        |
| No manual Service Version UUID entry         | Required        |
| No alternative payloads                      | Required        |
| No client-side full catalog filtering        | Required        |

Frontend implementation remains unauthorized until backend implementation and governance review complete.

Frontend contract freeze status: FROZEN.

---

## 12. Governance Validation

| Governance Check                 | Result |
| -------------------------------- | ------ |
| Architectural blockers resolved  | PASS   |
| DTO blockers resolved            | PASS   |
| API blockers resolved            | PASS   |
| Security blockers resolved       | PASS   |
| Endpoint route frozen            | PASS   |
| Request DTO frozen               | PASS   |
| Response DTO frozen              | PASS   |
| Pagination contract frozen       | PASS   |
| Sorting contract frozen          | PASS   |
| Filtering contract frozen        | PASS   |
| Permission frozen                | PASS   |
| No existing API redesign         | PASS   |
| No Charge Sheet DTO redesign     | PASS   |
| No database redesign             | PASS   |
| No Prisma model change           | PASS   |
| No pricing/tax/discount redesign | PASS   |

Governance validation result: PASS.

The backend implementation may begin using only this frozen contract.

---

## 13. Final Recommendation

Final Decision: 🟢 Backend Contract Officially Frozen

The Sprint 3B Backend Lookup Contract is stable, complete, aligned, and approved for backend implementation.

Authorized next governance activity:

`SPRINT_3B_BACKEND_CONTRACT_IMPLEMENTATION_v1.0`

Frontend implementation is not authorized. Backend implementation must complete and pass governance review before frontend Sprint 3B resumes.
