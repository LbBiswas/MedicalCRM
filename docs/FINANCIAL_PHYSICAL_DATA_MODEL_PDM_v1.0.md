# Financial Physical Data Model (PDM)

## Document Metadata

| Attribute             | Value                                                      |
| --------------------- | ---------------------------------------------------------- |
| Project               | Hospital Management System                                 |
| Domain                | Billing & Patient Financial Account                        |
| Document              | Financial Physical Data Model                              |
| Version               | v1.0                                                       |
| Date                  | 2026-07-24                                                 |
| Status                | IMPLEMENTATION READY                                       |
| Source Baseline 1     | BPFA Business Architecture v1.2 - ARCHITECTURE FROZEN      |
| Source Baseline 2     | Financial Business Rules FBR-1 v1.2 - ARCHITECTURE FROZEN  |
| Source Baseline 3     | Financial Domain Model DM-1 v1.1 - ARCHITECTURE FROZEN     |
| Source Baseline 4     | Financial Logical Data Model LDM v1.0 - DRAFT ARCHITECTURE |
| Implementation Status | APPROVED FOR SCHEMA DERIVATION AFTER GOVERNANCE ACCEPTANCE |

## 1 Executive Summary

The Financial Physical Data Model translates the approved Financial Logical Data Model into an implementation-ready physical architecture baseline for the Billing & Patient Financial Account domain.

This document is the final architecture artifact before coding begins. It defines physical entities, recommended database types, relationships, keys, business identifiers, uniqueness rules, indexing strategy, enums, audit fields, soft-delete rules, concurrency strategy, transaction boundaries, multi-tenant isolation, security considerations, and implementation sequencing.

This document does not include SQL scripts, Prisma syntax, migration scripts, repository code, service code, controller code, or API implementation. It provides sufficient physical design detail for a Senior Backend Engineer to derive Prisma models, database migrations, repositories, services, REST APIs, validation, Swagger, and tests while preserving BPFA, FBR, DM-1, and LDM rules.

## 2 Physical Entity Catalog

| Physical Entity                  | Purpose                                    | Description                                                                                                     | Dependencies                                               | Owner                         | Lifecycle                                                                     |
| -------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| patient_financial_accounts       | Patient financial source of truth          | One patient-level financial account per approved patient/hospital financial context                             | hospitals, patients                                        | BPFA Financial Core           | Active, on hold, closed; retained permanently                                 |
| patient_financial_ledger_entries | Chronological financial history            | Immutable ledger entries for charges, invoices, payments, refunds, adjustments, reversals, advances, write-offs | patient_financial_accounts                                 | BPFA Financial Core / Finance | Append-only; retained permanently                                             |
| financial_transactions           | Auditable financial movement               | Transaction-level financial event backing ledger impact                                                         | patient_financial_accounts, ledger entries, source objects | BPFA Financial Core / Finance | Created by approved event; corrected by new event                             |
| charge_sheets                    | Department source document                 | Group of department-originated charges before posting                                                           | hospitals, patients, departments/users                     | Source Department             | Draft, submitted, verified, posted, cancelled, archived                       |
| patient_charges                  | Individual billable event                  | One billable patient charge created from charge sheet and catalog snapshot                                      | charge_sheets, billing_service_versions                    | Source Department / Billing   | Draft through terminal charged states                                         |
| billing_services                 | Billable service identity                  | Master business identity for billable service                                                                   | hospitals                                                  | Catalog Governance            | Draft, submitted, approved, active, inactive                                  |
| billing_service_versions         | Versioned service/pricing snapshot         | Effective-date governed version of service name, pricing, unit, tax/discount applicability                      | billing_services, pricing_rules, tax_rules                 | Catalog Governance            | Draft, approved, active, superseded, inactive                                 |
| pricing_rules                    | Pricing policy definition                  | Governs how service pricing is selected at business level                                                       | hospitals                                                  | Catalog Governance            | Draft, approved, active, superseded, retired                                  |
| discount_rules                   | Discount policy definition                 | Governs discount eligibility and approval requirement                                                           | hospitals                                                  | Billing / Finance Governance  | Draft, approved, active, inactive, retired                                    |
| tax_rules                        | Tax applicability policy                   | Defines tax category and applicability for financial calculation                                                | hospitals                                                  | Finance Governance            | Draft, approved, active, superseded, inactive                                 |
| currencies                       | Monetary denomination reference            | Supported currency catalog                                                                                      | enterprise/hospital policy                                 | Finance Governance            | Active, inactive                                                              |
| invoices                         | Formal payment demand                      | Billing-owned invoice generated from posted charges                                                             | patient_financial_accounts, patients                       | Billing Department            | Draft, pending, partially paid, paid, cancelled, partially refunded, refunded |
| invoice_lines                    | Invoice composition                        | Line-level charge coverage and amount snapshot                                                                  | invoices, patient_charges                                  | Billing Department            | Created with invoice; immutable after finalization                            |
| payments                         | Payment attempt or completed money receipt | Payment against invoice or approved advance scenario                                                            | invoices, patient_financial_accounts, currencies           | Billing / Cashier             | Pending, completed, failed, void, partially refunded, refunded                |
| payment_allocations              | Payment-to-invoice allocation              | Allocation of completed payment value to invoice responsibility                                                 | payments, invoices                                         | Billing / Finance             | Applied; corrected through financial correction                               |
| receipts                         | Proof of successful payment                | Immutable receipt issued after completed payment                                                                | payments, invoices                                         | Billing / Cashier             | Issued, reissued copy, void reference only if policy permits                  |
| refunds                          | Approved money return                      | Refund against completed payment or advance balance                                                             | payments, invoices, approvals                              | Billing / Finance             | Requested, approved, rejected, completed, failed, cancelled                   |
| adjustments                      | Auditable financial correction             | Adjustment to financial effect without mutating original event                                                  | financial_transactions, approvals                          | Billing / Finance             | Requested, approved, applied, rejected                                        |
| reversals                        | Auditable offset                           | Reversal of previous financial effect                                                                           | financial_transactions, approvals                          | Billing / Finance             | Requested, approved, applied, rejected                                        |
| write_offs                       | Approved non-collection event              | Finance-governed write-off of outstanding responsibility                                                        | patient_financial_accounts, invoices, approvals            | Finance Governance            | Requested, approved, applied, rejected                                        |
| bad_debt_classifications         | Unrecoverable balance classification       | Finance classification of outstanding balance                                                                   | patient_financial_accounts, collection_cases               | Finance Governance            | Candidate, classified, reviewed, resolved                                     |
| financial_holds                  | Financial restriction/hold                 | Hold on account, invoice, refund, or collection workflow without direct ledger mutation                         | target financial object                                    | Billing / Finance Governance  | Placed, active, released, expired, escalated                                  |
| collection_cases                 | Outstanding balance follow-up              | Collection case for overdue or eligible outstanding balance                                                     | patient_financial_accounts, invoices                       | Billing / Finance             | Eligible, active, on hold, resolved, closed                                   |
| collection_actions               | Collection activity log                    | Non-ledger-mutating collection actions and follow-up history                                                    | collection_cases                                           | Billing / Finance             | Append-only action history                                                    |
| financial_periods                | Financial closing period                   | Period governance for closing, reconciliation, and locks                                                        | hospitals                                                  | Finance Governance            | Open, closing, closed, locked                                                 |
| billing_configurations           | Hospital billing settings                  | Governed hospital-level billing configuration                                                                   | hospitals                                                  | Hospital Admin / Finance      | Draft, approved, active, superseded                                           |
| approval_decisions               | Governance approval record                 | Approval/rejection/escalation for exceptional financial actions                                                 | target financial object                                    | Finance Governance            | Requested, approved, rejected, expired, superseded                            |
| audit_evidence                   | Financial audit evidence                   | Actor, action, reason, source, prior/resulting state evidence                                                   | all financial actions                                      | Enterprise Audit Governance   | Append-only; retained permanently                                             |

