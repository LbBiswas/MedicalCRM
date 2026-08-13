# Billing & Patient Financial Account Business Architecture

## Document Metadata

| Attribute                 | Value                                 |
| ------------------------- | ------------------------------------- |
| Project                   | Hospital Management System            |
| Module                    | Billing & Patient Financial Account   |
| Phase                     | Business Architecture                 |
| Document Type             | Frozen Business Architecture Baseline |
| Version                   | v1.2                                  |
| Previous Version          | v1.0                                  |
| Status                    | ARCHITECTURE FROZEN                   |
| Implementation Scope      | None                                  |
| Database / API / UI Scope | Out of Scope                          |

## Version History

| Version |       Date | Description                                                     | Status                        |
| ------- | ---------: | --------------------------------------------------------------- | ----------------------------- |
| 1.0     | 2026-07-24 | Initial BPFA Business Architecture                              | Approved with recommendations |
| 1.1     | 2026-07-24 | Incorporated approved ARB recommendations AR-001 through AR-011 | Review Revision               |
| 1.2     | 2026-07-24 | Business Architecture Freeze                                    | Frozen Baseline               |

## Purpose

This document defines the business architecture for the Billing & Patient Financial Account module of the HMS platform.

The purpose is to establish the financial operating model before database design, API design, frontend design, or implementation begins. It defines why billing must be centralized, how clinical and operational departments contribute charges, how verified charges become part of the patient's financial record, and how invoices, payments, and receipts are governed.

This v1.1 revision preserves the approved BPFA v1.0 architecture and incorporates only approved Architecture Review Board recommendations.

## Scope

In scope:

| Area                                     | Included                                       |
| ---------------------------------------- | ---------------------------------------------- |
| Patient Financial Account                | Yes                                            |
| Charge Sheets                            | Yes                                            |
| Patient Charges                          | Yes                                            |
| Billing Service Catalog                  | Yes                                            |
| Invoice business lifecycle               | Yes                                            |
| Payment business lifecycle               | Yes                                            |
| Receipt concept                          | Yes                                            |
| OPD financial workflow                   | Yes                                            |
| IPD financial workflow                   | Yes                                            |
| Audit and immutability principles        | Yes                                            |
| Future charge source readiness           | Yes                                            |
| Financial ownership and responsibility   | Added during Architecture Review Revision v1.1 |
| Non-functional architecture requirements | Added during Architecture Review Revision v1.1 |

Out of scope:

| Area                                  | Excluded |
| ------------------------------------- | -------- |
| Database design                       | Yes      |
| Prisma models                         | Yes      |
| REST APIs                             | Yes      |
| React UI                              | Yes      |
| Implementation code                   | Yes      |
| Payment gateway implementation        | Yes      |
| Insurance adjudication implementation | Yes      |
| Tax engine implementation             | Yes      |

## Problem Statement

Hospital billing becomes unsafe and inconsistent when each department generates its own invoices, maintains its own pricing, or directly accepts financial responsibility for patient charges.

This creates several enterprise risks:

| Risk                          | Business Impact                         |
| ----------------------------- | --------------------------------------- |
| Department-specific invoices  | Fragmented patient financial history    |
| Hardcoded prices              | Inconsistent billing and audit exposure |
| Direct department billing     | Weak financial governance               |
| Mutable historical pricing    | Incorrect historical invoices           |
| Missing charge verification   | Billing disputes                        |
| Hard deletion                 | Loss of financial evidence              |
| Untraceable discounts/refunds | Fraud and compliance risk               |

The BPFA architecture solves this by making the Patient Financial Account the single source of truth for financial history.

## Business Goals

| Goal                                  | Description                                                                                                                   |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Centralize financial responsibility   | Billing Department owns final invoicing and payment processing                                                                |
| Preserve clinical department autonomy | Departments continue to create charge sheets for their services                                                               |
| Protect financial history             | Charges, invoices, payments, and receipts remain auditable and immutable                                                      |
| Enable multi-source billing           | Appointment, Lab, Pharmacy, IPD, Procedure, Radiology, Emergency, Insurance, and Corporate Billing can all contribute charges |
| Avoid hardcoded pricing               | All prices originate from Billing Service Catalog                                                                             |
| Support partial and multiple payments | Invoices may be paid through multiple payment events                                                                          |
| Enable future expansion               | Architecture supports insurance, corporate billing, IPD packages, pharmacy, and external payment gateways                     |

## Architecture Goals

| Architecture Goal                | Reason                                                                |
| -------------------------------- | --------------------------------------------------------------------- |
| Single financial source of truth | Prevent duplicate, conflicting, or department-owned financial ledgers |
| Domain separation                | Clinical modules create charges, Billing module owns invoicing        |
| Immutability                     | Financial records must be legally and operationally defensible        |
| Auditability                     | Every financial action must be attributable                           |
| Extensibility                    | Future modules must contribute charges without redesigning billing    |
| Historical reproducibility       | Past invoices must not change when service pricing changes            |
| Tenant compatibility             | Every financial record belongs to one hospital context                |

## Architecture Principles

| Principle                          | Architectural Meaning                                                                              |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| Patient Financial Account first    | All verified patient charges are posted to the PFA before final invoice generation                 |
| Departments do not invoice         | Departments generate Charge Sheets only                                                            |
| Charges require verification       | Unverified departmental charges cannot be billed                                                   |
| Pricing is catalog-driven          | No department owns price calculation                                                               |
| Historical prices are snapshotted  | Price changes affect future charges only                                                           |
| Financial records are immutable    | Corrections happen through adjustments, reversals, refunds, or credit notes, not destructive edits |
| No hard delete                     | Financial evidence must remain available                                                           |
| Billing owns invoice finalization  | Only Billing Department converts posted charges into invoices                                      |
| Payment follows invoice            | Payments are recorded against invoices, not raw departmental charges                               |
| Receipt follows successful payment | Receipt is generated only after payment success                                                    |

## Financial Terminology

