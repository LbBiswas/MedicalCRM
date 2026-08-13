# Financial Logical Data Model (LDM)

## Document Metadata

| Attribute             | Value                                                           |
| --------------------- | --------------------------------------------------------------- |
| Project               | Hospital Management System                                      |
| Domain                | Billing & Patient Financial Account                             |
| Document              | Financial Logical Data Model                                    |
| Version               | v1.0                                                            |
| Date                  | 2026-07-24                                                      |
| Status                | DRAFT ARCHITECTURE                                              |
| Source Baseline 1     | BPFA Business Architecture v1.2 - ARCHITECTURE FROZEN           |
| Source Baseline 2     | Financial Business Rules FBR-1 v1.2 - ARCHITECTURE FROZEN       |
| Source Baseline 3     | Financial Domain Model DM-1 v1.1 - ARCHITECTURE FROZEN          |
| Source Baseline 4     | Financial Logical Data Model Planning v1.0 - DRAFT ARCHITECTURE |
| Implementation Status | NOT APPROVED                                                    |

## 1. Executive Summary

The Financial Logical Data Model defines the business information required by the Billing & Patient Financial Account domain. It translates the frozen Financial Domain Model DM-1 v1.1 into logical business objects, business attributes, identifiers, relationships, ownership rules, lifecycle mappings, business constraints, event impacts, and traceability.

This is a logical architecture document. It does not define physical storage, database structures, implementation services, APIs, user interfaces, infrastructure, or code.

The LDM sits between the frozen domain model and the future physical data model:

```text
BPFA Business Architecture v1.2
|
v
Financial Business Rules FBR-1 v1.2
|
v
Financial Domain Model DM-1 v1.1
|
v
Financial Logical Data Model LDM v1.0
|
v
Future Physical Data Model
```

The purpose of the LDM is to preserve business meaning before any physical or implementation design begins. It ensures that the future physical data model and future implementation remain aligned with the approved financial architecture.

## 2. Architecture Principles

| Principle               | Logical Data Rule                                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Business-first modeling | Logical objects represent business concepts, not technical structures                                             |
| Technology independence | The LDM remains independent of storage engines, frameworks, APIs, and implementation patterns                     |
| Traceability            | Every logical object must trace to BPFA, FBR, and DM-1                                                            |
| Logical normalization   | Business meaning should not be duplicated unnecessarily                                                           |
| Single source of truth  | Patient Financial Account and Patient Financial Ledger remain authoritative for patient financial history         |
| Clear ownership         | Each logical object has a defined business owner and lifecycle owner                                              |
| Scalability             | The model supports future charge sources and payer models without redesigning financial core concepts             |
| Auditability            | Financially meaningful objects preserve actor, time, reason, source, and lifecycle evidence                       |
| Extensibility           | Future modules may extend through approved charge, invoice, payment, receipt, governance, and allocation concepts |
| Immutability            | Historical financial meaning is preserved through correction concepts rather than destructive mutation            |
| Hospital scope          | Financial data remains logically scoped to the correct hospital context                                           |
| Patient accountability  | Patient financial data remains tied to the correct patient financial context                                      |

## 3. Logical Business Objects

| Logical Business Object   | Purpose                                        | Business Description                                                                                                                  | Owner                                     | Lifecycle Summary                                                                                                    |
| ------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Patient Financial Account | Maintain patient financial source of truth     | Central patient financial record containing financial history and balance meaning                                                     | BPFA Financial Core                       | Created for patient financial participation; remains active while patient has financial activity; never hard-deleted |
| Patient Financial Ledger  | Represent chronological financial history      | Ledger-style record of charges, invoices, payments, receipts, refunds, adjustments, reversals, advances, and balance-affecting events | BPFA Financial Core                       | Grows through posted financial events; historical entries remain immutable                                           |
| Financial Transaction     | Represent auditable financial movement         | Logical business movement with debit, credit, adjustment, refund, or reversal meaning                                                 | BPFA Financial Core / Finance             | Created by approved financial event; corrected only through another financial event                                  |
| Charge Sheet              | Group department-originated billable charges   | Department-owned source document for proposed charges before posting to PFA                                                           | Source Department                         | Drafted, submitted, verified, posted, cancelled, or archived                                                         |
| Charge                    | Represent individual billable patient event    | One billable service or event created from a charge sheet and priced from approved catalog context                                    | Source Department / Billing after posting | Draft, submitted, verified, posted, invoiced, adjusted, reversed, cancelled                                          |
| Billing Service Catalog   | Govern billable services                       | Logical authority for services, service versions, effective dates, approval, pricing, and eligibility                                 | Hospital Financial Catalog Governance     | Draft, submitted, approved, active, inactive, superseded                                                             |
| Pricing Rule              | Define business pricing behavior               | Pricing policy used to derive charge value logically                                                                                  | Hospital Financial Catalog Governance     | Created, approved, activated, superseded, retired                                                                    |
| Discount Rule             | Define discount eligibility and governance     | Business rule for approved discount application and authorization                                                                     | Billing / Finance Governance              | Proposed, approved, active, inactive, retired                                                                        |
| Tax Rule                  | Define tax applicability                       | Business tax meaning associated with eligible charges or invoice lines                                                                | Finance Governance                        | Created, approved, active, inactive, superseded                                                                      |
| Currency                  | Define monetary denomination                   | Business currency context used by monetary values                                                                                     | Finance Governance                        | Active or inactive according to hospital financial policy                                                            |
| Invoice                   | Represent formal demand for payment            | Billing-owned document generated from posted charges                                                                                  | Billing Department                        | Draft, pending, partially paid, paid, cancelled, partially refunded, refunded                                        |
| Invoice Line              | Represent invoice composition                  | Logical item within invoice representing charge coverage and financial calculation meaning                                            | Billing Department                        | Created with invoice; remains tied to invoice lifecycle                                                              |
| Payment                   | Represent payment attempt or receipt of money  | Money received or attempted against invoice or approved advance scenario                                                              | Billing / Cashier with Finance oversight  | Pending, completed, failed, void, partially refunded, refunded                                                       |
| Payment Allocation        | Represent assignment of payment value          | Allocation of completed payment value against invoice responsibility or approved advance application                                  | Billing / Finance                         | Created after payment completion; adjusted only through approved correction                                          |
| Receipt                   | Represent proof of successful payment          | Immutable proof issued after completed payment                                                                                        | Billing / Cashier                         | Issued after completed payment; reissued as copy where allowed; never edited                                         |
| Refund                    | Represent approved return of money             | Money returned against completed payment, advance, or approved refundable balance                                                     | Billing / Finance                         | Requested, approved, rejected, completed, failed, cancelled                                                          |
| Adjustment                | Represent auditable correction                 | Financial correction that changes financial effect without mutating original record                                                   | Billing / Finance                         | Requested, approved, applied, rejected, reversed where allowed                                                       |
| Reversal                  | Represent auditable offset                     | Correction event that offsets a previous financial effect                                                                             | Billing / Finance                         | Requested, approved, applied, rejected                                                                               |
| Write-Off                 | Represent approved non-collection decision     | Finance-approved decision to remove collectible expectation without erasing history                                                   | Finance Governance                        | Requested, approved, applied, rejected                                                                               |
| Bad Debt                  | Represent unrecoverable balance classification | Finance classification of balance unlikely to be collected                                                                            | Finance Governance                        | Candidate, classified, reviewed, resolved                                                                            |
| Financial Hold            | Represent restriction or pause                 | Pause on collection, billing, refund, or other financial action without direct ledger mutation                                        | Billing / Finance Governance              | Placed, active, released, expired, escalated                                                                         |
| Collection Case           | Represent outstanding balance follow-up        | Workflow for managing unpaid or overdue balances                                                                                      | Billing / Finance                         | Eligible, active, on hold, resolved, written-off candidate, closed                                                   |
| Financial Period          | Represent period governance                    | Financial calendar period used for closing, reconciliation, and lock rules                                                            | Finance Governance                        | Open, closing, closed, locked, reopened only by approved governance if allowed                                       |
| Billing Configuration     | Represent hospital financial settings          | Logical configuration governing billing behavior, permissions, invoice behavior, rounding, and policy choices                         | Hospital Admin / Finance Governance       | Draft, approved, active, superseded                                                                                  |
| Approval Decision         | Represent governance approval outcome          | Decision record for discounts, refunds, write-offs, corrections, holds, and exceptional actions                                       | Finance Governance                        | Requested, approved, rejected, expired, superseded                                                                   |
| Audit Evidence            | Represent financial accountability             | Actor, time, reason, source, and decision evidence for financial actions                                                              | Enterprise Audit Governance               | Captured at action time; retained immutably                                                                          |

## 4. Logical Attributes

### Patient Financial Account