## 3 Physical Attributes

Standard fields apply to all tenant-owned entities unless explicitly excluded:

| Attribute Name | Recommended Database Type | Nullable | Default                 | Business Meaning                             | Derived/Stored | Generated | Unique | Indexed Recommendation                 | Audit Requirement                  |
| -------------- | ------------------------- | -------- | ----------------------- | -------------------------------------------- | -------------- | --------- | ------ | -------------------------------------- | ---------------------------------- |
| id             | UUID                      | No       | Generated               | Technical identity                           | Stored         | Yes       | Yes    | Primary lookup                         | Required                           |
| hospital_id    | UUID                      | No       | None                    | Hospital isolation                           | Stored         | No        | No     | Index with status/date/business number | Required                           |
| tenant_id      | UUID                      | Yes      | None                    | Tenant isolation when separate from hospital | Stored         | No        | No     | Index where tenant filtering required  | Required                           |
| created_by     | UUID                      | No       | Current actor           | Creator                                      | Stored         | No        | No     | Audit lookup                           | Required                           |
| created_at     | Timestamp with timezone   | No       | Current timestamp       | Creation time                                | Stored         | Yes       | No     | Sorting/audit                          | Required                           |
| updated_by     | UUID                      | Yes      | Current actor on update | Last updater                                 | Stored         | No        | No     | Audit lookup                           | Required on update                 |
| updated_at     | Timestamp with timezone   | No       | Current timestamp       | Last update time                             | Stored         | Yes       | No     | Sorting/audit                          | Required                           |
| deleted_at     | Timestamp with timezone   | Yes      | Null                    | Soft delete marker                           | Stored         | No        | No     | Filter active records                  | Required where soft delete applies |
| version        | Integer                   | No       | 1                       | Optimistic locking version                   | Stored         | Yes       | No     | Concurrency checks                     | Required                           |
| correlation_id | String length 100         | Yes      | Request correlation     | Trace correlation                            | Stored         | No        | No     | Audit trace                            | Required for financial workflows   |

### Entity-Specific Attributes