| Term                      | Definition                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| Patient Financial Account | Complete financial ledger-like view of one patient within a hospital                         |
| Charge Sheet              | Department-created grouping of proposed patient charges                                      |
| Patient Charge            | Individual billable event created from a clinical or operational activity                    |
| Verified Charge           | Charge approved by the originating department for posting                                    |
| Posted Charge             | Verified charge added to the Patient Financial Account                                       |
| Invoice                   | Billing Department-issued demand for payment based on posted charges                         |
| Payment                   | Financial transaction made against an invoice                                                |
| Receipt                   | Proof of successful payment                                                                  |
| Billing Service Catalog   | Master source for billable services, pricing, tax, discount eligibility, and effective dates |
| Debit                     | Financial amount owed by the patient                                                         |
| Credit                    | Financial amount reducing the patient obligation                                             |
| Advance                   | Patient payment received before final invoice settlement                                     |
| Adjustment                | Authorized financial correction without deleting history                                     |
| Refund                    | Return of previously collected money                                                         |
| Outstanding               | Remaining patient or payer balance                                                           |

## Core Concepts

The architecture separates financial contribution from financial ownership.

Departments are charge originators. They know what service was performed.

Billing is the financial authority. It knows what should be invoiced, collected, adjusted, refunded, and reported.

The Patient Financial Account connects these worlds. It accumulates verified financial events from all departments and gives Billing a controlled basis for invoice generation.

```mermaid
flowchart TD
    A["Clinical or Operational Service Completed"] --> B["Department Charge Sheet"]
    B --> C["Department Verification"]
    C --> D["Verified Patient Charge"]
    D --> E["Patient Financial Account"]
    E --> F["Billing Department Review"]
    F --> G["Final Invoice"]
    G --> H["Payment"]
    H --> I["Receipt"]
```

## Financial Components

| Component                 | Business Responsibility                               |
| ------------------------- | ----------------------------------------------------- |
| Billing Service Catalog   | Defines billable services and pricing rules           |
| Charge Sheet              | Groups charges created by a source department         |
| Patient Charge            | Represents one billable patient event                 |
| Patient Financial Account | Stores posted financial history for patient           |
| Invoice                   | Formal billing document generated from posted charges |
| Payment                   | Captures financial settlement against invoice         |
| Receipt                   | Confirms successful payment                           |
| Audit Trail               | Records all financial decisions and actors            |

## Patient Financial Account

The Patient Financial Account is the single source of truth for patient financial history.

It exists because a patient may receive services across multiple departments before billing occurs. For example, a patient may register, consult a doctor, receive laboratory tests, buy medicines, and later be admitted to IPD. Each source creates charges, but the patient's financial position must be visible centrally.

Responsibilities:

| Responsibility              | Description                                                                      |
| --------------------------- | -------------------------------------------------------------------------------- |
| Central financial history   | Holds all posted charges, invoices, payments, refunds, and adjustments           |
| Department-independent view | Consolidates charges from OPD, Lab, Pharmacy, IPD, Procedure, and future modules |
| Billing readiness           | Allows Billing Department to review pending posted charges                       |
| Audit continuity            | Maintains traceability from source department to final invoice                   |
| Historical integrity        | Preserves financial state over time                                              |

The PFA is not a bank account. It is the patient-level financial record within the hospital.

### Patient Financial Ledger

Added during Architecture Review Revision v1.1.

The Patient Financial Account must be treated as a Patient Financial Ledger because the hospital requires a durable view of all financial movements associated with the patient. This exists to prevent fragmented financial history and to support transparent billing, reconciliation, audit, refund, and dispute resolution.

| Ledger Concept    | Business Meaning                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| Debit             | Amount charged to the patient or responsible payer                                                          |
| Credit            | Amount received, adjusted, discounted, waived, or otherwise reducing liability                              |
| Outstanding       | Remaining unpaid balance                                                                                    |
| Advance           | Payment collected before final invoice settlement or before all charges are finalized                       |
| Refund            | Amount returned to patient or payer                                                                         |
| Adjustment        | Authorized correction that preserves the original financial event                                           |
| Balance           | Net financial position of the patient after debits, credits, advances, refunds, and adjustments             |
| Financial History | Complete chronological record of charges, invoices, payments, receipts, refunds, reversals, and adjustments |

Financial ledger principle:

```text
Opening Balance
+ Debits
- Credits
- Adjustments
+ Reversals where applicable
- Payments
+ Refunds where applicable
= Current Balance / Outstanding
```

The ledger view must never be reconstructed from mutable departmental screens alone. It must preserve historical financial truth even when source departments later change service names, prices, staff assignments, or operational statuses.

## Charge Sheet

A Charge Sheet is created by a department when services are completed or become billable.

Why it exists:

- Departments understand the services they delivered.
- Billing should not infer clinical activity.
- Charges need departmental verification before financial posting.
- Multiple charges may originate from one clinical workflow.

Examples:

| Source      | Charge Sheet Example        |
| ----------- | --------------------------- |
| Appointment | Consultation charge sheet   |
| Laboratory  | Lab order charge sheet      |
| Pharmacy    | Medicine sale charge sheet  |
| IPD         | Daily room/bed charge sheet |
| Procedure   | Procedure charge sheet      |

A Charge Sheet does not represent an invoice. It is a departmental financial proposal awaiting verification and posting.

### Charge Sheet and Patient Charge Relationship

Added during Architecture Review Revision v1.1.

The relationship between Charge Sheet and Patient Charge is mandatory because the enterprise billing flow requires traceability from every billable patient charge back to its departmental origin.

| Relationship Rule                                        | Description                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| One Charge Sheet contains one or more Patient Charges    | A department may generate multiple billable items from one workflow                  |
| Every Patient Charge belongs to exactly one Charge Sheet | No patient charge may exist without a departmental financial source document         |
| Charge Sheet owns charge verification context            | Verification applies to the group and/or individual charges depending on workflow    |
| Patient Charge owns individual financial value           | Quantity, price, tax, discount eligibility, and billing status apply at charge level |

```mermaid
erDiagram
    CHARGE_SHEET ||--|{ PATIENT_CHARGE : contains
    PATIENT_CHARGE }o--|| BILLING_SERVICE_CATALOG : priced_from
    PATIENT_CHARGE }o--|| PATIENT_FINANCIAL_ACCOUNT : posts_to
```

This structure exists so Billing can answer:

- Which department generated the charge?
- Which operational event caused it?
- Who verified it?
- Which catalog service priced it?
- When was it posted?
- Whether it was partially or fully invoiced?

### Charge Sheet Ownership Matrix

Added during Architecture Review Revision v1.1.

The ownership matrix exists to make departmental accountability explicit. It prevents ambiguity over who can create, verify, approve, or escalate charges before they reach the Patient Financial Account.

| Charge Source | Charge Sheet Creator   | Verification / Approval Owner | Business Responsibility                                                                    |
| ------------- | ---------------------- | ----------------------------- | ------------------------------------------------------------------------------------------ |
| Appointment   | Reception              | Reception Manager             | Create consultation and registration charge sheets and validate appointment-linked charges |
| Laboratory    | Lab Technician         | Lab Supervisor                | Create lab investigation charge sheets and verify test-related charges                     |
| Pharmacy      | Pharmacist             | Pharmacy Manager              | Create medicine/dispensing charge sheets and validate dispensed item charges               |
| Procedure     | Department Coordinator | Department Head               | Create procedure charge sheets and approve department procedure charges                    |
| IPD           | Ward Incharge          | Nursing Supervisor            | Create room, nursing, consumable, and ward service charge sheets                           |

Ownership rule:

The charge creator and verification owner may belong to the same department, but the verification responsibility must be distinguishable for audit and accountability.

## Patient Charge

A Patient Charge is a single billable item created from the Billing Service Catalog.

Examples:

| Charge Source | Patient Charge               |
| ------------- | ---------------------------- |
| Registration  | New patient registration fee |
| Appointment   | Doctor consultation fee      |
| Laboratory    | CBC test                     |
| Pharmacy      | Paracetamol sale             |
| IPD           | Room charge                  |
| Procedure     | Dressing procedure           |

Patient Charge business rules:

| Rule                            | Description                                                             |
| ------------------------------- | ----------------------------------------------------------------------- |
| Must reference catalog service  | Pricing cannot be arbitrary unless classified as approved custom charge |
| Must snapshot price             | Historical charges must survive catalog price changes                   |
| Must belong to patient          | Every charge is patient-specific                                        |
| Must belong to hospital         | Tenant isolation is mandatory                                           |
| Must have source                | Charge origin must be traceable                                         |
| Must belong to one Charge Sheet | Added during Architecture Review Revision v1.1                          |
| Cannot be hard deleted          | Corrections require adjustment/reversal                                 |
| Must be verified before posting | Unverified charges cannot become invoiceable                            |

## Billing Service Catalog

The Billing Service Catalog is the master authority for billable services.

It exists to prevent hardcoded pricing and departmental pricing ownership.

Catalog responsibilities:

| Area                    | Responsibility                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Billing Categories      | Organize services into Registration, Consultation, Laboratory, Pharmacy, IPD, Procedure, etc.                    |
| Billing Services        | Define billable service name/code                                                                                |
| Service Pricing         | Define standard price                                                                                            |
| Tax Profiles            | Attach tax behavior                                                                                              |
| Discount Policies       | Define discount eligibility                                                                                      |
| Units                   | Define charge quantity semantics                                                                                 |
| Billing Types           | Identify OPD, Lab, Pharmacy, IPD, Procedure, Custom                                                              |
| Effective Dates         | Support future pricing changes                                                                                   |
| Status                  | Active/inactive control                                                                                          |
| Service Version         | Added during Architecture Review Revision v1.1; identifies the specific business version of a service definition |
| Effective From          | Added during Architecture Review Revision v1.1; defines when pricing or service policy becomes usable            |
| Effective To            | Added during Architecture Review Revision v1.1; defines when pricing or service policy expires                   |
| Approval Status         | Added during Architecture Review Revision v1.1; prevents unapproved services/prices from being used              |
| Created By / Updated By | Added during Architecture Review Revision v1.1; supports operational accountability                              |
| Audit Metadata          | Added during Architecture Review Revision v1.1; preserves catalog governance history                             |

Architecture principle:

A department may request a charge, but the price must come from the Billing Service Catalog.

### Catalog Versioning and Historical Pricing

Added during Architecture Review Revision v1.1.

Catalog versioning exists because hospital prices, taxes, discount eligibility, and service definitions change over time. Historical financial records must remain reproducible and must not change because an administrator updates the current service catalog.

| Concept                 | Architecture Requirement                                                           |
| ----------------------- | ---------------------------------------------------------------------------------- |
| Service Version         | Each meaningful pricing or policy change creates a new business version            |
| Effective From / To     | Version applicability is controlled by date range                                  |
| Approval Status         | Only approved active versions may be used for new charges                          |
| Historical Snapshot     | Patient Charges and Invoice Items preserve the service version used at charge time |
| No Retroactive Mutation | New catalog versions do not modify old charges or invoices                         |

### Billing Service Lifecycle

Added during Architecture Review Revision v1.1.

```text
Draft
↓
Submitted for Approval
↓
Approved
↓
Active
↓
Inactive / Superseded
```

| Lifecycle Stage        | Meaning                             |
| ---------------------- | ----------------------------------- |
| Draft                  | Service or price is being prepared  |
| Submitted for Approval | Ready for administrative review     |
| Approved               | Approved but not necessarily active |
| Active                 | Available for charge generation     |
| Inactive               | No longer available for new charges |
| Superseded             | Replaced by a newer version         |

Why this exists:

- Prevents unauthorized price changes.
- Supports future scheduled price updates.
- Protects historical invoice reproducibility.
- Enables governance over discounts, taxes, and effective dates.

## Invoice

An Invoice is generated by Billing Department from posted Patient Financial Account charges.

Why invoices are centralized:

- Billing staff must review charges before patient demand for payment.
- Invoices may combine charges from multiple departments.
- Financial totals must be calculated consistently.
- Payment and receipt workflows require formal invoice identity.

Invoice responsibilities:

| Responsibility                    | Description                                            |
| --------------------------------- | ------------------------------------------------------ |
| Consolidate posted charges        | Converts eligible posted charges into payable document |
| Preserve totals                   | Maintains subtotal, discount, tax, paid, balance       |
| Drive payment workflow            | Payments are made against invoices                     |
| Support cancellation/refund rules | Financial corrections must be governed                 |
| Support receipt generation        | Receipt follows payment against invoice                |