| Business Attribute Name | Business Meaning                                      | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                           |
| ----------------------- | ----------------------------------------------------- | ------------------- | ------------------- | ---------------- | ---------------------------------------- |
| PFA Number              | Business identifier for the patient financial account | Required            | Immutable           | Stored           | Used for financial reference             |
| Patient Reference       | Patient associated with the account                   | Required            | Immutable           | Stored           | Must remain patient-specific             |
| Hospital Scope          | Hospital context of the account                       | Required            | Immutable           | Stored           | Prevents cross-hospital financial mixing |
| Account Status          | Current financial account status                      | Required            | Mutable             | Stored           | Does not erase historical activity       |
| Opening Date            | Date financial account became active                  | Required            | Immutable           | Stored           | Audit-relevant                           |
| Current Balance         | Current logical financial balance                     | Required            | Mutable             | Derived          | Derived from ledger meaning              |
| Outstanding Amount      | Amount still payable                                  | Required            | Mutable             | Derived          | Used for billing and collection          |
| Advance Balance         | Available advance amount                              | Optional            | Mutable             | Derived          | Supports future advance use              |
| Hold Status             | Indicates active financial hold                       | Optional            | Mutable             | Derived          | Holds do not mutate balance              |
| Audit Evidence          | Accountability evidence                               | Required            | Immutable           | Stored           | Captures creation and changes            |

### Patient Financial Ledger

| Business Attribute Name | Business Meaning                            | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                       |
| ----------------------- | ------------------------------------------- | ------------------- | ------------------- | ---------------- | ------------------------------------ |
| Ledger Reference        | Business reference to ledger history        | Required            | Immutable           | Stored           | Associated with one PFA              |
| PFA Reference           | Account whose history is represented        | Required            | Immutable           | Stored           | Preserves source of truth            |
| Ledger Entry Set        | Chronological financial entries             | Required            | Immutable           | Stored           | Entries are not destructively edited |
| Ledger Balance          | Balance represented by ledger entries       | Required            | Mutable             | Derived          | Must match ledger meaning            |
| Last Financial Event    | Most recent business event impacting ledger | Optional            | Mutable             | Derived          | Operational convenience only         |
| Audit Evidence          | Ledger traceability                         | Required            | Immutable           | Stored           | Supports dispute and audit           |

### Financial Transaction

| Business Attribute Name | Business Meaning                                                             | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                 |
| ----------------------- | ---------------------------------------------------------------------------- | ------------------- | ------------------- | ---------------- | ------------------------------ |
| Transaction Number      | Business identifier for the transaction                                      | Required            | Immutable           | Stored           | Used for traceability          |
| Transaction Type        | Charge, payment, refund, adjustment, reversal, advance, or write-off meaning | Required            | Immutable           | Stored           | Defines financial effect       |
| PFA Reference           | Related patient financial account                                            | Required            | Immutable           | Stored           | Maintains patient scope        |
| Source Reference        | Originating business object                                                  | Required            | Immutable           | Stored           | Supports audit chain           |
| Financial Amount        | Monetary value of transaction                                                | Required            | Immutable           | Stored           | Must preserve historical value |
| Direction               | Debit, credit, or neutral classification                                     | Required            | Immutable           | Stored           | Used for balance meaning       |
| Transaction Date        | Business date of financial event                                             | Required            | Immutable           | Stored           | Audit-relevant                 |
| Reason                  | Business reason where applicable                                             | Optional            | Immutable           | Stored           | Mandatory for corrections      |
| Audit Evidence          | Actor and decision traceability                                              | Required            | Immutable           | Stored           | Must be retained               |

### Charge Sheet

| Business Attribute Name | Business Meaning                          | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                          |
| ----------------------- | ----------------------------------------- | ------------------- | ------------------- | ---------------- | --------------------------------------- |
| Charge Sheet Number     | Business identifier for source document   | Required            | Immutable           | Stored           | Department financial source reference   |
| Patient Reference       | Patient receiving billable services       | Required            | Immutable           | Stored           | All charges are patient-specific        |
| Hospital Scope          | Hospital context                          | Required            | Immutable           | Stored           | Required for tenant separation          |
| Source Department       | Department that originated charges        | Required            | Immutable           | Stored           | Preserves accountability                |
| Source Module           | Operational module that generated charges | Required            | Immutable           | Stored           | Supports future charge sources          |
| Charge Sheet Status     | Current lifecycle status                  | Required            | Mutable             | Stored           | Drives verification and posting         |
| Charge Count            | Number of associated charges              | Required            | Mutable             | Derived          | Empty submitted charge sheet is invalid |
| Verification Decision   | Department verification result            | Optional            | Mutable             | Stored           | Required before posting                 |
| Cancellation Reason     | Reason for cancellation                   | Optional            | Mutable             | Stored           | Required if cancelled                   |
| Audit Evidence          | Creator, verifier, time, and source       | Required            | Immutable           | Stored           | Mandatory                               |

### Charge

| Business Attribute Name   | Business Meaning                                    | Required / Optional           | Immutable / Mutable    | Derived / Stored | Business Notes                                    |
| ------------------------- | --------------------------------------------------- | ----------------------------- | ---------------------- | ---------------- | ------------------------------------------------- |
| Charge Number             | Business identifier for billable event              | Required                      | Immutable              | Stored           | Supports audit and invoice traceability           |
| Charge Sheet Reference    | Source charge sheet                                 | Required                      | Immutable              | Stored           | Charge cannot exist without source sheet          |
| Patient Reference         | Patient responsible context                         | Required                      | Immutable              | Stored           | Must match charge sheet patient                   |
| Catalog Service Reference | Business service used for pricing                   | Required unless custom charge | Immutable              | Stored           | Custom charges require authorization              |
| Service Snapshot          | Historical service and price meaning                | Required                      | Immutable              | Stored           | Protects reproducibility                          |
| Charge Quantity           | Quantity of service charged                         | Required                      | Mutable before posting | Stored           | Must be valid for service                         |
| Charge Amount             | Financial amount                                    | Required                      | Mutable before posting | Stored           | Becomes immutable after posting except correction |
| Charge Status             | Lifecycle status                                    | Required                      | Mutable                | Stored           | Controls posting and invoicing                    |
| Posting Status            | Whether charge has reached PFA                      | Required                      | Mutable                | Stored           | Only verified charges may post                    |
| Invoice Coverage Status   | Not invoiced, partially invoiced, or fully invoiced | Required                      | Mutable                | Derived          | Prevents duplicate invoice coverage               |
| Verification Evidence     | Department verification information                 | Optional                      | Mutable                | Stored           | Required before posting                           |
| Audit Evidence            | Actor, source, time, and reason                     | Required                      | Immutable              | Stored           | Mandatory                                         |

### Billing Service Catalog

| Business Attribute Name | Business Meaning                          | Required / Optional | Immutable / Mutable       | Derived / Stored | Business Notes                            |
| ----------------------- | ----------------------------------------- | ------------------- | ------------------------- | ---------------- | ----------------------------------------- |
| Service Code            | Business identifier for billable service  | Required            | Immutable                 | Stored           | Stable catalog reference                  |
| Service Name            | Business name of billable service         | Required            | Mutable with governance   | Stored           | Historical charges keep snapshot          |
| Service Category        | Grouping of service                       | Required            | Mutable with governance   | Stored           | Supports pricing and reporting            |
| Service Version         | Version of service definition and price   | Required            | Immutable once used       | Stored           | Protects historical pricing               |
| Effective Period        | Time window when service version is valid | Required            | Mutable before activation | Stored           | Prevents retroactive mutation             |
| Approval Status         | Governance approval state                 | Required            | Mutable                   | Stored           | Only approved active versions may be used |
| Active Status           | Availability for new charges              | Required            | Mutable                   | Stored           | Inactive does not affect history          |
| Pricing Rule Reference  | Price governance reference                | Required            | Mutable with governance   | Stored           | Business-level pricing behavior           |
| Tax Rule Reference      | Tax applicability                         | Optional            | Mutable with governance   | Stored           | Used where applicable                     |
| Audit Evidence          | Catalog governance trace                  | Required            | Immutable                 | Stored           | Mandatory                                 |

### Pricing Rule

| Business Attribute Name | Business Meaning              | Required / Optional | Immutable / Mutable       | Derived / Stored | Business Notes                    |
| ----------------------- | ----------------------------- | ------------------- | ------------------------- | ---------------- | --------------------------------- |
| Pricing Rule Name       | Business name of pricing rule | Required            | Mutable                   | Stored           | Used by catalog governance        |
| Pricing Basis           | Logical pricing method        | Required            | Mutable before approval   | Stored           | No formula implementation defined |
| Effective Period        | Applicability period          | Required            | Mutable before activation | Stored           | Must support historical pricing   |
| Approval Status         | Governance status             | Required            | Mutable                   | Stored           | Approved before use               |
| Audit Evidence          | Approval and change trace     | Required            | Immutable                 | Stored           | Mandatory                         |

### Discount Rule

