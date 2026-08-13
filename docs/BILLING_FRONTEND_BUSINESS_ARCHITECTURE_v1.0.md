# Billing Frontend Business Architecture

## 1. Document Information

| Attribute     | Value                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------- |
| Project       | Hospital Management System                                                                |
| Module        | Billing Frontend                                                                          |
| Document Type | Business Architecture Baseline                                                            |
| Version       | v1.0                                                                                      |
| Status        | Draft for Architecture Review                                                             |
| Author        | Enterprise Architecture Governance Board                                                  |
| Date          | 2026-07-24                                                                                |
| Scope         | Business architecture for the frontend experience of the completed Backend Billing Module |

## 2. Purpose

The Billing Frontend exists to provide hospital financial users with a controlled, auditable, and role-aware interface for managing patient billing operations.

Its business objective is to make the completed Backend Billing Module usable through clear workflows for Patient Financial Accounts, Charge Sheets, Invoices, Payments, Receipts, Refunds, and Financial Adjustments. The frontend must present the backend financial model without redefining business rules, bypassing approval controls, or introducing alternate billing behavior.

The frontend is a business interaction layer over the frozen backend billing capability. Backend APIs remain the source of truth for validation, lifecycle transitions, permissions, audit, numbering, and financial integrity.

## 3. Business Scope

### Included

| Area                      | Included Business Scope                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| Patient Financial Account | View patient-level financial account, balances, and ledger-style history                                |
| Charge Sheet              | Create, review, submit, verify, post, cancel, and archive charge sheets according to approved lifecycle |
| Invoice                   | Generate and manage invoices from posted charges                                                        |
| Payment                   | Record and review patient payments against invoices                                                     |
| Payment Allocation        | Present allocation outcomes where payments are applied to invoice obligations                           |
| Receipt                   | View and issue proof of completed payment                                                               |
| Refund                    | Initiate and track approved return of previously collected money                                        |
| Financial Adjustment      | Initiate and track auditable financial corrections                                                      |
| Security                  | Respect authentication, tenant context, RBAC, and audit visibility                                      |

### Not Included

| Area                        | Exclusion                                                                      |
| --------------------------- | ------------------------------------------------------------------------------ |
| Backend redesign            | No backend contract, lifecycle, permission, or domain rule changes             |
| Clinical workflows          | No diagnosis, treatment, encounter, prescription, or lab result entry behavior |
| Payment gateway integration | No external gateway processing unless separately approved                      |
| Insurance adjudication      | No claim processing or insurer approval workflow in this baseline              |
| Accounting ERP integration  | No general ledger export or reconciliation automation                          |
| Tax engine redesign         | No alternate pricing, discount, or tax calculation model                       |
| Database design             | No schema or persistence design in this document                               |
| UI implementation           | No React, routing, component, or wireframe design                              |

### Future Scope

| Future Area        | Business Intent                                                    |
| ------------------ | ------------------------------------------------------------------ |
| Insurance Billing  | Extend invoices and payments into insurer responsibility workflows |
| Corporate Billing  | Support organization-sponsored billing and receivables             |
| Payment Gateway    | Accept digital payments through approved external processors       |
| Collections        | Manage overdue balances and follow-up processes                    |
| Finance Settlement | Support reconciliation and settlement review                       |
| Reporting          | Provide operational and financial reporting dashboards             |

## 4. Business Goals

| Goal                         | Business Meaning                                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Reduce billing errors        | Present guided workflows that make invalid or incomplete financial actions visible before submission            |
| Accelerate payment workflow  | Help billing staff move from invoice review to payment and receipt without unnecessary navigation               |
| Improve financial visibility | Give authorized users a clear view of account balance, outstanding invoices, payments, refunds, and adjustments |
| Enforce controlled approvals | Surface only permitted lifecycle actions for charge verification, posting, refunds, and adjustments             |
| Protect financial integrity  | Prevent users from treating mutable screen state as the financial source of truth                               |
| Support audit readiness      | Make financial actions traceable to status, actor, time, and business reason where available                    |
| Maintain tenant separation   | Ensure users operate only within their assigned hospital context                                                |

## 5. User Personas