## Payment

A Payment records money received or attempted against an invoice.

Payment principles:

| Principle                             | Meaning                                                |
| ------------------------------------- | ------------------------------------------------------ |
| Payment is invoice-bound              | Payments are not recorded directly against raw charges |
| Multiple payments allowed             | One invoice may be paid through multiple transactions  |
| Partial payment allowed               | Invoice may remain outstanding                         |
| Payment method required               | Cash, card, UPI, bank transfer, insurance, etc.        |
| Payment must be auditable             | Actor, time, method, and amount must be recorded       |
| Failed payments do not affect balance | Only successful payments alter financial settlement    |

## Receipt

A Receipt is proof of successful payment.

Receipt principles:

| Principle                       | Description                                         |
| ------------------------------- | --------------------------------------------------- |
| Generated after payment success | No receipt for failed or pending payment            |
| References invoice and payment  | Must trace back to both                             |
| Immutable                       | Receipt cannot be edited after issue                |
| Auditable                       | Receipt generation must record actor and timestamp  |
| Patient-facing                  | Receipt may be printed, downloaded, or shared later |

## Department Responsibilities

| Department / Module | Responsibility                                                      | Not Responsible For                                    |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| Appointment / OPD   | Create consultation charge sheet                                    | Invoice generation                                     |
| Laboratory          | Create lab test charge sheet                                        | Payment collection unless explicitly assigned          |
| Pharmacy            | Create medicine sale charges                                        | Final invoice ownership if centralized billing applies |
| IPD                 | Create room, service, procedure, consumable charges                 | Final discharge invoice without Billing review         |
| Procedure           | Create procedure charges                                            | Payment allocation                                     |
| Billing Department  | Generate invoices, accept payments, issue receipts, process refunds | Clinical service verification                          |
| Hospital Admin      | Configure service catalog, tax, discount policies                   | Day-to-day charge verification                         |
| Auditor             | Review financial history and audit trail                            | Modify financial records                               |

## Financial Responsibility Matrix

Added during Architecture Review Revision v1.1.

This matrix exists to enforce segregation of duties. Clinical departments must not own final financial settlement, and Billing/Finance must not silently invent clinical charges.

| Responsibility                | Clinical Departments                       | Billing Department                             | Finance Department                |
| ----------------------------- | ------------------------------------------ | ---------------------------------------------- | --------------------------------- |
| Service delivery confirmation | Owns                                       | Reviews only when needed                       | No                                |
| Charge Sheet creation         | Owns                                       | No                                             | No                                |
| Patient Charge creation       | Owns through Charge Sheet                  | Reviews posted charges                         | No                                |
| Charge verification           | Owns departmental verification             | May reject incomplete charges                  | No                                |
| Posting to PFA                | Initiates through verified charge workflow | Owns billing readiness review where applicable | Oversight                         |
| Final invoice generation      | No                                         | Owns                                           | Oversight                         |
| Payment collection            | No, unless specifically authorized         | Owns operational collection                    | Reconciliation oversight          |
| Receipt generation            | No                                         | Owns                                           | Oversight                         |
| Refund processing             | No                                         | Initiates/executes when permitted              | Approves/oversees based on policy |
| Financial reconciliation      | No                                         | Supports                                       | Owns                              |
| Financial reporting           | Limited operational view                   | Operational billing reports                    | Owns financial reporting          |
| Audit review                  | Departmental charge audit                  | Billing action audit                           | Financial audit oversight         |

## Financial Ownership Principle

Added during Architecture Review Revision v1.1.

The financial ownership principle exists to separate clinical truth, billing execution, and financial governance.

```mermaid
flowchart LR
    A["Clinical Departments"] --> B["Charge Generation and Verification"]
    B --> C["Billing Department"]
    C --> D["Invoice, Payment, Receipt Operations"]
    D --> E["Finance Department"]
    E --> F["Reconciliation, Reporting, Governance"]
```

| Layer                | Ownership                                                                             |
| -------------------- | ------------------------------------------------------------------------------------- |
| Clinical Departments | Service evidence, charge generation, charge verification                              |
| Billing Department   | Invoice generation, payment collection, receipt issuance, operational billing actions |
| Finance Department   | Reconciliation, refund governance, revenue reporting, financial controls              |

Why this exists:

- Prevents departments from bypassing billing controls.
- Prevents billing from creating unsupported clinical charges.
- Enables Finance to govern without performing every billing operation.
- Supports audit-ready segregation of duties.

## Administration Responsibilities

Added during Architecture Review Revision v1.1.

Hospital Administrators own the governance of billing configuration, not day-to-day patient financial transactions.

| Administrative Area | Responsibility                                           |
| ------------------- | -------------------------------------------------------- |
| Billing Services    | Create and maintain service definitions                  |
| Pricing             | Configure prices through approved catalog versions       |
| Tax                 | Configure tax profiles and applicability                 |
| Discount Policies   | Define allowed discount policies                         |
| Effective Dates     | Manage when service prices become active or expire       |
| Activation          | Activate/deactivate services for future use              |
| Versioning          | Create new versions for material pricing/policy changes  |
| Never Hard Delete   | Preserve historical catalog records and service versions |

Why this exists:

Administrative control prevents uncontrolled pricing changes while preserving historical financial reproducibility.

## OPD Financial Workflow

```mermaid
flowchart TD
    A["Patient Registration / Appointment"] --> B["OPD Service Completed"]
    B --> C["Consultation Charge Sheet Created"]
    C --> D["Department Verifies Charge"]
    D --> E["Charge Posted to Patient Financial Account"]
    E --> F["Billing Reviews Posted Charges"]
    F --> G["Invoice Generated"]
    G --> H["Patient Pays"]
    H --> I["Receipt Generated"]
```

OPD rules:

| Step                 | Actor                | Business Rule                                |
| -------------------- | -------------------- | -------------------------------------------- |
| Service completed    | Doctor / Reception   | Charge source is appointment or consultation |
| Charge sheet created | OPD / Reception      | Pricing from catalog                         |
| Charge verified      | Authorized OPD staff | Charge must be correct before posting        |
| Invoice generated    | Billing              | Only posted charges are invoiceable          |
| Payment collected    | Billing / Reception  | Payment recorded against invoice             |
| Receipt issued       | Billing system       | Receipt only after payment success           |