| Business Attribute Name   | Business Meaning             | Required / Optional | Immutable / Mutable     | Derived / Stored | Business Notes                  |
| ------------------------- | ---------------------------- | ------------------- | ----------------------- | ---------------- | ------------------------------- |
| Discount Rule Name        | Business name                | Required            | Mutable                 | Stored           | Defines discount concept        |
| Eligibility Criteria      | Business eligibility meaning | Required            | Mutable before approval | Stored           | No implementation logic defined |
| Authorization Requirement | Approval level required      | Required            | Mutable with governance | Stored           | Prevents unauthorized discount  |
| Effective Period          | Applicability period         | Optional            | Mutable                 | Stored           | Supports governed change        |
| Approval Status           | Governance status            | Required            | Mutable                 | Stored           | Must be approved before use     |
| Audit Evidence            | Decision trace               | Required            | Immutable               | Stored           | Mandatory                       |

### Tax Rule

| Business Attribute Name | Business Meaning               | Required / Optional | Immutable / Mutable       | Derived / Stored | Business Notes                       |
| ----------------------- | ------------------------------ | ------------------- | ------------------------- | ---------------- | ------------------------------------ |
| Tax Rule Name           | Business tax rule name         | Required            | Mutable                   | Stored           | Logical tax identity                 |
| Applicability           | Business applicability meaning | Required            | Mutable before approval   | Stored           | No tax-engine implementation         |
| Tax Classification      | Business tax category          | Required            | Mutable with governance   | Stored           | Supports invoice calculation meaning |
| Effective Period        | Applicability period           | Required            | Mutable before activation | Stored           | Protects historical invoices         |
| Approval Status         | Governance status              | Required            | Mutable                   | Stored           | Governed by Finance                  |
| Audit Evidence          | Tax governance trace           | Required            | Immutable                 | Stored           | Mandatory                            |

### Currency

| Business Attribute Name | Business Meaning             | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes            |
| ----------------------- | ---------------------------- | ------------------- | ------------------- | ---------------- | ------------------------- |
| Currency Code           | Business currency identifier | Required            | Immutable           | Stored           | Stable monetary reference |
| Currency Name           | Business currency name       | Required            | Mutable             | Stored           | Display meaning only      |
| Active Status           | Whether currency is usable   | Required            | Mutable             | Stored           | Governed by Finance       |
| Audit Evidence          | Governance trace             | Required            | Immutable           | Stored           | Mandatory                 |

### Invoice

| Business Attribute Name | Business Meaning                              | Required / Optional | Immutable / Mutable          | Derived / Stored | Business Notes                                    |
| ----------------------- | --------------------------------------------- | ------------------- | ---------------------------- | ---------------- | ------------------------------------------------- |
| Invoice Number          | Business identifier for formal demand         | Required            | Immutable                    | Stored           | Assigned by Billing process                       |
| PFA Reference           | Related patient financial account             | Required            | Immutable                    | Stored           | Invoice belongs to patient financial context      |
| Patient Reference       | Patient receiving invoice                     | Required            | Immutable                    | Stored           | Must align with PFA                               |
| Invoice Status          | Current invoice lifecycle status              | Required            | Mutable                      | Stored           | Finalized invoice cannot be reopened for mutation |
| Invoice Date            | Business invoice date                         | Required            | Immutable once finalized     | Stored           | Audit-relevant                                    |
| Invoice Lines           | Logical composition of invoice                | Required            | Immutable after finalization | Stored           | Must derive from posted charges                   |
| Gross Amount            | Total before discounts/taxes where applicable | Required            | Mutable before finalization  | Derived          | Based on invoice lines                            |
| Discount Amount         | Approved discount value                       | Optional            | Mutable before finalization  | Derived          | Requires authorization where applicable           |
| Tax Amount              | Tax value where applicable                    | Optional            | Mutable before finalization  | Derived          | Based on tax rules                                |
| Net Payable Amount      | Amount due                                    | Required            | Mutable before finalization  | Derived          | Basis for payment                                 |
| Paid Amount             | Amount paid                                   | Required            | Mutable                      | Derived          | From payment allocations                          |
| Outstanding Amount      | Remaining payable amount                      | Required            | Mutable                      | Derived          | Used for collections                              |
| Cancellation Reason     | Reason for cancellation                       | Optional            | Mutable                      | Stored           | Required when cancelled                           |
| Audit Evidence          | Billing actor, time, source, decision         | Required            | Immutable                    | Stored           | Mandatory                                         |

### Invoice Line

| Business Attribute Name | Business Meaning           | Required / Optional | Immutable / Mutable          | Derived / Stored | Business Notes                 |
| ----------------------- | -------------------------- | ------------------- | ---------------------------- | ---------------- | ------------------------------ |
| Invoice Line Reference  | Logical line identifier    | Required            | Immutable                    | Stored           | Identifies line within invoice |
| Invoice Reference       | Parent invoice             | Required            | Immutable                    | Stored           | Line lifecycle follows invoice |
| Charge Reference        | Covered charge             | Required            | Immutable                    | Stored           | Prevents untraceable billing   |
| Service Snapshot        | Historical service meaning | Required            | Immutable                    | Stored           | Preserves reproducibility      |
| Line Quantity           | Quantity invoiced          | Required            | Immutable after finalization | Stored           | May support partial invoicing  |
| Line Amount             | Financial amount for line  | Required            | Immutable after finalization | Stored           | Supports invoice total         |
| Discount Meaning        | Applied discount meaning   | Optional            | Immutable after finalization | Stored           | Requires authorization         |
| Tax Meaning             | Applied tax meaning        | Optional            | Immutable after finalization | Stored           | Based on tax rule              |
| Audit Evidence          | Line traceability          | Required            | Immutable                    | Stored           | Mandatory                      |

### Payment

| Business Attribute Name     | Business Meaning                     | Required / Optional              | Immutable / Mutable        | Derived / Stored | Business Notes                                 |
| --------------------------- | ------------------------------------ | -------------------------------- | -------------------------- | ---------------- | ---------------------------------------------- |
| Payment Number              | Business identifier for payment      | Required                         | Immutable                  | Stored           | Tracks payment event                           |
| Invoice Reference           | Invoice receiving payment            | Required unless approved advance | Immutable                  | Stored           | Payments target invoice unless advance         |
| PFA Reference               | Patient financial context            | Required                         | Immutable                  | Stored           | Maintains patient scope                        |
| Payment Status              | Payment lifecycle status             | Required                         | Mutable                    | Stored           | Failed payments do not affect balance          |
| Payment Method              | Business method of payment           | Required                         | Immutable after completion | Stored           | Cash, card, transfer, or other approved method |
| Payment Amount              | Money received or attempted          | Required                         | Immutable after completion | Stored           | Allocation cannot exceed available payment     |
| Payment Date                | Business date of payment event       | Required                         | Immutable                  | Stored           | Audit-relevant                                 |
| Available Allocation Amount | Amount remaining to allocate         | Required                         | Mutable                    | Derived          | Prevents over-allocation                       |
| Refund Status               | Refund relationship state            | Optional                         | Mutable                    | Derived          | Based on refunds                               |
| Settlement Status           | Finance settlement meaning           | Optional                         | Mutable                    | Stored           | Future gateway/finance integration             |
| Audit Evidence              | Cashier, actor, time, method, reason | Required                         | Immutable                  | Stored           | Mandatory                                      |

### Payment Allocation

| Business Attribute Name | Business Meaning                  | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                                |
| ----------------------- | --------------------------------- | ------------------- | ------------------- | ---------------- | --------------------------------------------- |
| Allocation Reference    | Business reference for allocation | Required            | Immutable           | Stored           | Supports audit                                |
| Payment Reference       | Payment providing value           | Required            | Immutable           | Stored           | Allocation cannot exceed payment availability |
| Invoice Reference       | Invoice receiving value           | Required            | Immutable           | Stored           | Updates invoice settlement meaning            |
| Allocation Amount       | Amount allocated                  | Required            | Immutable           | Stored           | Corrections use new events                    |
| Allocation Date         | Business date of allocation       | Required            | Immutable           | Stored           | Audit-relevant                                |
| Allocation Reason       | Reason where exceptional          | Optional            | Immutable           | Stored           | Required for manual correction                |
| Audit Evidence          | Actor and decision trace          | Required            | Immutable           | Stored           | Mandatory                                     |

### Receipt

| Business Attribute Name | Business Meaning                  | Required / Optional              | Immutable / Mutable | Derived / Stored | Business Notes                                 |
| ----------------------- | --------------------------------- | -------------------------------- | ------------------- | ---------------- | ---------------------------------------------- |
| Receipt Number          | Business identifier for receipt   | Required                         | Immutable           | Stored           | Proof of payment                               |
| Payment Reference       | Completed payment                 | Required                         | Immutable           | Stored           | Receipt cannot exist without completed payment |
| Invoice Reference       | Related invoice                   | Required unless approved advance | Immutable           | Stored           | Supports patient proof                         |
| Receipt Date            | Date issued                       | Required                         | Immutable           | Stored           | Audit-relevant                                 |
| Receipt Amount          | Amount proven by receipt          | Required                         | Immutable           | Stored           | Must match completed payment meaning           |
| Reissue Indicator       | Whether receipt is a copy/reissue | Optional                         | Mutable             | Stored           | Original remains immutable                     |
| Audit Evidence          | Issuer and time trace             | Required                         | Immutable           | Stored           | Mandatory                                      |

