# Billing Frontend Business Architecture

## 1. Document Information

| Attribute     | Value                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------- |
| Project       | Hospital Management System                                                                |
| Module        | Billing Frontend                                                                          |
| Document Type | Business Architecture Baseline                                                            |
| Version       | v1.1                                                                                      |
| Status        | Architecture Review Revision                                                              |
| Author        | Enterprise Architecture Governance Board                                                  |
| Date          | 2026-07-24                                                                                |
| Scope         | Business architecture for the frontend experience of the completed Backend Billing Module |

## 2. Version History

| Version |       Date | Description                                                       | Status                        |
| ------- | ---------: | ----------------------------------------------------------------- | ----------------------------- |
| v1.0    | 2026-07-24 | Initial Billing Frontend Business Architecture                    | Approved with minor revisions |
| v1.1    | 2026-07-24 | Incorporated approved ARB recommendations ARB-001 through ARB-005 | Architecture Review Revision  |

## 3. Purpose

The Billing Frontend exists to provide hospital financial users with a controlled, auditable, and role-aware interface for managing patient billing operations.

Its business objective is to make the completed Backend Billing Module usable through clear workflows for Patient Financial Accounts, Charge Sheets, Invoices, Payments, Receipts, Refunds, and Financial Adjustments. The frontend must present the backend financial model without redefining business rules, bypassing approval controls, or introducing alternate billing behavior.

The frontend is a business interaction layer over the frozen backend billing capability. Backend APIs remain the source of truth for validation, lifecycle transitions, permissions, audit, numbering, and financial integrity.

## 4. Business Scope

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

## 5. Business Goals

| Goal                         | Business Meaning                                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Reduce billing errors        | Present guided workflows that make invalid or incomplete financial actions visible before submission            |
| Accelerate payment workflow  | Help billing staff move from invoice review to payment and receipt without unnecessary navigation               |
| Improve financial visibility | Give authorized users a clear view of account balance, outstanding invoices, payments, refunds, and adjustments |
| Enforce controlled approvals | Surface only permitted lifecycle actions for charge verification, posting, refunds, and adjustments             |
| Protect financial integrity  | Prevent users from treating mutable screen state as the financial source of truth                               |
| Support audit readiness      | Make financial actions traceable to status, actor, time, and business reason where available                    |
| Maintain tenant separation   | Ensure users operate only within their assigned hospital context                                                |

## 6. Business Success Metrics

The success of the Billing Frontend Business Architecture shall be evaluated using business-level outcomes only. These measures describe operational effectiveness, financial governance, and workflow clarity. They do not define implementation, performance engineering, or technical telemetry requirements.

| Metric                          | Business Evaluation Intent                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Billing completion time         | Measures how efficiently authorized users can move from patient financial review to completed billing actions |
| Charge verification turnaround  | Measures how quickly submitted charge sheets are reviewed and moved toward posting                            |
| Invoice generation efficiency   | Measures whether posted charges can be converted into invoices without unnecessary manual coordination        |
| Payment recording efficiency    | Measures how quickly collected payments are recorded and made visible to billing users                        |
| Refund processing turnaround    | Measures how effectively approved refund workflows can be initiated, reviewed, and completed                  |
| Financial adjustment turnaround | Measures how efficiently approved corrections are recorded without mutating historical records                |
| Billing error reduction         | Measures whether guided workflows reduce invalid submissions, missing information, and avoidable corrections  |
| Outstanding visibility          | Measures how clearly authorized users can identify patient balances, unpaid invoices, and financial exposure  |
| User workflow efficiency        | Measures whether each billing persona can complete expected activities with minimal business friction         |

## 7. Business Constraints

The Billing Frontend is constrained by the frozen Backend Billing Architecture and Financial Business Rules. These constraints define what the frontend must never own or bypass from a business perspective.

