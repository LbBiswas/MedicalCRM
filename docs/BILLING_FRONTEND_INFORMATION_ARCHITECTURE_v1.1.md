# Billing Frontend Information Architecture

## 1. Document Information

| Attribute       | Value                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Project         | Hospital Management System                                                                                                                             |
| Module          | Billing Frontend                                                                                                                                       |
| Document Type   | Information Architecture                                                                                                                               |
| Version         | v1.1                                                                                                                                                   |
| Status          | ARCHITECTURE FROZEN                                                                                                                                    |
| Author          | Enterprise Information Architecture Board                                                                                                              |
| Date            | 2026-07-24                                                                                                                                             |
| Source of Truth | Billing Frontend Business Architecture v1.1                                                                                                            |
| Scope           | Information organization, navigation structure, page hierarchy, user journeys, search architecture, and information relationships for Billing Frontend |

## 2. Version History

| Version |       Date | Description                                                                        | Status                        |
| ------- | ---------: | ---------------------------------------------------------------------------------- | ----------------------------- |
| v1.0    | 2026-07-24 | Initial Billing Frontend Information Architecture                                  | Approved with minor revisions |
| v1.1    | 2026-07-24 | Incorporated approved ARB recommendations ARB-001 through ARB-004                  | Architecture Review Revision  |
| v1.1    | 2026-07-24 | Approved and frozen as official Billing Frontend Information Architecture baseline | ARCHITECTURE FROZEN           |

## 3. Purpose

This document defines the Information Architecture for the Billing Frontend. It organizes billing information around the approved business architecture without redefining business rules, backend behavior, lifecycle rules, permissions, APIs, database structures, or user interface design.

The purpose is to establish what billing information exists, where it is presented, how users move between information contexts, and how financial information remains coherent across Patient Financial Account, Charge Sheet, Invoice, Payment, Receipt, Refund, and Financial Adjustment workflows.

## 4. Information Architecture Principles

| Principle                                    | Information Architecture Meaning                                                                                              |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Information follows business workflow        | Navigation and page grouping must reflect the approved billing journey                                                        |
| Patient Financial Account is primary context | Patient-level financial account is the main information anchor                                                                |
| Minimize unnecessary movement                | Users should reach related financial records from the current business context                                                |
| Single page responsibility                   | Each page represents one major information purpose                                                                            |
| No duplicated business information           | Repeated information should remain referential and contextual, not independently redefined                                    |
| Role-aware visibility                        | Users see information and actions according to business authority                                                             |
| Progressive disclosure                       | Summary information appears first; sensitive or detailed evidence appears only in detail contexts                             |
| Audit accessibility                          | Authorized users can reach audit-relevant status, actor, timestamp, and reason information                                    |
| Backend remains source of truth              | Frontend information presentation must not replace authoritative backend state                                                |
| Future extensibility                         | Information areas should allow future Insurance, Corporate Billing, Collections, Gateway, Settlement, and Reporting expansion |

## 5. Information Domains

| Domain                    | Primary Information Purpose                                   | Parent Context                                          | Child Context                                                             |
| ------------------------- | ------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------- |
| Patient Financial Account | Patient-level financial source of truth                       | Patient, Billing                                        | Ledger, Charge Sheets, Invoices, Payments, Receipts, Refunds, Adjustments |
| Charge Sheet              | Department-originated charge source document                  | Patient Financial Account, Patient                      | Charge lines, verification, posting, cancellation evidence                |
| Invoice                   | Formal payment demand from posted charges                     | Patient Financial Account, Charge Sheet                 | Invoice lines, payment eligibility, payment history                       |
| Payment                   | Money received against invoices or approved advance scenarios | Invoice, Patient Financial Account                      | Allocation, receipt, refund eligibility                                   |
| Receipt                   | Proof of completed payment                                    | Payment, Invoice                                        | Receipt detail and issue evidence                                         |
| Refund                    | Return of previously collected money                          | Payment, Invoice, Patient Financial Account             | Approval state, completion state, ledger effect                           |
| Financial Adjustment      | Auditable correction to financial position                    | Patient Financial Account and affected financial object | Adjustment reason, approval, application evidence                         |

## 6. Module Information Architecture

### 5.1 Patient Financial Account

| Attribute              | Information Definition                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| Purpose                | Provide the authoritative patient billing context                                                               |
| Primary Information    | Account identity, patient identity, current financial position, outstanding amount, ledger summary              |
| Secondary Information  | Related charge sheets, invoices, payments, receipts, refunds, adjustments, holds, audit references              |
| Relationships          | Belongs to one patient and hospital context; aggregates financial record visibility                             |
| Navigation Entry       | Billing dashboard, patient search, patient detail, invoice/payment/refund links                                 |
| Navigation Exit        | Charge sheet list/detail, invoice list/detail, payment detail, receipt detail, refund detail, adjustment detail |
| Parent Context         | Patient and Billing                                                                                             |
| Child Context          | Ledger entries and all related financial records                                                                |
| Business Dependencies  | Patient exists; hospital context exists; backend account status is authoritative                                |
| User Personas          | Receptionist, Billing Executive, Cashier, Billing Manager, Administrator, Auditor                               |
| Business Actions       | View account, review ledger, navigate to related records                                                        |
| Information Visibility | Role-aware; sensitive financial details visible only to authorized users                                        |
| Information Ownership  | Billing and Finance                                                                                             |
| Search Requirements    | Search by patient context and account identifiers where approved                                                |
| Filtering Requirements | Account status, balance state, date ranges, financial activity type                                             |
| Sorting Requirements   | Recent activity, account number, outstanding amount, patient name where available                               |
| Business States        | Active, restricted, closed, or equivalent backend-approved account states                                       |
| Information Hierarchy  | Summary first; ledger and related documents second; audit evidence in detail context                            |