### Refund

| Business Attribute Name | Business Meaning                 | Required / Optional       | Immutable / Mutable        | Derived / Stored | Business Notes                               |
| ----------------------- | -------------------------------- | ------------------------- | -------------------------- | ---------------- | -------------------------------------------- |
| Refund Number           | Business identifier for refund   | Required                  | Immutable                  | Stored           | Tracks money return                          |
| Payment Reference       | Payment being refunded           | Required                  | Immutable                  | Stored           | Refund requires completed payment or advance |
| Invoice Reference       | Related invoice where applicable | Optional                  | Immutable                  | Stored           | Supports invoice status impact               |
| Refund Status           | Refund lifecycle status          | Required                  | Mutable                    | Stored           | Must follow approval rules                   |
| Refund Amount           | Amount returned                  | Required                  | Immutable after completion | Stored           | Cannot exceed refundable amount              |
| Refund Reason           | Business reason                  | Required                  | Immutable                  | Stored           | Mandatory                                    |
| Approval Decision       | Governance approval outcome      | Required where applicable | Mutable before completion  | Stored           | Finance governance                           |
| Audit Evidence          | Requester, approver, actor, time | Required                  | Immutable                  | Stored           | Mandatory                                    |

### Adjustment

| Business Attribute Name      | Business Meaning              | Required / Optional       | Immutable / Mutable         | Derived / Stored | Business Notes                         |
| ---------------------------- | ----------------------------- | ------------------------- | --------------------------- | ---------------- | -------------------------------------- |
| Adjustment Number            | Business identifier           | Required                  | Immutable                   | Stored           | Correction trace                       |
| Original Financial Reference | Original affected event       | Required                  | Immutable                   | Stored           | Original remains visible               |
| Adjustment Amount            | Financial impact              | Required                  | Immutable after application | Stored           | Must not erase history                 |
| Adjustment Reason            | Business reason               | Required                  | Immutable                   | Stored           | Mandatory                              |
| Approval Decision            | Governance approval           | Required where applicable | Mutable before application  | Stored           | Supports threshold governance          |
| Adjustment Status            | Lifecycle status              | Required                  | Mutable                     | Stored           | Requested, approved, applied, rejected |
| Audit Evidence               | Actor, approver, time, reason | Required                  | Immutable                   | Stored           | Mandatory                              |

### Reversal

| Business Attribute Name      | Business Meaning         | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                         |
| ---------------------------- | ------------------------ | ------------------- | ------------------- | ---------------- | -------------------------------------- |
| Reversal Number              | Business identifier      | Required            | Immutable           | Stored           | Offset trace                           |
| Original Financial Reference | Original financial event | Required            | Immutable           | Stored           | Original remains immutable             |
| Reversal Amount              | Offset amount            | Required            | Immutable           | Stored           | Must preserve financial consistency    |
| Reversal Reason              | Business reason          | Required            | Immutable           | Stored           | Mandatory                              |
| Reversal Status              | Lifecycle status         | Required            | Mutable             | Stored           | Requested, approved, applied, rejected |
| Audit Evidence               | Actor and approval trace | Required            | Immutable           | Stored           | Mandatory                              |

### Write-Off

| Business Attribute Name | Business Meaning                  | Required / Optional | Immutable / Mutable         | Derived / Stored | Business Notes                         |
| ----------------------- | --------------------------------- | ------------------- | --------------------------- | ---------------- | -------------------------------------- |
| Write-Off Reference     | Business identifier               | Required            | Immutable                   | Stored           | Finance governance record              |
| PFA Reference           | Affected financial account        | Required            | Immutable                   | Stored           | Maintains patient scope                |
| Invoice Reference       | Affected invoice where applicable | Optional            | Immutable                   | Stored           | Supports outstanding write-off         |
| Write-Off Amount        | Amount approved for write-off     | Required            | Immutable after application | Stored           | Must require approval                  |
| Write-Off Reason        | Business reason                   | Required            | Immutable                   | Stored           | Mandatory                              |
| Approval Decision       | Finance approval                  | Required            | Mutable before application  | Stored           | Mandatory                              |
| Write-Off Status        | Lifecycle status                  | Required            | Mutable                     | Stored           | Requested, approved, applied, rejected |
| Audit Evidence          | Decision trace                    | Required            | Immutable                   | Stored           | Mandatory                              |

### Bad Debt

| Business Attribute Name | Business Meaning           | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                            |
| ----------------------- | -------------------------- | ------------------- | ------------------- | ---------------- | ----------------------------------------- |
| Bad Debt Reference      | Business identifier        | Required            | Immutable           | Stored           | Classification trace                      |
| PFA Reference           | Related account            | Required            | Immutable           | Stored           | Maintains patient scope                   |
| Outstanding Reference   | Outstanding balance source | Required            | Immutable           | Stored           | Must be traceable                         |
| Classification Reason   | Reason for bad debt        | Required            | Immutable           | Stored           | Mandatory                                 |
| Classification Status   | Lifecycle state            | Required            | Mutable             | Stored           | Candidate, classified, reviewed, resolved |
| Audit Evidence          | Finance decision trace     | Required            | Immutable           | Stored           | Mandatory                                 |

### Financial Hold

| Business Attribute Name | Business Meaning          | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                                                   |
| ----------------------- | ------------------------- | ------------------- | ------------------- | ---------------- | ---------------------------------------------------------------- |
| Hold Reference          | Business identifier       | Required            | Immutable           | Stored           | Hold trace                                                       |
| Hold Type               | Business type of hold     | Required            | Immutable           | Stored           | Insurance, dispute, compliance, administrative, or approved type |
| Target Reference        | Financial object affected | Required            | Immutable           | Stored           | Hold does not mutate ledger balance                              |
| Hold Status             | Lifecycle state           | Required            | Mutable             | Stored           | Placed, active, released, expired                                |
| Hold Reason             | Business reason           | Required            | Immutable           | Stored           | Mandatory                                                        |
| Release Reason          | Reason for release        | Optional            | Immutable           | Stored           | Required when released                                           |
| Audit Evidence          | Actor, time, approval     | Required            | Immutable           | Stored           | Mandatory                                                        |

### Collection Case

| Business Attribute Name | Business Meaning                     | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                              |
| ----------------------- | ------------------------------------ | ------------------- | ------------------- | ---------------- | ------------------------------------------- |
| Collection Case Number  | Business identifier                  | Required            | Immutable           | Stored           | Follow-up reference                         |
| PFA Reference           | Related account                      | Required            | Immutable           | Stored           | Patient financial scope                     |
| Invoice Reference       | Outstanding invoice where applicable | Optional            | Immutable           | Stored           | Used for follow-up                          |
| Outstanding Amount      | Amount requiring follow-up           | Required            | Mutable             | Derived          | Does not change by collection alone         |
| Aging Bucket            | Age classification                   | Required            | Mutable             | Derived          | Supports collection priority                |
| Collection Status       | Lifecycle state                      | Required            | Mutable             | Stored           | Eligible, active, on hold, resolved, closed |
| Collection Actions      | Follow-up activity                   | Optional            | Mutable             | Stored           | Does not directly mutate balance            |
| Audit Evidence          | Owner and action trace               | Required            | Immutable           | Stored           | Mandatory                                   |

### Financial Period

| Business Attribute Name     | Business Meaning                 | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                         |
| --------------------------- | -------------------------------- | ------------------- | ------------------- | ---------------- | -------------------------------------- |
| Financial Period Identifier | Business period identifier       | Required            | Immutable           | Stored           | Finance governance reference           |
| Period Name                 | Business period name             | Required            | Mutable before lock | Stored           | Display and governance meaning         |
| Period Range                | Business date range              | Required            | Mutable before lock | Stored           | Used for closing and reporting         |
| Period Status               | Open, closing, closed, locked    | Required            | Mutable             | Stored           | Locked period prevents direct mutation |
| Closing Evidence            | Closing trace                    | Optional            | Mutable             | Stored           | Required for closed/locked period      |
| Audit Evidence              | Finance actor and approval trace | Required            | Immutable           | Stored           | Mandatory                              |

### Billing Configuration

| Business Attribute Name | Business Meaning            | Required / Optional | Immutable / Mutable | Derived / Stored | Business Notes                         |
| ----------------------- | --------------------------- | ------------------- | ------------------- | ---------------- | -------------------------------------- |
| Configuration Name      | Business name               | Required            | Mutable             | Stored           | Hospital financial setting             |
| Hospital Scope          | Hospital context            | Required            | Immutable           | Stored           | Prevents cross-hospital policy mixing  |
| Configuration Category  | Financial behavior category | Required            | Mutable             | Stored           | Supports billing governance            |
| Approval Status         | Governance state            | Required            | Mutable             | Stored           | Active configuration requires approval |
| Effective Period        | Applicability period        | Optional            | Mutable             | Stored           | Supports policy changes                |
| Audit Evidence          | Change and approval trace   | Required            | Immutable           | Stored           | Mandatory                              |