## IPD Financial Workflow

IPD billing is more complex because charges accumulate over time.

```mermaid
flowchart TD
    A["Patient Admission"] --> B["Daily / Event-Based IPD Services"]
    B --> C["Charge Sheets Created Over Stay"]
    C --> D["Department Verification"]
    D --> E["Charges Posted to Patient Financial Account"]
    E --> F["Discharge Billing Review"]
    F --> G["Final IPD Invoice"]
    G --> H["Payment / Settlement"]
    H --> I["Receipt / Discharge Clearance"]
```

IPD rules:

| Rule                                       | Description                                           |
| ------------------------------------------ | ----------------------------------------------------- |
| Charges may accumulate daily               | Room, nursing, doctor rounds, procedures, consumables |
| Charges must be posted continuously        | PFA should reflect current financial exposure         |
| Final invoice occurs at discharge          | Billing consolidates all posted IPD charges           |
| Adjustments may be required                | Corrections must be auditable                         |
| Future insurance/corporate flows may apply | Architecture must support payer responsibility later  |

## Charge Lifecycle

Recommended charge lifecycle:

```text
DRAFT
↓
SUBMITTED
↓
VERIFIED
↓
POSTED
↓
PARTIALLY_INVOICED
↓
FULLY_INVOICED
```

Exception paths:

```text
DRAFT / SUBMITTED
↓
CANCELLED
```

```text
POSTED / PARTIALLY_INVOICED / FULLY_INVOICED
↓
ADJUSTED / REVERSED
```

| Status             | Meaning                                                              | Allowed Actor                  |
| ------------------ | -------------------------------------------------------------------- | ------------------------------ |
| DRAFT              | Charge is prepared but not submitted                                 | Department user                |
| SUBMITTED          | Charge sheet submitted for verification                              | Department user                |
| VERIFIED           | Department confirms charge correctness                               | Authorized department verifier |
| POSTED             | Charge added to Patient Financial Account                            | System / Billing workflow      |
| PARTIALLY_INVOICED | Part of the charge quantity or value has been included in an invoice | Billing Department             |
| FULLY_INVOICED     | Entire charge is included in invoice coverage                        | Billing Department             |
| CANCELLED          | Charge stopped before posting                                        | Department verifier            |
| ADJUSTED           | Correction recorded without deleting history                         | Billing authorized user        |
| REVERSED           | Financial reversal recorded                                          | Billing authorized user        |

Why this change exists:

Partial and staged billing can occur in enterprise hospital scenarios, especially IPD, procedure, package, pharmacy, and payer-split workflows. The lifecycle must distinguish charges that are not invoiced, partially invoiced, and fully invoiced without losing the original charge history.

## Financial Event Timeline

Added during Architecture Review Revision v1.1.

The financial event timeline exists to provide a business-level chronology across charge origination, billing, collection, adjustment, and refund. It supports audit review, patient dispute resolution, and financial reconciliation.

```mermaid
flowchart TD
    A["Charge Created"] --> B["Verified"]
    B --> C["Posted"]
    C --> D["Invoice Generated"]
    D --> E["Payment"]
    E --> F["Receipt"]
    F --> G["Adjustment"]
    G --> H["Refund"]
```

| Event             | Business Meaning                                    |
| ----------------- | --------------------------------------------------- |
| Charge Created    | Department records a billable service               |
| Verified          | Department confirms the charge is valid             |
| Posted            | Charge becomes part of Patient Financial Account    |
| Invoice Generated | Billing converts posted charges into invoice        |
| Payment           | Patient or payer settles invoice partially or fully |
| Receipt           | Successful payment proof is generated               |
| Adjustment        | Authorized correction is recorded                   |
| Refund            | Paid amount is returned when approved               |

## Invoice Lifecycle

```text
DRAFT
↓
PENDING
↓
PARTIALLY_PAID
↓
PAID
```

Exception paths:

```text
DRAFT / PENDING
↓
CANCELLED
```

```text
PAID / PARTIALLY_PAID
↓
REFUNDED / PARTIALLY_REFUNDED
```

| Status             | Meaning                            | Business Rule                      |
| ------------------ | ---------------------------------- | ---------------------------------- |
| DRAFT              | Invoice being prepared             | Can still be reviewed              |
| PENDING            | Invoice finalized and payable      | Payment may be accepted            |
| PARTIALLY_PAID     | Some payment received              | Balance remains due                |
| PAID               | Fully settled                      | Normal invoice complete            |
| CANCELLED          | Voided before financial settlement | Must preserve audit                |
| PARTIALLY_REFUNDED | Some paid amount refunded          | Refund audit required              |
| REFUNDED           | Fully refunded                     | Historical invoice remains visible |

## Payment Lifecycle

```text
PENDING
↓
COMPLETED
```

Exception paths:

```text
PENDING
↓
FAILED
```

```text
PENDING
↓
VOID
```

```text
COMPLETED
↓
PARTIALLY_REFUNDED
↓
REFUNDED
```

| Status             | Meaning                                            |
| ------------------ | -------------------------------------------------- |
| PENDING            | Payment initiated but not confirmed                |
| COMPLETED          | Payment successfully received                      |
| FAILED             | Payment failed and does not affect invoice balance |
| VOID               | Payment cancelled before completion                |
| PARTIALLY_REFUNDED | Part of payment returned                           |
| REFUNDED           | Entire payment returned                            |

## Audit Principles

Financial audit is mandatory.

Audit must answer:

| Question                | Required Answer              |
| ----------------------- | ---------------------------- |
| Who created the charge? | Department actor             |
| Who verified it?        | Department verifier          |
| Who posted it?          | Posting actor/system         |
| Who generated invoice?  | Billing actor                |
| Who accepted payment?   | Cashier/billing actor        |
| Who refunded payment?   | Refund approver              |
| What changed?           | Before/after financial event |
| When did it happen?     | Timestamp                    |
| Why did it happen?      | Reason where required        |

Audit principles:

- No silent financial mutation.
- No destructive edits.
- No hard delete.
- Every cancellation, reversal, refund, discount, and adjustment requires traceability.
- Financial audit must be tenant-scoped.
- PHI exposure in financial audit should be minimized.

## Security Principles

| Security Area          | Principle                                                                        |
| ---------------------- | -------------------------------------------------------------------------------- |
| Authentication         | Every financial action requires authenticated user                               |
| Authorization          | RBAC controls view, create, verify, invoice, payment, refund, and report actions |
| Tenant isolation       | Users can access only their hospital financial records                           |
| Least privilege        | Department users cannot perform Billing Department actions by default            |
| Financial immutability | Users cannot edit finalized financial history directly                           |
| Sensitive data         | Patient identity and financial details require controlled access                 |
| Audit protection       | Audit records must not be user-editable                                          |
| Fraud prevention       | Discounts, cancellations, and refunds require elevated permission                |
| Reporting security     | Financial reports must respect role and tenant boundaries                        |

Recommended permission families:

| Permission             | Purpose                     |
| ---------------------- | --------------------------- |
| billing.catalog.read   | View billing catalog        |
| billing.catalog.manage | Manage services/pricing     |
| billing.charge.create  | Create charge sheets        |
| billing.charge.verify  | Verify departmental charges |
| billing.charge.post    | Post charges to PFA         |
| billing.invoice.read   | View invoices               |
| billing.invoice.create | Generate invoices           |
| billing.invoice.cancel | Cancel invoices             |
| billing.payment.create | Record payment              |
| billing.refund.create  | Process refund              |
| billing.receipt.read   | View receipts               |
| billing.report.read    | View financial reports      |
| billing.audit.read     | View financial audit trail  |

## Non-Functional Architecture Requirements

Added during Architecture Review Revision v1.1.

The BPFA module is financially sensitive and must satisfy enterprise-grade non-functional requirements before detailed design proceeds.

| Requirement     | Architecture Expectation                                                                             | Why It Exists                                                                            |
| --------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Performance     | Billing, ledger, invoice, and payment views must support high-volume patient and transaction history | Hospitals may generate thousands of charges per day                                      |
| Scalability     | Architecture must support new charge sources without redesign                                        | Pharmacy, IPD, Radiology, Emergency, Insurance, and Corporate Billing are future sources |
| Reliability     | Financial event processing must avoid lost or duplicated financial actions                           | Prevents revenue leakage and patient billing disputes                                    |
| Availability    | Billing and payment functions should remain available during operational hours                       | Financial downtime blocks patient service and discharge                                  |
| Auditability    | Every financial action must be traceable to actor, time, reason, and source                          | Supports compliance, fraud investigation, and dispute resolution                         |
| Security        | Financial and patient data must be protected through RBAC, tenant isolation, and least privilege     | Billing data includes sensitive patient and financial information                        |
| Maintainability | Responsibility boundaries must remain clear across departments, billing, and finance                 | Prevents future modules from bypassing BPFA architecture                                 |
| Extensibility   | New charge types, payer models, payment methods, and reports must be addable                         | Protects long-term enterprise roadmap                                                    |
| Observability   | Financial workflows must be monitorable through logs, audit trails, and operational metrics          | Supports production support and incident response                                        |
| Compliance      | Immutable financial records and historical reproducibility must be preserved                         | Supports legal, financial, and healthcare governance                                     |

## Future Scalability

The BPFA model is designed to scale by adding new charge sources without changing the core financial architecture.

Future modules consume the same pattern:

```text
Module Service Event
↓
Charge Sheet
↓
Verified Charge
↓
Patient Financial Account
↓
Invoice
↓
Payment
↓
Receipt
```

Future-ready modules:

| Future Module     | How It Integrates                                                          |
| ----------------- | -------------------------------------------------------------------------- |
| Pharmacy          | Medicine sale creates charge sheet                                         |
| IPD               | Daily and event-based charges post to PFA                                  |
| Radiology         | Imaging orders create charges                                              |
| Emergency         | Emergency services create charges                                          |
| Insurance         | Payer responsibility and claim flows layer on top of invoice/payment model |
| Corporate Billing | Employer/corporate payer allocation extends payment responsibility         |
| Inventory         | Pharmacy/IPD consumables can create billable charges                       |
| Payment Gateway   | Online payment states map into payment lifecycle                           |

## Architecture Decisions

| ID           | Decision                                                               | Rationale                                                                                                                |
| ------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| ADR-BPFA-001 | Patient Financial Account is single source of truth                    | Prevents fragmented financial history                                                                                    |
| ADR-BPFA-002 | Departments generate Charge Sheets, not invoices                       | Maintains separation between service delivery and financial authority                                                    |
| ADR-BPFA-003 | Billing Service Catalog owns pricing                                   | Prevents hardcoded and inconsistent pricing                                                                              |
| ADR-BPFA-004 | Verified charges are posted to PFA                                     | Ensures department accountability before billing                                                                         |
| ADR-BPFA-005 | Billing Department generates final invoice                             | Centralizes financial governance                                                                                         |
| ADR-BPFA-006 | Payments are made against invoices                                     | Ensures formal financial settlement                                                                                      |
| ADR-BPFA-007 | Receipts are generated after successful payment                        | Prevents invalid proof of payment                                                                                        |
| ADR-BPFA-008 | Financial records are immutable                                        | Protects auditability and legal defensibility                                                                            |
| ADR-BPFA-009 | No hard delete for financial records                                   | Preserves financial evidence                                                                                             |
| ADR-BPFA-010 | Historical prices are snapshotted                                      | Protects reproducibility of past invoices                                                                                |
| ADR-BPFA-011 | Charge Sheet contains one or more Patient Charges                      | Added during Architecture Review Revision v1.1; enables source traceability and grouped verification                     |
| ADR-BPFA-012 | Patient Financial Account is treated as Patient Financial Ledger       | Added during Architecture Review Revision v1.1; supports debit, credit, advance, refund, adjustment, and balance history |
| ADR-BPFA-013 | Billing Service Catalog is versioned                                   | Added during Architecture Review Revision v1.1; protects historical pricing and future effective-date governance         |
| ADR-BPFA-014 | Financial ownership is separated across Clinical, Billing, and Finance | Added during Architecture Review Revision v1.1; enforces segregation of duties                                           |