| Entity                           | Attribute Name              | Recommended Database Type    | Nullable | Default           | Business Meaning                  | Derived/Stored          | Generated | Unique                                       | Indexed Recommendation    | Audit Requirement                       |
| -------------------------------- | --------------------------- | ---------------------------- | -------- | ----------------- | --------------------------------- | ----------------------- | --------- | -------------------------------------------- | ------------------------- | --------------------------------------- |
| patient_financial_accounts       | pfa_number                  | String length 50             | No       | Generated         | Business account number           | Stored                  | Yes       | Unique per hospital                          | Lookup/search             | Required                                |
| patient_financial_accounts       | patient_id                  | UUID                         | No       | None              | Patient owner                     | Stored                  | No        | Unique active scope if policy requires       | Hospital+patient lookup   | Required                                |
| patient_financial_accounts       | status                      | Enum                         | No       | ACTIVE            | Account status                    | Stored                  | No        | No                                           | Status filter             | Required                                |
| patient_financial_accounts       | current_balance             | Decimal precision 18 scale 2 | No       | 0                 | Derived current balance snapshot  | Derived/stored snapshot | No        | No                                           | Reporting                 | Required                                |
| patient_financial_accounts       | outstanding_amount          | Decimal precision 18 scale 2 | No       | 0                 | Current outstanding snapshot      | Derived/stored snapshot | No        | No                                           | Collections               | Required                                |
| patient_financial_accounts       | advance_balance             | Decimal precision 18 scale 2 | No       | 0                 | Available advance snapshot        | Derived/stored snapshot | No        | No                                           | Payment lookup            | Required                                |
| patient_financial_ledger_entries | ledger_entry_number         | String length 60             | No       | Generated         | Ledger entry reference            | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| patient_financial_ledger_entries | pfa_id                      | UUID                         | No       | None              | Parent account                    | Stored                  | No        | No                                           | PFA history               | Required                                |
| patient_financial_ledger_entries | transaction_id              | UUID                         | No       | None              | Backing transaction               | Stored                  | No        | Unique if one entry per transaction          | Transaction trace         | Required                                |
| patient_financial_ledger_entries | entry_type                  | Enum                         | No       | None              | Debit/credit/neutral meaning      | Stored                  | No        | No                                           | Reporting                 | Required                                |
| patient_financial_ledger_entries | amount                      | Decimal precision 18 scale 2 | No       | None              | Entry amount                      | Stored                  | No        | No                                           | Reporting                 | Required                                |
| patient_financial_ledger_entries | balance_after               | Decimal precision 18 scale 2 | No       | None              | Balance after entry               | Stored                  | No        | No                                           | Account statement         | Required                                |
| patient_financial_ledger_entries | entry_date                  | Timestamp with timezone      | No       | Current timestamp | Business entry time               | Stored                  | Yes       | No                                           | Ledger sorting            | Required                                |
| financial_transactions           | transaction_number          | String length 60             | No       | Generated         | Financial transaction reference   | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| financial_transactions           | pfa_id                      | UUID                         | No       | None              | Financial account                 | Stored                  | No        | No                                           | PFA transaction history   | Required                                |
| financial_transactions           | transaction_type            | Enum                         | No       | None              | Charge/payment/refund/etc.        | Stored                  | No        | No                                           | Reporting                 | Required                                |
| financial_transactions           | direction                   | Enum                         | No       | None              | Debit/credit/neutral              | Stored                  | No        | No                                           | Reporting                 | Required                                |
| financial_transactions           | amount                      | Decimal precision 18 scale 2 | No       | None              | Financial amount                  | Stored                  | No        | No                                           | Reporting                 | Required                                |
| financial_transactions           | source_entity               | String length 80             | No       | None              | Source object type                | Stored                  | No        | No                                           | Traceability              | Required                                |
| financial_transactions           | source_id                   | UUID                         | No       | None              | Source object identity            | Stored                  | No        | No                                           | Traceability              | Required                                |
| financial_transactions           | reason                      | String length 500            | Yes      | Null              | Business reason                   | Stored                  | No        | No                                           | Audit search              | Required for corrections                |
| charge_sheets                    | charge_sheet_number         | String length 60             | No       | Generated         | Department source document number | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| charge_sheets                    | patient_id                  | UUID                         | No       | None              | Patient charged                   | Stored                  | No        | No                                           | Patient billing history   | Required                                |
| charge_sheets                    | source_department_id        | UUID                         | Yes      | Null              | Originating department            | Stored                  | No        | No                                           | Department filter         | Required where department source exists |
| charge_sheets                    | source_module               | Enum                         | No       | None              | Originating module                | Stored                  | No        | No                                           | Source filter             | Required                                |
| charge_sheets                    | status                      | Enum                         | No       | DRAFT             | Charge sheet lifecycle            | Stored                  | No        | No                                           | Status filter             | Required                                |
| charge_sheets                    | verified_by                 | UUID                         | Yes      | Null              | Department verifier               | Stored                  | No        | No                                           | Audit                     | Required on verification                |
| charge_sheets                    | verified_at                 | Timestamp with timezone      | Yes      | Null              | Verification time                 | Stored                  | No        | No                                           | Audit                     | Required on verification                |
| charge_sheets                    | cancellation_reason         | String length 500            | Yes      | Null              | Cancellation reason               | Stored                  | No        | No                                           | Audit                     | Required if cancelled                   |
| patient_charges                  | charge_number               | String length 60             | No       | Generated         | Charge reference                  | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| patient_charges                  | charge_sheet_id             | UUID                         | No       | None              | Parent charge sheet               | Stored                  | No        | No                                           | Sheet detail              | Required                                |
| patient_charges                  | patient_id                  | UUID                         | No       | None              | Patient charged                   | Stored                  | No        | No                                           | Patient history           | Required                                |
| patient_charges                  | service_version_id          | UUID                         | Yes      | Null              | Catalog version                   | Stored                  | No        | No                                           | Catalog trace             | Required unless custom                  |
| patient_charges                  | service_snapshot            | JSON                         | No       | None              | Historical service/price context  | Stored                  | No        | No                                           | Audit/reporting as needed | Required                                |
| patient_charges                  | quantity                    | Decimal precision 12 scale 3 | No       | 1                 | Quantity charged                  | Stored                  | No        | No                                           | Reporting                 | Required                                |
| patient_charges                  | amount                      | Decimal precision 18 scale 2 | No       | None              | Charge amount                     | Stored                  | No        | No                                           | Reporting                 | Required                                |
| patient_charges                  | status                      | Enum                         | No       | DRAFT             | Charge lifecycle                  | Stored                  | No        | No                                           | Status filter             | Required                                |
| patient_charges                  | posting_status              | Enum                         | No       | NOT_POSTED        | PFA posting state                 | Stored                  | No        | No                                           | Invoice eligibility       | Required                                |
| patient_charges                  | invoice_coverage_status     | Enum                         | No       | NOT_INVOICED      | Invoice coverage                  | Derived/stored snapshot | No        | No                                           | Invoice eligibility       | Required                                |
| billing_services                 | service_code                | String length 50             | No       | Assigned          | Billable service code             | Stored                  | No        | Unique per hospital                          | Lookup/search             | Required                                |
| billing_services                 | service_name                | String length 200            | No       | None              | Service name                      | Stored                  | No        | No                                           | Search                    | Required                                |
| billing_services                 | category                    | String length 100            | No       | None              | Service category                  | Stored                  | No        | No                                           | Filter                    | Required                                |
| billing_services                 | status                      | Enum                         | No       | DRAFT             | Service lifecycle                 | Stored                  | No        | No                                           | Status filter             | Required                                |
| billing_service_versions         | service_id                  | UUID                         | No       | None              | Parent service                    | Stored                  | No        | Composite unique with version                | Version lookup            | Required                                |
| billing_service_versions         | version_number              | Integer                      | No       | 1                 | Service version                   | Stored                  | Yes       | Composite unique                             | Version lookup            | Required                                |
| billing_service_versions         | effective_from              | Date                         | No       | None              | Start date                        | Stored                  | No        | No                                           | Effective lookup          | Required                                |
| billing_service_versions         | effective_to                | Date                         | Yes      | Null              | End date                          | Stored                  | No        | No                                           | Effective lookup          | Required                                |
| billing_service_versions         | price                       | Decimal precision 18 scale 2 | No       | None              | Approved price                    | Stored                  | No        | No                                           | Reporting                 | Required                                |
| billing_service_versions         | unit                        | String length 50             | No       | None              | Billing unit                      | Stored                  | No        | No                                           | Display/filter            | Required                                |
| billing_service_versions         | approval_status             | Enum                         | No       | DRAFT             | Version approval                  | Stored                  | No        | No                                           | Eligibility               | Required                                |
| pricing_rules                    | rule_code                   | String length 50             | No       | Assigned          | Pricing rule code                 | Stored                  | No        | Unique per hospital                          | Lookup                    | Required                                |
| pricing_rules                    | rule_name                   | String length 150            | No       | None              | Pricing rule name                 | Stored                  | No        | No                                           | Search                    | Required                                |
| pricing_rules                    | pricing_basis               | String length 100            | No       | None              | Logical pricing basis             | Stored                  | No        | No                                           | Filter                    | Required                                |
| pricing_rules                    | status                      | Enum                         | No       | DRAFT             | Rule status                       | Stored                  | No        | No                                           | Eligibility               | Required                                |
| discount_rules                   | rule_code                   | String length 50             | No       | Assigned          | Discount rule code                | Stored                  | No        | Unique per hospital                          | Lookup                    | Required                                |
| discount_rules                   | rule_name                   | String length 150            | No       | None              | Discount name                     | Stored                  | No        | No                                           | Search                    | Required                                |
| discount_rules                   | authorization_level         | String length 100            | No       | None              | Approval requirement              | Stored                  | No        | No                                           | Governance                | Required                                |
| discount_rules                   | status                      | Enum                         | No       | DRAFT             | Rule status                       | Stored                  | No        | No                                           | Eligibility               | Required                                |
| tax_rules                        | rule_code                   | String length 50             | No       | Assigned          | Tax rule code                     | Stored                  | No        | Unique per hospital                          | Lookup                    | Required                                |
| tax_rules                        | rule_name                   | String length 150            | No       | None              | Tax name                          | Stored                  | No        | No                                           | Search                    | Required                                |
| tax_rules                        | tax_category                | String length 100            | No       | None              | Tax classification                | Stored                  | No        | No                                           | Reporting                 | Required                                |
| tax_rules                        | status                      | Enum                         | No       | DRAFT             | Rule status                       | Stored                  | No        | No                                           | Eligibility               | Required                                |
| currencies                       | currency_code               | String length 3              | No       | Assigned          | Currency identifier               | Stored                  | No        | Unique                                       | Lookup                    | Required                                |
| currencies                       | currency_name               | String length 100            | No       | None              | Currency name                     | Stored                  | No        | No                                           | Search                    | Required                                |
| currencies                       | active                      | Boolean                      | No       | true              | Usability                         | Stored                  | No        | No                                           | Filter                    | Required                                |
| invoices                         | invoice_number              | String length 60             | No       | Generated         | Invoice identifier                | Stored                  | Yes       | Unique per hospital                          | Lookup/search             | Required                                |
| invoices                         | pfa_id                      | UUID                         | No       | None              | Patient account                   | Stored                  | No        | No                                           | Account invoices          | Required                                |
| invoices                         | patient_id                  | UUID                         | No       | None              | Patient                           | Stored                  | No        | No                                           | Patient billing history   | Required                                |
| invoices                         | status                      | Enum                         | No       | DRAFT             | Invoice status                    | Stored                  | No        | No                                           | Status filter             | Required                                |
| invoices                         | invoice_date                | Date                         | No       | Current date      | Invoice business date             | Stored                  | Yes       | No                                           | Sorting/reporting         | Required                                |
| invoices                         | gross_amount                | Decimal precision 18 scale 2 | No       | 0                 | Gross amount                      | Derived/stored snapshot | No        | No                                           | Reporting                 | Required                                |
| invoices                         | discount_amount             | Decimal precision 18 scale 2 | No       | 0                 | Discount amount                   | Derived/stored snapshot | No        | No                                           | Reporting                 | Required                                |
| invoices                         | tax_amount                  | Decimal precision 18 scale 2 | No       | 0                 | Tax amount                        | Derived/stored snapshot | No        | No                                           | Reporting                 | Required                                |
| invoices                         | net_payable_amount          | Decimal precision 18 scale 2 | No       | 0                 | Payable amount                    | Derived/stored snapshot | No        | No                                           | Collections/payment       | Required                                |
| invoices                         | paid_amount                 | Decimal precision 18 scale 2 | No       | 0                 | Paid amount                       | Derived/stored snapshot | No        | No                                           | Collections/payment       | Required                                |
| invoices                         | outstanding_amount          | Decimal precision 18 scale 2 | No       | 0                 | Outstanding balance               | Derived/stored snapshot | No        | No                                           | Collections               | Required                                |
| invoices                         | cancellation_reason         | String length 500            | Yes      | Null              | Cancellation reason               | Stored                  | No        | No                                           | Audit                     | Required if cancelled                   |
| invoice_lines                    | invoice_id                  | UUID                         | No       | None              | Parent invoice                    | Stored                  | No        | No                                           | Invoice details           | Required                                |
| invoice_lines                    | charge_id                   | UUID                         | No       | None              | Covered charge                    | Stored                  | No        | Composite uniqueness as needed               | Charge coverage           | Required                                |
| invoice_lines                    | service_snapshot            | JSON                         | No       | None              | Historical service context        | Stored                  | No        | No                                           | Reproducibility           | Required                                |
| invoice_lines                    | quantity                    | Decimal precision 12 scale 3 | No       | None              | Invoiced quantity                 | Stored                  | No        | No                                           | Reporting                 | Required                                |
| invoice_lines                    | line_amount                 | Decimal precision 18 scale 2 | No       | None              | Line amount                       | Stored                  | No        | No                                           | Reporting                 | Required                                |
| invoice_lines                    | discount_amount             | Decimal precision 18 scale 2 | No       | 0                 | Discount on line                  | Stored                  | No        | No                                           | Reporting                 | Required                                |
| invoice_lines                    | tax_amount                  | Decimal precision 18 scale 2 | No       | 0                 | Tax on line                       | Stored                  | No        | No                                           | Reporting                 | Required                                |
| payments                         | payment_number              | String length 60             | No       | Generated         | Payment identifier                | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| payments                         | invoice_id                  | UUID                         | Yes      | Null              | Target invoice                    | Stored                  | No        | No                                           | Invoice payments          | Required unless advance                 |
| payments                         | pfa_id                      | UUID                         | No       | None              | Patient account                   | Stored                  | No        | No                                           | Account payment history   | Required                                |
| payments                         | status                      | Enum                         | No       | PENDING           | Payment lifecycle                 | Stored                  | No        | No                                           | Status filter             | Required                                |
| payments                         | payment_method              | Enum                         | No       | None              | Payment method                    | Stored                  | No        | No                                           | Reporting                 | Required                                |
| payments                         | amount                      | Decimal precision 18 scale 2 | No       | None              | Payment amount                    | Stored                  | No        | No                                           | Reporting                 | Required                                |
| payments                         | available_allocation_amount | Decimal precision 18 scale 2 | No       | 0                 | Available amount to allocate      | Derived/stored snapshot | No        | No                                           | Allocation workflows      | Required                                |
| payments                         | payment_date                | Timestamp with timezone      | No       | Current timestamp | Payment event time                | Stored                  | Yes       | No                                           | Sorting/reporting         | Required                                |
| payments                         | settlement_status           | Enum                         | Yes      | Null              | Finance settlement state          | Stored                  | No        | No                                           | Reconciliation            | Required where applicable               |
| payment_allocations              | allocation_number           | String length 60             | No       | Generated         | Allocation identifier             | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| payment_allocations              | payment_id                  | UUID                         | No       | None              | Source payment                    | Stored                  | No        | No                                           | Payment allocations       | Required                                |
| payment_allocations              | invoice_id                  | UUID                         | No       | None              | Target invoice                    | Stored                  | No        | No                                           | Invoice allocations       | Required                                |
| payment_allocations              | amount                      | Decimal precision 18 scale 2 | No       | None              | Allocated amount                  | Stored                  | No        | No                                           | Reporting                 | Required                                |
| payment_allocations              | allocation_date             | Timestamp with timezone      | No       | Current timestamp | Allocation time                   | Stored                  | Yes       | No                                           | Sorting/audit             | Required                                |
| receipts                         | receipt_number              | String length 60             | No       | Generated         | Receipt identifier                | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| receipts                         | payment_id                  | UUID                         | No       | None              | Completed payment                 | Stored                  | No        | Unique for original receipt                  | Payment receipt lookup    | Required                                |
| receipts                         | invoice_id                  | UUID                         | Yes      | Null              | Related invoice                   | Stored                  | No        | No                                           | Invoice receipts          | Required where applicable               |
| receipts                         | receipt_amount              | Decimal precision 18 scale 2 | No       | None              | Amount proven                     | Stored                  | No        | No                                           | Reporting                 | Required                                |
| receipts                         | issued_at                   | Timestamp with timezone      | No       | Current timestamp | Issue time                        | Stored                  | Yes       | No                                           | Sorting/audit             | Required                                |
| receipts                         | is_reissue                  | Boolean                      | No       | false             | Copy/reissue indicator            | Stored                  | No        | No                                           | Audit                     | Required                                |
| refunds                          | refund_number               | String length 60             | No       | Generated         | Refund identifier                 | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| refunds                          | payment_id                  | UUID                         | No       | None              | Refunded payment                  | Stored                  | No        | No                                           | Payment refunds           | Required                                |
| refunds                          | invoice_id                  | UUID                         | Yes      | Null              | Related invoice                   | Stored                  | No        | No                                           | Invoice refunds           | Required where applicable               |
| refunds                          | status                      | Enum                         | No       | REQUESTED         | Refund lifecycle                  | Stored                  | No        | No                                           | Status filter             | Required                                |
| refunds                          | amount                      | Decimal precision 18 scale 2 | No       | None              | Refund amount                     | Stored                  | No        | No                                           | Reporting                 | Required                                |
| refunds                          | reason                      | String length 500            | No       | None              | Refund reason                     | Stored                  | No        | No                                           | Audit                     | Required                                |
| refunds                          | approval_id                 | UUID                         | Yes      | Null              | Approval decision                 | Stored                  | No        | No                                           | Governance                | Required where policy requires          |
| adjustments                      | adjustment_number           | String length 60             | No       | Generated         | Adjustment identifier             | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| adjustments                      | original_transaction_id     | UUID                         | No       | None              | Original event                    | Stored                  | No        | No                                           | Correction trace          | Required                                |
| adjustments                      | amount                      | Decimal precision 18 scale 2 | No       | None              | Adjustment amount                 | Stored                  | No        | No                                           | Reporting                 | Required                                |
| adjustments                      | reason                      | String length 500            | No       | None              | Adjustment reason                 | Stored                  | No        | No                                           | Audit                     | Required                                |
| adjustments                      | status                      | Enum                         | No       | REQUESTED         | Adjustment lifecycle              | Stored                  | No        | No                                           | Status filter             | Required                                |
| adjustments                      | approval_id                 | UUID                         | Yes      | Null              | Approval decision                 | Stored                  | No        | No                                           | Governance                | Required where policy requires          |
| reversals                        | reversal_number             | String length 60             | No       | Generated         | Reversal identifier               | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| reversals                        | original_transaction_id     | UUID                         | No       | None              | Original event                    | Stored                  | No        | No                                           | Reversal trace            | Required                                |
| reversals                        | amount                      | Decimal precision 18 scale 2 | No       | None              | Reversal amount                   | Stored                  | No        | No                                           | Reporting                 | Required                                |
| reversals                        | reason                      | String length 500            | No       | None              | Reversal reason                   | Stored                  | No        | No                                           | Audit                     | Required                                |
| reversals                        | status                      | Enum                         | No       | REQUESTED         | Reversal lifecycle                | Stored                  | No        | No                                           | Status filter             | Required                                |
| write_offs                       | write_off_number            | String length 60             | No       | Generated         | Write-off identifier              | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| write_offs                       | pfa_id                      | UUID                         | No       | None              | Patient account                   | Stored                  | No        | No                                           | Account governance        | Required                                |
| write_offs                       | invoice_id                  | UUID                         | Yes      | Null              | Related invoice                   | Stored                  | No        | No                                           | Invoice governance        | Required where invoice-specific         |
| write_offs                       | amount                      | Decimal precision 18 scale 2 | No       | None              | Write-off amount                  | Stored                  | No        | No                                           | Reporting                 | Required                                |
| write_offs                       | reason                      | String length 500            | No       | None              | Write-off reason                  | Stored                  | No        | No                                           | Audit                     | Required                                |
| write_offs                       | status                      | Enum                         | No       | REQUESTED         | Write-off status                  | Stored                  | No        | No                                           | Status filter             | Required                                |
| bad_debt_classifications         | bad_debt_number             | String length 60             | No       | Generated         | Bad debt reference                | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| bad_debt_classifications         | pfa_id                      | UUID                         | No       | None              | Patient account                   | Stored                  | No        | No                                           | Account governance        | Required                                |
| bad_debt_classifications         | collection_case_id          | UUID                         | Yes      | Null              | Related collection case           | Stored                  | No        | No                                           | Collection trace          | Required where applicable               |
| bad_debt_classifications         | reason                      | String length 500            | No       | None              | Classification reason             | Stored                  | No        | No                                           | Audit                     | Required                                |
| bad_debt_classifications         | status                      | Enum                         | No       | CANDIDATE         | Classification status             | Stored                  | No        | No                                           | Status filter             | Required                                |
| financial_holds                  | hold_number                 | String length 60             | No       | Generated         | Hold identifier                   | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| financial_holds                  | target_entity               | String length 80             | No       | None              | Target object type                | Stored                  | No        | No                                           | Target lookup             | Required                                |
| financial_holds                  | target_id                   | UUID                         | No       | None              | Target object identity            | Stored                  | No        | No                                           | Target lookup             | Required                                |
| financial_holds                  | hold_type                   | Enum                         | No       | None              | Hold type                         | Stored                  | No        | No                                           | Filter                    | Required                                |
| financial_holds                  | status                      | Enum                         | No       | ACTIVE            | Hold lifecycle                    | Stored                  | No        | No                                           | Status filter             | Required                                |
| financial_holds                  | reason                      | String length 500            | No       | None              | Hold reason                       | Stored                  | No        | No                                           | Audit                     | Required                                |
| financial_holds                  | released_reason             | String length 500            | Yes      | Null              | Release reason                    | Stored                  | No        | No                                           | Audit                     | Required when released                  |
| collection_cases                 | collection_case_number      | String length 60             | No       | Generated         | Collection reference              | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| collection_cases                 | pfa_id                      | UUID                         | No       | None              | Patient account                   | Stored                  | No        | No                                           | Account collections       | Required                                |
| collection_cases                 | invoice_id                  | UUID                         | Yes      | Null              | Outstanding invoice               | Stored                  | No        | No                                           | Invoice collections       | Required where invoice-specific         |
| collection_cases                 | outstanding_amount_snapshot | Decimal precision 18 scale 2 | No       | None              | Outstanding amount at case start  | Stored                  | No        | No                                           | Reporting                 | Required                                |
| collection_cases                 | aging_bucket                | Enum                         | No       | None              | Aging classification              | Derived/stored snapshot | No        | No                                           | Collections               | Required                                |
| collection_cases                 | status                      | Enum                         | No       | ELIGIBLE          | Collection status                 | Stored                  | No        | No                                           | Status filter             | Required                                |
| collection_actions               | collection_case_id          | UUID                         | No       | None              | Parent case                       | Stored                  | No        | No                                           | Case timeline             | Required                                |
| collection_actions               | action_type                 | Enum                         | No       | None              | Follow-up action                  | Stored                  | No        | No                                           | Activity filter           | Required                                |
| collection_actions               | action_notes                | String length 1000           | Yes      | Null              | Action description                | Stored                  | No        | No                                           | Audit/search              | Optional                                |
| collection_actions               | action_at                   | Timestamp with timezone      | No       | Current timestamp | Action time                       | Stored                  | Yes       | No                                           | Timeline                  | Required                                |
| financial_periods                | period_code                 | String length 50             | No       | Assigned          | Period identity                   | Stored                  | No        | Unique per hospital                          | Lookup                    | Required                                |
| financial_periods                | period_name                 | String length 100            | No       | None              | Period name                       | Stored                  | No        | No                                           | Search                    | Required                                |
| financial_periods                | start_date                  | Date                         | No       | None              | Period start                      | Stored                  | No        | Composite unique recommended                 | Period lookup             | Required                                |
| financial_periods                | end_date                    | Date                         | No       | None              | Period end                        | Stored                  | No        | Composite unique recommended                 | Period lookup             | Required                                |
| financial_periods                | status                      | Enum                         | No       | OPEN              | Period lifecycle                  | Stored                  | No        | No                                           | Status filter             | Required                                |
| billing_configurations           | configuration_code          | String length 50             | No       | Assigned          | Configuration identity            | Stored                  | No        | Unique per hospital/category/effective scope | Lookup                    | Required                                |
| billing_configurations           | configuration_category      | String length 100            | No       | None              | Config category                   | Stored                  | No        | No                                           | Filter                    | Required                                |
| billing_configurations           | configuration_value         | JSON                         | No       | None              | Governed setting                  | Stored                  | No        | No                                           | Not normally indexed      | Required                                |
| billing_configurations           | status                      | Enum                         | No       | DRAFT             | Config status                     | Stored                  | No        | No                                           | Status filter             | Required                                |
| approval_decisions               | approval_number             | String length 60             | No       | Generated         | Approval reference                | Stored                  | Yes       | Unique per hospital                          | Lookup                    | Required                                |
| approval_decisions               | target_entity               | String length 80             | No       | None              | Approval target type              | Stored                  | No        | No                                           | Target lookup             | Required                                |
| approval_decisions               | target_id                   | UUID                         | No       | None              | Approval target                   | Stored                  | No        | No                                           | Target lookup             | Required                                |
| approval_decisions               | decision                    | Enum                         | No       | PENDING           | Approval state                    | Stored                  | No        | No                                           | Status filter             | Required                                |
| approval_decisions               | reason                      | String length 500            | No       | None              | Decision reason                   | Stored                  | No        | No                                           | Audit                     | Required                                |
| approval_decisions               | decided_by                  | UUID                         | Yes      | Null              | Approver                          | Stored                  | No        | No                                           | Audit                     | Required on decision                    |
| approval_decisions               | decided_at                  | Timestamp with timezone      | Yes      | Null              | Decision time                     | Stored                  | No        | No                                           | Audit                     | Required on decision                    |
| audit_evidence                   | target_entity               | String length 80             | No       | None              | Audited object type               | Stored                  | No        | No                                           | Target lookup             | Required                                |
| audit_evidence                   | target_id                   | UUID                         | No       | None              | Audited object                    | Stored                  | No        | No                                           | Target lookup             | Required                                |
| audit_evidence                   | action                      | String length 100            | No       | None              | Audited action                    | Stored                  | No        | No                                           | Audit filter              | Required                                |
| audit_evidence                   | actor_id                    | UUID                         | No       | None              | Responsible actor                 | Stored                  | No        | No                                           | Actor audit               | Required                                |
| audit_evidence                   | action_reason               | String length 500            | Yes      | Null              | Reason                            | Stored                  | No        | No                                           | Audit search              | Required where applicable               |
| audit_evidence                   | prior_state                 | JSON                         | Yes      | Null              | Prior state evidence              | Stored                  | No        | No                                           | Not normally indexed      | Required for state changes              |
| audit_evidence                   | resulting_state             | JSON                         | Yes      | Null              | Resulting state evidence          | Stored                  | No        | No                                           | Not normally indexed      | Required for state changes              |