### 5.2 Charge Sheet

| Attribute              | Information Definition                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Purpose                | Organize patient charges before posting to the Patient Financial Account                                  |
| Primary Information    | Charge sheet number, patient, source context, status, total, created/submitted/verified/posted indicators |
| Secondary Information  | Charge lines, service descriptions, pricing snapshots, cancellation or archive reason                     |
| Relationships          | Belongs to patient and hospital; contributes verified/posted charges to PFA and invoices                  |
| Navigation Entry       | PFA, Billing dashboard, charge sheet worklist                                                             |
| Navigation Exit        | Charge sheet detail, PFA, invoice generation context                                                      |
| Parent Context         | Patient Financial Account                                                                                 |
| Child Context          | Patient charges and lifecycle evidence                                                                    |
| Business Dependencies  | Patient financial account exists; charge source is valid                                                  |
| User Personas          | Billing Executive, Billing Manager, Administrator, Auditor                                                |
| Business Actions       | Create, edit while allowed, submit, verify, post, cancel, archive, view                                   |
| Information Visibility | Draft and operational views visible to authorized billing users; audit views visible to auditors          |
| Information Ownership  | Source Department before posting; Billing after posting                                                   |
| Search Requirements    | Search by charge sheet number, patient context, source context                                            |
| Filtering Requirements | Status, date range, source department, verification state                                                 |
| Sorting Requirements   | Created date, submitted date, status, total amount                                                        |
| Business States        | Draft, Submitted, Verified, Posted, Cancelled, Archived                                                   |
| Information Hierarchy  | Worklist summary; lifecycle status; charge detail; audit trail                                            |

### 5.3 Invoice

| Attribute              | Information Definition                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Purpose                | Present formal payment demand generated from posted charges                                                      |
| Primary Information    | Invoice number, patient, invoice status, payable amount, due/outstanding amount                                  |
| Secondary Information  | Invoice lines, source charge coverage, payment and cancellation information                                      |
| Relationships          | Generated from posted charges; paid through payments; visible in PFA                                             |
| Navigation Entry       | PFA, posted charge context, invoice worklist                                                                     |
| Navigation Exit        | Payment creation/review, receipt, PFA, invoice source charge detail                                              |
| Parent Context         | Patient Financial Account                                                                                        |
| Child Context          | Invoice lines, payments, allocations, receipts                                                                   |
| Business Dependencies  | Eligible posted charges exist                                                                                    |
| User Personas          | Billing Executive, Cashier, Billing Manager, Administrator, Auditor                                              |
| Business Actions       | Generate, view, review, cancel where permitted                                                                   |
| Information Visibility | Role-aware; patient-facing financial obligation details visible only to authorized users                         |
| Information Ownership  | Billing Department                                                                                               |
| Search Requirements    | Search by invoice number, patient, status                                                                        |
| Filtering Requirements | Status, date range, paid/unpaid state, amount range                                                              |
| Sorting Requirements   | Invoice date, due state, outstanding amount, status                                                              |
| Business States        | Draft or generated, payable/finalized where approved, paid, partially paid, cancelled, refunded where applicable |
| Information Hierarchy  | Invoice summary; lines and totals; payments and receipt links; audit evidence                                    |

### 5.4 Payment

| Attribute              | Information Definition                                                      |
| ---------------------- | --------------------------------------------------------------------------- |
| Purpose                | Present collected money and its relationship to invoices                    |
| Primary Information    | Payment number, amount, method, status, patient, invoice relationship       |
| Secondary Information  | Allocation details, cashier/actor, completion time, failure/void indicators |
| Relationships          | Applies to invoices; may create receipt; may support refund eligibility     |
| Navigation Entry       | Invoice detail, PFA, payment worklist                                       |
| Navigation Exit        | Receipt detail, refund context, invoice detail, PFA                         |
| Parent Context         | Invoice and Patient Financial Account                                       |
| Child Context          | Payment allocation and receipt                                              |
| Business Dependencies  | Payable invoice or approved advance scenario exists                         |
| User Personas          | Cashier, Billing Executive, Billing Manager, Administrator, Auditor         |
| Business Actions       | Record payment, view payment, review allocation                             |
| Information Visibility | Financial transaction details visible according to role                     |
| Information Ownership  | Billing Department with Finance oversight                                   |
| Search Requirements    | Search by payment number, invoice number, patient, method                   |
| Filtering Requirements | Status, method, date range, amount range                                    |
| Sorting Requirements   | Payment date, amount, status, method                                        |
| Business States        | Pending, completed, failed, voided, refunded where applicable               |
| Information Hierarchy  | Payment summary; allocation; receipt; refund relationship; audit evidence   |

### 5.5 Receipt

| Attribute              | Information Definition                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| Purpose                | Present immutable proof of completed payment                                                       |
| Primary Information    | Receipt number, payment, invoice, patient, amount, issue date                                      |
| Secondary Information  | payer context, copy/reissue context if approved, audit evidence                                    |
| Relationships          | Requires completed payment; references invoice or approved advance context                         |
| Navigation Entry       | Payment detail, invoice detail, PFA, receipt search                                                |
| Navigation Exit        | Payment detail, invoice detail, PFA                                                                |
| Parent Context         | Payment                                                                                            |
| Child Context          | Receipt evidence                                                                                   |
| Business Dependencies  | Completed payment exists                                                                           |
| User Personas          | Cashier, Billing Executive, Billing Manager, Administrator, Auditor, Receptionist where authorized |
| Business Actions       | View receipt, issue receipt, review receipt proof                                                  |
| Information Visibility | Role-aware and patient-facing where operationally approved                                         |
| Information Ownership  | Billing Department                                                                                 |
| Search Requirements    | Search by receipt number, payment number, invoice number, patient                                  |
| Filtering Requirements | Issue date, amount, payment method                                                                 |
| Sorting Requirements   | Issue date, receipt number, amount                                                                 |
| Business States        | Issued, retained, reissued copy state if approved                                                  |
| Information Hierarchy  | Receipt identity; payment reference; invoice reference; proof details                              |