## Decision Log

| Decision                  | Approved Direction                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| Invoice ownership         | Billing Department only                                                                                   |
| Department financial role | Charge generation and verification                                                                        |
| Pricing ownership         | Billing Service Catalog                                                                                   |
| Payment target            | Invoice                                                                                                   |
| Receipt trigger           | Successful payment                                                                                        |
| Historical mutation       | Not allowed                                                                                               |
| Hard delete               | Not allowed                                                                                               |
| Future module integration | Charge Sheet pattern                                                                                      |
| Charge Sheet relationship | One Charge Sheet contains one or more Patient Charges                                                     |
| PFA ledger model          | PFA tracks debits, credits, outstanding, advance, refund, adjustment, balance, and financial history      |
| Catalog governance        | Versioning, effective dates, approval status, and audit metadata required                                 |
| Responsibility separation | Clinical Departments, Billing Department, and Finance Department have distinct financial responsibilities |

## Architecture Review Checklist

| Review Item                                          | Status |
| ---------------------------------------------------- | ------ |
| No implementation details included                   | PASS   |
| No database schema included                          | PASS   |
| No API contract included                             | PASS   |
| No UI design included                                | PASS   |
| Patient Financial Account defined as source of truth | PASS   |
| PFA expanded as Patient Financial Ledger             | PASS   |
| Departments prevented from generating invoices       | PASS   |
| Charge Sheet pattern defined                         | PASS   |
| Charge Sheet to Patient Charge relationship defined  | PASS   |
| Charge Sheet ownership matrix added                  | PASS   |
| Financial responsibility matrix added                | PASS   |
| Billing Service Catalog ownership defined            | PASS   |
| Billing Service Catalog versioning added             | PASS   |
| Invoice/payment/receipt separation defined           | PASS   |
| Financial event timeline added                       | PASS   |
| Audit principles defined                             | PASS   |
| Security principles defined                          | PASS   |
| Non-functional architecture requirements added       | PASS   |
| Future scalability addressed                         | PASS   |

## Architecture Freeze

The following business architecture principles should be frozen before database design begins:

| Freeze Item               | Frozen Decision                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| Financial source of truth | Patient Financial Account                                                                           |
| PFA model                 | Patient Financial Ledger                                                                            |
| Department output         | Charge Sheet                                                                                        |
| Charge Sheet relationship | One Charge Sheet contains one or more Patient Charges                                               |
| Billable unit             | Patient Charge                                                                                      |
| Pricing source            | Billing Service Catalog                                                                             |
| Catalog governance        | Versioned, effective-dated, approved, auditable                                                     |
| Invoice owner             | Billing Department                                                                                  |
| Payment target            | Invoice                                                                                             |
| Receipt trigger           | Successful payment                                                                                  |
| Financial deletion        | Not allowed                                                                                         |
| Historical mutation       | Not allowed                                                                                         |
| Audit                     | Mandatory for all financial operations                                                              |
| Responsibility model      | Clinical Departments generate/verify charges; Billing invoices/collects; Finance reconciles/governs |

## Glossary

| Term                     | Meaning                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| BPFA                     | Billing & Patient Financial Account                                                                                    |
| PFA                      | Patient Financial Account                                                                                              |
| Patient Financial Ledger | Ledger-style patient financial history covering debits, credits, outstanding, advance, refund, adjustment, and balance |
| Charge Sheet             | Departmental group of proposed charges                                                                                 |
| Patient Charge           | Individual billable patient service/event                                                                              |
| Posted Charge            | Verified charge recorded in PFA                                                                                        |
| Invoice                  | Billing Department-issued payment document                                                                             |
| Payment                  | Money received or attempted against invoice                                                                            |
| Receipt                  | Proof of successful payment                                                                                            |
| Catalog                  | Master billing service and pricing source                                                                              |
| Service Version          | Specific effective version of a billing service or price                                                               |
| Adjustment               | Auditable correction to financial record                                                                               |
| Reversal                 | Auditable cancellation of financial effect                                                                             |
| Refund                   | Return of paid amount                                                                                                  |

## References

| Reference                                 | Purpose                                           |
| ----------------------------------------- | ------------------------------------------------- |
| HMS BDD                                   | Business and backend design baseline              |
| HMS ISD                                   | Implementation governance baseline                |
| HMS ESAD                                  | Security and audit requirements                   |
| Architecture Freeze v1.0/v2.0             | Approved architectural constraints                |
| Laboratory Architecture                   | Example of module-to-financial future integration |
| Prescription and Appointment Modules      | Existing charge source candidates                 |
| BPFA v1.0                                 | Previous approved business architecture baseline  |
| ARB Review Comments AR-001 through AR-011 | Approved revision scope                           |

## Architecture Review Summary

Added during Architecture Review Revision v1.1.

| Review Comment | Status   | Incorporated Change                                            |
| -------------- | -------- | -------------------------------------------------------------- |
| AR-001         | Complete | Defined Charge Sheet to Patient Charge relationship            |
| AR-002         | Complete | Expanded PFA as Patient Financial Ledger                       |
| AR-003         | Complete | Added Charge Sheet Ownership Matrix                            |
| AR-004         | Complete | Added Financial Responsibility Matrix                          |
| AR-005         | Complete | Expanded Billing Service Catalog governance metadata           |
| AR-006         | Complete | Improved Charge Lifecycle with partial/full invoicing          |
| AR-007         | Complete | Added Financial Event Timeline                                 |
| AR-008         | Complete | Expanded catalog versioning, historical pricing, and lifecycle |
| AR-009         | Complete | Introduced Financial Ownership Principle                       |
| AR-010         | Complete | Added Administration Responsibilities                          |
| AR-011         | Complete | Added Non-Functional Architecture Requirements                 |

## Architecture Readiness Score

Added during Architecture Review Revision v1.1.

| Category                           |  Score | Notes                                                               |
| ---------------------------------- | -----: | ------------------------------------------------------------------- |
| Business Architecture Completeness | 95/100 | Core BPFA concepts and ARB recommendations incorporated             |
| Auditability                       | 96/100 | Strong immutability, traceability, and responsibility model         |
| Scalability                        | 94/100 | Future charge sources supported through Charge Sheet pattern        |
| Maintainability                    | 93/100 | Clear department, billing, finance, and admin boundaries            |
| Implementation Readiness           | 90/100 | Ready for Financial Business Rules, but not yet database/API design |