## 4 Primary Keys

| Entity                 | Primary Key | Generation Strategy                 | UUID / Sequence Recommendation | Business Identifier                                      |
| ---------------------- | ----------- | ----------------------------------- | ------------------------------ | -------------------------------------------------------- |
| All financial entities | id          | System-generated technical identity | UUID recommended               | Separate immutable business number/code where applicable |
| currencies             | id          | System-generated technical identity | UUID recommended               | currency_code                                            |
| audit_evidence         | id          | System-generated technical identity | UUID recommended               | Target action reference plus audit identity              |

Business numbers should be generated by a governed number-generation mechanism. Technical primary keys must not be exposed as the only business identifier for financial documents.

## 5 Foreign Key Relationships

| Parent Entity              | Child Entity                     | FK Column               | Relationship Type                              | Cascade Strategy                     | Delete Strategy                       | Update Strategy          |
| -------------------------- | -------------------------------- | ----------------------- | ---------------------------------------------- | ------------------------------------ | ------------------------------------- | ------------------------ |
| hospitals                  | patient_financial_accounts       | hospital_id             | One-to-many                                    | No cascade delete                    | Restrict when financial records exist | Restrict identity update |
| patients                   | patient_financial_accounts       | patient_id              | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict identity update |
| patient_financial_accounts | patient_financial_ledger_entries | pfa_id                  | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| patient_financial_accounts | financial_transactions           | pfa_id                  | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| charge_sheets              | patient_charges                  | charge_sheet_id         | One-to-many                                    | No cascade delete                    | Restrict after charge creation        | Restrict                 |
| billing_services           | billing_service_versions         | service_id              | One-to-many                                    | No cascade delete after use          | Restrict                              | Restrict                 |
| billing_service_versions   | patient_charges                  | service_version_id      | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| patient_financial_accounts | invoices                         | pfa_id                  | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| invoices                   | invoice_lines                    | invoice_id              | One-to-many                                    | No cascade delete after finalization | Restrict                              | Restrict                 |
| patient_charges            | invoice_lines                    | charge_id               | One-to-many where partial invoicing applies    | No cascade delete                    | Restrict                              | Restrict                 |
| invoices                   | payments                         | invoice_id              | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| patient_financial_accounts | payments                         | pfa_id                  | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| payments                   | payment_allocations              | payment_id              | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| invoices                   | payment_allocations              | invoice_id              | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| payments                   | receipts                         | payment_id              | One-to-one or one-to-many for reissue tracking | No cascade delete                    | Restrict                              | Restrict                 |
| payments                   | refunds                          | payment_id              | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| financial_transactions     | adjustments                      | original_transaction_id | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| financial_transactions     | reversals                        | original_transaction_id | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| patient_financial_accounts | write_offs                       | pfa_id                  | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| patient_financial_accounts | collection_cases                 | pfa_id                  | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| collection_cases           | collection_actions               | collection_case_id      | One-to-many                                    | No cascade delete                    | Restrict                              | Restrict                 |
| collection_cases           | bad_debt_classifications         | collection_case_id      | Zero-or-one / one-to-one by policy             | No cascade delete                    | Restrict                              | Restrict                 |
| approval_decisions         | refunds                          | approval_id             | One-to-many or one-to-one by workflow          | No cascade delete                    | Restrict                              | Restrict                 |
| approval_decisions         | adjustments                      | approval_id             | One-to-many or one-to-one by workflow          | No cascade delete                    | Restrict                              | Restrict                 |