### 5.6 Refund

| Attribute              | Information Definition                                                   |
| ---------------------- | ------------------------------------------------------------------------ |
| Purpose                | Present controlled return of previously collected money                  |
| Primary Information    | Refund number, patient, source payment/invoice, requested amount, status |
| Secondary Information  | Reason, approval decision, completion evidence, ledger effect            |
| Relationships          | References payment, invoice, PFA, and approval decision                  |
| Navigation Entry       | Payment detail, invoice detail, PFA, refund worklist                     |
| Navigation Exit        | Payment detail, invoice detail, PFA                                      |
| Parent Context         | Payment, Invoice, Patient Financial Account                              |
| Child Context          | Approval and completion evidence                                         |
| Business Dependencies  | Completed payment or refundable balance exists                           |
| User Personas          | Billing Manager, Billing Executive, Administrator, Auditor               |
| Business Actions       | Request, review, approve, complete, view                                 |
| Information Visibility | Restricted due to financial sensitivity and approval requirements        |
| Information Ownership  | Billing and Finance                                                      |
| Search Requirements    | Search by refund number, payment number, invoice number, patient         |
| Filtering Requirements | Status, date range, reason category, amount range                        |
| Sorting Requirements   | Request date, amount, status                                             |
| Business States        | Requested, approved, rejected, completed, cancelled where approved       |
| Information Hierarchy  | Refund summary; source evidence; approval detail; completion evidence    |

### 5.7 Financial Adjustment

| Attribute              | Information Definition                                                   |
| ---------------------- | ------------------------------------------------------------------------ |
| Purpose                | Present auditable financial correction without mutating original records |
| Primary Information    | Adjustment number, affected account/object, amount, reason, status       |
| Secondary Information  | approval context, ledger effect, original financial reference            |
| Relationships          | May affect PFA, charge, invoice, payment, refund, or ledger position     |
| Navigation Entry       | PFA, invoice/payment/refund detail, adjustment worklist                  |
| Navigation Exit        | Affected financial object, PFA                                           |
| Parent Context         | Patient Financial Account and affected financial record                  |
| Child Context          | Approval and application evidence                                        |
| Business Dependencies  | Correctable financial position exists                                    |
| User Personas          | Billing Manager, Billing Executive, Administrator, Auditor               |
| Business Actions       | Request, review, approve, apply, view                                    |
| Information Visibility | Restricted according to financial correction authority                   |
| Information Ownership  | Billing and Finance                                                      |
| Search Requirements    | Search by adjustment number, patient, affected record, reason            |
| Filtering Requirements | Status, date range, adjustment type, amount range                        |
| Sorting Requirements   | Created date, amount, status, adjustment type                            |
| Business States        | Requested, approved, rejected, applied, cancelled where approved         |
| Information Hierarchy  | Adjustment summary; affected record; reason; approval; ledger impact     |

## 7. Global Navigation Architecture

| Navigation Layer        | Information Purpose                                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Primary Navigation      | Exposes Billing as a major operational domain for authorized users                                                                     |
| Secondary Navigation    | Groups billing areas into Accounts, Charge Sheets, Invoices, Payments, Receipts, Refunds, and Adjustments                              |
| Context Navigation      | Keeps the user inside the current patient/account/invoice/payment context while moving to related records                              |
| Breadcrumb Strategy     | Shows the current path from Billing to patient/account to selected financial document                                                  |
| Cross-module Navigation | Allows entry from Patient Detail and future clinical/operational charge source contexts                                                |
| Deep Linking Readiness  | Every major information object should be reachable directly by authorized users                                                        |
| Role-based Navigation   | Hidden or unavailable areas reflect persona authority without changing backend enforcement                                             |
| Future Expansion        | Insurance, Corporate Billing, Gateway, Collections, Settlement, and Reporting may be added without changing current business hierarchy |

Recommended information flow:

```text
Billing Dashboard
  -> Patient Financial Accounts
  -> Patient Financial Account Detail
  -> Charge Sheets
  -> Invoices
  -> Payments
  -> Receipts
  -> Refunds
  -> Financial Adjustments
```

## 8. Page Hierarchy

