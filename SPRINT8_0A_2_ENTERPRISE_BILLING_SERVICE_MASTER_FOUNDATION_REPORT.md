# SPRINT8_0A_2_ENTERPRISE_BILLING_SERVICE_MASTER_FOUNDATION_REPORT

## 1. Executive Summary

Sprint 8.0A.2 reviewed the Enterprise Billing Service Master foundation needed before Billing Configuration initialization can proceed.

The current architecture already contains core catalog entities:

- `BillingService`
- `BillingServiceVersion`
- `BillingCatalogStatus`
- `BillingApprovalStatus`
- Active/approved service-version lookup through the Billing module

However, the required governed consultation service master data does not currently exist. The only active approved billing service version is for a QA validation service, not consultation billing. Because this sprint explicitly forbids fake pricing, duplicate service creation, and catalog misuse, no consultation service/version was created.

Final decision: 🔴 BILLING SERVICE FOUNDATION BLOCKED

## 2. Billing Service Inventory

Current active non-deleted billing services:

| Service Code    | Service Name                         | Category | Status   | Classification        |
| --------------- | ------------------------------------ | -------- | -------- | --------------------- |
| `QA-CHARGE-001` | `QA Charge Sheet Validation Service` | `OTHER`  | `ACTIVE` | Other / QA validation |

Missing governed service classes:

| Classification | Status  |
| -------------- | ------- |
| Consultation   | Missing |
| Laboratory     | Missing |
| Radiology      | Missing |
| Pharmacy       | Missing |
| Procedure      | Missing |
| Room           | Missing |
| Nursing        | Missing |
| Package        | Missing |
| Administrative | Missing |

The QA validation service must not be reused for OPD consultation billing.

## 3. Billing Service Architecture Report

The current schema supports the required hierarchy:

Billing Service

↓

Billing Service Version

↓

Billing Configuration

↓

Charge Intake

↓

Billing Core

↓

PatientCharge

↓

Charge Aggregation

↓

Pending Charge API

↓

Patient Financial Workspace

No architecture redesign was performed.

Current field support:

| Required Concept            | Current Support                                   |
| --------------------------- | ------------------------------------------------- |
| Business Identifier         | `serviceCode`                                     |
| Service Name / Display Name | `serviceName`                                     |
| Category                    | `category`                                        |
| Unit                        | `BillingServiceVersion.unit`                      |
| Status                      | `BillingService.status`                           |
| Hospital Scope              | `BillingService.hospitalId`                       |
| Created By                  | `createdBy`                                       |
| Approval Status             | `BillingServiceVersion.approvalStatus`            |
| Effective Lifecycle         | `BillingServiceVersion.effectiveFrom/effectiveTo` |

Current field gaps without Prisma redesign:

- Separate `displayName`
- Separate `chargeType`
- Separate service-level `description`
- Separate service-level approval status
- Separate `currency`
- Separate version `remarks`

These gaps are documentation/metadata limitations in the existing schema and were not changed because Prisma redesign is explicitly out of scope.

## 4. Billing Service Version Report

Current active approved service versions:

| Service Code    | Version |  Price | Unit | Approval   | Effective From | Effective To | Classification        |
| --------------- | ------: | -----: | ---- | ---------- | -------------- | ------------ | --------------------- |
| `QA-CHARGE-001` |       1 | 250.00 | Each | `APPROVED` | 2026-01-01     | Open         | Other / QA validation |

Consultation service version availability:

- OPD Consultation: Missing
- IPD Consultation: Missing
- Emergency Consultation: Missing
- Follow-up Consultation: Missing
- Tele Consultation: Missing

No approved consultation price exists in Billing Service Version master data.

## 5. Consultation Service Report

Minimum required service:

- OPD Consultation

Status:

- Not present
- No governed catalog price
- No approved active service version

Recommended future-ready placeholders:

- IPD Consultation
- Emergency Consultation
- Follow-up Consultation
- Tele Consultation