Polymorphic target references such as target_entity and target_id require service-level referential validation and audit controls because they represent governance targets across multiple financial entities.

## 6 Unique Constraints

| Entity                           | Unique Constraint Recommendation                                                         | Type                               |
| -------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------- |
| patient_financial_accounts       | hospital_id + pfa_number                                                                 | Business key                       |
| patient_financial_accounts       | hospital_id + patient_id + active financial context where policy requires one active PFA | Composite business rule            |
| patient_financial_ledger_entries | hospital_id + ledger_entry_number                                                        | Business key                       |
| financial_transactions           | hospital_id + transaction_number                                                         | Business key                       |
| charge_sheets                    | hospital_id + charge_sheet_number                                                        | Business key                       |
| patient_charges                  | hospital_id + charge_number                                                              | Business key                       |
| patient_charges                  | hospital_id + source module + source event reference where available                     | Duplicate prevention               |
| billing_services                 | hospital_id + service_code                                                               | Natural key                        |
| billing_service_versions         | service_id + version_number                                                              | Version key                        |
| pricing_rules                    | hospital_id + rule_code                                                                  | Natural key                        |
| discount_rules                   | hospital_id + rule_code                                                                  | Natural key                        |
| tax_rules                        | hospital_id + rule_code                                                                  | Natural key                        |
| currencies                       | currency_code                                                                            | Natural key                        |
| invoices                         | hospital_id + invoice_number                                                             | Business key                       |
| invoice_lines                    | invoice_id + charge_id + line sequence where applicable                                  | Charge coverage key                |
| payments                         | hospital_id + payment_number                                                             | Business key                       |
| payment_allocations              | hospital_id + allocation_number                                                          | Business key                       |
| receipts                         | hospital_id + receipt_number                                                             | Business key                       |
| receipts                         | payment_id + original receipt indicator                                                  | Prevent duplicate original receipt |
| refunds                          | hospital_id + refund_number                                                              | Business key                       |
| adjustments                      | hospital_id + adjustment_number                                                          | Business key                       |
| reversals                        | hospital_id + reversal_number                                                            | Business key                       |
| write_offs                       | hospital_id + write_off_number                                                           | Business key                       |
| bad_debt_classifications         | hospital_id + bad_debt_number                                                            | Business key                       |
| financial_holds                  | hospital_id + hold_number                                                                | Business key                       |
| collection_cases                 | hospital_id + collection_case_number                                                     | Business key                       |
| financial_periods                | hospital_id + period_code                                                                | Business key                       |
| financial_periods                | hospital_id + start_date + end_date                                                      | Period overlap governance support  |
| billing_configurations           | hospital_id + configuration_code                                                         | Business key                       |
| approval_decisions               | hospital_id + approval_number                                                            | Business key                       |

