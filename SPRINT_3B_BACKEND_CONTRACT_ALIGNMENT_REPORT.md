# SPRINT_3B_BACKEND_CONTRACT_ALIGNMENT_REPORT

Project: Hospital Management System (HMS)  
Module: Billing  
Sprint: Sprint 3B  
Activity: Backend Contract Alignment Review  
Status: Backend Contract Aligned With Minor Recommendations

---

## 1. Executive Summary

Sprint 3B Backend Contract Review identified that the current backend does not expose a public Billing Service Version lookup endpoint. Sprint 3B Backend Contract Planning defined the minimum additive lookup contract required to support Billing Service Search without changing Charge Sheet APIs, DTOs, lifecycle, pricing, tax, discount, Prisma models, or database schema.

The planned backend contract is architecturally aligned with the existing HMS backend. It fits inside the Billing module, follows existing route/DTO/validator/controller/service/repository conventions, preserves the existing response wrapper, keeps hospital scoping through tenant context, and enables the Sprint 3B frontend workflow while preserving the existing `items[].serviceVersionId` Charge Sheet payload.

Final Decision: 🟡 Backend Contract Aligned With Minor Recommendations

Authorized next governance activity: `SPRINT_3B_BACKEND_CONTRACT_FREEZE_v1.0`

Implementation is not authorized.

---

## 2. Architecture Alignment Assessment

| Alignment Area                               | Result  | Assessment                                                                                                   |
| -------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| Existing Billing module fit                  | Aligned | The planned lookup belongs in Billing because it serves Charge Sheet item selection                          |
| Controller -> service -> repository layering | Aligned | The endpoint can follow the same billing module layering used by Charge Sheets and PFAs                      |
| No new architectural pattern                 | Aligned | Planned contract uses existing Express routes, Zod validation, service orchestration, repository persistence |
| Module boundaries                            | Aligned | Lookup reads BillingServiceVersion/BillingService data only for Billing workflow support                     |
| Existing enterprise conventions              | Aligned | Uses authenticated, tenant-scoped, RBAC-protected route with audit logging                                   |
| Additive behavior                            | Aligned | Introduces a new lookup contract without modifying existing APIs                                             |

Architecture alignment result: PASS.

---

## 3. Endpoint Alignment Review

| Endpoint Item     | Planned Contract                   | Alignment Result                                                          |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------- |
| Route             | `/billing/service-versions/search` | Aligned with existing `/billing/<resource>/search` convention             |
| HTTP Method       | `POST`                             | Aligned with existing backend search endpoints using request body filters |
| Authentication    | Required                           | Aligned with existing billing route middleware                            |
| Tenant Middleware | Required                           | Aligned with existing billing route middleware                            |
| Hospital Scope    | Context-derived                    | Aligned with existing Billing module hospital isolation                   |
| Permission        | `billing.service-version.search`   | Aligned with `billing.<domain>.<action>` convention                       |
| Response Wrapper  | `{ success, message, data }`       | Aligned with `sendSuccess` convention                                     |
| API versioning    | Existing API prefix strategy       | Aligned; no new versioning model introduced                               |
| Additive only     | Yes                                | Aligned; no breaking changes                                              |

Endpoint alignment result: PASS.

Minor recommendation: freeze the exact route name and permission string before implementation so frontend/backend naming cannot drift.

---

## 4. DTO Alignment Review

| DTO Area                  | Result       | Assessment                                                                                        |
| ------------------------- | ------------ | ------------------------------------------------------------------------------------------------- |
| Existing Charge Sheet DTO | Preserved    | `items[].serviceVersionId` remains unchanged                                                      |
| New lookup DTO isolation  | Aligned      | `SearchBillingServiceVersionsDto` and `BillingServiceVersionLookupDto` are standalone lookup DTOs |
| Existing DTO modification | None planned | No existing DTO changes required                                                                  |
| Breaking response changes | None planned | Existing responses remain untouched                                                               |
| Pagination DTO            | Aligned      | Follows existing `content`, `page`, `size`, `totalElements`, `totalPages` style                   |
| Domain field mapping      | Aligned      | Fields map to existing BillingService/BillingServiceVersion model fields                          |

DTO alignment result: PASS.

---

## 5. Security Alignment Review

