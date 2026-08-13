# Financial Prisma Integration Analysis

## Document Metadata

| Attribute                       | Value                                                                                                                |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Project                         | Hospital Management System                                                                                           |
| Module                          | Billing & Patient Financial Account                                                                                  |
| Document                        | Financial Prisma Integration Analysis                                                                                |
| Version                         | v1.0                                                                                                                 |
| Date                            | 2026-07-24                                                                                                           |
| Status                          | ENGINEERING ANALYSIS                                                                                                 |
| Existing Backend Scope Reviewed | Prisma schema, migrations, folder structure, modules, middleware, repository/service patterns, shared infrastructure |
| Architecture Inputs             | BPFA v1.2, FBR-1 v1.2, DM-1 v1.1, LDM v1.0, PDM v1.0, Engineering Blueprint v1.0                                     |
| Implementation Status           | NOT STARTED                                                                                                          |

## 1. Existing Prisma Architecture Summary

The backend uses a single Prisma schema located at:

`backend/prisma/schema.prisma`

Current Prisma architecture characteristics:

| Area               | Existing Pattern                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Database provider  | PostgreSQL                                                                                     |
| Prisma client      | `prisma-client-js`                                                                             |
| Technical IDs      | String UUID fields using Prisma UUID database mapping                                          |
| Table naming       | Prisma models use PascalCase; database tables use snake_case via model mapping                 |
| Column naming      | Application fields use camelCase; database columns use snake_case via field mapping            |
| Tenant model       | Hospital-scoped data through `hospitalId` mapped to `hospital_id`                              |
| Relationships      | Explicit Prisma relations with restrictive delete behavior for most financial/clinical records |
| Soft delete        | `deletedAt` mapped to `deleted_at` on many production entities                                 |
| Optimistic locking | Newer workflow-heavy entities include `version` integer fields                                 |
| Number generation  | Shared `NumberSequence` model with hospital/entity/year uniqueness                             |
| Audit logs         | Central `AuditLog` model exists for request/action audit logging                               |

Existing migrations show an incremental sprint-based history:

| Migration                                                       | Purpose                            |
| --------------------------------------------------------------- | ---------------------------------- |
| `0001_sprint_0_foundation`                                      | Backend foundation                 |
| `0002_sprint_1_iam_foundation`                                  | IAM foundation                     |
| `0003_sprint_2_masters_organization_doctors`                    | Masters, organization, doctors     |
| `0004_sprint_3a_patient_registration`                           | Patients                           |
| `0005_sprint_3b_appointment_scheduling`                         | Appointments                       |
| `0006_sprint_4a_encounter_medical_records_foundation`           | Encounters and medical records     |
| `0007_sprint_4b_prescription_database_sync`                     | Prescriptions and number sequences |
| `20260721162928_sprint_5b1_laboratory_database`                 | Laboratory                         |
| `20260721193850_sprint_5b3b2_lab_order_item_audit_actor_fields` | Laboratory audit actor correction  |

Billing must follow this sprint-based migration naming pattern and must not rewrite existing migration history.

## 2. Existing Shared Models

The Billing module must reuse the following existing models and avoid duplication:

| Existing Model                                     | Current Purpose                          | Billing Integration Guidance                                                                                                                              |
| -------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Hospital`                                         | Hospital tenant and organization root    | Billing entities must relate to Hospital through `hospitalId`; do not create a separate tenant or organization table                                      |
| `User`                                             | System actor and authentication identity | Billing audit actor fields should reference User for created/updated/approved/posted/finalized/payment/refund/correction actors                           |
| `Role`                                             | RBAC role                                | Reuse existing RBAC model; do not create billing-specific roles table                                                                                     |
| `Permission`                                       | RBAC permission                          | Add billing permissions through existing permission model/constants/seed strategy                                                                         |
| `RolePermission`                                   | Role permission mapping                  | Reuse for billing permission assignment                                                                                                                   |
| `UserHospital`                                     | Hospital membership                      | Billing access must depend on hospital membership validation                                                                                              |
| `UserHospitalRole`                                 | Hospital-scoped user role                | Billing RBAC must remain hospital-scoped through existing role membership model                                                                           |
| `RefreshToken`                                     | Session and refresh-token persistence    | No billing integration required                                                                                                                           |
| `AuditLog`                                         | Central audit logging                    | Billing API requests should use existing audit middleware and may add financial audit evidence only where PDM requires persisted financial evidence       |
| `CommonMaster`                                     | Shared configurable masters              | Use only where existing master-data abstraction is appropriate; do not force core billing financial documents into CommonMaster                           |
| `Tax`                                              | Existing hospital-scoped tax master      | Reuse or extend carefully before introducing a separate tax concept                                                                                       |
| `Department`                                       | Hospital department                      | Charge Sheets can reference source departments using existing Department                                                                                  |
| `Patient`                                          | Patient registration                     | PFA, charge sheets, invoices, and billing histories must reference existing Patient                                                                       |
| `DoctorProfile`                                    | Doctor profile                           | Charge sources may reference doctor where clinical charge origin needs doctor context                                                                     |
| `Appointment`                                      | Appointment scheduling                   | Appointment charges should reference existing Appointment through source fields or explicit future relation if approved                                   |
| `Encounter`                                        | Clinical encounter                       | Clinical billing can reference Encounter where applicable                                                                                                 |
| `MedicalRecord`                                    | Clinical record                          | Billing should not expose clinical detail; only reference if a charge source requires traceability                                                        |
| `Prescription`                                     | Prescription workflow                    | Future pharmacy billing can trace to Prescription/PrescriptionItem as source; do not modify now unless approved                                           |
| `LabTest`, `LabOrder`, `LabOrderItem`, `LabResult` | Laboratory workflow                      | Laboratory charge source must trace to LabOrder/LabOrderItem where billing integration is implemented                                                     |
| `NumberSequence`                                   | Shared sequence generation               | Must be reused for invoice, receipt, payment, charge sheet, transaction, refund, adjustment, reversal, write-off, and collection numbering where approved |

## 3. Existing Enums

Current schema enum strategy:

| Existing Enum          | Usage                         | Billing Impact                                        |
| ---------------------- | ----------------------------- | ----------------------------------------------------- |
| `PrescriptionStatus`   | Prescription lifecycle        | No direct billing reuse                               |
| `LabTestCategory`      | Laboratory category           | No direct billing reuse                               |
| `LabOrderStatus`       | Lab order lifecycle           | Future lab billing source trace only                  |
| `LabOrderItemStatus`   | Lab order item lifecycle      | Future lab charge eligibility may use completed items |
| `LabPriority`          | Lab order priority            | No direct billing reuse                               |
| `NumberSequenceEntity` | Shared sequence entity values | Must be extended for billing document numbering       |

Most existing statuses outside prescription/lab are stored as strings or booleans:

| Pattern            | Examples                                                                                        | Billing Recommendation                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| String status      | `User.status`, `Hospital.status`, `Patient.status`, `Appointment.status`, `StaffProfile.status` | Billing may use enums for financial lifecycles because PDM requires strong status semantics |
| Boolean active     | `Department.active`, `Specialization.active`, `Tax.active`, `LabTest.active`                    | Billing master/reference data may use `active` where matching existing master conventions   |
| Prisma enum status | `PrescriptionStatus`, lab statuses                                                              | Use Prisma enums for billing statuses where lifecycle integrity is critical                 |

Billing should introduce dedicated billing enums from the PDM instead of overloading existing clinical enums.

## 4. Existing Audit Strategy

The backend currently has two audit layers:

| Audit Layer         | Existing Implementation                                                   | Billing Integration                                                     |
| ------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Central API audit   | `AuditLog` model plus `auditMiddleware(action, resourceType)`             | Every protected billing endpoint must use existing audit middleware     |
| Entity audit fields | `createdAt`, `updatedAt`, `deletedAt`, plus actor fields on newer modules | Billing entities must include actor fields for financial accountability |

Observed audit field patterns:

| Pattern                    | Existing Examples                                                                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Created/updated timestamps | Most models                                                                                                                                                                              |
| Soft-delete timestamp      | User, Hospital, Department, Patient, Appointment, Prescription, LabTest, LabOrder, LabResult                                                                                             |
| Actor fields               | Patient created/updated; Prescription created/cancelled/deleted; LabTest created/updated/deleted; LabOrder created/updated/cancelled/deleted; LabResult entered/updated/verified/deleted |
| Optimistic locking         | Prescription, LabTest, LabOrder, LabOrderItem, LabResult                                                                                                                                 |

Billing recommendation:

- Use existing `AuditLog` for endpoint-level audit.
- Add billing-specific persisted financial evidence entities/fields where PDM requires immutable financial trace.
- Use actor relations to `User` for financially meaningful workflow actors.
- Use `version` on all mutable financial workflow entities.
- Use `deletedAt` only where soft delete is permitted by PDM; financially effective records should be cancelled/reversed/adjusted, not deleted.

## 5. Existing Tenant Strategy

Current tenant strategy is hospital-centered:

| Tenant Area      | Existing Pattern                                                       |
| ---------------- | ---------------------------------------------------------------------- |
| Hospital context | Request carries `X-Hospital-Id`, `hospitalId`, or `hospitalCode`       |
| Middleware       | `authMiddleware` then `tenantMiddleware` validates hospital membership |
| Membership model | `UserHospital` and `UserHospitalRole`                                  |
| RBAC scope       | Permissions are collected through hospital membership                  |
| Data model       | Most business entities include `hospitalId` mapped to `hospital_id`    |

Important finding:

The current Prisma schema does not implement a separate `tenant_id` column across existing models. PDM mentioned `tenant_id` as a possible enterprise field, but existing backend architecture uses `hospital_id` as the operational tenant boundary.

Billing integration recommendation:

- Use `hospitalId`/`hospital_id` consistently for all hospital-owned billing entities.
- Do not introduce `tenant_id` in Sprint 1 unless a separate approved tenancy migration exists.
- If enterprise tenant separation is required later, treat it as a separate architecture and migration sprint.
- Every billing repository query must enforce `hospitalId`.

## 6. Existing Naming Conventions

| Area               | Existing Convention                                                      | Billing Requirement                                                  |
| ------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Prisma models      | PascalCase singular, e.g. `Patient`, `LabOrder`                          | Use singular PascalCase model names                                  |
| Database tables    | snake_case plural via model mapping, e.g. `patients`, `lab_orders`       | Use snake_case plural table mapping                                  |
| Prisma fields      | camelCase                                                                | Use camelCase in Prisma/application                                  |
| Database columns   | snake_case via field mapping                                             | Map physical names to snake_case                                     |
| Foreign keys       | camelCase `hospitalId`, mapped to `hospital_id`                          | Follow existing field style                                          |
| Timestamps         | `createdAt`, `updatedAt`, `deletedAt`                                    | Reuse exact names                                                    |
| Actor fields       | `createdBy`, `updatedBy`, `cancelledBy`, etc.                            | Use workflow-specific actor field names                              |
| Business numbers   | `patientId`, `appointmentNumber`, `prescriptionNumber`, `orderNumber`    | Use `invoiceNumber`, `paymentNumber`, `receiptNumber`, etc.          |
| Indexes            | Prisma `@@index([...])`; no custom mapped index names currently dominant | Follow existing index style unless project begins naming constraints |
| Unique constraints | Prisma `@@unique([...])`                                                 | Use composite hospital-scoped uniqueness                             |

## 7. Existing Relationships

Existing relationship strategy:

| Relationship Type          | Existing Pattern                                                                                          | Billing Guidance                                                                                                                                     |
| -------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospital ownership         | Required relation with `onDelete: Restrict`                                                               | Billing entities must use `Hospital` relation with restrict delete                                                                                   |
| Patient ownership          | Required relation with restrict for clinical/financial records                                            | PFA, charge sheets, invoices should restrict patient deletion                                                                                        |
| User actor relations       | Named relations for workflow actors                                                                       | Billing must use named relations to avoid ambiguity                                                                                                  |
| Child rows                 | Cascade used for dependent draft-like children, e.g. prescription items, lab order items under lab orders | Use cascade only for non-financially-effective children where safe; avoid cascade for ledger/transactions                                            |
| Optional clinical relation | `SetNull` for optional encounter/medical record references                                                | Billing source references may be optional and non-destructive                                                                                        |
| Polymorphic source         | Existing lab source uses `sourceType` and `sourceReference` strings                                       | Billing may use source module/reference pattern where FK is not practical, but strong financial objects should use explicit relations where approved |

## 8. Billing Integration Points

| Integration Point          | Existing Backend Area                        | Billing Usage                                        |
| -------------------------- | -------------------------------------------- | ---------------------------------------------------- |
| IAM/Auth                   | `authMiddleware`                             | Billing routes must be protected                     |
| Tenant validation          | `tenantMiddleware`                           | Billing routes must validate hospital context        |
| RBAC                       | `requirePermission`, `PERMISSIONS` constants | Add billing permissions                              |
| Audit                      | `auditMiddleware`, `AuditLog`                | Every billing endpoint audited                       |
| Number generation          | `NumberGeneratorService`, `NumberSequence`   | Generate financial business numbers                  |
| Patient                    | `Patient` model/module                       | PFA and patient billing history                      |
| Hospital                   | `Hospital` model/module                      | Hospital ownership and isolation                     |
| User                       | `User` model/module                          | Actor audit and approvals                            |
| Department                 | `Department` model/module                    | Source department on Charge Sheet                    |
| Taxes                      | `Tax` model/module                           | Reuse or carefully evolve for billing tax rules      |
| Masters                    | `CommonMaster` and MDM foundation            | May support non-core reference values                |
| Appointments               | `Appointment`                                | Future appointment charge source                     |
| Laboratory                 | `LabOrder`, `LabOrderItem`                   | Lab charge source trace                              |
| Prescriptions              | `Prescription`, `PrescriptionItem`           | Future pharmacy charge trace                         |
| Medical Records/Encounters | `Encounter`, `MedicalRecord`                 | Optional clinical source trace without PHI expansion |

## 9. New Models Required

Based on PDM v1.0 and existing schema, the Billing module requires new Prisma models for:

| New Model                     | Table Mapping                      | Notes                                                          |
| ----------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| `PatientFinancialAccount`     | `patient_financial_accounts`       | Must reference Hospital and Patient                            |
| `PatientFinancialLedgerEntry` | `patient_financial_ledger_entries` | Append-only ledger history                                     |
| `FinancialTransaction`        | `financial_transactions`           | Financial movement and source trace                            |
| `ChargeSheet`                 | `charge_sheets`                    | Department source document                                     |
| `PatientCharge`               | `patient_charges`                  | Individual billable event                                      |
| `BillingService`              | `billing_services`                 | Billable service master                                        |
| `BillingServiceVersion`       | `billing_service_versions`         | Versioned pricing/service snapshot                             |
| `PricingRule`                 | `pricing_rules`                    | Pricing policy                                                 |
| `DiscountRule`                | `discount_rules`                   | Discount policy                                                |
| `Currency`                    | `currencies`                       | Currency reference if not handled by CommonMaster              |
| `Invoice`                     | `invoices`                         | Billing-owned formal payment demand                            |
| `InvoiceLine`                 | `invoice_lines`                    | Invoice composition                                            |
| `Payment`                     | `payments`                         | Payment event                                                  |
| `PaymentAllocation`           | `payment_allocations`              | Payment-to-invoice allocation                                  |
| `Receipt`                     | `receipts`                         | Proof of successful payment                                    |
| `Refund`                      | `refunds`                          | Money return workflow                                          |
| `Adjustment`                  | `adjustments`                      | Auditable correction                                           |
| `Reversal`                    | `reversals`                        | Auditable offset                                               |
| `WriteOff`                    | `write_offs`                       | Finance governance event                                       |
| `BadDebtClassification`       | `bad_debt_classifications`         | Unrecoverable balance classification                           |
| `FinancialHold`               | `financial_holds`                  | Governance hold                                                |
| `CollectionCase`              | `collection_cases`                 | Outstanding balance follow-up                                  |
| `CollectionAction`            | `collection_actions`               | Collection timeline                                            |
| `FinancialPeriod`             | `financial_periods`                | Closing/lock period                                            |
| `BillingConfiguration`        | `billing_configurations`           | Hospital billing configuration                                 |
| `ApprovalDecision`            | `approval_decisions`               | Financial approval record                                      |
| `FinancialAuditEvidence`      | `financial_audit_evidence`         | Persisted financial evidence if separate from central AuditLog |

Potential naming adjustment:

The existing schema already has `AuditLog`; if `FinancialAuditEvidence` is introduced, it must not duplicate request audit. It should represent immutable financial business evidence required by PDM, while `AuditLog` remains operational/API audit.

## 10. Existing Models To Extend

Billing should extend existing Prisma models only by adding relation arrays and, where approved, sequence enum support.

| Existing Model              | Required Extension                                                                                   | Rationale                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `Hospital`                  | Add relation arrays for billing entities                                                             | Maintain hospital ownership and navigation                                      |
| `Patient`                   | Add relation arrays for PFA, charge sheets, charges, invoices, payments if direct relation is chosen | Patient billing history                                                         |
| `User`                      | Add named relation arrays for billing actor fields                                                   | Created/updated/posted/finalized/paid/approved/refunded/corrected/locked actors |
| `Department`                | Add relation arrays for source charge sheets where explicit relation is used                         | Department charge source accountability                                         |
| `Tax`                       | Consider extending or reusing before creating separate `TaxRule`                                     | Avoid duplicate tax master concepts                                             |
| `NumberSequenceEntity`      | Add billing document sequence values                                                                 | Reuse shared NumberGeneratorService                                             |
| `Permission` seed/constants | Add billing permission codes outside Prisma schema                                                   | RBAC integration                                                                |
| `Role` seed/config          | Assign billing permissions to approved roles                                                         | RBAC integration                                                                |

Do not modify:

- Existing primary keys
- Existing unique constraints
- Existing table names
- Existing field names
- Existing clinical workflow semantics

## 11. Enum Changes

Required enum additions for Billing should be introduced as new enums, except for `NumberSequenceEntity`.

| Enum Area                            | Recommendation                                                                                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NumberSequenceEntity                 | Extend with billing entities: CHARGE_SHEET, PATIENT_CHARGE, FINANCIAL_TRANSACTION, PAYMENT, RECEIPT, REFUND, ADJUSTMENT, REVERSAL, WRITE_OFF, COLLECTION_CASE; INVOICE already exists |
| PFA status                           | New enum                                                                                                                                                                              |
| Ledger entry type                    | New enum                                                                                                                                                                              |
| Financial transaction type/direction | New enums                                                                                                                                                                             |
| Charge sheet status                  | New enum                                                                                                                                                                              |
| Charge status/posting/coverage       | New enums                                                                                                                                                                             |
| Catalog/service status               | New enum or reuse carefully if exact lifecycle matches                                                                                                                                |
| Invoice status                       | New enum                                                                                                                                                                              |
| Payment status/method/settlement     | New enums                                                                                                                                                                             |
| Receipt status                       | New enum                                                                                                                                                                              |
| Refund status                        | New enum                                                                                                                                                                              |
| Adjustment/reversal/write-off status | New enums                                                                                                                                                                             |
| Hold type/status                     | New enums                                                                                                                                                                             |
| Collection status/action/aging       | New enums                                                                                                                                                                             |
| Financial period status              | New enum                                                                                                                                                                              |
| Approval decision                    | New enum                                                                                                                                                                              |

Existing string statuses should not be retrofitted during Billing Sprint 1. That would be a cross-module breaking schema change.

## 12. Migration Strategy

Billing migration strategy must follow current project practice:

| Strategy Area             | Recommendation                                                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Migration location        | `backend/prisma/migrations`                                                                                                       |
| Migration naming          | Use sprint-specific folder name, e.g. `sprint_billing_1_prisma_schema` or timestamped equivalent consistent with current practice |
| Ordering                  | Enums first, master/reference entities, PFA/ledger, charges, invoices, payments, receipts, corrections, governance                |
| Existing schema safety    | Do not rename existing fields/tables/indexes                                                                                      |
| Existing migration safety | Do not rewrite historical migrations                                                                                              |
| Relation additions        | Add relation arrays to existing models only after new models are defined                                                          |
| Number sequence enum      | Extend enum in same migration where billing sequence usage begins                                                                 |
| Seed strategy             | Add billing permissions and safe reference data separately from schema migration where project convention allows                  |
| Validation                | Run Prisma validate, Prisma generate, migrate status, typecheck, lint, build, and tests                                           |

Recommended migration grouping:

1. Billing enum and financial master baseline
2. PFA, ledger, transaction baseline
3. Charge sheet and patient charge baseline
4. Invoice baseline
5. Payment, allocation, receipt baseline
6. Refund, adjustment, reversal baseline
7. Governance, collection, period, approval baseline

If Sprint 1 must generate the full schema at once, it should still be reviewed internally in this dependency order.

## 13. Backward Compatibility Risks

| Risk ID | Risk                                                                   | Impact                                             | Recommendation                                                        |
| ------- | ---------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------- |
| BIR-001 | Introducing `tenant_id` despite existing hospital-only tenant strategy | Cross-module inconsistency and middleware mismatch | Do not add `tenant_id` without separate approved tenancy architecture |
| BIR-002 | Creating duplicate tax model while `Tax` already exists                | Master-data fragmentation                          | Reuse or intentionally extend Tax through approved schema decision    |
| BIR-003 | Reusing `CommonMaster` for financial documents                         | Loss of domain integrity                           | Use dedicated billing models for financial records                    |
| BIR-004 | Adding cascade deletes on financial records                            | Audit/legal evidence loss                          | Use restrict/no destructive delete for financially effective records  |
| BIR-005 | Modifying existing status fields/enums                                 | Breaking existing modules                          | Add billing-specific enums only                                       |
| BIR-006 | Adding billing relations without named User relations                  | Prisma relation ambiguity                          | Use explicit relation names for every User actor role                 |
| BIR-007 | Ignoring existing NumberGeneratorService                               | Duplicate numbering logic                          | Reuse and extend NumberSequenceEntity                                 |
| BIR-008 | Inconsistent audit field naming                                        | Maintenance and query confusion                    | Follow existing `createdBy`, `updatedBy`, workflow actor field names  |
| BIR-009 | Excessive direct clinical references                                   | PHI exposure and coupling                          | Use minimal source references and avoid clinical-detail duplication   |
| BIR-010 | Large monolithic migration without review checkpoints                  | Harder rollback/debug                              | Split or review by dependency group                                   |

## 14. Prisma Generation Order

Recommended generation order for schema additions:

1. Extend `NumberSequenceEntity` with approved billing sequence values.
2. Add billing lifecycle enums.
3. Add master/reference billing models:
   - Currency
   - PricingRule
   - DiscountRule
   - BillingConfiguration
   - BillingService
   - BillingServiceVersion
4. Decide Tax reuse/extension:
   - Prefer existing `Tax` unless PDM-specific `TaxRule` behavior requires a separate approved model.
5. Add Patient Financial Account models:
   - PatientFinancialAccount
   - FinancialTransaction
   - PatientFinancialLedgerEntry
6. Add charge models:
   - ChargeSheet
   - PatientCharge
7. Add invoice models:
   - Invoice
   - InvoiceLine
8. Add payment models:
   - Payment
   - PaymentAllocation
   - Receipt
9. Add correction models:
   - Refund
   - Adjustment
   - Reversal
10. Add governance models:

- ApprovalDecision
- FinancialHold
- CollectionCase
- CollectionAction
- WriteOff
- BadDebtClassification
- FinancialPeriod

11. Add financial audit evidence model only if it is not represented sufficiently by `AuditLog`.
12. Add relation arrays to:

- Hospital
- Patient
- User
- Department
- existing source models only where approved.

13. Generate Prisma client and resolve relation-name conflicts.
14. Validate migrations and run full quality gates.

## 15. Final Recommendation

Billing can integrate cleanly into the existing backend, but it must follow existing production architecture rather than introducing a parallel financial platform.

Final recommendations:

| Recommendation                                                                                                                           | Decision                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Use existing `Hospital` as tenant boundary                                                                                               | Required                                   |
| Do not introduce `tenant_id` in Sprint 1                                                                                                 | Required unless separately approved        |
| Reuse `User`, `Role`, `Permission`, `UserHospital`, and `UserHospitalRole`                                                               | Required                                   |
| Reuse existing middleware order: authentication, tenant validation, permission validation, request validation, audit logging, controller | Required                                   |
| Reuse `NumberSequence` and `NumberGeneratorService`                                                                                      | Required                                   |
| Use dedicated billing models for financial records                                                                                       | Required                                   |
| Reuse or carefully extend existing `Tax` model before creating duplicate tax rules                                                       | Requires decision during schema generation |
| Use Prisma enums for financial lifecycle states                                                                                          | Recommended                                |
| Use `version` optimistic locking for all mutable financial workflow entities                                                             | Required                                   |
| Use `deletedAt` only where PDM permits soft delete                                                                                       | Required                                   |
| Avoid cascade deletion for financially effective records                                                                                 | Required                                   |
| Preserve existing migrations and schema names                                                                                            | Required                                   |

Next approved activity:

Generate Production-Ready Prisma Schema.

This analysis does not approve Prisma code, migrations, API implementation, or backend business logic. It is the integration guide for the next schema-generation sprint.