No placeholders were created because the sprint states that placeholders must remain inactive unless explicitly approved and must not use fake pricing. Creating placeholder services without an approved catalog governance decision would produce incomplete master data.

## 6. Approval Workflow Report

Current lifecycle support:

Billing catalog status:

- `DRAFT`
- `SUBMITTED`
- `APPROVED`
- `ACTIVE`
- `INACTIVE`
- `SUPERSEDED`
- `RETIRED`

Billing service version approval status:

- `DRAFT`
- `PENDING`
- `APPROVED`
- `REJECTED`
- `EXPIRED`
- `SUPERSEDED`

The current architecture supports approval lifecycle filtering for active approved service versions.

No direct shortcut to active consultation pricing was taken.

## 7. Validation Rules Report

Verified from schema/source:

| Rule                       | Status                                              |
| -------------------------- | --------------------------------------------------- |
| Unique Service Code        | Supported by `@@unique([hospitalId, serviceCode])`  |
| Unique Business Identifier | Supported through service code uniqueness           |
| Duplicate Version Rejected | Supported by `@@unique([serviceId, versionNumber])` |
| Expired Version Ignored    | Supported by effective date filtering               |
| Inactive Version Ignored   | Supported by active service filtering               |
| Wrong Hospital Rejected    | Supported by hospital-scoped lookup                 |
| Approval Filtering         | Supported by approved-only service-version search   |
| No N+1 queries introduced  | Passed, no code changes                             |

Not fully implemented in current schema/source:

- No overlapping active versions validation as a dedicated catalog rule.
- No separate service currency validation.
- No separate service description/remarks validation.

These were not changed because this sprint forbids Prisma/API redesign.

## 8. Repository Review

Reviewed repository:

- `backend/src/modules/billing/service-versions.repository.ts`

Confirmed:

- Hospital isolation is enforced through `service.hospitalId`.
- Deleted services are ignored.
- Active service filtering is supported.
- Approved version filtering is supported.
- Search supports service name and service code.
- Sorting supports version and service fields.
- Existing query shape does not introduce N+1 behavior.

Focused repository/service tests passed.

## 9. Files Modified

No backend source files were modified.

Generated governance report:

- `SPRINT8_0A_2_ENTERPRISE_BILLING_SERVICE_MASTER_FOUNDATION_REPORT.md`

## 10. Validation Results

Validation commands executed:

| Check                 | Result |
| --------------------- | ------ |
| Backend typecheck     | Passed |
| Backend lint          | Passed |
| Backend build         | Passed |
| Focused backend tests | Passed |

Focused tests:

- `tests/unit/service-versions-repository.test.ts`
- `tests/unit/service-versions-service.test.ts`

Result:

- 2 test suites passed
- 6 tests passed

## 11. Regression Report

No source code or database writes were performed.

No changes were made to:

- Billing Core
- Charge Intake
- Charge Aggregation
- Pending Charge API
- Patient Financial Workspace
- Appointment Workflow
- Prisma schema
- APIs
- DTOs
- Frontend

Regression risk from this activity is limited to documentation only.

## 12. Known Limitations

- Governed OPD Consultation Billing Service does not exist.
- Governed OPD Consultation Billing Service Version does not exist.
- No approved consultation price exists in the Billing Service Version catalog.
- Billing Configuration initialization remains blocked.
- Current schema does not expose separate display name, charge type, description, currency, or remarks fields for the complete future catalog model.
- Billing Service Admin UI was not found; only service-version lookup surfaces currently exist.

## 13. Ready for Sprint8.0A.3

Not ready for configuration initialization.

Required next governed activity:

`SPRINT8_0A_3_ENTERPRISE_CONSULTATION_PRICE_GOVERNANCE_v1.0`

Objective:

Approve the OPD Consultation billing service master definition and price before creating a Billing Service Version.

Once approved, the next sprint may safely create:

- OPD Consultation Billing Service
- OPD Consultation Billing Service Version
- Optional inactive consultation placeholders if explicitly governed

## Final Decision

🔴 BILLING SERVICE FOUNDATION BLOCKED