| Security Area                 | Planned Control                                                                        | Alignment Result            |
| ----------------------------- | -------------------------------------------------------------------------------------- | --------------------------- |
| Authentication                | Existing `authMiddleware`                                                              | Aligned                     |
| Tenant isolation              | Existing `tenantMiddleware`                                                            | Aligned                     |
| Hospital scoping              | Derived from context, not request body                                                 | Aligned                     |
| RBAC                          | `requirePermission(...)`                                                               | Aligned                     |
| Permission model              | Additive lookup permission                                                             | Aligned with recommendation |
| Audit logging                 | `auditMiddleware("billing.service_version.search.request", "billing_service_version")` | Aligned                     |
| Backend authority             | Price displayed informationally; Charge Sheet service recalculates                     | Aligned                     |
| PHI exposure                  | None                                                                                   | Aligned                     |
| Soft-delete handling          | Exclude deleted service masters                                                        | Aligned                     |
| Unauthorized catalog exposure | Default active/approved filters                                                        | Aligned                     |

Security alignment result: PASS.

---

## 6. Permission Alignment Review

| Permission Item                                  | Planned Decision                 | Alignment Result                                |
| ------------------------------------------------ | -------------------------------- | ----------------------------------------------- |
| Permission string                                | `billing.service-version.search` | Aligned with existing billing naming convention |
| Scope                                            | Search-only lookup               | Minimal                                         |
| Existing RBAC model                              | Preserved                        | No RBAC redesign required                       |
| Existing roles                                   | Can adopt additively             | No role model change required                   |
| Alternative reuse of `billing.charge-sheet.read` | Not preferred                    | Less precise than dedicated lookup permission   |

Permission alignment result: PASS with minor recommendation.

Minor recommendation: during contract freeze, explicitly classify `billing.service-version.search` as an additive permission required for Billing operators who create or update Charge Sheets.

---

## 7. Performance Alignment Review

| Performance Area                 | Planned Control                                         | Alignment Result |
| -------------------------------- | ------------------------------------------------------- | ---------------- |
| Backend pagination               | Required                                                | Aligned          |
| Page size cap                    | Max `100`                                               | Aligned          |
| Backend filtering                | Required                                                | Aligned          |
| Backend sorting                  | Required                                                | Aligned          |
| Client-side full catalog loading | Prohibited                                              | Aligned          |
| N+1 requests                     | Avoided by returning required display fields in one DTO | Aligned          |
| Default ordering                 | `serviceName asc`                                       | Aligned          |

Performance alignment result: PASS.

---

## 8. Data Exposure Review

| Field                           | Include/Exclude | Alignment Assessment                                 |
| ------------------------------- | --------------- | ---------------------------------------------------- |
| `serviceVersionId`              | Include         | Required for internal Charge Sheet DTO compatibility |
| `serviceId`                     | Include         | Useful reference, not primary operator display       |
| `serviceName`                   | Include         | Required operator display                            |
| `serviceCode`                   | Include         | Required business confirmation                       |
| `category`                      | Include         | Existing model field, useful for selection           |
| `price`                         | Include         | Useful display; backend remains authoritative        |
| `unit`                          | Include         | Useful quantity context                              |
| `approvalStatus`                | Include         | Confirms approved service version                    |
| `status`                        | Include         | Confirms active service master                       |
| `versionNumber`                 | Include         | Distinguishes versions                               |
| `effectiveFrom` / `effectiveTo` | Include         | Version validity context                             |
| Department                      | Exclude         | Not available in current BillingService model        |
| Pricing rule internals          | Exclude         | Not required for selection                           |
| Discount rule internals         | Exclude         | Out of Sprint 3B scope                               |
| Tax internals                   | Exclude         | Out of Sprint 3B scope                               |
| Audit fields                    | Exclude         | Not needed for operator lookup                       |
| Deleted state                   | Exclude         | Endpoint should filter deleted services out          |

Data exposure result: PASS.

The planned DTO exposes the minimum required fields for service selection and excludes unrelated internal implementation details.

---

## 9. Charge Sheet Compatibility Assessment

| Workflow Step                             | Compatibility Result                                      |
| ----------------------------------------- | --------------------------------------------------------- |
| Search Billing Service Version            | Enabled by planned endpoint                               |
| Select result row                         | Enabled by lookup DTO                                     |
| Store `serviceVersionId` internally       | Compatible with existing form state                       |
| Display service business summary          | Enabled by lookup DTO fields                              |
| Submit Charge Sheet create DTO            | Existing `items[].serviceVersionId` preserved             |
| Submit Charge Sheet update DTO            | Existing `items[].serviceVersionId` preserved             |
| Backend validates approved active version | Existing Charge Sheet service behavior preserved          |
| Backend calculates amount                 | Existing pricing authority preserved                      |
| Backend snapshots service                 | Existing Charge Sheet service snapshot behavior preserved |