| Page                             | Purpose                                                      | Parent Page                   | Child Pages                                                         | Accessible From                                    | Accessible To                                                | Displayed Information                                            | Available Business Actions                                      | Role Visibility                                                   | Dependencies                      | Exit Paths                                |
| -------------------------------- | ------------------------------------------------------------ | ----------------------------- | ------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------- | ----------------------------------------- |
| Billing Dashboard                | Summarize billing work areas and actionable financial queues | HMS Shell                     | Billing worklists                                                   | Main navigation                                    | PFA, Charge Sheets, Invoices, Payments, Refunds, Adjustments | Worklist summaries, status counts, pending financial actions     | Navigate to work areas                                          | Authorized billing users                                          | Billing access                    | Dashboard, module pages                   |
| Patient Financial Accounts       | Find and review patient financial account records            | Billing Dashboard             | PFA Detail                                                          | Billing navigation, Patient context                | PFA Detail                                                   | Account list, patient context, balance state, status             | Search, filter, view                                            | Receptionist, Billing Executive, Cashier, Manager, Admin, Auditor | Patient and billing records       | Billing Dashboard, Patient Detail         |
| Patient Financial Account Detail | Present complete patient financial context                   | PFA List, Patient Detail      | Charge Sheet, Invoice, Payment, Receipt, Refund, Adjustment details | PFA List, Patient Detail, related records          | Related financial records                                    | Account summary, ledger, balances, related documents             | View, navigate, initiate allowed workflows                      | Role-aware                                                        | Existing PFA                      | PFA List, Patient Detail, related records |
| Charge Sheet List                | Present charge sheet operational worklist                    | Billing Dashboard, PFA Detail | Charge Sheet Detail                                                 | Billing navigation, PFA Detail                     | Charge Sheet Detail, PFA Detail                              | Charge sheet number, patient, status, total, lifecycle dates     | Create, view, filter, sort                                      | Billing Executive, Manager, Admin, Auditor                        | PFA and patient context           | Billing Dashboard, PFA Detail             |
| Charge Sheet Detail              | Present charge sheet and charge line evidence                | Charge Sheet List, PFA Detail | Related Invoice/PFA                                                 | Charge Sheet List, PFA Detail                      | PFA, Invoice context                                         | Status, charge lines, verification/posting/cancellation evidence | Edit while allowed, submit, verify, post, cancel, archive, view | Role-aware                                                        | Charge sheet exists               | Charge Sheet List, PFA, Invoice           |
| Invoice List                     | Present invoice worklist                                     | Billing Dashboard, PFA Detail | Invoice Detail                                                      | Billing navigation, PFA Detail                     | Invoice Detail, Payment                                      | Invoice number, patient, status, payable/outstanding amount      | Generate where eligible, view, filter, sort                     | Billing Executive, Cashier, Manager, Admin, Auditor               | Posted charges                    | Billing Dashboard, PFA                    |
| Invoice Detail                   | Present invoice obligation and payment status                | Invoice List, PFA Detail      | Payment, Receipt, Refund                                            | Invoice List, PFA Detail                           | Payment, Receipt, Refund, PFA                                | Invoice lines, totals, status, payments, receipts                | View, cancel where permitted, start payment                     | Role-aware                                                        | Invoice exists                    | Invoice List, PFA, Payment                |
| Payment List                     | Present payment worklist and payment history                 | Billing Dashboard, PFA Detail | Payment Detail                                                      | Billing navigation, Invoice Detail, PFA            | Payment Detail, Receipt                                      | Payment number, amount, method, status, invoice/patient          | Record payment where permitted, view                            | Cashier, Billing Executive, Manager, Admin, Auditor               | Payable invoice or payment exists | Billing Dashboard, Invoice, PFA           |
| Payment Detail                   | Present payment evidence and allocation                      | Payment List, Invoice Detail  | Receipt, Refund                                                     | Payment List, Invoice Detail, PFA                  | Receipt, Refund, Invoice, PFA                                | Amount, method, allocation, status, completion evidence          | View, navigate to receipt/refund                                | Role-aware                                                        | Payment exists                    | Payment List, Invoice, PFA                |
| Receipt List                     | Present receipt lookup and history                           | Billing Dashboard, PFA Detail | Receipt Detail                                                      | Billing navigation, Payment Detail, Invoice Detail | Receipt Detail                                               | Receipt number, patient, amount, issue date                      | View, filter, sort                                              | Cashier, Billing Executive, Manager, Admin, Auditor               | Completed payment                 | Billing Dashboard, Payment, Invoice, PFA  |
| Receipt Detail                   | Present proof of payment                                     | Receipt List, Payment Detail  | None                                                                | Receipt List, Payment Detail, Invoice Detail       | Payment, Invoice, PFA                                        | Receipt identity, payment reference, invoice reference, amount   | View proof, print/export if approved later                      | Role-aware                                                        | Receipt exists                    | Receipt List, Payment, Invoice, PFA       |
| Refund List                      | Present refund worklist                                      | Billing Dashboard, PFA Detail | Refund Detail                                                       | Billing navigation, Payment Detail, Invoice Detail | Refund Detail                                                | Refund number, amount, status, source reference                  | Request/review/approve/complete where permitted                 | Billing Manager, Billing Executive, Admin, Auditor                | Refund eligibility                | Billing Dashboard, Payment, Invoice, PFA  |
| Refund Detail                    | Present refund governance evidence                           | Refund List, Payment Detail   | Source records                                                      | Refund List, PFA, Payment, Invoice                 | Payment, Invoice, PFA                                        | Reason, approval, source payment, ledger effect                  | Review, approve, complete, view where permitted                 | Role-aware                                                        | Refund exists                     | Refund List, source record                |
| Adjustment List                  | Present correction worklist                                  | Billing Dashboard, PFA Detail | Adjustment Detail                                                   | Billing navigation, PFA, affected record           | Adjustment Detail                                            | Adjustment number, amount, reason, status                        | Request/review/approve/apply where permitted                    | Billing Manager, Billing Executive, Admin, Auditor                | Correctable financial record      | Billing Dashboard, PFA                    |
| Adjustment Detail                | Present adjustment evidence                                  | Adjustment List, PFA Detail   | Affected record                                                     | Adjustment List, PFA, affected record              | PFA, affected record                                         | Reason, approval, application evidence, ledger effect            | Review, approve, apply, view where permitted                    | Role-aware                                                        | Adjustment exists                 | Adjustment List, PFA, affected record     |

## 9. User Journeys

### Receptionist Journey

| Journey Element          | Description                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| Entry Point              | Patient search, patient detail, or Billing Dashboard                                       |
| Navigation Flow          | Patient -> Patient Financial Account -> outstanding balance/invoice/receipt visibility     |
| Decision Points          | Is the patient balance clear? Is there an unpaid invoice? Is cashier involvement required? |
| Business Context Changes | Patient context becomes financial account context                                          |
| Exit Point               | Return to patient detail, direct patient to billing/cashier, or close account view         |
| Exceptional Navigation   | If account is unavailable or access is restricted, route to authorized billing staff       |