### Approval Decision

| Business Attribute Name | Business Meaning                          | Required / Optional | Immutable / Mutable      | Derived / Stored | Business Notes                                                      |
| ----------------------- | ----------------------------------------- | ------------------- | ------------------------ | ---------------- | ------------------------------------------------------------------- |
| Approval Reference      | Business identifier                       | Required            | Immutable                | Stored           | Decision trace                                                      |
| Approval Target         | Object requiring approval                 | Required            | Immutable                | Stored           | Refund, adjustment, write-off, hold, discount, or governance action |
| Decision                | Approved, rejected, expired, or escalated | Required            | Immutable after decision | Stored           | Cannot be silently changed                                          |
| Decision Reason         | Business reason                           | Required            | Immutable                | Stored           | Mandatory                                                           |
| Decision Actor          | Responsible approver                      | Required            | Immutable                | Stored           | Supports segregation of duties                                      |
| Decision Date           | Business date of decision                 | Required            | Immutable                | Stored           | Audit-relevant                                                      |
| Audit Evidence          | Full governance trace                     | Required            | Immutable                | Stored           | Mandatory                                                           |

### Audit Evidence

| Business Attribute Name | Business Meaning                        | Required / Optional       | Immutable / Mutable | Derived / Stored | Business Notes                       |
| ----------------------- | --------------------------------------- | ------------------------- | ------------------- | ---------------- | ------------------------------------ |
| Actor Reference         | Person or system responsible for action | Required                  | Immutable           | Stored           | Required for accountability          |
| Action Time             | Time of financial action                | Required                  | Immutable           | Stored           | Required for audit                   |
| Action Reason           | Business reason                         | Required where applicable | Immutable           | Stored           | Mandatory for exceptions/corrections |
| Source Context          | Source module or business origin        | Required                  | Immutable           | Stored           | Supports traceability                |
| Prior State             | State before action where relevant      | Optional                  | Immutable           | Stored           | Supports lifecycle audit             |
| Resulting State         | State after action where relevant       | Optional                  | Immutable           | Stored           | Supports lifecycle audit             |

## 5. Business Identifiers

| Logical Object            | Primary Business Identifier | Alternate Business Identifiers                 | Business Uniqueness                                            | Scope                                        | Immutability                                    |
| ------------------------- | --------------------------- | ---------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------- |
| Patient Financial Account | PFA Number                  | Patient Reference within Hospital              | One active PFA identity per approved patient financial context | Hospital                                     | Immutable                                       |
| Patient Financial Ledger  | Ledger Reference            | PFA Number                                     | One ledger history per PFA meaning                             | Hospital                                     | Immutable                                       |
| Financial Transaction     | Transaction Number          | Source Reference                               | Unique financial movement reference                            | Hospital                                     | Immutable                                       |
| Charge Sheet              | Charge Sheet Number         | Source Module Reference                        | Unique department source document                              | Hospital                                     | Immutable                                       |
| Charge                    | Charge Number               | Source Event Reference                         | Unique billable event reference                                | Hospital                                     | Immutable                                       |
| Billing Service Catalog   | Service Code                | Service Name and Version                       | Unique service code/version meaning                            | Hospital                                     | Immutable after approval where financially used |
| Pricing Rule              | Pricing Rule Name           | Effective Period                               | Unique approved pricing rule meaning within governance scope   | Hospital                                     | Immutable after use                             |
| Discount Rule             | Discount Rule Name          | Eligibility Context                            | Unique approved discount policy meaning                        | Hospital                                     | Immutable after use                             |
| Tax Rule                  | Tax Rule Name               | Tax Classification                             | Unique approved tax rule meaning                               | Hospital / Jurisdiction as defined by policy | Immutable after use                             |
| Currency                  | Currency Code               | Currency Name                                  | Unique currency identity                                       | Enterprise / Global business meaning         | Immutable                                       |
| Invoice                   | Invoice Number              | PFA Reference and Invoice Date                 | Unique formal payment demand                                   | Hospital                                     | Immutable                                       |
| Invoice Line              | Invoice Line Reference      | Charge Reference within Invoice                | Unique line within invoice                                     | Invoice                                      | Immutable after finalization                    |
| Payment                   | Payment Number              | External Settlement Reference where applicable | Unique payment event                                           | Hospital                                     | Immutable                                       |
| Payment Allocation        | Allocation Reference        | Payment and Invoice pairing                    | Unique allocation event                                        | Hospital                                     | Immutable                                       |
| Receipt                   | Receipt Number              | Payment Reference                              | Unique proof of payment                                        | Hospital                                     | Immutable                                       |
| Refund                    | Refund Number               | Payment Reference and Refund Request           | Unique refund event                                            | Hospital                                     | Immutable                                       |
| Adjustment                | Adjustment Number           | Original Financial Reference                   | Unique correction event                                        | Hospital                                     | Immutable                                       |
| Reversal                  | Reversal Number             | Original Financial Reference                   | Unique reversal event                                          | Hospital                                     | Immutable                                       |
| Write-Off                 | Write-Off Reference         | Invoice or PFA Reference                       | Unique governance write-off event                              | Hospital                                     | Immutable                                       |
| Bad Debt                  | Bad Debt Reference          | Outstanding Reference                          | Unique classification event                                    | Hospital                                     | Immutable                                       |
| Financial Hold            | Hold Reference              | Target Reference and Hold Type                 | Unique active hold event unless policy permits multiple holds  | Hospital                                     | Immutable                                       |
| Collection Case           | Collection Case Number      | Outstanding Reference                          | Unique collection workflow reference                           | Hospital                                     | Immutable                                       |
| Financial Period          | Financial Period Identifier | Period Name                                    | Unique period identity                                         | Hospital                                     | Immutable after lock                            |
| Billing Configuration     | Configuration Name          | Category and Effective Period                  | Unique active configuration meaning                            | Hospital                                     | Immutable after approval where used             |
| Approval Decision         | Approval Reference          | Target Reference                               | Unique decision event                                          | Hospital                                     | Immutable after decision                        |
| Audit Evidence            | Audit Evidence Reference    | Target Action Reference                        | Unique audit evidence for action                               | Enterprise / Hospital according to action    | Immutable                                       |

## 6. Ownership Model

| Logical Object            | Business Owner                            | Lifecycle Owner                       | Parent / Owner Relationship                     |
| ------------------------- | ----------------------------------------- | ------------------------------------- | ----------------------------------------------- |
| Patient Financial Account | BPFA Financial Core                       | Billing / Finance governance          | Owns patient financial history meaning          |
| Patient Financial Ledger  | BPFA Financial Core                       | Finance governance                    | Belongs to Patient Financial Account            |
| Financial Transaction     | BPFA Financial Core / Finance             | Originating financial workflow        | Belongs to Patient Financial Ledger             |
| Charge Sheet              | Source Department                         | Source Department until posting       | Owns proposed department charges                |
| Charge                    | Source Department / Billing after posting | Charge lifecycle owner based on state | Belongs to Charge Sheet and posts to PFA        |
| Billing Service Catalog   | Hospital Financial Catalog Governance     | Hospital Admin / Finance governance   | Owns service and version meaning                |
| Pricing Rule              | Catalog Governance                        | Catalog Governance                    | Associated with Billing Service Catalog         |
| Discount Rule             | Billing / Finance Governance              | Finance Governance                    | Applied through invoice or charge governance    |
| Tax Rule                  | Finance Governance                        | Finance Governance                    | Associated with catalog and invoice meaning     |
| Currency                  | Finance Governance                        | Finance Governance                    | Used by monetary values                         |
| Invoice                   | Billing Department                        | Billing Department                    | Composed from posted charges                    |
| Invoice Line              | Billing Department                        | Invoice lifecycle                     | Belongs to Invoice                              |
| Payment                   | Billing / Cashier                         | Payment workflow owner                | Associated with Invoice or approved advance     |
| Payment Allocation        | Billing / Finance                         | Allocation workflow owner             | Belongs to Payment and references Invoice       |
| Receipt                   | Billing / Cashier                         | Receipt governance                    | Belongs to completed Payment                    |
| Refund                    | Billing / Finance                         | Refund governance                     | References Payment and invoice/PFA context      |
| Adjustment                | Billing / Finance                         | Correction governance                 | References original financial event             |
| Reversal                  | Billing / Finance                         | Correction governance                 | References original financial event             |
| Write-Off                 | Finance Governance                        | Finance Governance                    | References outstanding financial responsibility |
| Bad Debt                  | Finance Governance                        | Finance Governance                    | References outstanding financial responsibility |
| Financial Hold            | Billing / Finance Governance              | Governance owner                      | References target financial object              |
| Collection Case           | Billing / Finance                         | Collection owner                      | References outstanding invoice/PFA context      |
| Financial Period          | Finance Governance                        | Finance Governance                    | Governs closing and lock behavior               |
| Billing Configuration     | Hospital Admin / Finance                  | Governance owner                      | Applies to hospital financial behavior          |
| Approval Decision         | Finance Governance                        | Approver role                         | References approval target                      |
| Audit Evidence            | Enterprise Audit Governance               | Enterprise Audit Governance           | Attached to financially meaningful action       |