## 7 Index Strategy

| Index Purpose             | Recommended Entity / Field Groups                                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospital scoping          | hospital_id on all tenant-owned financial entities                                                                                              |
| Business number lookup    | hospital_id + business number on PFA, charge sheet, charge, invoice, payment, receipt, refund, adjustment, reversal, write-off, collection case |
| Patient financial history | hospital_id + patient_id on PFA, charge sheet, charge, invoice                                                                                  |
| PFA ledger history        | pfa_id + entry_date on ledger entries and financial transactions                                                                                |
| Invoice worklists         | hospital_id + status + invoice_date; hospital_id + outstanding_amount + status                                                                  |
| Payment worklists         | hospital_id + status + payment_date; invoice_id + status                                                                                        |
| Receipt lookup            | hospital_id + receipt_number; payment_id                                                                                                        |
| Refund worklists          | hospital_id + status + created_at                                                                                                               |
| Charge posting worklists  | hospital_id + status + posting_status                                                                                                           |
| Invoice eligibility       | hospital_id + posting_status + invoice_coverage_status on charges                                                                               |
| Catalog search            | hospital_id + service_code; hospital_id + service_name; hospital_id + category + status                                                         |
| Effective pricing lookup  | service_id + effective_from + effective_to + approval_status                                                                                    |
| Collection worklists      | hospital_id + status + aging_bucket; invoice_id + status                                                                                        |
| Financial holds           | hospital_id + target_entity + target_id + status                                                                                                |
| Approval queues           | hospital_id + decision + target_entity + created_at                                                                                             |
| Audit lookup              | target_entity + target_id; actor_id + action time; correlation_id                                                                               |
| Reporting                 | financial period/date fields on invoices, payments, transactions, refunds, write-offs                                                           |

## 8 Enum Catalog