| Persona           | Responsibilities                                                                        | Business Permissions                                                     | Expected Activities                                                                             |
| ----------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Receptionist      | Initiates billing-facing patient workflows and supports front-desk financial visibility | Read patient account and invoice/payment status as authorized            | Search patient financial account, view outstanding balance, guide patient to billing or cashier |
| Billing Executive | Owns day-to-day charge review, invoice generation, and billing workflow progression     | Create/read/update billing records and perform allowed lifecycle actions | Manage charge sheets, review posted charges, generate invoices, coordinate with cashier         |
| Cashier           | Records payment collection and issues receipts                                          | Create/read payment and receipt records as authorized                    | Accept payment, confirm allocation, view receipt, support patient payment queries               |
| Billing Manager   | Oversees approvals, exceptions, refunds, and financial corrections                      | Approve or perform higher-risk billing operations as authorized          | Review refunds, approve adjustments, monitor disputed or exceptional accounts                   |
| Administrator     | Configures access and oversees operational governance                                   | Administrative read/control permissions according to RBAC                | Review module availability, user permissions, and operational completeness                      |
| Auditor           | Reviews financial evidence without changing operational records                         | Read-only audit access where authorized                                  | Inspect account history, lifecycle trail, receipts, refunds, and adjustments                    |

## 6. Business Modules

### Patient Financial Account

| Attribute               | Description                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Purpose                 | Provide the patient-level financial source of truth                                                                        |
| Business Responsibility | Present financial account status, ledger movements, balances, holds, charges, invoices, payments, refunds, and adjustments |
| Business Outcome        | Authorized users can understand the patient's financial position without reconstructing it across modules                  |

### Charge Sheet

| Attribute               | Description                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| Purpose                 | Capture department-originated patient charges before billing                                                    |
| Business Responsibility | Support the approved lifecycle from draft through submission, verification, posting, cancellation, and archival |
| Business Outcome        | Only verified and posted charges become eligible for invoicing                                                  |

### Invoice

| Attribute               | Description                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| Purpose                 | Convert posted charges into a formal payment demand                                          |
| Business Responsibility | Present invoice creation, review, status, payable amount, and relationship to posted charges |
| Business Outcome        | Patient or responsible party receives a clear, governed billing obligation                   |

### Payment

| Attribute               | Description                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| Purpose                 | Record money received against invoice obligations or approved advance scenarios                  |
| Business Responsibility | Support payment capture, method visibility, status tracking, and payment-to-invoice relationship |
| Business Outcome        | Collected funds reduce outstanding financial obligations according to backend rules              |

### Receipt

| Attribute               | Description                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------- |
| Purpose                 | Provide immutable proof of completed payment                                       |
| Business Responsibility | Display receipt details and make receipt issuance visible after successful payment |
| Business Outcome        | Patient, hospital, and audit users have reliable proof of collection               |

### Refund

| Attribute               | Description                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| Purpose                 | Govern return of previously collected money                                                           |
| Business Responsibility | Present refund initiation, approval status, source payment/invoice relationship, and completion state |
| Business Outcome        | Refund activity remains controlled, traceable, and financially consistent                             |

### Financial Adjustment

| Attribute               | Description                                                            |
| ----------------------- | ---------------------------------------------------------------------- |
| Purpose                 | Correct financial position without mutating original records           |
| Business Responsibility | Present adjustment creation, reason, approval state, and ledger impact |
| Business Outcome        | Financial corrections remain auditable and preserve original evidence  |

## 7. Business Workflow

The Billing Frontend supports the approved end-to-end financial journey:

```text
Patient
  ↓
Patient Financial Account
  ↓
Charge Sheet
  ↓
Verification
  ↓
Posting
  ↓
Invoice
  ↓
Payment
  ↓
Receipt
  ↓
Refund (Optional)
  ↓
Adjustment (Optional)
```

1. A patient financial context is opened through the Patient Financial Account.
2. A charge sheet captures billable activity for the patient.
3. Authorized users review and verify submitted charges.
4. Verified charges are posted to the Patient Financial Account.
5. Billing generates invoices from posted charges.
6. Cashier or billing users record payments against payable invoices.
7. Receipts provide proof of completed payments.
8. Refunds are initiated only when a completed payment or approved refundable balance exists.
9. Financial adjustments correct account position without changing historical records.

## 8. Allowed Business Operations