## 7. Logical Relationships

| Source Object             | Target Object             | Relationship Description                        | Ownership                                               | Business Purpose                           |
| ------------------------- | ------------------------- | ----------------------------------------------- | ------------------------------------------------------- | ------------------------------------------ |
| Patient Financial Account | Patient Financial Ledger  | Account has financial history                   | PFA owns ledger meaning                                 | Preserve patient financial source of truth |
| Patient Financial Ledger  | Financial Transaction     | Ledger contains financial movements             | Ledger owns chronological history                       | Preserve auditable balance meaning         |
| Charge Sheet              | Charge                    | Charge Sheet groups one or more charges         | Charge Sheet owns source grouping                       | Preserve department source traceability    |
| Charge                    | Billing Service Catalog   | Charge derives service/pricing context          | Catalog owns pricing authority                          | Prevent arbitrary pricing                  |
| Charge                    | Patient Financial Account | Verified charge posts to PFA                    | PFA owns posted financial history                       | Make charge invoiceable                    |
| Invoice                   | Invoice Line              | Invoice contains invoice lines                  | Invoice owns invoice composition                        | Preserve formal demand structure           |
| Invoice Line              | Charge                    | Invoice Line covers posted charge value         | Invoice owns line; charge owns source event             | Prevent duplicate or unsupported invoicing |
| Payment                   | Invoice                   | Payment settles invoice responsibility          | Payment owns payment event; invoice owns payable status | Support partial and multiple payments      |
| Payment                   | Payment Allocation        | Payment has allocation events                   | Payment owns available payment value                    | Prevent over-allocation                    |
| Payment Allocation        | Invoice                   | Allocation applies payment value to invoice     | Allocation coordinates payment and invoice              | Preserve settlement meaning                |
| Receipt                   | Payment                   | Receipt proves completed payment                | Receipt depends on payment completion                   | Prevent false proof of payment             |
| Refund                    | Payment                   | Refund returns payment value                    | Refund depends on refundable payment                    | Preserve refund traceability               |
| Adjustment                | Financial Transaction     | Adjustment corrects financial effect            | Adjustment owns correction event                        | Preserve immutable original history        |
| Reversal                  | Financial Transaction     | Reversal offsets prior financial effect         | Reversal owns reversal event                            | Preserve auditable offset                  |
| Write-Off                 | Patient Financial Account | Write-Off applies to outstanding responsibility | Finance owns write-off governance                       | Preserve approved non-collection decision  |
| Bad Debt                  | Collection Case           | Bad Debt may arise from collection outcome      | Finance owns classification                             | Preserve governance classification         |
| Financial Hold            | Patient Financial Account | Hold may restrict account-level action          | Governance owns hold                                    | Pause action without mutating balance      |
| Financial Hold            | Invoice                   | Hold may restrict invoice-level action          | Governance owns hold                                    | Control disputes or compliance             |
| Collection Case           | Invoice                   | Collection follows outstanding invoice          | Collection owns follow-up workflow                      | Manage overdue balance                     |
| Financial Period          | Financial Transaction     | Period governs closing and lock meaning         | Finance owns period governance                          | Prevent mutation after lock                |
| Billing Configuration     | Billing Service Catalog   | Configuration may govern catalog behavior       | Configuration owner governs policy                      | Preserve hospital financial policy         |
| Approval Decision         | Refund                    | Approval authorizes refund                      | Approval owns decision evidence                         | Enforce governance                         |
| Approval Decision         | Adjustment                | Approval authorizes correction                  | Approval owns decision evidence                         | Enforce governance                         |
| Approval Decision         | Write-Off                 | Approval authorizes write-off                   | Approval owns decision evidence                         | Enforce finance control                    |
| Audit Evidence            | All Financial Objects     | Audit evidence records accountable action       | Audit governance owns evidence                          | Preserve traceability                      |

## 8. Cardinality

| Relationship                                          | Cardinality                                        | Business Justification                                                                  |
| ----------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Patient Financial Account to Patient Financial Ledger | One-to-One                                         | Each account has one authoritative ledger meaning                                       |
| Patient Financial Account to Financial Transaction    | One-to-Many                                        | A patient financial account accumulates many financial movements                        |
| Charge Sheet to Charge                                | One-to-Many                                        | One departmental source document may contain multiple charges                           |
| Charge to Charge Sheet                                | Many-to-One                                        | Every charge belongs to exactly one charge sheet                                        |
| Billing Service Catalog to Charge                     | One-to-Many                                        | One approved service version may be used by many charges                                |
| Patient Financial Account to Invoice                  | One-to-Many                                        | One account may have many invoices over time                                            |
| Invoice to Invoice Line                               | One-to-Many                                        | One invoice contains one or more lines                                                  |
| Invoice Line to Charge                                | Many-to-One                                        | A line references a posted charge; partial invoicing may allow multiple lines over time |
| Invoice to Payment                                    | One-to-Many                                        | One invoice may receive multiple payments                                               |
| Payment to Payment Allocation                         | One-to-Many                                        | One completed payment may be allocated in one or more allocation events                 |
| Payment Allocation to Invoice                         | Many-to-One                                        | Many allocations may apply to the same invoice                                          |
| Payment to Receipt                                    | One-to-One or One-to-Many for reissue copy history | A completed payment has proof of payment; reissues may be tracked as copies             |
| Payment to Refund                                     | One-to-Many                                        | One payment may be partially refunded multiple times within refundable limit            |
| Financial Transaction to Adjustment                   | One-to-Many                                        | A financial event may require multiple approved corrections over time                   |
| Financial Transaction to Reversal                     | One-to-One or One-to-Many by policy                | Reversal semantics depend on governance and original event type                         |
| Patient Financial Account to Financial Hold           | One-to-Many                                        | Multiple active or historical holds may exist                                           |
| Invoice to Financial Hold                             | One-to-Many                                        | Multiple hold reasons may apply over time                                               |
| Invoice to Collection Case                            | One-to-One or One-to-Many by policy                | Collection may be case-based per invoice or per follow-up cycle                         |
| Collection Case to Bad Debt                           | Zero-or-One                                        | Bad debt classification is an outcome, not mandatory                                    |
| Financial Period to Financial Transaction             | One-to-Many                                        | A period governs many financial movements                                               |
| Billing Configuration to Financial Objects            | One-to-Many                                        | Approved configuration may govern many financial objects                                |
| Approval Decision to Governance Target                | One-to-One or One-to-Many by approval workflow     | A target may require one or multiple approval decisions depending on policy             |
| Financial Object to Audit Evidence                    | One-to-Many                                        | Financial objects produce audit evidence over lifecycle                                 |

## 9. Lifecycle Mapping

