# PFA_READINESS_AUDIT_REPORT

## 1 Executive Summary

This read-only Architecture Readiness Audit verifies whether the existing Patient Financial Account (PFA) implementation is ready to support downstream Billing workflows after Sprint 5 closure.

Final audit determination:

🟡 PFA Foundation Ready With Gaps

The PFA backend foundation is substantially implemented. It includes schema, migration, Prisma model, backend module, controller, service, repository, DTOs, validators, mapper, routes, permissions, audit middleware, Swagger/OpenAPI documentation, tests, tenant scoping, optimistic locking, and governed number generation.

However, the implementation is not fully production-ready for downstream operator workflows because:

- PFA creation is backend-only.
- There is no frontend create PFA workflow.
- Patient registration does not automatically create a PFA.
- Seed data does not create active PFAs.
- Ledger summary and ledger history APIs are not exposed.
- The PFA frontend is read-only list/detail and does not expose create, activate, close, ledger, or related-record navigation workflows.

The Sprint 5 Browser QA blocker `"Active patient financial account is required"` is therefore not purely a random QA data issue. It is a combined readiness gap: missing governed QA data plus missing frontend/business workflow to ensure an active PFA exists before Charge Sheet, Payment, Receipt, Refund, and Adjustment workflows.

Recommendation:

PFA Stabilization should occur before Sprint 6 Planning begins.

## 2 Architecture Compliance

Expected financial context hierarchy:

Patient

↓

Patient Financial Account

↓

Charge Sheet

↓

Invoice

↓

Payment

↓

Receipt

↓

Refund

↓

Financial Adjustment

Audit finding:

| Area                             | Evidence                                                                                                                                            | Status    |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| PFA as primary financial context | Prisma `PatientFinancialAccount` relates to invoices, payments, financial transactions, ledger entries, write-offs, bad debts, and collection cases | Compliant |
| Charge Sheet ownership           | Charge Sheet remains hospital/patient-owned; service derives active PFA from hospitalId + patientId                                                 | Compliant |
| Invoice dependency               | Invoice has required `pfaId` FK to PatientFinancialAccount                                                                                          | Compliant |
| Payment dependency               | Payment has required `pfaId` FK and validates active PFA before create                                                                              | Compliant |
| Receipt dependency               | Receipt validates payment PFA is active before generation                                                                                           | Compliant |
| Refund dependency                | Refund validates payment PFA is active                                                                                                              | Compliant |
| Financial Adjustment dependency  | Adjustment module exists and references financial transactions/PFA context through backend billing model                                            | Partial   |

Architecture is preserved, but readiness is incomplete because PFA creation is not reachable through current frontend or patient registration.

## 3 Backend Review

| Backend Artifact     | Evidence                                                                             | Status  |
| -------------------- | ------------------------------------------------------------------------------------ | ------- |
| Module               | `backend/src/modules/billing/patient-financial-accounts.*`                           | Present |
| Controller           | `patient-financial-accounts.controller.ts`                                           | Present |
| Service              | `patient-financial-accounts.service.ts`                                              | Present |
| Repository           | `patient-financial-accounts.repository.ts`                                           | Present |
| Repository interface | `patient-financial-accounts.repository.interface.ts`                                 | Present |
| Validators           | `patient-financial-accounts.validators.ts`                                           | Present |
| Routes               | `patient-financial-accounts.routes.ts`                                               | Present |
| DTOs                 | `patient-financial-accounts.dto.ts`                                                  | Present |
| Mapper               | `patient-financial-accounts.mapper.ts`                                               | Present |
| Permissions          | `BILLING_PFA_READ`, `BILLING_PFA_CREATE`, `BILLING_PFA_UPDATE`, `BILLING_PFA_DELETE` | Present |
| Swagger/OpenAPI      | `/billing/patient-financial-accounts*` entries in `backend/src/docs/openapi.ts`      | Present |
| Prisma model         | `PatientFinancialAccount`                                                            | Present |
| Migration            | `patient_financial_accounts` table creation and PFA number sequence enum migration   | Present |
| Unit tests           | PFA service, repository, validation tests                                            | Present |
| Security tests       | PFA protected endpoint unauthenticated test                                          | Present |

Backend implementation supports explicit PFA lifecycle management through API.

Backend gaps:

| Gap                                                 | Evidence                                                   | Impact                                                         |
| --------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| No ledger summary API                               | No PFA ledger route/controller endpoint found              | PFA detail cannot expose ledger summary/history                |
| No explicit `/activate` or `/close` routes          | Status update is generic `PATCH /:id/status`               | Functional capability exists but not named as business actions |
| Create PFA not integrated with patient registration | Patient module search found no PFA creation integration    | New patients may have no active PFA                            |
| No seed-created PFA data                            | Seed search found admin/hospital setup but no PFA creation | QA environment can lack active PFA                             |

## 4 API Review

### Existing PFA APIs

| Capability                      | Method | Endpoint                                                 | Permission           | Status  |
| ------------------------------- | ------ | -------------------------------------------------------- | -------------------- | ------- |
| Search PFA                      | POST   | `/billing/patient-financial-accounts/search`             | `billing.pfa.read`   | Present |
| Get PFA Detail                  | GET    | `/billing/patient-financial-accounts/:id`                | `billing.pfa.read`   | Present |
| Get PFA By Patient              | GET    | `/billing/patient-financial-accounts/patient/:patientId` | `billing.pfa.read`   | Present |
| Create PFA                      | POST   | `/billing/patient-financial-accounts`                    | `billing.pfa.create` | Present |
| Update PFA Status               | PATCH  | `/billing/patient-financial-accounts/:id/status`         | `billing.pfa.update` | Present |
| Soft Delete / Close-like delete | DELETE | `/billing/patient-financial-accounts/:id`                | `billing.pfa.delete` | Present |

### API Capabilities

| Capability         | Evidence                                                                                | Status  |
| ------------------ | --------------------------------------------------------------------------------------- | ------- |
| Search filters     | `search`, `patientId`, `status`                                                         | Present |
| Pagination         | `page`, `size`; max `100`                                                               | Present |
| Sorting            | `createdAt`, `updatedAt`, `pfaNumber`, `currentBalance`, `outstandingAmount`            | Present |
| Hospital isolation | `authMiddleware`, `tenantMiddleware`, hospital-scoped repository filters                | Present |
| Optimistic locking | `expectedVersion` for status update and delete                                          | Present |
| Create active PFA  | Service creates with status `ACTIVE`                                                    | Present |
| Activate PFA       | Generic status update supports `ON_HOLD -> ACTIVE`                                      | Partial |
| Close PFA          | Generic status update supports transition to `CLOSED`; delete also marks closed/deleted | Partial |
| Ledger Summary     | No route found                                                                          | Missing |
| Ledger History     | No route found                                                                          | Missing |

## 5 Database Review

| Database Area               | Evidence                                                               | Status                                |
| --------------------------- | ---------------------------------------------------------------------- | ------------------------------------- |
| PFA table                   | Migration creates `patient_financial_accounts`                         | Present                               |
| Ledger table                | Migration creates `patient_financial_ledger_entries`                   | Present                               |
| Financial transaction table | Migration creates `financial_transactions` with `pfa_id`               | Present                               |
| Hospital relationship       | FK from PFA to hospitals                                               | Present                               |
| Patient relationship        | FK from PFA to patients                                                | Present                               |
| Invoice relationship        | Required invoice `pfa_id` FK                                           | Present                               |
| Payment relationship        | Required payment `pfa_id` FK                                           | Present                               |
| Receipt relationship        | Receipt links through payment/invoice; DTO exposes PFA context         | Present through payment/invoice       |
| Refund relationship         | Refund links to payment; payment has PFA                               | Present through payment               |
| Adjustment relationship     | Financial transactions include PFA and adjustments link to transaction | Present through financial transaction |
| Unique patient account      | Unique `[hospitalId, patientId]`                                       | Present                               |
| Unique PFA number           | Unique `[hospitalId, pfaNumber]`                                       | Present                               |
| Optimistic locking          | PFA `version` column                                                   | Present                               |
| Soft delete                 | `deletedAt` column and repository filters                              | Present                               |
| Indexes                     | Hospital/status, hospital/patient, deletedAt, ledger pfa/date          | Present                               |

Database supports PFA as the financial anchor. Database readiness gap is not schema absence; it is missing operational creation/seed path and missing ledger API exposure.

## 6 Frontend Review