| Constraint                                                 | Business Meaning                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Frontend never owns financial truth                        | Financial state, balances, lifecycle, numbering, and validation remain governed by backend billing services               |
| Frontend never performs independent financial calculations | Displayed totals may assist users, but authoritative financial results must come from backend rules                       |
| Frontend never bypasses workflow                           | Users must follow approved lifecycle paths for charge sheets, invoices, payments, refunds, and adjustments                |
| Frontend never bypasses approval hierarchy                 | Approval-controlled activities must remain available only to authorized roles                                             |
| Frontend never overrides backend lifecycle                 | Screen actions must align with backend-approved statuses and transitions                                                  |
| Frontend never modifies immutable financial history        | Historical financial evidence must remain intact; correction workflows must be used instead                               |
| Frontend never changes numbering                           | Patient financial account, invoice, payment, receipt, refund, and adjustment numbers remain governed by backend numbering |
| Frontend always respects tenant isolation                  | Users may operate only within the active hospital context authorized by the platform                                      |
| Backend remains authoritative                              | Backend Billing Module remains the final decision-maker for business rules and financial integrity                        |

## 8. Business Assumptions

This business architecture depends on the following approved assumptions.

| Assumption                                      | Business Dependency                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| Backend Billing Module already exists           | Frontend workflows consume completed backend billing capabilities         |
| Authentication exists                           | Billing users are known before financial actions are available            |
| RBAC is implemented                             | Billing operations can be restricted according to business authority      |
| Tenant isolation exists                         | Billing records are scoped to the correct hospital context                |
| Audit services exist                            | Financial actions can be attributed and reviewed                          |
| Completed Billing APIs already exist            | Frontend does not need to create new backend business capabilities        |
| Business rules are frozen                       | Frontend must conform to approved financial behavior                      |
| Lifecycle rules are frozen                      | Frontend must present only approved lifecycle states and transitions      |
| Backend validation remains authoritative        | Frontend user feedback supports, but does not replace, backend validation |
| Frontend consumes existing backend capabilities | No alternate billing workflow is introduced by the frontend               |

## 9. User Personas

| Persona           | Responsibilities                                                                        | Business Permissions                                                     | Expected Activities                                                                             |
| ----------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Receptionist      | Initiates billing-facing patient workflows and supports front-desk financial visibility | Read patient account and invoice/payment status as authorized            | Search patient financial account, view outstanding balance, guide patient to billing or cashier |
| Billing Executive | Owns day-to-day charge review, invoice generation, and billing workflow progression     | Create/read/update billing records and perform allowed lifecycle actions | Manage charge sheets, review posted charges, generate invoices, coordinate with cashier         |
| Cashier           | Records payment collection and issues receipts                                          | Create/read payment and receipt records as authorized                    | Accept payment, confirm allocation, view receipt, support patient payment queries               |
| Billing Manager   | Oversees approvals, exceptions, refunds, and financial corrections                      | Approve or perform higher-risk billing operations as authorized          | Review refunds, approve adjustments, monitor disputed or exceptional accounts                   |
| Administrator     | Configures access and oversees operational governance                                   | Administrative read/control permissions according to RBAC                | Review module availability, user permissions, and operational completeness                      |
| Auditor           | Reviews financial evidence without changing operational records                         | Read-only audit access where authorized                                  | Inspect account history, lifecycle trail, receipts, refunds, and adjustments                    |

Future enterprise deployments may introduce specialized financial roles such as Finance Manager, Revenue Cycle Manager, and Collections Officer. These are future roles only and are not part of the current Billing Frontend business scope.

## 10. Business Modules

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

## 11. Business Workflow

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

## 12. Allowed Business Operations

| Module                    | Allowed Operations                                                               |
| ------------------------- | -------------------------------------------------------------------------------- |
| Patient Financial Account | Search, view, review ledger, review balances, review related financial records   |
| Charge Sheet              | Create, update while allowed, submit, verify, post, cancel, archive, view        |
| Invoice                   | Create from eligible posted charges, view, review status, cancel where permitted |
| Payment                   | Create payment, view payment, review allocation and payment status               |
| Receipt                   | View receipt, issue receipt after completed payment                              |
| Refund                    | Create/request refund, review, approve or complete where permitted               |
| Financial Adjustment      | Create/request adjustment, review, approve or apply where permitted              |

## 13. Intentionally Excluded Operations

| Operation                                             | Reason                                                               |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| Direct department invoicing                           | Departments create charge sheets only; Billing owns invoicing        |
| Editing immutable financial history                   | Corrections must use refunds, reversals, or adjustments              |
| Hard deleting financial records                       | Financial evidence must remain auditable                             |
| Client-side financial calculations as source of truth | Backend remains authoritative for totals, lifecycle, and validation  |
| Manual override of numbering                          | Governed backend numbering is the only approved source               |
| Changing tenant context inside billing records        | Hospital context is controlled by authentication and backend scoping |
| Bypassing RBAC through hidden UI actions              | Backend permissions remain authoritative                             |