Overall Architecture Readiness Score: 94/100.

## Pending Review Items

Added during Architecture Review Revision v1.1.

The following items are intentionally deferred to later architecture phases and must not be treated as gaps in this business architecture revision:

| Item                                  | Future Phase                     |
| ------------------------------------- | -------------------------------- |
| Detailed financial business rules     | FBR-1                            |
| Database design                       | Database Design Freeze           |
| API contracts                         | API Contract Freeze              |
| UI workflow design                    | Frontend Architecture Freeze     |
| Payment gateway settlement behavior   | Payment Integration Architecture |
| Insurance claim adjudication          | Insurance Architecture           |
| Corporate payer billing               | Corporate Billing Architecture   |
| Tax jurisdiction implementation rules | Tax and Compliance Design        |
| Refund approval thresholds            | Financial Business Rules         |
| Credit note / debit note policy       | Financial Business Rules         |

## Architecture Freeze Recommendation

Added during Architecture Review Revision v1.1.

The Architecture Review Board recommends freezing BPFA Business Architecture v1.1 as the approved business foundation for the Billing & Patient Financial Account module.

Freeze recommendation:

| Area                  | Recommendation                                                                                      |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| Business Architecture | APPROVE FOR FREEZE                                                                                  |
| Next Phase            | Financial Business Rules - FBR-1                                                                    |
| Implementation        | Not approved until FBR, database, API, backend, frontend, and QA architecture freezes are completed |

Final ARB position:

BPFA v1.1 preserves the approved v1.0 philosophy and strengthens enterprise readiness through explicit charge ownership, patient financial ledger semantics, catalog versioning, financial responsibility segregation, non-functional requirements, and audit governance.

## Architecture Freeze Certificate

This section records the official Enterprise Architecture Governance Board freeze decision for the Billing & Patient Financial Account Business Architecture.

| Architecture Item               | Freeze Status |
| ------------------------------- | ------------- |
| Business Vision                 | FROZEN        |
| Business Scope                  | FROZEN        |
| Financial Model                 | FROZEN        |
| Patient Financial Account       | FROZEN        |
| Patient Financial Ledger        | FROZEN        |
| Charge Sheet                    | FROZEN        |
| Patient Charge                  | FROZEN        |
| Billing Service Catalog         | FROZEN        |
| Catalog Versioning              | FROZEN        |
| Invoice Model                   | FROZEN        |
| Payment Model                   | FROZEN        |
| Receipt Model                   | FROZEN        |
| Charge Lifecycle                | FROZEN        |
| Invoice Lifecycle               | FROZEN        |
| Payment Lifecycle               | FROZEN        |
| Audit Principles                | FROZEN        |
| Security Principles             | FROZEN        |
| Financial Responsibility Matrix | FROZEN        |
| Financial Ownership Principle   | FROZEN        |
| Future Scalability              | FROZEN        |
| Non-Functional Requirements     | FROZEN        |

## Architecture Governance Rules

After this Architecture Freeze, the Billing & Patient Financial Account Business Architecture becomes a controlled enterprise baseline.

The following governance rules apply:

| Governance Area           | Rule                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Business Behavior         | Business behavior cannot change without an approved Architecture Change Request                                                       |
| Business Workflows        | Business workflows cannot change without an approved Architecture Change Request                                                      |
| Terminology               | Frozen terminology cannot change without an approved Architecture Change Request                                                      |
| Architecture Decisions    | Architecture Decision Records cannot change without an approved Architecture Change Request                                           |
| Financial Model           | Patient Financial Account and Patient Financial Ledger principles cannot change without an approved Architecture Change Request       |
| Department Responsibility | Departmental charge generation and Billing Department invoice ownership cannot change without an approved Architecture Change Request |
| Downstream Design         | Downstream documents must conform to this frozen baseline                                                                             |

Any future modification requires an Architecture Change Request (ACR), formal review, impact assessment, and governance approval before adoption.

## Baseline Information

| Baseline Attribute | Value             |
| ------------------ | ----------------- |
| Baseline ID        | BPFA-BASELINE-001 |
| Baseline Version   | v1.2              |
| Status             | Frozen            |

## Downstream Dependency Statement

This frozen Business Architecture document is the source of truth for all downstream Billing & Patient Financial Account architecture, design, implementation, and testing work.

The following documents must use this frozen document as their governing baseline:

| Downstream Document            | Dependency Requirement                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| Financial Business Rules (FBR) | Must define detailed business rules without contradicting frozen business architecture   |
| Domain Model                   | Must derive entities, aggregates, ownership, and lifecycle boundaries from this baseline |
| Database Design                | Must represent the frozen business concepts without changing their meaning               |
| API Design                     | Must expose workflows consistent with the frozen business model                          |
| Frontend Architecture          | Must implement user journeys that follow the frozen business workflows                   |
| Implementation Guide           | Must instruct developers to preserve frozen architecture decisions                       |
| Testing Strategy               | Must validate conformance to frozen business behavior, workflows, and governance rules   |

No downstream document may contradict this Business Architecture. If a contradiction is discovered, the downstream document must stop and request Architecture Change Request review before continuing.

## Architecture Freeze Summary

| Freeze Attribute         | Value                                    |
| ------------------------ | ---------------------------------------- |
| Freeze Date              | 2026-07-24                               |
| Current Document Version | v1.2                                     |
| Frozen By                | Enterprise Architecture Governance Board |
| Architecture Status      | FROZEN                                   |
| Implementation Status    | NOT APPROVED                             |
| Next Phase               | Financial Business Rules (FBR-1)         |

This freeze approves the Billing & Patient Financial Account Business Architecture as an immutable enterprise baseline. It does not approve implementation. Implementation may begin only after the required downstream architecture and design freezes are completed and approved.

This document is the official frozen Business Architecture baseline for the Billing & Patient Financial Account module. All future architecture, design, implementation, and testing documents must conform to this baseline. Any modification requires an approved Architecture Change Request (ACR).