### Billing Executive Journey

| Journey Element          | Description                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Entry Point              | Billing Dashboard, Charge Sheet worklist, PFA detail                                                                              |
| Navigation Flow          | PFA -> Charge Sheet -> verification/posting workflow -> Invoice                                                                   |
| Decision Points          | Are charges complete? Is verification allowed? Are charges eligible for posting? Are posted charges ready for invoice generation? |
| Business Context Changes | Patient account context moves into charge and invoice contexts                                                                    |
| Exit Point               | Invoice detail, PFA detail, or pending worklist                                                                                   |
| Exceptional Navigation   | Incomplete charges, blocked lifecycle state, or permission restriction returns user to worklist/context                           |

### Cashier Journey

| Journey Element          | Description                                                                                          |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| Entry Point              | Invoice detail, Payment worklist, PFA detail                                                         |
| Navigation Flow          | Invoice -> Payment -> Allocation -> Receipt                                                          |
| Decision Points          | Is invoice payable? Is payment complete? Is receipt available?                                       |
| Business Context Changes | Invoice context moves into payment and receipt context                                               |
| Exit Point               | Receipt detail, invoice detail, or PFA                                                               |
| Exceptional Navigation   | Failed payment, invalid invoice status, or restricted access returns user to invoice/payment context |

### Billing Manager Journey

| Journey Element          | Description                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Entry Point              | Billing Dashboard, Refund worklist, Adjustment worklist, exception queues                                         |
| Navigation Flow          | Worklist -> source financial record -> refund or adjustment governance -> approval/completion evidence            |
| Decision Points          | Is the refund or adjustment justified? Does the source record support the request? Is approval authority present? |
| Business Context Changes | Source financial object context moves into controlled exception workflow                                          |
| Exit Point               | Refund/Adjustment detail, PFA, or source financial record                                                         |
| Exceptional Navigation   | Rejected request, insufficient evidence, or permission restriction returns to exception worklist                  |

### Administrator Journey

| Journey Element          | Description                                                                      |
| ------------------------ | -------------------------------------------------------------------------------- |
| Entry Point              | Billing Dashboard or administrative navigation                                   |
| Navigation Flow          | Billing domain -> module availability and controlled financial views             |
| Decision Points          | Is the user role permitted? Is operational visibility sufficient?                |
| Business Context Changes | Administrative context remains separate from patient financial operation context |
| Exit Point               | Administrative area or billing overview                                          |
| Exceptional Navigation   | Missing access configuration is handled through existing platform governance     |

### Auditor Journey

| Journey Element          | Description                                                                       |
| ------------------------ | --------------------------------------------------------------------------------- |
| Entry Point              | Audit-oriented billing search, PFA detail, or specific financial record link      |
| Navigation Flow          | Search -> financial record detail -> related records -> audit evidence            |
| Decision Points          | Is the financial evidence complete? Are status, actor, time, and reason visible?  |
| Business Context Changes | Record-specific review expands into related account and document history          |
| Exit Point               | Search results, PFA, or audit record detail                                       |
| Exceptional Navigation   | Restricted operational actions remain unavailable; auditor retains read-only flow |

## 10. Search Architecture

| Search Area         | Purpose                                                  | Expected Search Context                                                                    |
| ------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Global Search       | Locate billing objects across authorized financial areas | Patient, account, invoice, payment, receipt, refund, adjustment identifiers where approved |
| Patient Search      | Find patient financial account context                   | Patient name, patient number, account status where approved                                |
| Invoice Search      | Locate invoice obligations                               | Invoice number, patient context, status, date, amount                                      |
| Charge Sheet Search | Locate charge source documents                           | Charge sheet number, patient context, source context, lifecycle status                     |
| Payment Search      | Locate payment transactions                              | Payment number, invoice number, patient, method, status                                    |
| Receipt Search      | Locate proof of payment                                  | Receipt number, payment number, invoice number, patient                                    |
| Refund Search       | Locate refund workflows                                  | Refund number, source payment/invoice, patient, status                                     |
| Adjustment Search   | Locate financial corrections                             | Adjustment number, affected record, patient, reason, status                                |

Future search capabilities may include saved filters and recent searches. These are future planning items and do not alter the current business scope.

## 11. Filtering Strategy

| Filter Category | Applicable Information Areas                                      |
| --------------- | ----------------------------------------------------------------- |
| Status          | PFA, Charge Sheets, Invoices, Payments, Refunds, Adjustments      |
| Date Range      | Charge Sheets, Invoices, Payments, Receipts, Refunds, Adjustments |
| Patient Context | All patient-related financial areas                               |
| Amount Range    | Invoices, Payments, Refunds, Adjustments                          |
| Payment Method  | Payments and Receipts                                             |
| Source Context  | Charge Sheets and Patient Charges                                 |
| Reason Category | Refunds and Adjustments                                           |
| Balance State   | Patient Financial Account and Invoices                            |

## 12. Sorting Strategy

| Sort Category   | Applicable Information Areas                                                 |
| --------------- | ---------------------------------------------------------------------------- |
| Recent Activity | PFA, Charge Sheets, Invoices, Payments, Refunds, Adjustments                 |
| Status Priority | Charge Sheets, Invoices, Payments, Refunds, Adjustments                      |
| Amount          | PFA, Invoices, Payments, Refunds, Adjustments                                |
| Date            | All financial lists                                                          |
| Identifier      | Account, charge sheet, invoice, payment, receipt, refund, adjustment records |
| Patient Name    | Patient-linked financial lists where authorized                              |

## 13. Information Relationships

The Billing Frontend information model follows the approved financial journey:

```text
Patient Financial Account
  -> Charge Sheet
  -> Invoice
  -> Payment
  -> Receipt
  -> Refund
  -> Financial Adjustment
```