| Frontend Area               | Evidence                                                                         | Status  |
| --------------------------- | -------------------------------------------------------------------------------- | ------- |
| Billing navigation          | Patient Accounts nav item enabled with `billing.pfa.read`                        | Present |
| PFA routes                  | `/billing/patient-accounts`, `/billing/patient-accounts/:id`                     | Present |
| List page                   | `PatientAccountsPage.tsx`                                                        | Present |
| Detail page                 | `PatientAccountDetailPage.tsx`                                                   | Present |
| Search                      | Search input using backend search endpoint                                       | Present |
| Filters                     | Status filter                                                                    | Present |
| Pagination                  | Pagination component used                                                        | Present |
| Sorting                     | Sort by/date/number/balance/outstanding                                          | Present |
| Permission guard            | Route guarded by `billing.pfa.read`                                              | Present |
| Loading state               | Skeleton used                                                                    | Present |
| Empty state                 | EmptyState used                                                                  | Present |
| Error state                 | ErrorState used                                                                  | Present |
| Not Found                   | Detail page has empty state for no data, but generic query error for backend 404 | Partial |
| Accessibility               | Sections have headings and forms have labels                                     | Partial |
| Create PFA UI               | No frontend API call/hook/page/dialog for create                                 | Missing |
| Activate/Close UI           | No frontend status update or close workflow                                      | Missing |
| Ledger UI                   | No ledger summary/history frontend                                               | Missing |
| Navigation from Patient     | No patient panel navigation to PFA found                                         | Missing |
| Navigation to Charge Sheets | PFA detail has no related charge sheet navigation                                | Missing |
| Navigation to Invoices      | PFA detail has no related invoice navigation                                     | Missing |

Frontend is read-only and insufficient for a complete production PFA foundation.

## 7 Functional Review

| User Capability                             | Status  | Evidence                                                                      |
| ------------------------------------------- | ------- | ----------------------------------------------------------------------------- |
| Find PFA                                    | Ready   | PFA list/search implemented                                                   |
| Open PFA                                    | Ready   | PFA detail route implemented                                                  |
| View balance                                | Ready   | Current, outstanding, and advance balances displayed                          |
| View outstanding                            | Ready   | Outstanding amount displayed                                                  |
| View advance                                | Ready   | Advance balance displayed                                                     |
| View ledger                                 | Missing | No ledger endpoint or UI                                                      |
| Navigate to related records                 | Missing | No charge sheet/invoice/payment/receipt/refund/adjustment links in PFA detail |
| Create active PFA from UI                   | Missing | No frontend create workflow                                                   |
| Auto-create PFA during patient registration | Missing | No patient module integration found                                           |
| Activate/close PFA from UI                  | Missing | Backend status API exists but frontend lacks workflow                         |

## 8 Create Flow Review

Highest-priority finding:

The current implementation corresponds to outcome C:

**Created through backend only**

Evidence:

| Possible Outcome                                    | Audit Result | Evidence                                                                          |
| --------------------------------------------------- | ------------ | --------------------------------------------------------------------------------- |
| A Automatically created during patient registration | No           | Patient module search found no PFA creation integration                           |
| B Created by Billing through UI                     | No           | PFA frontend API exposes only search/detail/byPatient; no create hook/page/dialog |
| C Created through backend only                      | Yes          | `POST /billing/patient-financial-accounts` route and service create method exist  |
| D Seed data only                                    | No           | Seed search did not identify PFA creation                                         |
| E Not implemented                                   | No           | Backend create is implemented                                                     |

Backend create behavior:

- Requires hospital context.
- Requires actor context.
- Requires existing patient.
- Prevents duplicate PFA per patient/hospital.
- Generates `pfaNumber` inside transaction using `NUMBER_SEQUENCE_ENTITIES.PATIENT_FINANCIAL_ACCOUNT` and `PFA` prefix.
- Creates PFA with status `ACTIVE`.

Readiness conclusion:

The create foundation exists backend-side but is not operationally complete for users or QA datasets.

## 9 Runtime QA Investigation

Sprint 5 Browser QA observed:

`Active patient financial account is required`

Root-cause evidence:

| Evidence                                                                                               | Interpretation                                           |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Charge Sheet service checks `findByPatientId(hospitalId, patientId)` and throws when absent/not ACTIVE | Charge Sheet requires an active PFA derived from patient |
| Payment service checks `findById(hospitalId, input.pfaId)` and throws when absent/not ACTIVE           | Payment requires active PFA by ID                        |
| Receipt service checks completed payment's PFA status                                                  | Receipt requires active PFA through payment              |
| Refund service checks payment PFA status                                                               | Refund requires active PFA through payment               |
| Frontend Payment Create asks for PFA ID manually                                                       | User must already know/expose an existing PFA            |
| PFA frontend lacks create workflow                                                                     | Browser user cannot remediate missing PFA in UI          |
| Seed data does not create PFA                                                                          | QA environment can naturally lack active PFA             |

Root cause classification:

| Cause                                 | Classification                            |
| ------------------------------------- | ----------------------------------------- |
| Missing QA data                       | Yes                                       |
| Missing frontend create workflow      | Yes                                       |
| Missing backend create API            | No                                        |
| Missing backend active-PFA validation | No                                        |
| Missing business workflow             | Yes                                       |
| Permission issue                      | Not evidenced                             |
| Tenant issue                          | Not evidenced                             |
| Validation issue                      | Backend validation is working as designed |

Audit conclusion:

The Sprint 5 blocker was correctly observable as missing active PFA data, but architecture readiness shows the deeper issue is missing operational PFA provisioning. It should not be treated as only an environment issue.

## 10 Dependency Readiness

| Module               | Readiness                        | Explanation                                                                                            |
| -------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Charge Sheet         | PARTIAL                          | Backend derives active PFA by patient and blocks if absent; no UI-supported PFA creation path          |
| Invoice              | PARTIAL                          | Schema and backend require/derive PFA, but downstream readiness depends on successful charge/PFA setup |
| Payment              | BLOCKED WITHOUT PFA DATA         | Payment create requires active PFA ID; frontend has no PFA picker/create flow                          |
| Receipt              | BLOCKED WITHOUT PAYMENT/PFA DATA | Receipt requires completed payment whose PFA remains active                                            |
| Refund               | BLOCKED WITHOUT PAYMENT/PFA DATA | Refund validates payment PFA active                                                                    |
| Financial Adjustment | PARTIAL                          | Backend module exists, but PFA ledger/related-record visibility and PFA provisioning gaps remain       |

## 11 Risks

### Architecture Risks

| Risk                                                                                | Severity |
| ----------------------------------------------------------------------------------- | -------- |
| PFA is architecturally central but not operationally provisioned in the frontend    | High     |
| Ledger tables exist without ledger APIs/UI                                          | Medium   |
| Generic status endpoint does not present explicit activate/close business workflows | Medium   |

### Business Risks

| Risk                                                                                                                                | Severity |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Billing operator cannot create charges/payments for a newly registered patient unless backend PFA creation was separately performed | High     |
| Manual PFA ID entry increases operational error risk                                                                                | Medium   |
| Missing ledger visibility weakens account-level financial review                                                                    | Medium   |

### Technical Risks

| Risk                                                                                                  | Severity |
| ----------------------------------------------------------------------------------------------------- | -------- |
| QA environments may repeatedly fail financial workflows with active-PFA errors                        | High     |
| Downstream Sprint 6 refund/adjustment testing will be blocked without active PFA/payment/receipt data | High     |
| Legacy frontend typecheck debt may obscure sprint-owned failures                                      | Medium   |

### Governance Risks

| Risk                                                                | Severity |
| ------------------------------------------------------------------- | -------- |
| Sprint 6 planning may incorrectly assume PFA foundation is complete | High     |
| Environment blockers may mask missing business workflow             | High     |

### Data Risks

| Risk                                                  | Severity |
| ----------------------------------------------------- | -------- |
| Existing patients may not have PFAs                   | High     |
| Seed/QA data does not guarantee active PFA            | High     |
| No visible PFA provisioning audit trail from frontend | Medium   |

## 12 Evidence