| Enum Name                | Values                                                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PfaStatus                | ACTIVE, ON_HOLD, CLOSED                                                                                                                                                             |
| LedgerEntryType          | DEBIT, CREDIT, NEUTRAL                                                                                                                                                              |
| FinancialTransactionType | CHARGE_POSTED, INVOICE_FINALIZED, PAYMENT_COMPLETED, PAYMENT_ALLOCATED, RECEIPT_ISSUED, REFUND_COMPLETED, ADJUSTMENT_APPLIED, REVERSAL_APPLIED, WRITE_OFF_APPLIED, ADVANCE_RECEIVED |
| FinancialDirection       | DEBIT, CREDIT, NEUTRAL                                                                                                                                                              |
| ChargeSheetStatus        | DRAFT, SUBMITTED, VERIFIED, POSTED, CANCELLED, ARCHIVED                                                                                                                             |
| ChargeStatus             | DRAFT, SUBMITTED, VERIFIED, POSTED, PARTIALLY_INVOICED, FULLY_INVOICED, CANCELLED, ADJUSTED, REVERSED                                                                               |
| PostingStatus            | NOT_POSTED, POSTED                                                                                                                                                                  |
| InvoiceCoverageStatus    | NOT_INVOICED, PARTIALLY_INVOICED, FULLY_INVOICED                                                                                                                                    |
| SourceModule             | APPOINTMENT, LABORATORY, PHARMACY, IPD, PROCEDURE, RADIOLOGY, EMERGENCY, MANUAL, OTHER                                                                                              |
| CatalogStatus            | DRAFT, SUBMITTED, APPROVED, ACTIVE, INACTIVE, SUPERSEDED, RETIRED                                                                                                                   |
| ApprovalStatus           | DRAFT, PENDING, APPROVED, REJECTED, EXPIRED, SUPERSEDED                                                                                                                             |
| InvoiceStatus            | DRAFT, PENDING, PARTIALLY_PAID, PAID, CANCELLED, PARTIALLY_REFUNDED, REFUNDED                                                                                                       |
| PaymentStatus            | PENDING, COMPLETED, FAILED, VOID, PARTIALLY_REFUNDED, REFUNDED                                                                                                                      |
| PaymentMethod            | CASH, CARD, UPI, BANK_TRANSFER, INSURANCE, CORPORATE, ADVANCE, OTHER                                                                                                                |
| SettlementStatus         | NOT_REQUIRED, PENDING, SETTLED, FAILED, RECONCILIATION_REQUIRED                                                                                                                     |
| ReceiptStatus            | ISSUED, REISSUED_COPY                                                                                                                                                               |
| RefundStatus             | REQUESTED, APPROVED, REJECTED, COMPLETED, FAILED, CANCELLED                                                                                                                         |
| AdjustmentStatus         | REQUESTED, APPROVED, APPLIED, REJECTED, CANCELLED                                                                                                                                   |
| ReversalStatus           | REQUESTED, APPROVED, APPLIED, REJECTED, CANCELLED                                                                                                                                   |
| WriteOffStatus           | REQUESTED, APPROVED, APPLIED, REJECTED, CANCELLED                                                                                                                                   |
| BadDebtStatus            | CANDIDATE, CLASSIFIED, REVIEWED, RESOLVED                                                                                                                                           |
| HoldType                 | INSURANCE, DISPUTE, COMPLIANCE, ADMINISTRATIVE, COLLECTION, REFUND, OTHER                                                                                                           |
| HoldStatus               | PLACED, ACTIVE, RELEASED, EXPIRED, ESCALATED                                                                                                                                        |
| CollectionStatus         | ELIGIBLE, ACTIVE, ON_HOLD, RESOLVED, WRITTEN_OFF_CANDIDATE, CLOSED                                                                                                                  |
| CollectionActionType     | CALL, MESSAGE, NOTICE, FOLLOW_UP, HOLD_PLACED, ESCALATED, RESOLVED, OTHER                                                                                                           |
| AgingBucket              | CURRENT, DAYS_1_30, DAYS_31_60, DAYS_61_90, DAYS_90_PLUS                                                                                                                            |
| FinancialPeriodStatus    | OPEN, CLOSING, CLOSED, LOCKED                                                                                                                                                       |
| ConfigurationStatus      | DRAFT, APPROVED, ACTIVE, SUPERSEDED, RETIRED                                                                                                                                        |
| ApprovalDecision         | PENDING, APPROVED, REJECTED, EXPIRED, ESCALATED, SUPERSEDED                                                                                                                         |

## 9 Audit Fields

All financial entities must include:

| Field          | Purpose                                                |
| -------------- | ------------------------------------------------------ |
| hospital_id    | Hospital isolation and tenant-scoped financial control |
| tenant_id      | Tenant isolation where separate from hospital          |
| created_by     | Actor who created the record                           |
| created_at     | Creation timestamp                                     |
| updated_by     | Actor who last updated the record                      |
| updated_at     | Last update timestamp                                  |
| deleted_at     | Soft delete marker where soft delete applies           |
| version        | Optimistic locking and concurrent update control       |
| correlation_id | Cross-service/request audit trace                      |

Additional workflow audit fields are required where applicable:

| Workflow           | Required Additional Audit                               |
| ------------------ | ------------------------------------------------------- |
| Verification       | verified_by, verified_at, verification decision/reason  |
| Posting            | posted_by, posted_at, posting source                    |
| Finalization       | finalized_by, finalized_at                              |
| Payment completion | completed_by, completed_at                              |
| Receipt issue      | issued_by, issued_at                                    |
| Refund approval    | requested_by, approved_by, approved_at, approval reason |
| Correction         | requested_by, approved_by, applied_by, reason           |
| Hold release       | released_by, released_at, release reason                |
| Period lock        | locked_by, locked_at, lock reason                       |

## 10 Soft Delete Strategy

| Entity Group                           | Soft Delete                                             | Reason                                    | Recovery Rules                                                           |
| -------------------------------------- | ------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| Financial documents and transactions   | No normal soft delete after financial effect            | Financial evidence must remain immutable  | Correct through cancellation, reversal, adjustment, refund, or write-off |
| Catalog and configuration entities     | Yes before financial use; inactive/superseded after use | Preserve historical pricing/configuration | Restore only if not superseded or financially conflicting                |
| Draft charge sheets and draft invoices | Yes if never financially effective                      | Operational cleanup with audit            | Restore before posting/finalization if governance permits                |
| Audit evidence                         | No                                                      | Audit must be append-only                 | No recovery path because deletion not allowed                            |
| Collection actions                     | No                                                      | Follow-up history must remain intact      | Correction by new action note                                            |
| Holds and approvals                    | No destructive delete                                   | Governance trace must remain visible      | Release/expire/supersede rather than delete                              |

## 11 Concurrency Strategy

| Area                           | Strategy                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| All mutable financial entities | Use version-based optimistic locking                                                |
| Invoice finalization           | Verify invoice version, charge eligibility, and charge coverage at finalization     |
| Payment posting                | Verify invoice/payment versions and outstanding amount before completion/allocation |
| Receipt generation             | Ensure completed payment has no duplicate original receipt                          |
| Refund                         | Verify payment refundable amount and refund version before approval/completion      |
| Adjustment and reversal        | Verify original transaction state and correction entity version                     |
| Write-off                      | Verify invoice/PFA outstanding state and write-off version                          |
| Catalog version activation     | Prevent overlapping active/effective versions for same service                      |
| Financial period lock          | Prevent financial mutation in locked period                                         |

Financial transaction protection requires atomic creation of financial transaction, ledger entry, and affected aggregate status/balance snapshot changes where the business event requires strong consistency.

## 12 Transaction Boundaries

| Business Operation            | Mandatory Atomic Boundary                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| Charge posting to PFA         | Charge status, financial transaction, ledger entry, PFA balance snapshot                              |
| Invoice creation/finalization | Invoice, invoice lines, charge coverage status, invoice totals                                        |
| Payment completion            | Payment status, financial transaction, ledger entry, invoice paid/outstanding snapshot                |
| Payment allocation            | Allocation entry, payment available amount, invoice paid/outstanding snapshot                         |
| Receipt generation            | Receipt creation and payment receipt status/evidence                                                  |
| Refund completion             | Refund status, payment refund status, financial transaction, ledger entry, invoice/PFA balance impact |
| Adjustment application        | Adjustment status, financial transaction, ledger entry, affected invoice/PFA snapshots                |
| Reversal application          | Reversal status, financial transaction, ledger entry, affected charge/invoice/PFA snapshots           |
| Write-off application         | Write-off status, approval state, financial transaction, ledger entry, collection/invoice/PFA state   |
| Financial period lock         | Period status, closing evidence, lock audit                                                           |