| Relationship                       | Information Meaning                                                                     |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| PFA to Charge Sheet                | Patient financial account provides the context for patient charges                      |
| Charge Sheet to Invoice            | Verified and posted charges become eligible for invoice coverage                        |
| Invoice to Payment                 | Payment is recorded against invoice obligations                                         |
| Payment to Receipt                 | Completed payment produces proof of payment                                             |
| Payment/Invoice to Refund          | Refund depends on previously collected money or refundable balance                      |
| PFA/Financial Object to Adjustment | Adjustment corrects financial position without mutating original evidence               |
| All Financial Records to Audit     | Status, actor, timestamp, and reason information must remain reachable where authorized |

## 14. Business State Navigation

| Information Object        | State Navigation Requirement                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| Patient Financial Account | Navigate from account summary to activity and related financial objects                        |
| Charge Sheet              | Present movement from Draft to Submitted, Verified, Posted, Cancelled, and Archived states     |
| Invoice                   | Present payable, paid, partially paid, cancelled, and refund-related visibility where approved |
| Payment                   | Present pending, completed, failed, voided, and refund-related context where approved          |
| Receipt                   | Present issued proof state and retained evidence                                               |
| Refund                    | Present requested, approved, rejected, completed, and cancelled states where approved          |
| Financial Adjustment      | Present requested, approved, rejected, applied, and cancelled states where approved            |

## 15. Cross Module Navigation

| Source Module   | Billing Destination                 | Information Rule                                                                         |
| --------------- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| Patients        | Patient Financial Account           | Patient context may open authorized financial account information                        |
| Appointments    | Charge Sheet or PFA                 | Appointment-originated charges may become visible through billing context where approved |
| Laboratory      | Charge Sheet or PFA                 | Lab-originated charges may contribute to patient billing through charge sheets           |
| Prescriptions   | Charge Sheet or PFA                 | Prescription/pharmacy-related financial contributions remain future module dependent     |
| Medical Records | PFA reference only where authorized | Clinical details are not duplicated into billing information architecture                |

## 16. Role-Based Information Visibility

| Persona           | Information Visibility                                                          |
| ----------------- | ------------------------------------------------------------------------------- |
| Receptionist      | Patient financial summary and invoice/payment status where authorized           |
| Billing Executive | Operational billing records required for charge, invoice, and account workflows |
| Cashier           | Invoice, payment, allocation, and receipt information required for collection   |
| Billing Manager   | Exception, approval, refund, adjustment, and oversight information              |
| Administrator     | Configuration-adjacent operational visibility according to platform governance  |
| Auditor           | Read-only financial evidence, lifecycle, and audit trail visibility             |

## 17. Information Ownership Matrix

The Information Ownership Matrix defines business ownership and authority for major billing information objects. It does not define storage ownership, implementation responsibility, or technical access design.

| Information Object        | Business Owner                                          | Information Owner                     | Authoritative Source   | Editable State                                            | Read Only State                                                        | Primary Consumers                                                                                  | Audit Visibility                                                                  |
| ------------------------- | ------------------------------------------------------- | ------------------------------------- | ---------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Patient Financial Account | Billing and Finance                                     | Billing Department                    | Backend Billing Module | Account metadata only where business rules allow          | Ledger history, posted financial movements, immutable account evidence | Receptionist, Billing Executive, Cashier, Billing Manager, Administrator, Auditor                  | Full audit visibility for authorized financial and audit users                    |
| Charge Sheet              | Source Department before posting; Billing after posting | Billing Department                    | Backend Billing Module | Draft and submitted states where authorized               | Posted, cancelled, archived, and immutable evidence states             | Billing Executive, Billing Manager, Administrator, Auditor                                         | Lifecycle actor, status, reason, and timestamp visibility                         |
| Invoice                   | Billing Department                                      | Billing Department                    | Backend Billing Module | Pre-final or eligible business states where approved      | Paid, cancelled, refunded, retained invoice evidence                   | Billing Executive, Cashier, Billing Manager, Administrator, Auditor                                | Invoice lifecycle and payment relationship visibility                             |
| Payment                   | Billing Department with Finance oversight               | Cashier and Billing Department        | Backend Billing Module | Pending or correctable operational states where approved  | Completed, failed, voided, refunded evidence states                    | Cashier, Billing Executive, Billing Manager, Administrator, Auditor                                | Payment actor, method, amount, allocation, and status visibility                  |
| Receipt                   | Billing Department                                      | Cashier and Billing Department        | Backend Billing Module | None after issuance except approved copy/reissue evidence | Issued and retained proof-of-payment state                             | Cashier, Receptionist where authorized, Billing Executive, Billing Manager, Administrator, Auditor | Receipt issue evidence and payment linkage visibility                             |
| Refund                    | Billing and Finance                                     | Billing Manager and Finance oversight | Backend Billing Module | Requested and review states where authorized              | Completed, rejected, cancelled, and retained refund evidence           | Billing Manager, Billing Executive, Administrator, Auditor                                         | Refund source, reason, approval, actor, and completion visibility                 |
| Financial Adjustment      | Billing and Finance                                     | Billing Manager and Finance oversight | Backend Billing Module | Requested and review states where authorized              | Applied, rejected, cancelled, and retained correction evidence         | Billing Manager, Billing Executive, Administrator, Auditor                                         | Adjustment reason, affected object, approval, actor, and ledger effect visibility |

## 18. Context Switching Rules

Context switching defines how business context moves across the Billing Frontend while preserving the user's understanding of patient, account, and financial document relationships.