| Logical Object            | Creation                                       | Modification                           | Closure                                       | Cancellation                                          | Reversal                                            | Archival                     |
| ------------------------- | ---------------------------------------------- | -------------------------------------- | --------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------- | ---------------------------- |
| Patient Financial Account | Created when patient enters financial workflow | Status and derived balances may change | Closed only by approved governance if allowed | Not normally cancelled after activity                 | Financial effects corrected through transactions    | Retained for audit           |
| Patient Financial Ledger  | Created with account                           | Grows by new entries                   | Not closed separately from account            | Not cancelled                                         | Corrections use new entries                         | Retained permanently         |
| Financial Transaction     | Created by approved financial event            | Not edited after posting               | Completed at creation or lifecycle completion | Not cancelled directly after effect                   | Reversed or adjusted by new event                   | Retained permanently         |
| Charge Sheet              | Created by source department                   | Updated before verification/posting    | Posted or archived after completion           | May be cancelled before posting                       | Not reversed; charges may be reversed after posting | Retained                     |
| Charge                    | Created from source event                      | Updated before posting                 | Fully invoiced or terminal                    | Cancelled before posting/invoicing                    | Reversed after financial effect where allowed       | Retained                     |
| Billing Service Catalog   | Created by governance                          | Updated through approved versions      | Retired or inactive                           | Not destructively cancelled once used                 | Not reversed                                        | Historical versions retained |
| Pricing Rule              | Created by catalog governance                  | Updated before approval or superseded  | Retired                                       | Not destructively cancelled once used                 | Not reversed                                        | Historical rules retained    |
| Discount Rule             | Created by governance                          | Updated before approval or superseded  | Retired                                       | Not destructively cancelled once used                 | Not reversed                                        | Historical rules retained    |
| Tax Rule                  | Created by finance governance                  | Updated before approval or superseded  | Retired                                       | Not destructively cancelled once used                 | Not reversed                                        | Historical rules retained    |
| Currency                  | Created by finance governance                  | Status/name may change                 | Inactive                                      | Not cancelled once used                               | Not reversed                                        | Retained                     |
| Invoice                   | Created by Billing from posted charges         | Updated before finalization            | Paid, refunded, or closed                     | Cancelled under approved rules                        | Corrected through cancellation/correction workflows | Retained                     |
| Invoice Line              | Created with invoice                           | Updated before finalization            | Follows invoice                               | Follows invoice cancellation                          | Corrected through invoice correction                | Retained                     |
| Payment                   | Created when payment initiated                 | Status changes through lifecycle       | Completed, failed, void, refunded             | Void before completion                                | Refund or correction after completion               | Retained                     |
| Payment Allocation        | Created after payment completion               | Not destructively edited               | Completed at allocation                       | Corrected by approved adjustment                      | Corrected by new allocation/correction event        | Retained                     |
| Receipt                   | Issued after completed payment                 | Not edited                             | Final at issue                                | Not cancelled as proof                                | Not reversed; related payment may be refunded       | Retained                     |
| Refund                    | Requested by authorized actor                  | Updated through approval/completion    | Completed, failed, rejected                   | Cancelled before completion where allowed             | Not reversed except through approved correction     | Retained                     |
| Adjustment                | Requested through correction workflow          | Updated through approval/application   | Applied or rejected                           | Cancelled before application where allowed            | Further correction may be required                  | Retained                     |
| Reversal                  | Requested through correction workflow          | Updated through approval/application   | Applied or rejected                           | Cancelled before application where allowed            | Not normally reversed again without governance      | Retained                     |
| Write-Off                 | Requested by Billing/Finance                   | Updated through approval/application   | Applied or rejected                           | Cancelled before application where allowed            | Correction requires governance                      | Retained                     |
| Bad Debt                  | Classified by Finance                          | Reviewed or resolved                   | Resolved or retained as classification        | Not cancelled after classification without governance | Reclassification requires governance                | Retained                     |
| Financial Hold            | Placed by governance                           | Status changes                         | Released, expired, escalated                  | Cancelled before activation where allowed             | Not reversed; release records outcome               | Retained                     |
| Collection Case           | Created for eligible outstanding balance       | Actions and status update              | Resolved, closed, written-off candidate       | Cancelled if created in error with audit              | Not reversed; outcome corrected by governance       | Retained                     |
| Financial Period          | Created by Finance                             | Status moves through closing           | Closed or locked                              | Not cancelled after activity                          | Reopen only by approved governance if allowed       | Retained                     |
| Billing Configuration     | Created by governance                          | Updated before approval or superseded  | Superseded or retired                         | Not cancelled once used                               | Not reversed                                        | Retained                     |
| Approval Decision         | Created when approval is requested             | Decision pending until final           | Approved, rejected, expired                   | Cancelled before decision where allowed               | Superseded by new approval if policy allows         | Retained                     |
| Audit Evidence            | Captured with action                           | Not edited                             | Final at capture                              | Not cancelled                                         | Not reversed                                        | Retained permanently         |

## 10. Business Constraints

| Constraint Area            | Logical Constraint                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| PFA uniqueness             | Patient financial account identity must be unique within approved patient/hospital financial scope |
| Ledger integrity           | Ledger meaning must reflect immutable financial events                                             |
| Charge Sheet completeness  | Submitted charge sheet must contain at least one valid charge                                      |
| Charge source traceability | Every charge must trace to one charge sheet and source context                                     |
| Catalog pricing            | Charges must use approved catalog pricing unless authorized custom charge policy applies           |
| Charge verification        | Only verified charges may be posted to PFA                                                         |
| Charge posting             | A charge must not be posted more than once                                                         |
| Invoice eligibility        | Invoices may include only posted charges eligible for invoicing                                    |
| Invoice finality           | Finalized invoices cannot be reopened for destructive mutation                                     |
| Payment target             | Payments apply to invoices unless approved advance policy applies                                  |
| Payment allocation         | Allocation cannot exceed available completed payment value or invoice outstanding responsibility   |
| Receipt issuance           | Receipt requires completed payment                                                                 |
| Refund eligibility         | Refund cannot exceed refundable amount and requires required approval                              |
| Correction integrity       | Adjustments and reversals must reference original financial events and preserve original history   |
| Write-off governance       | Write-off requires approved governance and cannot erase financial evidence                         |
| Financial hold behavior    | Holds restrict actions but do not directly mutate ledger balance                                   |
| Collection behavior        | Collection activity does not directly mutate ledger balance                                        |
| Period lock                | Locked financial period prevents direct mutation of period financial records                       |
| Hospital scope             | Logical financial objects must remain within correct hospital context                              |
| Auditability               | Financially meaningful actions require actor, time, reason where applicable, and source trace      |
| Segregation of duties      | Clinical, Billing, Finance, and Audit responsibilities must remain distinct                        |

## 11. Aggregate-to-Object Mapping

| DM-1 Aggregate            | Logical Business Objects                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| Patient Financial Account | Patient Financial Account, Patient Financial Ledger, Financial Transaction                      |
| Charge Sheet              | Charge Sheet, Charge, Audit Evidence                                                            |
| Patient Charge            | Charge, Financial Transaction, Adjustment, Reversal                                             |
| Billing Service Catalog   | Billing Service Catalog, Pricing Rule, Discount Rule, Tax Rule, Currency, Billing Configuration |
| Invoice                   | Invoice, Invoice Line, Financial Transaction, Discount Rule, Tax Rule                           |
| Payment                   | Payment, Payment Allocation, Financial Transaction, Receipt, Refund                             |
| Receipt                   | Receipt, Audit Evidence                                                                         |
| Refund                    | Refund, Payment, Financial Transaction, Approval Decision                                       |
| Financial Correction      | Adjustment, Reversal, Financial Transaction, Approval Decision                                  |
| Financial Governance      | Financial Hold, Write-Off, Bad Debt, Financial Period, Billing Configuration, Approval Decision |
| Collection Case           | Collection Case, Financial Hold, Bad Debt, Audit Evidence                                       |

## 12. Domain Event Impact Mapping

| Domain Event            | Affected Logical Objects                                                           | Business Impact                                 | Logical Data Changes                                          | Event Traceability                            |
| ----------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------- |
| Charge Sheet Created    | Charge Sheet, Audit Evidence                                                       | Department source document begins               | Charge Sheet lifecycle starts                                 | Creator, source department, patient, hospital |
| Patient Charge Created  | Charge, Charge Sheet, Audit Evidence                                               | Billable event proposed                         | Charge exists under charge sheet                              | Creator, source event, catalog context        |
| Charge Verified         | Charge, Charge Sheet, Audit Evidence                                               | Charge becomes eligible for posting             | Verification evidence and charge status update                | Verifier, decision, time                      |
| Charge Posted To PFA    | Charge, Patient Financial Account, Patient Financial Ledger, Financial Transaction | Charge becomes invoiceable financial history    | Ledger receives debit meaning; charge posting status updates  | Posting actor, charge, PFA                    |
| Invoice Generated       | Invoice, Invoice Line, Charge, Audit Evidence                                      | Billing creates formal demand draft             | Invoice and lines created from posted charges                 | Billing actor, source charges                 |
| Invoice Finalized       | Invoice, Invoice Line, Financial Transaction, Audit Evidence                       | Invoice becomes payable                         | Invoice status and payable meaning finalized                  | Billing actor, finalization time              |
| Payment Completed       | Payment, Patient Financial Ledger, Financial Transaction                           | Money received successfully                     | Payment status completed and credit meaning available         | Cashier/payment actor, method, amount         |
| Payment Allocated       | Payment Allocation, Payment, Invoice, Patient Financial Ledger                     | Payment value applied to invoice responsibility | Allocation recorded; invoice paid/outstanding meaning updates | Allocation actor, payment, invoice            |
| Receipt Issued          | Receipt, Payment, Audit Evidence                                                   | Proof of payment created                        | Receipt becomes immutable proof                               | Issuer, completed payment                     |
| Refund Approved         | Refund, Approval Decision, Payment, Audit Evidence                                 | Refund may proceed                              | Approval decision and refund status update                    | Approver, reason, amount                      |
| Adjustment Applied      | Adjustment, Financial Transaction, Patient Financial Ledger                        | Correction changes financial effect             | New correction transaction appears                            | Actor, approval, original event               |
| Reversal Applied        | Reversal, Financial Transaction, Patient Financial Ledger                          | Previous financial effect is offset             | New reversal transaction appears                              | Actor, reason, original event                 |
| Financial Hold Placed   | Financial Hold, Patient Financial Account or Invoice, Audit Evidence               | Financial action restricted                     | Hold status active                                            | Actor, reason, target                         |
| Collection Started      | Collection Case, Invoice, Patient Financial Account, Audit Evidence                | Outstanding follow-up begins                    | Collection case active                                        | Owner, outstanding reason                     |
| Write-Off Approved      | Write-Off, Approval Decision, Patient Financial Ledger                             | Non-collection decision authorized              | Write-off may apply as governed financial event               | Finance approver, reason                      |
| Daily Closing Completed | Financial Period, Financial Transaction, Audit Evidence                            | Finance closing evidence captured               | Closing status and evidence recorded                          | Finance actor, period                         |
| Financial Period Locked | Financial Period, Audit Evidence                                                   | Period becomes protected from direct mutation   | Period status locked                                          | Finance approver, lock decision               |