## 13 Referential Integrity Rules

| Rule Area               | Physical Integrity Rule                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mandatory references    | Patient, hospital, PFA, charge sheet, invoice, payment, and financial transaction references must exist before dependent financial records are created   |
| Optional references     | Optional references are allowed only for approved business scenarios such as advance payments or non-invoice-specific holds                              |
| Delete restrictions     | Financially effective records must not be hard deleted                                                                                                   |
| Historical preservation | Catalog, pricing, tax, discount, service, and configuration meaning must be snapshotted or versioned so historical financial records remain reproducible |
| Source preservation     | Charges, invoices, payments, receipts, corrections, and governance actions must remain traceable to source objects                                       |
| Period preservation     | Financial records belonging to locked periods cannot be directly mutated                                                                                 |
| Polymorphic targets     | target_entity and target_id references require business validation and audit because physical FK cannot cover all target types                           |

## 14 Naming Standards

| Object Type             | Standard                                                            |
| ----------------------- | ------------------------------------------------------------------- |
| Tables                  | snake_case plural business nouns                                    |
| Columns                 | snake_case business names                                           |
| Primary key columns     | id                                                                  |
| Foreign key columns     | referenced singular object plus _id                                 |
| Business number columns | object_name_number or established business term                     |
| Index names             | idx_entity_field_context                                            |
| Unique constraints      | uq_entity_business_scope                                            |
| Foreign key constraints | fk_child_parent_field                                               |
| Enum names              | PascalCase business enum names                                      |
| Enum values             | UPPER_SNAKE_CASE                                                    |
| Sequence names          | seq_hospital_entity_year where number generation is sequence-backed |

## 15 Multi-Tenant Strategy

| Area                  | Strategy                                                                                                             |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Hospital isolation    | All hospital-owned financial entities require hospital_id                                                            |
| Tenant isolation      | tenant_id is included where tenant boundary is separate or required by enterprise tenancy model                      |
| Business numbers      | Unique within hospital unless enterprise policy requires broader scope                                               |
| Shared reference data | currencies may be enterprise/global; hospital-specific activation can be represented through configuration if needed |
| Catalog data          | Billing service catalog is hospital-scoped unless enterprise shared catalog is approved later                        |
| Audit                 | Audit records must preserve hospital_id, actor, and correlation context                                              |
| Cross-hospital access | Not allowed without explicit enterprise authorization                                                                |

## 16 Performance Considerations

| Area                 | Consideration                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| High-volume entities | ledger entries, financial transactions, invoice lines, payments, audit evidence, collection actions                |
| Read-heavy entities  | patient financial accounts, invoices, receipts, catalog services, service versions                                 |
| Write-heavy entities | ledger entries, financial transactions, payments, allocations, audit evidence                                      |
| Archive candidates   | audit evidence, ledger entries, collection actions, historical receipts, old invoices, superseded catalog versions |
| Reporting            | Consider date/period-oriented indexing and future reporting projections                                            |
| Search               | Business number and patient-based lookup must be optimized                                                         |
| Statement generation | PFA ledger history requires efficient chronological retrieval                                                      |
| Financial worklists  | Status/date/hospital indexes are required for invoice, payment, refund, collection, and approval queues            |

## 17 Security Considerations

| Area                   | Recommendation                                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Financial data         | Treat all financial amounts, balances, refunds, write-offs, bad debt, and collection data as sensitive                                          |
| Patient financial data | Preserve patient context while minimizing clinical data exposure                                                                                |
| Audit                  | Audit records must not be user-editable                                                                                                         |
| Encryption             | Sensitive payment references, external settlement references, and personally sensitive notes should be evaluated for encryption or tokenization |
| Sensitive fields       | Payment details, refund reasons, write-off reasons, collection notes, approval comments, and audit evidence require strict access control       |
| Least privilege        | Access should align to Billing, Finance, Cashier, Department, Auditor, and Admin responsibilities                                               |
| Segregation of duties  | Approval decisions should distinguish requester and approver where policy requires                                                              |
| Tenant protection      | Every protected workflow must enforce hospital and tenant boundaries                                                                            |

## 18 Prisma Readiness Checklist

| Readiness Item                      | Status |
| ----------------------------------- | ------ |
| Physical entities identified        | READY  |
| Physical attributes defined         | READY  |
| Recommended database types provided | READY  |
| Relations identified                | READY  |
| Unique constraints identified       | READY  |
| Index recommendations identified    | READY  |
| Enum catalog defined                | READY  |
| Audit fields standardized           | READY  |
| Soft delete strategy defined        | READY  |
| Concurrency strategy defined        | READY  |
| Transaction boundaries defined      | READY  |
| Multi-tenant strategy defined       | READY  |

## 19 Backend Readiness Checklist

| Backend Artifact | Readiness                                                                    |
| ---------------- | ---------------------------------------------------------------------------- |
| Repositories     | READY to derive from aggregate/entity boundaries                             |
| Services         | READY to derive from business workflows, transactions, and invariants        |
| REST APIs        | READY to derive after API contract design                                    |
| Validation       | READY to derive from business constraints and enum catalog                   |
| Swagger          | READY after API contract design                                              |
| Testing          | READY to derive from transaction boundaries, invariants, and lifecycle rules |
| Audit Logging    | READY to derive from audit field and audit evidence model                    |
| RBAC             | READY to derive from BPFA/FBR role responsibilities                          |

## 20 Implementation Roadmap

| Sprint Order | Implementation Area                                                                                            | Dependency                     |
| ------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1            | Shared financial enums, audit standards, number generation conventions                                         | Existing IAM, hospitals, users |
| 2            | Master/reference financial setup: currencies, billing configurations, tax rules, discount rules, pricing rules | Sprint 1                       |
| 3            | Billing service catalog and service versions                                                                   | Sprint 2                       |
| 4            | Patient Financial Account and ledger foundation                                                                | Sprint 1                       |
| 5            | Charge Sheet and Patient Charge workflow                                                                       | Sprints 3 and 4                |
| 6            | Charge posting to PFA and financial transaction creation                                                       | Sprint 5                       |
| 7            | Invoice and invoice line generation/finalization                                                               | Sprint 6                       |
| 8            | Payment and payment allocation                                                                                 | Sprint 7                       |
| 9            | Receipt generation                                                                                             | Sprint 8                       |
| 10           | Refund workflow                                                                                                | Sprints 8 and 9                |
| 11           | Adjustment and reversal workflow                                                                               | Sprints 6 through 10           |
| 12           | Write-off, bad debt, financial holds, collection cases                                                         | Sprints 7 through 11           |
| 13           | Financial period, closing, reconciliation readiness                                                            | Sprints 8 through 12           |
| 14           | Reporting projections and audit review workflows                                                               | Prior financial workflows      |

## 21 Final Certification

The Financial Physical Data Model PDM v1.0 is implementation ready as an architecture artifact and may be used as the baseline for:

| Downstream Artifact | Certification                            |
| ------------------- | ---------------------------------------- |
| Prisma Schema       | READY FOR DERIVATION                     |
| Database Migration  | READY FOR DERIVATION                     |
| Repository Layer    | READY FOR DERIVATION                     |
| Service Layer       | READY FOR DERIVATION                     |
| REST APIs           | READY FOR CONTRACT DESIGN AND DERIVATION |
| Validation          | READY FOR DERIVATION                     |
| Swagger             | READY AFTER API CONTRACT DESIGN          |
| Testing             | READY FOR DERIVATION                     |

Status: IMPLEMENTATION READY.

This document preserves BPFA v1.2, FBR-1 v1.2, DM-1 v1.1, and LDM v1.0 architecture decisions and is the final architecture artifact before coding begins.