| Module                    | Allowed Operations                                                               |
| ------------------------- | -------------------------------------------------------------------------------- |
| Patient Financial Account | Search, view, review ledger, review balances, review related financial records   |
| Charge Sheet              | Create, update while allowed, submit, verify, post, cancel, archive, view        |
| Invoice                   | Create from eligible posted charges, view, review status, cancel where permitted |
| Payment                   | Create payment, view payment, review allocation and payment status               |
| Receipt                   | View receipt, issue receipt after completed payment                              |
| Refund                    | Create/request refund, review, approve or complete where permitted               |
| Financial Adjustment      | Create/request adjustment, review, approve or apply where permitted              |

## 9. Intentionally Excluded Operations

| Operation                                             | Reason                                                               |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| Direct department invoicing                           | Departments create charge sheets only; Billing owns invoicing        |
| Editing immutable financial history                   | Corrections must use refunds, reversals, or adjustments              |
| Hard deleting financial records                       | Financial evidence must remain auditable                             |
| Client-side financial calculations as source of truth | Backend remains authoritative for totals, lifecycle, and validation  |
| Manual override of numbering                          | Governed backend numbering is the only approved source               |
| Changing tenant context inside billing records        | Hospital context is controlled by authentication and backend scoping |
| Bypassing RBAC through hidden UI actions              | Backend permissions remain authoritative                             |

## 10. Governance Principles

| Principle                         | Frontend Business Requirement                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------------- |
| Backend is source of truth        | Frontend must not define independent financial rules                                           |
| Role-aware operations             | Users see and perform only authorized actions                                                  |
| Lifecycle clarity                 | Each screen must communicate current status and available next actions                         |
| Audit visibility                  | Important financial actions should expose status, actor, timestamp, and reason where available |
| No financial mutation by deletion | UI must align with soft-delete, cancellation, refund, and adjustment principles                |
| Patient-centered view             | Financial information should be reachable through the Patient Financial Account                |
| Exception control                 | Refunds and adjustments must appear as governed workflows, not ordinary edits                  |

## 11. Business Readiness Criteria

The Billing Frontend business architecture is ready for downstream UX, API integration, and implementation planning when:

| Criterion            | Required Outcome                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| Scope alignment      | All frontend modules map to completed backend billing modules                                   |
| Workflow alignment   | User journey follows PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment order |
| Permission alignment | Business operations can be controlled by RBAC                                                   |
| Audit alignment      | Financial actions preserve traceability                                                         |
| Exclusion clarity    | Unsupported future billing capabilities are not treated as current scope                        |
| Patient safety       | Financial UI does not expose or mutate unrelated clinical behavior                              |

## 12. Downstream Usage

This document shall be used as the business source of truth for:

| Downstream Document                         | Dependency                                             |
| ------------------------------------------- | ------------------------------------------------------ |
| Billing Frontend UX Architecture            | Must preserve business workflows and personas          |
| Billing Frontend API Integration Plan       | Must map UI operations to existing backend contracts   |
| Billing Frontend Component Plan             | Must remain business-aligned and role-aware            |
| Billing Frontend Testing Strategy           | Must test all approved workflows and excluded behavior |
| Billing Frontend Implementation Sprint Plan | Must not introduce behavior outside this baseline      |

## 13. Open Questions

| Question                                                                                               | Impact                                                                       | Recommended Resolution                                                |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Which exact production roles will receive each billing permission?                                     | Determines navigation visibility and action availability                     | Confirm during RBAC mapping sprint using existing backend permissions |
| Will payment gateway workflows be enabled in the first frontend release?                               | Determines whether payment method capture remains manual or gateway-assisted | Defer to approved payment gateway architecture                        |
| Will insurance and corporate billing appear as hidden future modules or remain absent from navigation? | Affects frontend information architecture                                    | Decide during future insurance/corporate billing planning             |
| Which receipt output formats are required initially?                                                   | Affects print/download behavior                                              | Confirm during receipt UX/API integration planning                    |

## 14. Architecture Baseline Statement

This document defines the business architecture baseline for the Billing Frontend. It does not approve implementation, database design, API changes, route changes, component design, or backend modifications.

Any future Billing Frontend design or implementation must preserve the approved Backend Billing Module behavior and must not contradict the frozen Billing & Patient Financial Account architecture.