| Evidence Item                                                                | File / Area                                                                                                         |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| PFA routes exist                                                             | `backend/src/modules/billing/patient-financial-accounts.routes.ts`                                                  |
| PFA service create/status/delete logic exists                                | `backend/src/modules/billing/patient-financial-accounts.service.ts`                                                 |
| PFA repository uses tenant filters and number generator                      | `backend/src/modules/billing/patient-financial-accounts.repository.ts`                                              |
| PFA validators enforce UUID, strict create, search defaults, expectedVersion | `backend/src/modules/billing/patient-financial-accounts.validators.ts`                                              |
| PFA DTO maps balances, status, patient, version                              | `backend/src/modules/billing/patient-financial-accounts.dto.ts`                                                     |
| PFA OpenAPI entries exist                                                    | `backend/src/docs/openapi.ts`                                                                                       |
| PFA permissions exist                                                        | `backend/src/modules/rbac/rbac.constants.ts`                                                                        |
| PFA router is registered                                                     | `backend/src/routes/index.ts`                                                                                       |
| PFA table/ledger table migration exists                                      | `backend/prisma/migrations/20260723231451_financial_billing_module/migration.sql`                                   |
| PFA number sequence enum migration exists                                    | `backend/prisma/migrations/20260723232600_add_pfa_number_sequence_entity/migration.sql`                             |
| PFA frontend list/detail exists                                              | `src/features/billing/pages/PatientAccountsPage.tsx`, `PatientAccountDetailPage.tsx`                                |
| PFA frontend API is read-only                                                | `src/features/billing/api/patientFinancialAccountsApi.ts`                                                           |
| Active PFA required in Charge Sheet                                          | `backend/src/modules/billing/charge-sheets.service.ts`                                                              |
| Active PFA required in Payment                                               | `backend/src/modules/billing/payments.service.ts`                                                                   |
| Active PFA required in Receipt                                               | `backend/src/modules/billing/receipts.service.ts`                                                                   |
| Active PFA required in Refund                                                | `backend/src/modules/billing/refunds.service.ts`                                                                    |
| PFA tests exist                                                              | `backend/tests/unit/patient-financial-accounts-*.test.ts`, `backend/tests/integration/billing-pfa-security.test.ts` |

## 13 Findings

| ID            | Finding                                                                                                                                 | Severity | Classification  |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------- |
| PFA-AUDIT-001 | Backend PFA module is implemented with create/search/detail/status/delete                                                               | Positive | Ready           |
| PFA-AUDIT-002 | PFA schema and downstream relationships exist                                                                                           | Positive | Ready           |
| PFA-AUDIT-003 | PFA creation is backend-only and not exposed in frontend                                                                                | High     | Gap             |
| PFA-AUDIT-004 | Patient registration does not auto-create PFA                                                                                           | High     | Gap             |
| PFA-AUDIT-005 | Seed data does not guarantee active PFA                                                                                                 | High     | Gap             |
| PFA-AUDIT-006 | Ledger summary/history APIs are missing                                                                                                 | Medium   | Gap             |
| PFA-AUDIT-007 | PFA detail frontend lacks ledger and related-record navigation                                                                          | Medium   | Gap             |
| PFA-AUDIT-008 | Runtime `"Active patient financial account is required"` is caused by missing active PFA availability, not by absent backend validation | High     | Readiness Gap   |
| PFA-AUDIT-009 | Sprint 6 refund/adjustment planning is at risk unless PFA provisioning and QA data are stabilized                                       | High     | Governance Risk |

## 14 Recommendations

1. Perform PFA Stabilization before Sprint 6 Planning.
2. Decide, through governance, the official PFA provisioning model:
   - automatic creation during patient registration, or
   - explicit Billing-created PFA workflow, or
   - governed administrative provisioning.
3. Add governed QA data prerequisites:
   - active patient,
   - active PFA,
   - posted charge sheet,
   - payable invoice,
   - completed payment,
   - issued receipt.
4. Add frontend PFA create/status workflows only through a governed stabilization or sprint scope.
5. Add PFA ledger summary/history planning before claiming full production readiness.
6. Add patient-to-PFA navigation and PFA-to-related-record navigation through governance.
7. Do not begin Sprint 6 Planning until PFA provisioning readiness is resolved or explicitly accepted as a blocking precondition.

## Final Decision

🟡 PFA Foundation Ready With Gaps

Recommendation:

PFA Stabilization is recommended before Sprint 6 Planning.

Sprint 6 Planning should not begin until the Architecture Board either resolves or explicitly accepts the PFA provisioning and ledger visibility gaps.