## 14. Governance Principles

| Principle                         | Frontend Business Requirement                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------------- |
| Backend is source of truth        | Frontend must not define independent financial rules                                           |
| Role-aware operations             | Users see and perform only authorized actions                                                  |
| Lifecycle clarity                 | Each screen must communicate current status and available next actions                         |
| Audit visibility                  | Important financial actions should expose status, actor, timestamp, and reason where available |
| No financial mutation by deletion | UI must align with soft-delete, cancellation, refund, and adjustment principles                |
| Patient-centered view             | Financial information should be reachable through the Patient Financial Account                |
| Exception control                 | Refunds and adjustments must appear as governed workflows, not ordinary edits                  |

## 15. Business Readiness Criteria

The Billing Frontend business architecture is ready for downstream UX, API integration, and implementation planning when:

| Criterion            | Required Outcome                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| Scope alignment      | All frontend modules map to completed backend billing modules                                   |
| Workflow alignment   | User journey follows PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment order |
| Permission alignment | Business operations can be controlled by RBAC                                                   |
| Audit alignment      | Financial actions preserve traceability                                                         |
| Exclusion clarity    | Unsupported future billing capabilities are not treated as current scope                        |
| Patient safety       | Financial UI does not expose or mutate unrelated clinical behavior                              |

## 16. Downstream Usage

This document shall be used as the business source of truth for:

| Downstream Document                         | Dependency                                             |
| ------------------------------------------- | ------------------------------------------------------ |
| Billing Frontend UX Architecture            | Must preserve business workflows and personas          |
| Billing Frontend API Integration Plan       | Must map UI operations to existing backend contracts   |
| Billing Frontend Component Plan             | Must remain business-aligned and role-aware            |
| Billing Frontend Testing Strategy           | Must test all approved workflows and excluded behavior |
| Billing Frontend Implementation Sprint Plan | Must not introduce behavior outside this baseline      |

## 17. Open Questions

| Question                                                                                               | Impact                                                                                   | Recommended Resolution                                                |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Which exact production roles will receive each billing permission?                                     | Determines navigation visibility and action availability                                 | Confirm during RBAC mapping sprint using existing backend permissions |
| Will payment gateway workflows be enabled in the first frontend release?                               | Determines whether payment method capture remains manual or gateway-assisted             | Defer to approved payment gateway architecture                        |
| Will insurance and corporate billing appear as hidden future modules or remain absent from navigation? | Affects frontend information architecture                                                | Decide during future insurance/corporate billing planning             |
| Which receipt output formats are required initially?                                                   | Affects print/download behavior                                                          | Confirm during receipt UX/API integration planning                    |
| Should offline billing workflows ever be supported?                                                    | Affects future operational continuity planning for network interruption scenarios        | Record as future enterprise continuity planning item                  |
| How should multi-session financial conflicts be presented to users?                                    | Affects user experience when multiple authorized users work on the same financial record | Record as future concurrency and workflow governance planning item    |
| What hospital branding strategy applies to receipts, invoices, and financial printouts?                | Affects patient-facing financial documents and multi-hospital presentation standards     | Record as future brand governance planning item                       |
| What print and export policy applies to financial records?                                             | Affects privacy, audit, patient communication, and document control                      | Record as future print/export governance planning item                |
| What notification strategy should support billing events?                                              | Affects future patient, cashier, and manager notification workflows                      | Record as future notification architecture planning item              |
| What additional scalability requirements apply to large hospitals?                                     | Affects future high-volume billing operations and user workflow planning                 | Record as future enterprise scalability planning item                 |
| How should multi-branch hospital operations be presented?                                              | Affects financial visibility across branch-level operational structures                  | Record as future multi-branch business architecture planning item     |

## 18. Architecture Baseline Statement

This document defines the business architecture baseline for the Billing Frontend. It does not approve implementation, database design, API changes, route changes, component design, or backend modifications.

Any future Billing Frontend design or implementation must preserve the approved Backend Billing Module behavior and must not contradict the frozen Billing & Patient Financial Account architecture.