Charge Sheet compatibility result: PASS.

---

## 10. Architecture Preservation Matrix

| Architecture Object                     | Preservation Status |
| --------------------------------------- | ------------------- |
| Billing module                          | Preserved           |
| BillingService model                    | Preserved           |
| BillingServiceVersion model             | Preserved           |
| Prisma schema                           | Preserved           |
| Database schema                         | Preserved           |
| Charge Sheet APIs                       | Preserved           |
| Charge Sheet DTO                        | Preserved           |
| Billing lifecycle                       | Preserved           |
| Pricing engine                          | Preserved           |
| Tax engine                              | Preserved           |
| Discount engine                         | Preserved           |
| Existing validation rules               | Preserved           |
| Existing response wrapper               | Preserved           |
| Existing API prefix/versioning strategy | Preserved           |

Architecture preservation result: PASS.

---

## 11. Enterprise Standards Compliance

| Enterprise Standard   | Alignment Result | Notes                                                                      |
| --------------------- | ---------------- | -------------------------------------------------------------------------- |
| Endpoint naming       | PASS             | `/billing/service-versions/search` follows billing resource search pattern |
| DTO naming            | PASS             | Lookup DTOs are specific and isolated                                      |
| Request validation    | PASS             | Zod validation can follow existing route validator pattern                 |
| Response wrapper      | PASS             | Existing `sendSuccess` wrapper planned                                     |
| Pagination            | PASS             | Existing content/page/size/total pattern planned                           |
| Error handling        | PASS             | Existing error middleware can be reused                                    |
| OpenAPI documentation | PASS             | Endpoint can be documented additively                                      |
| Logging               | PASS             | Existing access logging remains applicable                                 |
| Audit events          | PASS             | Planned audit event follows billing audit naming                           |
| RBAC                  | PASS             | Existing `requirePermission` pattern applies                               |

Enterprise standards compliance result: PASS.

---

## 12. Governance Risk Assessment

| Risk Type                  | Severity | Assessment                                                                                                  |
| -------------------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| Architecture Risk          | Low      | Contract is additive and fits existing Billing module patterns                                              |
| Security Risk              | Low      | Authentication, tenant middleware, RBAC, hospital scoping, and audit are planned                            |
| Performance Risk           | Low      | Backend pagination/filtering/sorting are required                                                           |
| Maintainability Risk       | Low      | DTOs are isolated and Charge Sheet APIs remain untouched                                                    |
| Future Extensibility Risk  | Medium   | Future catalog complexity may require additional endpoints, but Sprint 3B contract is intentionally minimal |
| Permission Governance Risk | Medium   | New permission must be frozen and assigned through governance before use                                    |
| Data Exposure Risk         | Low      | Response excludes pricing/tax/discount internals and PHI                                                    |

Overall governance risk: Low, with minor permission-freeze recommendation.

---

## 13. Implementation Readiness Assessment

| Readiness Area                    | Result           | Notes                                                         |
| --------------------------------- | ---------------- | ------------------------------------------------------------- |
| Architecturally complete          | Ready for freeze | Lookup contract is sufficiently specified                     |
| Security compliant                | Ready for freeze | Uses existing security model                                  |
| Performance compliant             | Ready for freeze | Requires backend-driven pagination/filtering/sorting          |
| Governance compliant              | Ready for freeze | Additive contract, no redesign                                |
| Implementation-ready after freeze | Yes              | Implementation may proceed only after backend contract freeze |

Implementation readiness result: Ready after contract freeze.

Implementation is not authorized by this alignment report.

---

## 14. Final Recommendation

Final Decision: 🟡 Backend Contract Aligned With Minor Recommendations

The planned Sprint 3B backend lookup contract is aligned with existing HMS architecture and enterprise standards. It introduces only additive functionality required to support Billing Service Search and preserves existing Billing module architecture, Charge Sheet APIs, DTOs, lifecycle, pricing authority, tax/discount engines, Prisma schema, and database schema.

Minor recommendations before freeze:

1. Freeze the exact endpoint route as `/billing/service-versions/search`.
2. Freeze the permission string as `billing.service-version.search`.
3. Freeze Department as explicitly excluded from Sprint 3B response because it is not present in the current `BillingService` model.

Authorized next governance activity:

`SPRINT_3B_BACKEND_CONTRACT_FREEZE_v1.0`

Implementation is not authorized. The backend contract must be frozen before implementation begins.