| Context Rule         | Business Meaning                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Primary Context      | Patient Financial Account is the primary billing context once a patient financial record is opened                                    |
| Secondary Context    | Charge Sheet, Invoice, Payment, Receipt, Refund, and Financial Adjustment are secondary contexts linked to the PFA                    |
| Context Preservation | Moving from PFA to a related financial record must preserve patient and account awareness                                             |
| Context Replacement  | Opening a different patient or account replaces the primary billing context                                                           |
| Context Restoration  | Returning from a financial document should restore the prior patient/account context where business navigation requires continuity    |
| Cross Module Context | Entry from Patients, Appointments, Laboratory, Prescriptions, or other modules must establish billing context before financial action |
| Navigation Context   | Worklists may open records directly but should still identify the patient/account relationship                                        |
| Context Isolation    | A financial record from one hospital or patient context must never appear as if it belongs to another context                         |
| Context Inheritance  | Child financial records inherit patient, hospital, and account meaning from their parent billing context                              |

Approved context flow:

```text
Patient
  -> Patient Financial Account
  -> Charge Sheet
  -> Invoice
  -> Payment
  -> Receipt
  -> Refund
  -> Financial Adjustment
```

## 19. Empty State Strategy

Empty states define how the Information Architecture behaves when expected business information is unavailable. This section defines business meaning and user direction only; it does not define visual design.

| Scenario             | Business Context                                                  | Information Visibility                                                | Recommended User Direction                                                            |
| -------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| No Patient Selected  | User is outside a patient billing context                         | No patient-specific financial information should be shown             | Select or search for a patient before reviewing billing information                   |
| No Financial Account | Patient exists but billing account context is unavailable         | Patient identity may be visible; account detail should not be implied | Direct user to authorized account creation or billing support workflow where approved |
| No Charge Sheets     | PFA exists without charge sheet history                           | Account context remains visible; charge sheet list is empty           | Continue with allowed charge sheet creation or return to account overview             |
| No Posted Charges    | Charge activity exists but no invoice-eligible charges are posted | Charge sheet status should explain lack of invoice eligibility        | Review charge lifecycle status before invoice workflow                                |
| No Invoices          | PFA has no generated invoice history                              | Account and posted-charge context remain visible                      | Generate invoice only when eligible posted charges exist                              |
| No Payments          | Invoice or account exists without payment activity                | Outstanding financial information remains visible                     | Proceed to payment workflow only when invoice is payable                              |
| No Receipts          | No completed payment has produced receipt evidence                | Payment/invoice context remains visible                               | Complete or locate payment before expecting receipt information                       |
| No Refunds           | No refund activity exists                                         | Payment and account context remain visible                            | Initiate refund only when refundable conditions are met                               |
| No Adjustments       | No correction activity exists                                     | Account and related financial record remain visible                   | Initiate adjustment only when correction is justified and authorized                  |
| No Search Results    | Search criteria produce no matching authorized records            | Search context and filter values remain visible                       | Refine search terms or filters                                                        |
| No Authorized Access | User lacks authority for requested billing information            | Restricted information remains hidden                                 | Navigate to permitted billing areas or request access through governance              |
| No Matching Filters  | Records exist but current filters exclude them                    | Filter context remains visible; result area is empty                  | Reset or broaden filters                                                              |
| No Business Activity | Account or worklist has no financial activity yet                 | Business context remains visible without implying missing data error  | Continue normal workflow when new financial activity occurs                           |

## 20. Information Refresh Strategy

Information refresh describes business-level synchronization expectations across billing modules after financial events occur. This section does not define polling, WebSockets, caching, or technical implementation.

| Trigger Event                    | Affected Information                                                                    | Business Visibility                                                                       | Dependent Information                       | Information Consistency Principle                                               |
| -------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| Charge Posted                    | Charge Sheet status, PFA ledger visibility, invoice eligibility                         | Posted charge should be visible as invoice-eligible financial activity                    | Patient Financial Account, Invoice worklist | Users must not see posted charges as still pending verification                 |
| Invoice Generated                | Invoice list/detail, PFA outstanding visibility, posted charge coverage                 | Invoice should appear as a formal payment demand                                          | PFA balance, Payment workflow               | Users must understand which posted charges are now invoice-covered              |
| Payment Completed                | Payment status, receipt availability, invoice outstanding amount, PFA ledger visibility | Completed payment should reduce visible outstanding obligation according to backend truth | Receipt, Invoice, PFA                       | Users must not continue treating a paid amount as unpaid                        |
| Receipt Issued                   | Receipt list/detail, payment proof visibility                                           | Receipt should be reachable from payment, invoice, and PFA contexts                       | Payment, Invoice, PFA                       | Proof of payment must remain traceable to the completed payment                 |
| Refund Approved                  | Refund status and pending completion visibility                                         | Approved refund should appear as governed financial exception activity                    | Payment, Invoice, PFA                       | Users must distinguish approval from completed money return                     |
| Refund Completed                 | Refund status, PFA ledger visibility, source payment/invoice context                    | Completed refund should be visible as financial account movement                          | PFA, Payment, Invoice                       | Users must see refund effect without mutating original payment/receipt evidence |
| Adjustment Applied               | Adjustment status, PFA correction visibility, affected object context                   | Applied adjustment should be visible as correction evidence                               | PFA, affected financial object              | Users must see corrected financial position without rewriting original record   |
| Record Cancelled                 | Status and related eligibility information                                              | Cancelled records should no longer appear as active workflow candidates                   | Worklists, PFA, related records             | Users must not act on records that are no longer lifecycle-eligible             |
| Filter or Search Context Changes | List visibility and result set meaning                                                  | Visible records should reflect current business criteria                                  | Worklists and search results                | Users must understand that result changes are caused by selected criteria       |

## 21. Future Expansion

The Information Architecture must remain compatible with future Billing capabilities:

| Future Capability       | Expansion Rule                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| Insurance Billing       | Add as a related responsibility layer without replacing PFA                                   |
| Corporate Billing       | Extend responsibility and receivables context without changing patient financial truth        |
| Payment Gateway         | Extend payment method and completion information without changing payment lifecycle ownership |
| Collections             | Extend outstanding invoice/account visibility into follow-up workflows                        |
| Finance Settlement      | Add reconciliation visibility after payment and receipt workflows                             |
| Reporting               | Add aggregated visibility without replacing transactional record pages                        |
| Multi-branch Operations | Extend hospital/branch context without weakening tenant isolation                             |

## 22. Exclusions

This Information Architecture does not define:

| Excluded Area                                | Reason                                                     |
| -------------------------------------------- | ---------------------------------------------------------- |
| Visual layout                                | Reserved for UX and UI architecture                        |
| Components                                   | Reserved for component architecture                        |
| React, Vite, routing code, or implementation | Reserved for frontend implementation sprints               |
| APIs                                         | Backend contracts already exist and are not redefined here |
| Database or persistence                      | Backend schema and migrations are outside this document    |
| Business rule changes                        | Business Architecture v1.1 remains authoritative           |
| Payment gateway implementation               | Future approved architecture required                      |
| Insurance adjudication                       | Future approved architecture required                      |
| Accounting ERP integration                   | Future approved architecture required                      |

## 23. Architecture Readiness

| Readiness Area                   | Status           |
| -------------------------------- | ---------------- |
| Business Architecture alignment  | Ready for review |
| Module coverage                  | Ready for review |
| Navigation hierarchy             | Ready for review |
| Page hierarchy                   | Ready for review |
| Persona journeys                 | Ready for review |
| Search architecture              | Ready for review |
| Information relationship mapping | Ready for review |
| Exclusion clarity                | Ready for review |

## 24. Downstream Usage

This document shall guide:

| Downstream Artifact                     | Required Alignment                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------- |
| Billing Frontend UX Architecture        | Must preserve information grouping and journey paths                                |
| Billing Frontend Component Architecture | Must support the defined page and information hierarchy                             |
| Billing Frontend Routing Plan           | Must preserve navigation and deep-link readiness without changing business workflow |
| Billing Frontend API Integration Plan   | Must map pages and actions to existing backend capabilities                         |
| Billing Frontend Testing Strategy       | Must validate navigation, search, visibility, and state-based information access    |
| Billing Frontend Implementation Plan    | Must not introduce information outside this baseline                                |

## 25. Architecture Review Checklist

| Review Item                                                  | Status |
| ------------------------------------------------------------ | ------ |
| Preserves frozen Billing Frontend Business Architecture v1.1 | Yes    |
| Includes all approved Billing modules                        | Yes    |
| Keeps Patient Financial Account as primary context           | Yes    |
| Defines global navigation                                    | Yes    |
| Defines page hierarchy                                       | Yes    |
| Defines persona journeys                                     | Yes    |
| Defines search, filtering, and sorting architecture          | Yes    |
| Defines information relationships                            | Yes    |
| Defines information ownership matrix                         | Yes    |
| Defines context switching rules                              | Yes    |
| Defines empty state strategy                                 | Yes    |
| Defines information refresh strategy                         | Yes    |
| Avoids UI design                                             | Yes    |
| Avoids implementation design                                 | Yes    |
| Avoids API and database design                               | Yes    |

## 26. Glossary

| Term                      | Meaning                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| Patient Financial Account | Patient-level financial source of truth                                                      |
| Charge Sheet              | Department-originated billing source document                                                |
| Invoice                   | Formal payment demand generated from posted charges                                          |
| Payment                   | Record of money received against invoice or approved advance                                 |
| Payment Allocation        | Application of payment amount to invoice obligations                                         |
| Receipt                   | Proof of completed payment                                                                   |
| Refund                    | Controlled return of previously collected money                                              |
| Financial Adjustment      | Auditable correction to financial position                                                   |
| Information Context       | The business object or workflow area currently anchoring the user's view                     |
| Progressive Disclosure    | Showing summary information first and exposing detail only when users enter a deeper context |
| Context Preservation      | Maintaining patient/account meaning while moving into related financial records              |
| Empty State               | Business condition where expected information is unavailable or not applicable               |
| Information Refresh       | Business expectation that related information reflects completed financial events            |

## 27. References

| Reference                                                      | Purpose                                                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Billing Frontend Business Architecture v1.1                    | Authoritative business scope, personas, workflows, constraints, and assumptions |
| Billing & Patient Financial Account Business Architecture v1.2 | Frozen backend-aligned business architecture baseline                           |
| Financial Business Rules FBR-1                                 | Financial rule source for downstream implementation alignment                   |
| Financial Domain Model DM-1                                    | Domain terminology and relationship baseline                                    |

## 28. Architecture Freeze Record

| Attribute                | Value                                             |
| ------------------------ | ------------------------------------------------- |
| Document Name            | BILLING_FRONTEND_INFORMATION_ARCHITECTURE_v1.1.md |
| Version                  | v1.1                                              |
| Status                   | ARCHITECTURE FROZEN                               |
| Review Authority         | Architecture Review Board (ARB)                   |
| Freeze Date              | 2026-07-24                                        |
| Approval Result          | APPROVED                                          |
| Next Downstream Document | BILLING_UI_NAVIGATION_FLOW_v1.0                   |

## 29. Architecture Baseline Statement

This document is the official frozen Information Architecture baseline for the Billing Frontend. It organizes billing information, page responsibilities, navigation relationships, search needs, user journeys, and visibility boundaries without defining UI design, implementation, APIs, database structures, or new business rules.

All downstream Billing Frontend UX, routing, component, integration, implementation, and testing documents must conform to this frozen Information Architecture baseline and must not contradict the frozen Billing Frontend Business Architecture v1.1.
