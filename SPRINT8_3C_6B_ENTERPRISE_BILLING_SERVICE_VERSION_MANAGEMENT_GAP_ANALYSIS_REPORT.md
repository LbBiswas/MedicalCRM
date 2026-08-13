# SPRINT8_3C_6B Enterprise Billing Service Version Management Gap Analysis Report

## 1. Executive Summary

Read-only gap analysis completed for Billing Service and Billing Service Version management.

Finding: the current system has database models and a search-only backend/frontend lookup surface for approved active Billing Service Versions, but it does not provide an operational business-user workflow to create, edit, approve, activate, deactivate, or version Billing Services and Billing Service Versions.

Final decision: 🟡 MATERIAL GAP IDENTIFIED – GOVERNED IMPLEMENTATION REQUIRED

## 2. Objective

Answer where Billing Services and Billing Service Versions come from, who manages them, where price is entered/changed/approved/activated, which UI/API/RBAC/audit supports the workflow, and whether a real user can complete the workflow today.

## 3. Governance References

Reviewed:

- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`
- `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md`
- `SPRINT8_3C_0B_RADIOLOGY_BILLING_MAPPING_OPEN_DECISION_CLOSURE.md`
- `SPRINT8_3C_1_RADIOLOGY_BILLING_MAPPING_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3C_2_RADIOLOGY_BILLING_MAPPING_RESOLUTION_REPORT.md`
- `SPRINT8_3C_3_RADIOLOGY_SERVICE_CHARGE_UI_REPORT.md`
- `SPRINT8_3C_3B_RADIOLOGY_BILLING_MAPPING_CERTIFICATION_FIXTURE_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3C_3A_RADIOLOGY_SERVICE_CHARGE_BROWSER_QA_CERTIFICATION_RERUN_REPORT.md`
- `SPRINT8_3C_4_RADIOLOGY_CHARGE_ADAPTER_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3C_4A_RADIOLOGY_CHARGE_ADAPTER_ENTERPRISE_CERTIFICATION_REPORT.md`
- `SPRINT8_3C_5_RADIOLOGY_CHARGE_ADAPTER_HARDENING_AND_QA_AUTOMATION_REPORT.md`
- `SPRINT8_3C_5A_RADIOLOGY_CHARGE_ADAPTER_FINAL_RE_CERTIFICATION_REPORT.md`
- `SPRINT8_3C_6_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_UI_AND_LIFECYCLE_REPORT.md`
- Current repository implementation.

## 4. Current Billing Architecture

Current implemented flow:

`BillingServiceVersion` lookup → Radiology Billing Mapping → Radiology Order read-only charge preview → `RESULT_APPROVED` → Radiology Charge Adapter → Charge Intake → Charge Sheet / Patient Charge.

The implemented Billing Catalog capability is currently lookup-centric, not management-centric.

## 5. Billing Service Model

Prisma model: `BillingService`

Table: `billing_services`

Fields found:

- `id` UUID primary key
- `hospitalId`
- `serviceCode`
- `serviceName`
- `category`
- `status` as `BillingCatalogStatus`
- `createdBy`
- `updatedBy`
- `deletedAt`
- `createdAt`
- `updatedAt`
- `version`

Constraints/indexes:

- Unique: `[hospitalId, serviceCode]`
- Index: `[hospitalId, serviceName]`
- Index: `[hospitalId, category, status]`
- Index: `[deletedAt]`

Operational create/edit API: NOT IMPLEMENTED.

## 6. Billing Service Version Model

Prisma model: `BillingServiceVersion`

Table: `billing_service_versions`

Fields found:

- `id` UUID primary key
- `serviceId`
- `versionNumber`
- `effectiveFrom`
- `effectiveTo`
- `price`
- `unit`
- `approvalStatus` as `BillingApprovalStatus`
- `pricingRuleId`
- `discountRuleId`
- `taxId`
- `createdBy`
- `updatedBy`
- `createdAt`
- `updatedAt`
- `version`

Fields not present:

- Business identifier separate from `serviceCode + versionNumber`: NOT PRESENT
- `currency`: NOT PRESENT
- `approvedAt`: NOT PRESENT
- `approvedBy`: NOT PRESENT
- `activatedAt`: NOT PRESENT
- `activatedBy`: NOT PRESENT
- `hospitalId` directly on version: NOT PRESENT; inherited through `BillingService`.

## 7. Billing Configuration Model

Prisma model: `BillingConfiguration`

Table: `billing_configurations`

Purpose: JSON-backed configuration holder used by Radiology mapping under configuration code `RADIOLOGY_SERVICE_MAPPING`.

Fields include:

- `hospitalId`
- `configurationCode`
- `configurationCategory`
- `configurationValue`
- `status`
- `effectiveFrom`
- `effectiveTo`
- audit/version fields

## 8. Backend API Inventory

| Capability                                  | API                                                        | Service                                            | Repository                                      | RBAC                             | Status    |
| ------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------- | -------------------------------- | --------- |
| Billing Service Version Search              | `POST /billing/service-versions/search`                    | `BillingServiceVersionsService.search`             | `PrismaBillingServiceVersionsRepository.search` | `billing.service-version.search` | AVAILABLE |
| Billing Service Create                      | Not found                                                  | Not found                                          | Not found                                       | Not found                        | MISSING   |
| Billing Service Edit                        | Not found                                                  | Not found                                          | Not found                                       | Not found                        | MISSING   |
| Billing Service Version Create              | Not found                                                  | Not found                                          | Not found                                       | Not found                        | MISSING   |
| Billing Service Version Edit                | Not found                                                  | Not found                                          | Not found                                       | Not found                        | MISSING   |
| Billing Service Version Approve             | Not found                                                  | Not found                                          | Not found                                       | Not found                        | MISSING   |
| Billing Service Version Activate/Deactivate | Not found                                                  | Not found                                          | Not found                                       | Not found                        | MISSING   |
| Radiology Mapping Save                      | `PUT /radiology/services/:id/billing-mapping`              | `RadiologyBillingMappingService.upsertMapping`     | `RadiologyBillingMappingRepository`             | `masters.update`                 | AVAILABLE |
| Radiology Mapping Deactivate                | `PATCH /radiology/services/:id/billing-mapping/deactivate` | `RadiologyBillingMappingService.deactivateMapping` | `RadiologyBillingMappingRepository`             | `masters.update`                 | AVAILABLE |

## 9. Frontend UI Inventory

| Feature                               | Route                                                  | Component                                        | API                                     | Create       | Edit         | Approve | Activate                              |
| ------------------------------------- | ------------------------------------------------------ | ------------------------------------------------ | --------------------------------------- | ------------ | ------------ | ------- | ------------------------------------- |
| Billing Service Version Lookup        | Used inside dialogs, no standalone catalog route found | `BillingServiceSearchDialog`                     | `/billing/service-versions/search`      | No           | No           | No      | No                                    |
| Charge Sheet service selection        | Charge Sheet form                                      | `ChargeSheetForm` + `BillingServiceSearchDialog` | `/billing/service-versions/search`      | No           | No           | No      | No                                    |
| Radiology billing mapping             | `/radiology/services/RSV...`                           | `RadiologyBillingMappingPanel`                   | Radiology mapping APIs + version search | Mapping only | Mapping only | No      | Existing ACTIVE/INACTIVE mapping only |
| Billing Service Management UI         | Not found                                              | Not found                                        | Not found                               | No           | No           | No      | No                                    |
| Billing Service Version Management UI | Not found                                              | Not found                                        | Not found                               | No           | No           | No      | No                                    |

## 10. Database Inventory

Database capability exists for core storage:

- `billing_services`
- `billing_service_versions`
- `billing_configurations`
- `patient_charges`
- `charge_sheets`

Database constraints support service-code uniqueness and version-number uniqueness per service. Database does not by itself provide approval workflow, operational ownership, overlap prevention, or user workflow.

## 11. RBAC Inventory

Found permissions:

- `billing.service-version.search`: used by `/billing/service-versions/search` and Radiology mapping read.
- `masters.update`: used by Radiology billing mapping save/deactivate.

Not found:

- Billing service create permission.
- Billing service update permission.
- Billing service version create permission.
- Billing service version approve permission.
- Billing service version activate/deactivate permission.
- Separate Catalog Manager vs Finance Approver permission split.

## 12. Audit Inventory

Found:

- `billing.service_version.search.request` via route audit middleware.
- `radiology.billing_mapping.upsert` via Radiology mapping service.
- `radiology.billing_mapping.deactivate` via Radiology mapping service.

Not found:

- Billing Service created/updated/deactivated audit event.
- Billing Service Version created/updated/approved/activated/deactivated audit event.
- Price-change before/after audit.

## 13. Billing Service Creation Analysis

Backend: NOT IMPLEMENTED.

No route/controller/service/repository method for creating `BillingService` was found outside seed/fixture setup.

Frontend: NOT FOUND.

No route/page/form/dialog/mutation for creating Billing Service was found.

Answer: today Billing Services are created by seed/fixture/direct database logic, not by a business-user workflow.

## 14. Billing Service Version Creation Analysis

Backend: NOT IMPLEMENTED.

No POST/create route, controller method, service method, repository method, DTO, validator, RBAC permission, or audit event was found for creating Billing Service Versions.

Frontend: NOT FOUND.

The UI can search approved active versions but cannot create them.

Answer: a real business user cannot create Billing Service Version today.

## 15. Price Entry Analysis

Actual current price entry path:

`Seed / fixture code` → `prisma.billingServiceVersion.upsert` → `billing_service_versions.price`

Known example:

- `RAD-QA-FIXTURE`
- `v1`
- `2500.00`
- Created in `backend/prisma/seed.ts` using `RADIOLOGY_BILLING_CERTIFICATION_FIXTURE`.

Business-user price entry UI/API: NOT FOUND.

## 16. Price Editing Analysis

Current seed can update existing fixture price through `upsert`.

Operational business-user API/UI for price editing: NOT FOUND.

Historical immutability enforcement for edits: NOT FOUND as operational API because no edit API exists.

## 17. Version Approval Analysis

Prisma supports `approvalStatus`.

Backend search and Radiology mapping require approved versions:

- `BillingServiceVersionsService.search` forces `approvalStatus: APPROVED`.
- Radiology mapping `requireValidBillingServiceVersion` requires `BillingApprovalStatus.APPROVED`.

Approval API/UI: NOT FOUND.

Answer: a real user cannot approve a Billing Service Version today.

## 18. Version Activation Analysis

Eligibility is derived from:

- Parent `BillingService.status === ACTIVE`
- `BillingServiceVersion.approvalStatus === APPROVED`
- Effective date range valid for `asOf`
- Not deleted through parent service.

Activation API/UI for Billing Service Version: NOT FOUND.

Activation is currently data-state driven, not workflow driven.

## 19. Effective Date Analysis

Database supports:

- `BillingServiceVersion.effectiveFrom`
- `BillingServiceVersion.effectiveTo`

Search supports sorting by `effectiveFrom`.

Radiology mapping supports effective dates for mapping validity.

Business-user UI/API to create/edit version effective dates: NOT FOUND.

## 20. Version Overlap Analysis

Database unique constraint is `[serviceId, versionNumber]`.

No database exclusion constraint or backend validation was found preventing overlapping effective date ranges between versions.

Resolver/search does not implement overlap prevention. Search lists matching approved active versions. Radiology mapping points to an explicit version rather than selecting latest.

Overlap protection: MISSING.

## 21. Search Flow Analysis

Current search flow:

`RadiologyBillingMappingPanel` → `BillingServiceSearchDialog` → `useBillingServiceVersions` → `searchBillingServiceVersions` → `POST /billing/service-versions/search` → `BillingServiceVersionsController.search` → `BillingServiceVersionsService.search` → `PrismaBillingServiceVersionsRepository.search` → `billingServiceVersion.findMany`

Backend filters forced by service:

- `approvalStatus = APPROVED`
- parent `BillingService.status = ACTIVE`
- parent hospital scope
- parent `deletedAt = null`

Returned fields:

- `serviceVersionId`
- `serviceId`
- `serviceName`
- `serviceCode`
- `category`
- `price`
- `unit`
- `approvalStatus`
- `status`
- `versionNumber`
- `effectiveFrom`
- `effectiveTo`

## 22. "Search Billing Service" Terminology Analysis

The UI title says `Search Billing Service`.

Actual object searched: Billing Service Versions joined to Billing Service metadata.

Assessment: terminology mismatch.

Recommended wording: `Search Billing Service Version` or `Select Approved Billing Service Version`.

## 23. Seed/Fixture Analysis

`RAD-QA-FIXTURE v1` is created in:

- `backend/src/modules/radiology/radiology-billing-certification-fixture.ts`
- `backend/prisma/seed.ts`

It is production-like as data shape, but not production-like as workflow because it bypasses operational create/approve/activate UI and API.

Normal users cannot create equivalent data today through the application.

## 24. Radiology Workflow Analysis

Current Radiology admin workflow:

| Step                      | Status    | Notes                                                       |
| ------------------------- | --------- | ----------------------------------------------------------- |
| Create Radiology Service  | AVAILABLE | Radiology clinical master UI/API exists                     |
| Configure Billing Mapping | AVAILABLE | Can select existing approved active version                 |
| Choose Billing Version    | AVAILABLE | Lookup only                                                 |
| Set price                 | MISSING   | Price comes from existing version                           |
| Activate                  | PARTIAL   | Mapping can be ACTIVE, version activation is not manageable |
| Create Radiology Order    | AVAILABLE | Uses resolved charge                                        |

Workflow stops when no approved Billing Service Version already exists.

## 25. Business Workflow Analysis

| Step                                            | Status                                         |
| ----------------------------------------------- | ---------------------------------------------- |
| Billing Catalog Manager creates Billing Service | MISSING                                        |
| Creates Billing Service Version                 | MISSING                                        |
| Enters Price                                    | MISSING                                        |
| Sets Currency                                   | MISSING; currency field not present on version |
| Sets Effective Date                             | MISSING operationally; DB supports dates       |
| Submits                                         | MISSING                                        |
| Finance Approval                                | MISSING                                        |
| Activates                                       | MISSING                                        |
| Radiology Mapping                               | AVAILABLE if version already exists            |
| Radiology Order shows Service Charge            | AVAILABLE if mapping resolves                  |

Operationally available complete workflow: NO.

## 26. Reuse Analysis

| Asset                              | Classification | Reason                                          |
| ---------------------------------- | -------------- | ----------------------------------------------- |
| `BillingServiceSearchDialog`       | REUSE          | Good lookup component                           |
| `BillingServiceSearchForm`         | REUSE          | Existing search/filter form                     |
| `BillingServiceResultsTable`       | EXTEND         | Labels should clarify version search            |
| `BillingServicePagination`         | REUSE          | Generic pagination                              |
| `SelectedServiceSummary`           | REUSE          | Suitable selection summary                      |
| Billing Service Version search API | REUSE          | Good lookup endpoint                            |
| Billing Service Version model      | REUSE          | Core storage exists                             |
| Billing Configuration model        | REUSE          | Mapping storage exists                          |
| Existing RBAC                      | EXTEND         | Search exists; management permissions missing   |
| Existing audit                     | EXTEND         | Audit repository exists; catalog events missing |

## 27. Duplication Risk

Creating a Radiology-specific Billing Service Management UI would duplicate Billing Core and violate ownership boundaries.

Recommended direction:

`Billing Catalog Management` → `Billing Service` → `Billing Service Version` → `Radiology Billing Mapping`

Avoid:

`Radiology` → own price engine.

## 28. Gap Matrix

| Gap ID  | Capability                   | Backend                        | Frontend      | DB                          | RBAC    | Audit   | Business Impact                      | Severity             | Recommendation                              |
| ------- | ---------------------------- | ------------------------------ | ------------- | --------------------------- | ------- | ------- | ------------------------------------ | -------------------- | ------------------------------------------- |
| GAP-001 | Billing Service CRUD         | Missing                        | Missing       | Present                     | Missing | Missing | Cannot create catalog services       | P1                   | Implement Billing Catalog Management        |
| GAP-002 | Billing Service Version CRUD | Missing                        | Missing       | Present                     | Missing | Missing | Cannot create prices/versions        | P1                   | Implement Version Management                |
| GAP-003 | Price Entry                  | Missing                        | Missing       | Present                     | Missing | Missing | Users cannot set service charge      | P1                   | Add governed price entry via version create |
| GAP-004 | Version Approval             | Missing                        | Missing       | Status field present        | Missing | Missing | No Finance approval workflow         | P1                   | Add approval lifecycle                      |
| GAP-005 | Version Activation           | Missing                        | Missing       | Partial through status/date | Missing | Missing | Active eligibility is data-only      | P1                   | Add activation/deactivation workflow        |
| GAP-006 | Version History              | Missing API                    | Missing       | Present                     | Missing | Missing | Poor auditability/usability          | P2                   | Add history view                            |
| GAP-007 | Price Immutability           | Not enforceable via absent API | Missing       | Partial                     | Missing | Missing | Future edit API could mutate history | P1                   | Enforce new-version-only changes            |
| GAP-008 | Effective Date Management    | Missing for versions           | Missing       | Present                     | Missing | Missing | Cannot schedule price changes        | P1                   | Add date management                         |
| GAP-009 | Overlap Protection           | Missing                        | Missing       | Missing                     | Missing | Missing | Conflicting prices possible          | P1                   | Add overlap validation                      |
| GAP-010 | Catalog Admin UI             | Missing                        | Missing       | Present                     | Missing | Missing | No operational catalog workflow      | P1                   | Implement UI                                |
| GAP-011 | Finance Approval UI          | Missing                        | Missing       | Partial status              | Missing | Missing | No separation of duties              | P1                   | Implement approver workflow                 |
| GAP-012 | Audit                        | Missing catalog events         | N/A           | AuditLog present            | N/A     | Missing | Price changes not auditable          | P1                   | Add before/after audit                      |
| GAP-013 | RBAC                         | Missing management permissions | Missing gates | N/A                         | Partial | N/A     | No role separation                   | P1                   | Add catalog permissions                     |
| GAP-014 | Hospital Isolation           | Search scoped                  | N/A           | Hospital scope via service  | N/A     | N/A     | Lookup safe; management untested     | NOT A GAP for search | Preserve in future CRUD                     |
| GAP-015 | Business Identifier Routing  | No management routes           | No routes     | Service code present        | N/A     | N/A     | Future UI must avoid UUIDs           | P2                   | Use serviceCode + vN identifiers            |

## 29. Security Findings

- Search endpoint is authenticated, tenant-scoped, and permission-protected.
- Management permissions are missing because management endpoints are missing.
- Catalog Manager / Finance Approver separation is not implemented.
- Future implementation must prevent cross-hospital catalog access.

## 30. Financial Risk Findings

Material risk exists because production users cannot govern prices through the application.

Current price records can exist through seed/fixture/direct DB paths, but those paths do not establish operational approval, audit, or separation of duties.

## 31. Current State

Current state:

- Database storage exists.
- Search API exists.
- Search UI exists.
- Radiology mapping can consume an existing approved active version.
- Fixture data supplies `RAD-QA-FIXTURE v1`.
- Business-user catalog management is missing.

## 32. Target State

Target state:

Billing Catalog Management module owned by Billing:

1. Create Billing Service.
2. Create Billing Service Version.
3. Enter price/unit/currency if supported.
4. Set effective dates.
5. Submit for approval.
6. Finance approval.
7. Activate/deactivate.
8. Audit every lifecycle change.
9. Expose approved active versions to Radiology mapping.

Radiology remains a consumer, not price owner.

## 33. Recommended Future Sprint(s)

PROPOSED next governed implementation:

`SPRINT8_3C_7_ENTERPRISE_BILLING_CATALOG_MANAGEMENT_FOUNDATION_v1.0`

Recommended scope:

- Billing Service CRUD.
- Billing Service Version create/read/history.
- Price entry.
- Effective date management.
- RBAC foundation.
- Audit foundation.

Follow-on proposed sprint:

`SPRINT8_3C_8_BILLING_SERVICE_VERSION_APPROVAL_AND_ACTIVATION_WORKFLOW_v1.0`

Recommended scope:

- Submit/approve/reject.
- Activate/deactivate.
- Overlap prevention.
- Historical immutability.
- Catalog Manager / Finance Approver separation.

## 34. Certification Impact

Radiology Billing Mapping can be certified only against pre-existing approved active Billing Service Versions.

It cannot yet be certified as a complete real-user setup workflow because a user cannot create and approve the Billing Service Version that Radiology must map to.

## 35. Final Decision

🟡 MATERIAL GAP IDENTIFIED – GOVERNED IMPLEMENTATION REQUIRED

Answers:

- Who creates Billing Service today? Seed/fixture/direct DB path, not business UI.
- Who creates Billing Service Version today? Seed/fixture/direct DB path, not business UI.
- Where is price entered? `billing_service_versions.price`, currently via seed/fixture/direct DB.
- Where is price changed? Seed/upsert/direct DB only; no governed workflow found.
- Where is approval performed? Not operationally available; approval status exists but no user workflow found.
- Where is activation performed? Data state only; no user workflow found.
- Which frontend UI manages this? None found. Existing UI is lookup-only.
- Which backend API manages this? None found for CRUD/approval/activation. Search-only endpoint exists.
- Which DB model stores it? `BillingService` and `BillingServiceVersion`.
- Which RBAC permission controls it? Search uses `billing.service-version.search`; management permissions missing.
- How is it audited? Search and Radiology mapping are audited; Billing catalog lifecycle audit is missing.
- Can a real business user complete the workflow today? NO.