## 13. Traceability Matrix

| BPFA Concept                | FBR Rule Family                  | DM-1 Aggregate / Concept                       | Logical Business Objects                                       |
| --------------------------- | -------------------------------- | ---------------------------------------------- | -------------------------------------------------------------- |
| Patient Financial Account   | PFA Rules                        | Patient Financial Account Aggregate            | Patient Financial Account, Patient Financial Ledger            |
| Patient Financial Ledger    | PFA and Governance Rules         | Ledger integrity invariant                     | Patient Financial Ledger, Financial Transaction                |
| Charge Sheet                | Charge Sheet Rules               | Charge Sheet Aggregate                         | Charge Sheet, Charge                                           |
| Patient Charge              | Charge Rules                     | Patient Charge Aggregate                       | Charge, Financial Transaction                                  |
| Billing Service Catalog     | Catalog and Charge Pricing Rules | Billing Service Catalog Aggregate              | Billing Service Catalog, Pricing Rule, Tax Rule, Discount Rule |
| Historical Pricing          | Catalog Versioning Rules         | Service Snapshot Value Object                  | Billing Service Catalog, Pricing Rule, Charge, Invoice Line    |
| Invoice                     | Invoice Rules                    | Invoice Aggregate                              | Invoice, Invoice Line                                          |
| Payment                     | Payment Rules                    | Payment Aggregate                              | Payment, Payment Allocation, Financial Transaction             |
| Receipt                     | Receipt Rules                    | Receipt Aggregate                              | Receipt                                                        |
| Refund                      | Refund Rules                     | Refund Aggregate                               | Refund, Payment, Approval Decision                             |
| Adjustment                  | Adjustment Rules                 | Financial Correction Aggregate                 | Adjustment, Financial Transaction, Approval Decision           |
| Reversal                    | Reversal and Correction Rules    | Financial Correction Aggregate                 | Reversal, Financial Transaction, Approval Decision             |
| Write-Off                   | Governance Rules                 | Financial Governance Aggregate                 | Write-Off, Approval Decision, Financial Transaction            |
| Bad Debt                    | Governance Rules                 | Financial Governance / Collection Case         | Bad Debt, Collection Case                                      |
| Financial Hold              | Governance Rules                 | Financial Governance Aggregate                 | Financial Hold                                                 |
| Collections                 | Collections Rules                | Collection Case Aggregate                      | Collection Case, Financial Hold                                |
| Financial Period            | Closing and Period Lock Rules    | Financial Governance Aggregate                 | Financial Period                                               |
| Payment Allocation          | Payment Allocation Rules         | Payment Aggregate / Payment Allocation concept | Payment Allocation                                             |
| Audit                       | Audit Rules                      | Audit Evidence concept                         | Audit Evidence                                                 |
| Security and Hospital Scope | Security Rules                   | Hospital scope invariant                       | All logical financial objects                                  |

## 14. Data Quality Principles

| Data Quality Principle     | Logical Meaning                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Completeness               | Required business information must exist before lifecycle progression                                       |
| Accuracy                   | Logical values must reflect approved business source and actor decisions                                    |
| Consistency                | Related financial meanings must not contradict one another                                                  |
| Integrity                  | Financial objects must preserve source, ownership, lifecycle, and value integrity                           |
| Uniqueness                 | Business identifiers must prevent duplicate business meaning                                                |
| Auditability               | Financial actions must be accountable and traceable                                                         |
| Recoverability             | Historical financial meaning must remain reconstructable from retained logical information                  |
| Timeliness                 | Financial lifecycle state should represent current approved business state                                  |
| Validity                   | Logical values must satisfy approved business rules                                                         |
| Historical Reproducibility | Past invoices, charges, payments, receipts, and corrections must remain understandable after future changes |

## 15. Security & Privacy Considerations

| Area                           | Logical Consideration                                                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Financial Information          | Financial amounts, balances, payment details, refunds, and corrections are sensitive business information |
| Patient Financial Data         | Patient-linked financial records require strict patient and hospital context preservation                 |
| Hospital Scope                 | All hospital-owned financial data must remain logically scoped to the correct hospital                    |
| Audit Data                     | Audit evidence must be immutable and protected from user modification                                     |
| Sensitive Business Information | Pricing, discount, tax, write-off, bad debt, and collection information require controlled access         |
| Least Privilege                | Logical ownership supports role-based access design in downstream phases                                  |
| Segregation of Duties          | Clinical departments, Billing, Finance, and Audit responsibilities must remain distinct                   |
| PHI Minimization               | Financial records should reference patient context without unnecessary clinical detail                    |
| Traceability                   | Every sensitive financial action must be attributable to an authorized actor                              |

## 16. Assumptions

| Assumption ID | Assumption                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ASM-LDM-001   | BPFA v1.2 remains the immutable business architecture baseline                                                                                         |
| ASM-LDM-002   | FBR-1 v1.2 remains the immutable financial business rules baseline                                                                                     |
| ASM-LDM-003   | DM-1 v1.1 remains the immutable financial domain model baseline                                                                                        |
| ASM-LDM-004   | This LDM does not approve physical modeling or implementation                                                                                          |
| ASM-LDM-005   | Future insurance, corporate billing, payment gateway, and external finance integration designs will extend the model without violating BPFA principles |
| ASM-LDM-006   | Exact physical identifiers, formats, storage mechanisms, and implementation workflows are deferred                                                     |
| ASM-LDM-007   | Future reporting requirements will consume approved logical meanings without redefining financial ownership                                            |
| ASM-LDM-008   | Future physical modeling may refine representation while preserving logical meaning                                                                    |

## 17. Risks

| Risk ID      | Risk                                                                                  | Impact                                                                            | Recommendation                                                  |
| ------------ | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| RISK-LDM-001 | Logical object boundaries may be collapsed during physical modeling                   | Could blur financial ownership and lifecycle rules                                | Require traceability from physical design back to LDM objects   |
| RISK-LDM-002 | Payment Allocation may become complex with advances, insurance, and corporate billing | Could create allocation ambiguity                                                 | Preserve allocation as explicit logical business object         |
| RISK-LDM-003 | Financial Governance may be under-modeled downstream                                  | Could weaken holds, write-off, bad debt, period lock, and reconciliation controls | Preserve governance objects and approval decisions              |
| RISK-LDM-004 | Duplicate concepts may emerge for adjustment, reversal, credit, and debit behavior    | Could confuse correction workflows                                                | Keep Financial Correction semantics traceable to DM-1           |
| RISK-LDM-005 | Patient financial data may expose unnecessary clinical data                           | Could increase privacy risk                                                       | Preserve PHI minimization in downstream design                  |
| RISK-LDM-006 | Future reporting may reinterpret balances outside PFA ledger meaning                  | Could create inconsistent financial reports                                       | Reporting must derive from approved PFA and ledger concepts     |
| RISK-LDM-007 | Future implementation may treat audit evidence as editable metadata                   | Could undermine legal defensibility                                               | Audit evidence must remain immutable in downstream architecture |
| RISK-LDM-008 | Physical optimization may violate logical normalization                               | Could introduce contradictory business meaning                                    | Optimization must be reviewed against logical data model        |

## 18. Success Criteria

| Success Criterion                  | Status Expected for Completion                                                               |
| ---------------------------------- | -------------------------------------------------------------------------------------------- |
| Fully traceable to BPFA            | Every logical object maps to BPFA architecture                                               |
| Fully traceable to FBR             | Every logical constraint maps to financial business rule families                            |
| Fully traceable to DM-1            | Every logical object maps to an aggregate, entity, value object, policy, invariant, or event |
| Business complete                  | All approved financial concepts are represented                                              |
| Technology independent             | No physical storage, framework, API, or implementation dependency exists                     |
| Logically consistent               | Identifiers, ownership, relationships, lifecycles, and constraints do not contradict         |
| Ready for Physical Data Modeling   | Future physical design can derive from logical objects without redefining business meaning   |
| Ready for future schema derivation | Future schema work can derive from the frozen LDM after separate approval                    |
| Governance ready                   | LDM can proceed to Architecture Review                                                       |

## 19. Next Approved Activity

The next approved activity is:

Financial Logical Data Model Architecture Review

This LDM is submitted as:

| Attribute             | Value                                            |
| --------------------- | ------------------------------------------------ |
| Document              | FINANCIAL_LOGICAL_DATA_MODEL_LDM_v1.0.md         |
| Version               | v1.0                                             |
| Status                | DRAFT ARCHITECTURE                               |
| Review Target         | Financial Logical Data Model Architecture Review |
| Implementation Status | NOT APPROVED                                     |

## Final LDM Position

FINANCIAL_LOGICAL_DATA_MODEL_LDM_v1.0 is the draft Logical Data Model for the Billing & Patient Financial Account domain.

Status: DRAFT ARCHITECTURE.

This document logically represents the financial business information required by the frozen BPFA, FBR, and DM-1 baselines. It does not approve physical data modeling, database design, API design, frontend design, backend design, infrastructure design, or implementation.
