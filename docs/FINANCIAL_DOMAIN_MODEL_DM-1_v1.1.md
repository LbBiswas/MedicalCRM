# Financial Domain Model (DM-1)

## Document Metadata

| Attribute             | Value                                                             |
| --------------------- | ----------------------------------------------------------------- |
| Project               | Hospital Management System                                        |
| Domain                | Billing & Patient Financial Account                               |
| Document              | Financial Domain Model                                            |
| Version               | DM-1 v1.1                                                         |
| Date                  | 2026-07-24                                                        |
| Status                | ARCHITECTURE FROZEN                                               |
| Document State        | Baseline                                                          |
| Architecture Status   | Frozen                                                            |
| Architecture Review   | Completed                                                         |
| Architecture Decision | Approved                                                          |
| Source Baseline 1     | BPFA Business Architecture v1.2 - ARCHITECTURE FROZEN             |
| Source Baseline 2     | Financial Business Rules FBR-1 v1.2 - ARCHITECTURE FROZEN         |
| Source Baseline 3     | Financial Domain Model Planning Review v1.1 - ARCHITECTURE FROZEN |
| Implementation Status | NOT APPROVED                                                      |

## Version History

| Version   | Date       | Reason                                                   | Status              |
| --------- | ---------- | -------------------------------------------------------- | ------------------- |
| DM-1 v1.0 | 2026-07-24 | Initial Financial Domain Model draft architecture        | Approved for Freeze |
| DM-1 v1.1 | 2026-07-24 | Architecture Freeze after successful Architecture Review | Frozen Baseline     |

## Architecture Baseline

| Baseline Attribute    | Value                               |
| --------------------- | ----------------------------------- |
| Baseline ID           | DM-BASELINE-001                     |
| Domain                | Billing & Patient Financial Account |
| Owner                 | Enterprise Architecture Board       |
| Business Owner        | Billing & Finance Domain            |
| Architecture Owner    | Domain Architecture Team            |
| Baseline Status       | ARCHITECTURE FROZEN                 |
| Implementation Status | NOT APPROVED                        |

## Architecture Freeze Certificate

| Certification Item                  | Status    |
| ----------------------------------- | --------- |
| Architecture Review Completed       | Certified |
| Architecture Approved               | Certified |
| No Blocking Findings                | Certified |
| Architecture Frozen                 | Certified |
| Ready for Downstream Logical Design | Certified |

This certificate records that the Financial Domain Model DM-1 has completed Enterprise Architecture Review and is approved as the frozen domain architecture baseline for the Billing & Patient Financial Account domain.

## Governance Rules

DM-1 is now the authoritative Financial Domain baseline for the Billing & Patient Financial Account domain.

After this Architecture Freeze:

| Governance Area        | Rule                                                                             |
| ---------------------- | -------------------------------------------------------------------------------- |
| Baseline Authority     | DM-1 is the authoritative domain architecture baseline                           |
| Modification Control   | Future modifications require an Architecture Change Request                      |
| Review Control         | Future modifications require Architecture Review                                 |
| Approval Control       | Future modifications require Architecture Approval                               |
| Version Control        | Approved changes require a new document version                                  |
| Downstream Compliance  | No downstream architecture may violate this baseline without governance approval |
| Implementation Control | This freeze does not approve implementation                                      |

## Immutable Baseline Statement

This document is now immutable as the Financial Domain Model baseline.

All future Logical Data Models, Database Design, API Contracts, Application Services, and Implementations must inherit this baseline and preserve its domain boundaries, aggregate ownership, business invariants, lifecycle rules, traceability requirements, and governance principles.

## Downstream Architecture Dependencies

This baseline governs the following downstream architecture and delivery artifacts:

| Downstream Artifact      | Dependency Requirement                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| Logical Data Model       | Must derive directly from DM-1 aggregates, entities, value objects, relationships, and invariants |
| Physical Data Model      | Must preserve DM-1 ownership, lifecycle, and consistency boundaries                               |
| Database Design          | Must not contradict DM-1 domain boundaries or business invariants                                 |
| API Contracts            | Must expose behavior consistent with DM-1 aggregate ownership and domain responsibilities         |
| Application Services     | Must coordinate workflows without violating DM-1 business ownership                               |
| Workflow Design          | Must preserve DM-1 aggregate lifecycles and domain policies                                       |
| Backend Architecture     | Must implement DM-1 domain model without reassigning business responsibility                      |
| Frontend Architecture    | Must represent DM-1 workflows and terminology without changing business meaning                   |
| Integration Architecture | Must respect DM-1 events, source ownership, and financial immutability                            |
| Reporting                | Must derive financial meaning from DM-1-approved concepts                                         |
| Testing                  | Must validate DM-1 invariants, lifecycles, and governance rules                                   |
| Audit                    | Must preserve DM-1 traceability and accountability requirements                                   |
| Future Billing Modules   | Must conform to DM-1 charge, invoice, payment, receipt, and PFA principles                        |
| Future Insurance Modules | Must extend payer responsibility without violating DM-1 financial ownership                       |
| Future Corporate Billing | Must extend responsibility and settlement without violating DM-1 invoice and ledger principles    |
| Future Finance Modules   | Must preserve DM-1 governance, reconciliation, closing, and period-lock principles                |

## Architecture Freeze Summary

| Freeze Area         | Status   | Summary                                                                                                                                                            |
| ------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BPFA Alignment      | PASS     | DM-1 preserves PFA source of truth, charge sheet ownership, billing ownership, payment and receipt principles, auditability, and immutability                      |
| FBR Alignment       | PASS     | DM-1 reflects major financial business rule families for charges, invoices, payments, receipts, refunds, corrections, governance, collections, audit, and security |
| Planning Alignment  | PASS     | DM-1 inherits the approved planning baseline for bounded contexts, aggregate candidates, entities, value objects, services, events, consistency, and naming        |
| DDD Compliance      | PASS     | DM-1 applies domain-driven design concepts while remaining technology independent                                                                                  |
| Architecture Review | PASS     | Architecture Review Report v1.0 approved DM-1 for Architecture Freeze                                                                                              |
| Critical Findings   | NONE     | No critical findings remain                                                                                                                                        |
| Blocking Findings   | NONE     | No blocking findings remain                                                                                                                                        |
| Freeze Decision     | APPROVED | DM-1 is approved for Architecture Freeze                                                                                                                           |

## Architecture Certification Statement

The Financial Domain Model has successfully completed:

| Architecture Stage       | Status    |
| ------------------------ | --------- |
| Business Architecture    | Completed |
| Financial Business Rules | Completed |
| Planning                 | Completed |
| Domain Modeling          | Completed |
| Architecture Review      | Completed |
| Architecture Freeze      | Completed |

The Financial Domain Model DM-1 v1.1 is certified as the official enterprise domain baseline for the Billing & Patient Financial Account domain.

## Next Approved Architecture Activity

The next approved architecture activity is:

Logical Data Model (LDM)

The Logical Data Model shall derive directly from:

```text
BPFA Business Architecture v1.2
|
v
Financial Business Rules FBR-1 v1.2
|
v
Financial Domain Model Planning Baseline v1.1
|
v
Financial Domain Model DM-1 Baseline v1.1
```

## 1. Executive Summary

The Financial Domain Model defines the enterprise business model for the Billing & Patient Financial Account domain. It translates the frozen BPFA business architecture, frozen financial business rules, and frozen domain planning baseline into a Domain-Driven Design model.

This document defines business concepts only. It does not define databases, tables, APIs, DTOs, services, repositories, frontend screens, backend implementation, source code, or infrastructure.

Architecture inheritance:

```text
BPFA Business Architecture v1.2
|
v
Financial Business Rules FBR-1 v1.2
|
v
Financial Domain Model Planning Baseline v1.1
|
v
Financial Domain Model DM-1 v1.0
```

The model preserves the frozen principles that the Patient Financial Account is the financial source of truth, departments generate Charge Sheets only, verified charges are posted to the Patient Financial Account, Billing generates invoices, payments are performed against invoices, receipts are generated after successful payment, and financial records are immutable.

## 2. Domain Vision

The BPFA domain is a core enterprise financial domain of the Hospital Management System.

| Area                 | Definition                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core Domain          | Patient financial accounting, billing, invoicing, payment, receipt, and financial governance                                                                  |
| Business Purpose     | Provide a single auditable financial truth for all patient financial activity                                                                                 |
| Strategic Importance | Enables reliable revenue cycle management, patient billing transparency, financial auditability, and future payer expansion                                   |
| Business Ownership   | Billing Department and Finance Department, with department-level charge origination                                                                           |
| Financial Philosophy | Clinical departments create verified financial evidence; Billing converts posted charges into invoices; Finance governs reconciliation and financial controls |

The domain exists to prevent fragmented departmental billing, protect historical financial truth, and provide scalable financial governance for OPD, IPD, Laboratory, Pharmacy, Radiology, Emergency, Insurance, Corporate Billing, and future modules.

## 3. Ubiquitous Language

| Term                      | Authoritative Definition                                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Patient Financial Account | The authoritative patient-level financial account containing ledger history, balances, charges, invoices, payments, refunds, adjustments, and holds |
| Patient Financial Ledger  | The ledger-style financial history within the Patient Financial Account                                                                             |
| Charge Sheet              | Department-created financial source document containing one or more Patient Charges                                                                 |
| Patient Charge            | Individual billable patient event belonging to exactly one Charge Sheet                                                                             |
| Verified Charge           | Patient Charge approved by the source department verification owner                                                                                 |
| Posted Charge             | Verified Patient Charge posted into the Patient Financial Account                                                                                   |
| Billing Service Catalog   | Master authority for billable service definitions, pricing, versions, effective dates, and approval status                                          |
| Service Version           | Effective version of a billable service used for historical pricing traceability                                                                    |
| Invoice                   | Billing Department-issued payment demand generated from posted charges                                                                              |
| Payment                   | Financial transaction against an invoice or approved advance                                                                                        |
| Payment Allocation        | Application of completed payment or advance credit to one or more invoices                                                                          |
| Receipt                   | Immutable proof of successful payment                                                                                                               |
| Refund                    | Approved return of previously collected money                                                                                                       |
| Adjustment                | Auditable correction that changes financial position without mutating original history                                                              |
| Reversal                  | Auditable offset of an invalid financial event                                                                                                      |
| Credit Note               | Governance concept for approved post-invoice reduction of financial obligation                                                                      |
| Debit Note                | Governance concept for approved post-invoice increase of financial obligation                                                                       |
| Financial Hold            | Workflow restriction that does not change ledger balance                                                                                            |
| Collection Case           | Follow-up governance for outstanding balances                                                                                                       |
| Write-Off                 | Finance-approved decision to stop active collection of an outstanding balance                                                                       |
| Bad Debt                  | Finance classification of unresolved or uncollectible outstanding balance                                                                           |
| Financial Period          | Governed financial time boundary used for period lock and reporting integrity                                                                       |
| Settlement                | Finance-level confirmation of funds beyond operational payment completion                                                                           |
| Reconciliation            | Finance validation that payment, receipt, cashier, and financial records agree                                                                      |

## 4. Domain Scope

### In Scope

| Area                                     | Included |
| ---------------------------------------- | -------- |
| Billing Service Catalog                  | Yes      |
| Charge Sheet and Patient Charge          | Yes      |
| Patient Financial Account and Ledger     | Yes      |
| Invoice                                  | Yes      |
| Payment, Payment Allocation, and Advance | Yes      |
| Receipt                                  | Yes      |
| Refund                                   | Yes      |
| Adjustment and Reversal                  | Yes      |
| Credit Note and Debit Note governance    | Yes      |
| Financial Holds                          | Yes      |
| Collections                              | Yes      |
| Write-Off and Bad Debt                   | Yes      |
| Closing, Settlement, and Reconciliation  | Yes      |
| Financial Period Lock                    | Yes      |
| Approval Governance                      | Yes      |
| Audit and Traceability                   | Yes      |

### Out of Scope

| Area                                    | Excluded |
| --------------------------------------- | -------- |
| Database design                         | Yes      |
| API design                              | Yes      |
| Frontend or backend architecture        | Yes      |
| Implementation services or repositories | Yes      |
| Payment gateway implementation          | Yes      |
| Insurance claim engine implementation   | Yes      |
| Tax engine implementation               | Yes      |
| Corporate billing implementation detail | Yes      |

### Future Scope

| Future Area        | Domain Extension Direction                                       |
| ------------------ | ---------------------------------------------------------------- |
| Insurance          | Payer responsibility and claims layered on invoice/payment model |
| Corporate Billing  | Employer/corporate payer responsibility and consolidated billing |
| Government Schemes | Scheme-specific eligibility and payer allocation                 |
| Pharmacy           | Medicine sale charges using Charge Sheet model                   |
| IPD                | Daily, package, room, nursing, procedure, and consumable charges |
| Radiology          | Imaging order charge sheets and results-linked charges           |
| Telemedicine       | Remote consultation charge sources                               |

## 5. Context Map

The final context map uses one primary financial bounded context with explicit internal subdomains.

| Context / Domain        | Type                          | Relationship                                                                                      |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------- |
| BPFA Financial Core     | Primary Financial Context     | Owns PFA, ledger, charge posting, invoice, payment, receipt, correction, and governance semantics |
| Charge Management       | Internal Subdomain            | Creates and verifies Charge Sheets and Patient Charges before posting                             |
| Billing Service Catalog | Internal Subdomain            | Provides pricing authority and historical service versioning                                      |
| Invoice Management      | Internal Subdomain            | Generates and governs invoices from posted charges                                                |
| Payment and Receipt     | Internal Subdomain            | Handles payment completion, allocation, advance, refund, settlement, and receipt proof            |
| Financial Governance    | Internal Subdomain            | Governs holds, approvals, closing, reconciliation, period lock, write-off, and bad debt           |
| Collections             | Internal Subdomain            | Governs outstanding follow-up and collection outcomes                                             |
| Patient Management      | Supporting Domain             | Provides patient identity and demographics                                                        |
| Appointment / OPD       | Supporting Domain             | Creates consultation/registration charge sources                                                  |
| Laboratory              | Supporting Domain             | Creates lab investigation charge sources                                                          |
| Pharmacy                | Future Supporting Domain      | Creates medicine sale charge sources                                                              |
| IPD                     | Future Supporting Domain      | Creates inpatient charge sources                                                                  |
| Finance / ERP           | External Dependency Candidate | May consume reconciliation and period-level financial outputs later                               |

## 6. Final Bounded Contexts

### BPFA Financial Core

| Attribute          | Definition                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| Purpose            | Govern patient financial truth and revenue-cycle behavior                                            |
| Responsibilities   | Maintain PFA source-of-truth model, ledger integrity, invoice/payment/receipt/correction governance  |
| Business Ownership | Billing Department and Finance Department                                                            |
| Boundary           | Starts when a department creates financial charge evidence and ends at audit-ready financial history |
| Inputs             | Verified charges, catalog versions, payment events, governance decisions                             |
| Outputs            | Ledger history, invoices, receipts, balances, governance outcomes                                    |
| Dependencies       | Patient, department charge sources, Billing Service Catalog                                          |

### Charge Management

| Attribute          | Definition                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------- |
| Purpose            | Capture department-originated billable events                                             |
| Responsibilities   | Charge Sheet creation, Patient Charge creation, verification, cancellation before posting |
| Business Ownership | Source Departments and department verification owners                                     |
| Boundary           | Department financial evidence before PFA posting                                          |
| Inputs             | Completed billable service event, catalog service version                                 |
| Outputs            | Verified Charges eligible for posting                                                     |
| Dependencies       | Billing Service Catalog, Patient identity                                                 |

### Billing Service Catalog

| Attribute          | Definition                                                          |
| ------------------ | ------------------------------------------------------------------- |
| Purpose            | Own pricing, service versions, effective dates, and approval status |
| Responsibilities   | Provide authorized pricing source and historical service snapshots  |
| Business Ownership | Hospital Administration                                             |
| Boundary           | Billable service definition and pricing governance                  |
| Inputs             | Administrative pricing decisions                                    |
| Outputs            | Approved service versions usable for charges                        |
| Dependencies       | Hospital policy, tax and discount policy references                 |

### Invoice Management

| Attribute          | Definition                                                                        |
| ------------------ | --------------------------------------------------------------------------------- |
| Purpose            | Convert posted charges into formal payment demand                                 |
| Responsibilities   | Invoice creation, finalization, split, merge, cancellation, reopening prohibition |
| Business Ownership | Billing Department                                                                |
| Boundary           | Posted charges to invoice lifecycle                                               |
| Inputs             | Posted charges from PFA                                                           |
| Outputs            | Draft, pending, paid, cancelled, refunded, or correction-governed invoices        |
| Dependencies       | PFA, Patient Charges, Payment and Receipt                                         |

### Payment and Receipt

| Attribute          | Definition                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| Purpose            | Govern money collection, allocation, proof, settlement, and refund                              |
| Responsibilities   | Payment completion, partial/multiple payments, advance, allocation, receipt, refund, settlement |
| Business Ownership | Billing Department with Finance oversight                                                       |
| Boundary           | Invoice payment and proof-of-payment behavior                                                   |
| Inputs             | Invoice, payment method, payer action, advance credit                                           |
| Outputs            | Completed payments, allocations, receipts, refunds, settlement status                           |
| Dependencies       | Invoice, PFA, Financial Governance                                                              |

### Financial Governance

| Attribute          | Definition                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| Purpose            | Govern financial controls and risk-sensitive decisions                                              |
| Responsibilities   | Holds, approvals, write-offs, bad debt, daily closing, cashier closing, reconciliation, period lock |
| Business Ownership | Finance Department                                                                                  |
| Boundary           | Financial control and governance events                                                             |
| Inputs             | Financial events requiring control or review                                                        |
| Outputs            | Approved/rejected governance decisions, reconciliation outcomes, period status                      |
| Dependencies       | PFA, Payment, Invoice, Collections                                                                  |

### Collections

| Attribute          | Definition                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| Purpose            | Manage outstanding follow-up without mutating ledger balance                                      |
| Responsibilities   | Collection eligibility, collection status, holds, completion, escalation to write-off or bad debt |
| Business Ownership | Billing Department and Finance Department                                                         |
| Boundary           | Outstanding balance follow-up                                                                     |
| Inputs             | Outstanding invoice balance                                                                       |
| Outputs            | Collection actions, holds, payment resolution, write-off/bad debt recommendation                  |
| Dependencies       | PFA, Invoice, Financial Governance                                                                |

## 7. Aggregate Design

### Patient Financial Account Aggregate

| Attribute            | Definition                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| Business Purpose     | Maintain authoritative patient financial history                                                     |
| Aggregate Root       | Patient Financial Account                                                                            |
| Responsibilities     | Ledger history, balance visibility, outstanding, advance, refund, adjustment, hold awareness         |
| Consistency Boundary | Ledger integrity and derived balance must remain consistent                                          |
| Lifecycle Ownership  | Billing and Finance                                                                                  |
| Business Invariants  | Ledger entries are traceable; balance is ledger-derived; holds do not mutate balance; no hard delete |
| Relationships        | Receives Posted Charges; informs Invoice, Payment Allocation, Collections, Governance                |

### Charge Sheet Aggregate

| Attribute            | Definition                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| Business Purpose     | Group department-originated billable charges                                                             |
| Aggregate Root       | Charge Sheet                                                                                             |
| Responsibilities     | Own one or more Patient Charges, source ownership, submission, verification, cancellation before posting |
| Consistency Boundary | Every Patient Charge belongs to exactly one Charge Sheet                                                 |
| Lifecycle Ownership  | Source Department and verifier                                                                           |
| Business Invariants  | Charge Sheet cannot be invoice; empty Charge Sheet cannot be submitted; verifier must be authorized      |
| Relationships        | Uses Billing Service Catalog; produces Verified Charges for posting                                      |

### Patient Charge Aggregate

| Attribute            | Definition                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| Business Purpose     | Represent one billable patient event                                                                           |
| Aggregate Root       | Patient Charge                                                                                                 |
| Responsibilities     | Charge lifecycle, catalog trace, verification state, posting eligibility, invoicing coverage, correction state |
| Consistency Boundary | Charge amount, status, source, catalog snapshot, and invoice coverage must remain coherent                     |
| Lifecycle Ownership  | Source Department before posting; Billing after posting                                                        |
| Business Invariants  | Must belong to Charge Sheet; must use catalog pricing or authorized custom charge; only Verified can be Posted |
| Relationships        | Belongs to Charge Sheet; posts to PFA; may be covered by Invoice                                               |

### Billing Service Catalog Aggregate

| Attribute            | Definition                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| Business Purpose     | Govern billable services and pricing                                                                      |
| Aggregate Root       | Billing Service Catalog                                                                                   |
| Responsibilities     | Service definitions, service versions, effective dates, approval status, activation, deactivation         |
| Consistency Boundary | Only approved active service versions are available for new charges                                       |
| Lifecycle Ownership  | Hospital Administrator                                                                                    |
| Business Invariants  | Historical service versions cannot mutate historical charges; no hard delete of financially used services |
| Relationships        | Provides service snapshots to Patient Charges and Invoice Items                                           |

### Invoice Aggregate

| Attribute            | Definition                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Business Purpose     | Formal payment demand generated by Billing                                                                                   |
| Aggregate Root       | Invoice                                                                                                                      |
| Responsibilities     | Invoice lifecycle, posted charge coverage, finalization, cancellation, paid/refund state, reopening prohibition              |
| Consistency Boundary | Invoice totals, status, charge coverage, and payment eligibility must remain coherent                                        |
| Lifecycle Ownership  | Billing Department                                                                                                           |
| Business Invariants  | Only Posted Charges can be invoiced; finalized invoice cannot be reopened for mutation; departments cannot generate invoices |
| Relationships        | References posted charges; receives payment allocations; produces receipt eligibility after payment                          |

### Payment Aggregate

| Attribute            | Definition                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Business Purpose     | Represent money received or attempted against invoice or advance                                                         |
| Aggregate Root       | Payment                                                                                                                  |
| Responsibilities     | Payment status, amount, method, completion, void/failure, allocation, refund relationship                                |
| Consistency Boundary | Completed amount, available allocation amount, refund state, and status must remain coherent                             |
| Lifecycle Ownership  | Billing Department with Finance oversight                                                                                |
| Business Invariants  | Failed payments do not affect balance; allocation cannot exceed available amount; payments target invoice unless advance |
| Relationships        | Allocates to Invoice; issues Receipt when completed; updates PFA ledger through allocation                               |

### Receipt Aggregate

| Attribute            | Definition                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------- |
| Business Purpose     | Immutable proof of successful payment                                                     |
| Aggregate Root       | Receipt                                                                                   |
| Responsibilities     | Proof of payment, reissue copy governance, payment traceability                           |
| Consistency Boundary | Receipt must trace to completed payment                                                   |
| Lifecycle Ownership  | Billing Department                                                                        |
| Business Invariants  | No receipt for pending, failed, or void payment; receipt cannot be edited or hard deleted |
| Relationships        | References Payment and Invoice or approved advance                                        |

### Refund Aggregate

| Attribute            | Definition                                                                        |
| -------------------- | --------------------------------------------------------------------------------- |
| Business Purpose     | Govern money returned to patient or payer                                         |
| Aggregate Root       | Refund                                                                            |
| Responsibilities     | Refund eligibility, approval, amount, completion, ledger effect                   |
| Consistency Boundary | Refund amount cannot exceed refundable amount                                     |
| Lifecycle Ownership  | Billing and Finance                                                               |
| Business Invariants  | Refund requires completed payment or available advance; receipt remains immutable |
| Relationships        | References Payment, Invoice, PFA, and approval decision                           |

### Financial Correction Aggregate

| Attribute            | Definition                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Business Purpose     | Govern adjustment, reversal, credit note, and debit note decisions                       |
| Aggregate Root       | Financial Correction                                                                     |
| Responsibilities     | Correction type, reason, approval, ledger effect, source event trace                     |
| Consistency Boundary | Original financial event remains immutable while correction creates new financial effect |
| Lifecycle Ownership  | Billing and Finance                                                                      |
| Business Invariants  | Correction must reference original event; correction cannot erase history                |
| Relationships        | May affect Charge, Invoice, PFA, Payment, Refund                                         |

### Financial Governance Aggregate

| Attribute            | Definition                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| Business Purpose     | Govern high-risk financial control decisions                                                                |
| Aggregate Root       | Financial Governance Case                                                                                   |
| Responsibilities     | Approval matrix, holds, write-off, bad debt, closing, reconciliation, period lock                           |
| Consistency Boundary | Governance decision must be traceable, approved where required, and non-destructive                         |
| Lifecycle Ownership  | Finance Department                                                                                          |
| Business Invariants  | Holds do not change ledger balance; closed periods cannot be directly modified; write-offs require approval |
| Relationships        | Governs PFA, Invoice, Payment, Collections, Corrections                                                     |

### Collection Case Aggregate

| Attribute            | Definition                                                                     |
| -------------------- | ------------------------------------------------------------------------------ |
| Business Purpose     | Govern follow-up on outstanding balances                                       |
| Aggregate Root       | Collection Case                                                                |
| Responsibilities     | Eligibility, collection status, collection hold, completion, escalation        |
| Consistency Boundary | Collection status must not directly mutate ledger balance                      |
| Lifecycle Ownership  | Billing and Finance                                                            |
| Business Invariants  | Collection requires outstanding balance; collection hold pauses follow-up only |
| Relationships        | References Invoice, PFA, Holds, Write-Off/Bad Debt governance                  |

## 8. Entity Design

| Entity                   | Purpose                                     | Identity                        | Business Meaning                                                         | Aggregate Ownership                     | Lifecycle                               | Responsibilities               |
| ------------------------ | ------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------ | --------------------------------------- | --------------------------------------- | ------------------------------ |
| Ledger Entry             | Record one financial movement               | Unique financial event identity | Debit, credit, payment, refund, adjustment, reversal, write-off evidence | Patient Financial Account               | Created, retained                       | Preserve financial history     |
| Patient Charge           | Represent billable patient event            | Charge identity                 | Individual financial obligation                                          | Charge Sheet / Patient Charge Aggregate | Draft through terminal states           | Track charge state and source  |
| Charge Verification      | Record verification decision                | Verification decision identity  | Department approval evidence                                             | Charge Sheet                            | Created, retained                       | Verify/reject charges          |
| Service Version          | Represent historical catalog version        | Service version identity        | Price and policy source                                                  | Billing Service Catalog                 | Draft through superseded                | Preserve historical pricing    |
| Invoice Line             | Represent invoice coverage of posted charge | Invoice line identity           | Invoiced portion of charge                                               | Invoice                                 | Draft through immutable invoice history | Preserve invoice detail        |
| Payment Allocation       | Apply payment/advance to invoice            | Allocation identity             | Credit application evidence                                              | Payment                                 | Created, retained                       | Prevent over-allocation        |
| Settlement Record        | Record finance settlement state             | Settlement identity             | Completion vs settlement evidence                                        | Payment / Financial Governance          | Open through reconciled                 | Support reconciliation         |
| Receipt Copy Record      | Track reissued receipt copy                 | Copy identity                   | Non-financial copy evidence                                              | Receipt                                 | Created, retained                       | Preserve reissue audit         |
| Approval Record          | Capture governance decision                 | Approval identity               | Approve/reject high-risk action                                          | Financial Governance Case               | Requested through decided               | Preserve approval evidence     |
| Financial Hold           | Pause workflow without balance mutation     | Hold identity                   | Compliance/dispute/insurance/admin/collection hold                       | Financial Governance Case               | Active through released                 | Govern holds                   |
| Closing Record           | Capture shift/day close                     | Closing identity                | Cashier or daily close evidence                                          | Financial Governance Case               | Open through closed                     | Support reconciliation         |
| Reconciliation Exception | Track unreconciled item                     | Exception identity              | Discrepancy evidence                                                     | Financial Governance Case               | Open through resolved                   | Preserve discrepancy lifecycle |
| Collection Action        | Record collection follow-up                 | Action identity                 | Outreach/follow-up evidence                                              | Collection Case                         | Created, retained                       | Track collection history       |

## 9. Value Object Design

| Value Object               | Why Immutable                                                                   |
| -------------------------- | ------------------------------------------------------------------------------- |
| Money                      | Amount and currency must remain consistent and auditable                        |
| Quantity                   | Charge quantity must be explicit and stable                                     |
| Service Snapshot           | Historical service name, code, version, price, and policy context cannot change |
| Effective Date Range       | Service version validity must be stable                                         |
| Invoice Number             | Formal invoice identifier must not change after issue                           |
| Receipt Number             | Proof-of-payment identifier must remain immutable                               |
| Payment Method             | Business payment method must be explicit                                        |
| Ledger Impact              | Debit/credit/refund/adjustment effect must be auditable                         |
| Approval Decision          | Approval result must remain evidence                                            |
| Verification Decision      | Department verification outcome must remain evidence                            |
| Financial Period Reference | Period meaning must not drift                                                   |
| Reason                     | Reason for cancellation/refund/adjustment/write-off must be preserved           |
| Aging Bucket               | Collection category should be deterministic                                     |
| Balance Snapshot           | Point-in-time financial view should remain evidence                             |
| Risk Level                 | Governance risk classification must be explicit                                 |
| Hold Type                  | Hold semantics must be clear and stable                                         |

## 10. Domain Services

| Domain Service                     | Responsibility                                                                         |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| Charge Posting Service             | Coordinates posting of Verified Charges into PFA when behavior spans Charge and PFA    |
| Invoice Generation Service         | Coordinates conversion of Posted Charges into Invoice                                  |
| Payment Allocation Service         | Coordinates allocation of completed payments and advance credits to invoices           |
| Ledger Balance Service             | Determines ledger-derived balance and outstanding views                                |
| Refund Governance Service          | Coordinates refund eligibility, approval, and ledger impact                            |
| Financial Correction Service       | Coordinates adjustments, reversals, Credit Note, and Debit Note governance             |
| Financial Hold Service             | Places and releases holds without changing ledger balance                              |
| Closing and Reconciliation Service | Coordinates shift closing, daily closing, settlement, and unreconciled item governance |
| Period Lock Service                | Governs closed period behavior and allowed correction paths                            |
| Collections Eligibility Service    | Determines whether outstanding balance enters collection follow-up                     |

Domain services are domain-level business coordination concepts only. They are not application services and do not describe implementation.

## 11. Domain Events

| Domain Event            | Business Meaning                    | Trigger                          | Producer                  | Consumer                 | Business Impact                   |
| ----------------------- | ----------------------------------- | -------------------------------- | ------------------------- | ------------------------ | --------------------------------- |
| Charge Sheet Created    | Department initiated charge source  | Charge Sheet creation            | Charge Sheet              | Audit, Charge Management | Establishes source evidence       |
| Patient Charge Created  | Billable patient event recorded     | Patient Charge creation          | Charge Sheet              | Verification, Audit      | Starts charge lifecycle           |
| Charge Verified         | Department approved charge          | Verification decision            | Charge Sheet              | Billing, PFA             | Enables posting                   |
| Charge Posted To PFA    | Verified charge posted              | Posting action                   | PFA / Charge Posting      | Invoice, Audit           | Creates ledger debit              |
| Invoice Generated       | Posted charges converted to invoice | Invoice creation                 | Invoice                   | Payment, Audit           | Creates payment demand            |
| Invoice Finalized       | Invoice becomes payable             | Billing finalization             | Invoice                   | Payment, Collections     | Enables collection/payment        |
| Payment Completed       | Payment succeeds                    | Completed payment                | Payment                   | Receipt, Allocation, PFA | Enables receipt/allocation        |
| Payment Allocated       | Payment applied to invoice          | Allocation decision              | Payment                   | Invoice, PFA             | Reduces outstanding               |
| Receipt Issued          | Proof of payment created            | Completed payment receipt action | Receipt                   | Patient, Audit           | Establishes proof                 |
| Refund Approved         | Refund authorized                   | Approval decision                | Refund                    | Payment, PFA             | Enables money return              |
| Adjustment Applied      | Financial correction applied        | Approved adjustment              | Financial Correction      | PFA, Audit               | Corrects ledger without mutation  |
| Financial Hold Placed   | Workflow hold applied               | Hold decision                    | Financial Governance Case | Billing, Collections     | Pauses workflow                   |
| Collection Started      | Outstanding enters follow-up        | Eligibility decision             | Collection Case           | Billing, Finance         | Starts collections                |
| Daily Closing Completed | Business day closed                 | Closing decision                 | Financial Governance Case | Finance, Audit           | Supports reconciliation           |
| Financial Period Locked | Period locked                       | Finance decision                 | Financial Governance Case | All financial workflows  | Blocks direct historical mutation |

## 12. Business Policies

| Policy / Specification            | Purpose                                                 |
| --------------------------------- | ------------------------------------------------------- |
| Charge Eligibility Policy         | Determines whether service event can create charge      |
| Charge Verification Policy        | Determines allowed verifier and verification conditions |
| Posting Eligibility Specification | Ensures only Verified Charges post to PFA               |
| Invoice Eligibility Specification | Ensures only Posted Charges are invoiced                |
| Payment Eligibility Specification | Ensures invoice accepts payment                         |
| Allocation Policy                 | Prevents over-allocation and cross-patient allocation   |
| Receipt Issuance Policy           | Ensures receipt only follows completed payment          |
| Refund Eligibility Policy         | Ensures refund source and amount are valid              |
| Adjustment Policy                 | Ensures corrections do not mutate originals             |
| Approval Matrix Policy            | Determines role/risk/threshold approval requirement     |
| Financial Hold Policy             | Defines hold placement/release conditions               |
| Period Lock Policy                | Protects closed financial periods                       |
| Collection Eligibility Policy     | Determines outstanding follow-up eligibility            |
| Write-Off Policy                  | Determines Finance-approved write-off conditions        |
| Bad Debt Policy                   | Determines bad debt classification conditions           |
| Reconciliation Policy             | Governs closing and unreconciled payment handling       |

## 13. Business Invariants

### Aggregate Invariants

| Aggregate                 | Invariants                                                                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Patient Financial Account | Ledger entries are immutable; balance is derived; holds do not mutate balance; financial history is retained                 |
| Charge Sheet              | Contains one or more Patient Charges; cannot act as invoice; verifier must be authorized                                     |
| Patient Charge            | Belongs to exactly one Charge Sheet; uses catalog pricing unless authorized custom charge; only Verified can be Posted       |
| Billing Service Catalog   | Historical service versions remain reproducible; approved active versions only can price new charges                         |
| Invoice                   | Only Posted Charges are invoiceable; finalized invoices cannot be reopened for mutation; departments never generate invoices |
| Payment                   | Payments target invoices unless advance; allocation cannot exceed available amount; failed payment does not affect balance   |
| Receipt                   | Requires completed payment; cannot be edited or hard deleted                                                                 |
| Refund                    | Cannot exceed refundable amount; requires completed payment or available advance                                             |
| Financial Correction      | Must reference original event; original event is not mutated                                                                 |
| Financial Governance Case | Governance decisions are traceable; period lock prevents direct historical mutation                                          |
| Collection Case           | Requires outstanding balance; collection actions do not directly alter ledger balance                                        |

### Cross-Domain Invariants

| Invariant                          | Domain Meaning                                  |
| ---------------------------------- | ----------------------------------------------- |
| PFA remains source of truth        | No downstream model can bypass PFA ledger       |
| Billing owns invoices              | Departments cannot generate invoices            |
| Payment follows invoice            | Payment cannot settle raw Charge Sheet          |
| Receipt follows successful payment | Receipt cannot exist without payment completion |
| Financial records are immutable    | Corrections create new financial events         |
| No hard delete                     | Financial evidence remains visible              |

## 14. Aggregate Lifecycle

| Aggregate                 | Lifecycle Summary                                                                                     | Terminal States                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Charge Sheet              | Draft, Submitted, Verified, Cancelled                                                                 | Verified, Cancelled                 |
| Patient Charge            | Draft, Submitted, Verified, Posted, Partially Invoiced, Fully Invoiced, Cancelled, Adjusted, Reversed | Fully Invoiced, Cancelled, Reversed |
| Billing Service Catalog   | Draft, Submitted for Approval, Approved, Active, Inactive, Superseded                                 | Inactive, Superseded                |
| Invoice                   | Draft, Pending, Partially Paid, Paid, Cancelled, Partially Refunded, Refunded                         | Paid, Cancelled, Refunded           |
| Payment                   | Pending, Completed, Failed, Void, Partially Refunded, Refunded                                        | Completed, Failed, Void, Refunded   |
| Receipt                   | Issued, Copy Reissued                                                                                 | Issued                              |
| Refund                    | Requested, Approved, Completed, Rejected                                                              | Completed, Rejected                 |
| Financial Correction      | Requested, Approved, Applied, Rejected                                                                | Applied, Rejected                   |
| Financial Governance Case | Open, Approved, Resolved, Rejected                                                                    | Resolved, Rejected                  |
| Collection Case           | Eligible, Active, On Hold, Completed, Written Off, Bad Debt                                           | Completed, Written Off, Bad Debt    |
| Financial Period          | Open, Closing, Closed, Locked                                                                         | Locked                              |

## 15. Consistency Boundaries

### Strong Consistency

| Boundary                                   | Reason                                           |
| ------------------------------------------ | ------------------------------------------------ |
| Charge verification to posting eligibility | Unverified charges cannot post                   |
| Charge posting to PFA ledger               | Ledger must not miss posted charge               |
| Invoice finalization                       | Totals, status, and charge coverage must align   |
| Payment completion and allocation          | Available payment and invoice balance must align |
| Receipt issuance                           | Receipt requires completed payment               |
| Refund application                         | Refund must not exceed refundable amount         |
| Period lock                                | Closed period correction rules must hold         |

### Eventual Consistency

| Boundary                       | Reason                                                     |
| ------------------------------ | ---------------------------------------------------------- |
| Operational dashboards         | May lag authoritative financial records                    |
| Reports                        | May refresh after source ledger updates                    |
| Notifications                  | Delivery may lag domain event                              |
| Collection reminders           | Follow-up can occur after outstanding state is established |
| External settlement visibility | Bank or gateway settlement may lag payment completion      |

### Cross-Aggregate Consistency

Cross-aggregate consistency should be governed by domain services and domain events where strong aggregate ownership would create oversized aggregates.

## 16. Aggregate Relationships

| Relationship                                                               | Principle                                           |
| -------------------------------------------------------------------------- | --------------------------------------------------- |
| Charge Sheet owns Patient Charges before posting                           | Department source accountability                    |
| Patient Charge references Billing Service Catalog snapshot                 | Historical pricing reproducibility                  |
| Posted Charge contributes to PFA                                           | PFA source-of-truth model                           |
| Invoice references Posted Charges                                          | Billing converts posted charges into payment demand |
| Payment references Invoice                                                 | Payment is against invoice                          |
| Payment Allocation links Payment/Advance to Invoice                        | Settlement of outstanding balance                   |
| Receipt references Payment                                                 | Receipt follows completed payment                   |
| Refund references Payment and PFA                                          | Refund returns collected value                      |
| Financial Correction references original financial event                   | Correction without mutation                         |
| Financial Governance Case governs holds, closing, period locks, write-offs | Finance control                                     |
| Collection Case references outstanding Invoice/PFA balance                 | Collection does not mutate ledger directly          |

## 17. Domain Responsibilities

| Responsibility Area       | Owner                              | Domain Responsibility                                                               |
| ------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| Billing                   | Billing Department                 | Invoice creation, payment collection, receipt issuance, operational billing actions |
| Finance                   | Finance Department                 | Reconciliation, write-off, bad debt, period lock, settlement, governance controls   |
| Departments               | Clinical / Operational Departments | Charge Sheet creation and charge verification                                       |
| Patient Financial Account | Billing + Finance                  | Authoritative ledger and patient financial history                                  |
| Ledger                    | PFA                                | Debit, credit, advance, refund, adjustment, balance, financial history              |
| Collections               | Billing + Finance                  | Outstanding follow-up and collection governance                                     |
| Settlement                | Finance                            | Confirm funds and reconcile financial records                                       |
| Governance                | Finance                            | Approval matrix, holds, closings, period lock, corrections oversight                |

## 18. Traceability Matrix

| Domain Concept            | BPFA Mapping                             | FBR Mapping                     | Planning Baseline Mapping           |
| ------------------------- | ---------------------------------------- | ------------------------------- | ----------------------------------- |
| Patient Financial Account | ADR-BPFA-001, ADR-BPFA-012               | FBR-PFA-001 through FBR-PFA-003 | Patient Financial Account Aggregate |
| Patient Financial Ledger  | Patient Financial Ledger principle       | FBR-PFA-001, FBR-PFA-002        | Ledger integrity invariant          |
| Charge Sheet              | ADR-BPFA-002, ADR-BPFA-011               | FBR-CS-001 through FBR-CS-003   | Charge Sheet Aggregate              |
| Patient Charge            | Billable unit, Charge Sheet relationship | FBR-CHG-001 through FBR-CHG-007 | Patient Charge Aggregate            |
| Billing Service Catalog   | ADR-BPFA-003, ADR-BPFA-013               | FBR-CHG-002, catalog rules      | Billing Service Catalog Aggregate   |
| Invoice                   | ADR-BPFA-005                             | FBR-INV-001 through FBR-INV-007 | Invoice Aggregate                   |
| Payment                   | ADR-BPFA-006                             | FBR-PAY-001 through FBR-PAY-006 | Payment Aggregate                   |
| Payment Allocation        | Payment against invoice, PFA ledger      | FBR-PAY-005                     | Payment Allocation Service / Entity |
| Receipt                   | ADR-BPFA-007                             | FBR-RCT-001, FBR-RCT-002        | Receipt Aggregate                   |
| Refund                    | Patient Financial Ledger refund          | FBR-RFD-001                     | Refund Aggregate                    |
| Adjustment / Reversal     | ADR-BPFA-008                             | FBR-ADJ-001, FBR-CHG-007        | Financial Correction Aggregate      |
| Credit Note / Debit Note  | Correction governance                    | FBR-GOV-001, FBR-GOV-002        | Financial Correction Aggregate      |
| Financial Hold            | Holds do not mutate ledger               | FBR-GOV-005                     | Financial Governance Aggregate      |
| Collections               | Outstanding follow-up                    | FBR-GOV-011                     | Collection Case Aggregate           |
| Write-Off / Bad Debt      | Finance governance                       | FBR-GOV-003, FBR-GOV-004        | Financial Governance Aggregate      |
| Closing / Reconciliation  | Finance responsibility                   | FBR-GOV-006 through FBR-GOV-008 | Financial Governance Aggregate      |
| Financial Period Lock     | Immutable period control                 | FBR-GOV-009                     | Financial Governance Aggregate      |

## 19. Architecture Decisions

| Decision ID | Decision                                                                             | Rationale                                                                                  |
| ----------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| DM-ADR-001  | Use one primary BPFA Financial Core bounded context with internal subdomains         | Preserves strong financial consistency and prevents premature context fragmentation        |
| DM-ADR-002  | Treat Patient Financial Account as aggregate root for ledger history                 | Preserves BPFA source-of-truth principle                                                   |
| DM-ADR-003  | Model Charge Sheet separately from Invoice                                           | Preserves department non-invoice rule                                                      |
| DM-ADR-004  | Model Payment Allocation as distinct business concept                                | Prevents allocation ambiguity and over-allocation                                          |
| DM-ADR-005  | Model Financial Correction separately from original financial events                 | Preserves immutability while allowing correction                                           |
| DM-ADR-006  | Treat Financial Governance Case as aggregate candidate                               | Prevents under-modeling holds, closings, write-offs, bad debt, approvals, and period locks |
| DM-ADR-007  | Keep Receipt immutable and payment-dependent                                         | Preserves proof-of-payment integrity                                                       |
| DM-ADR-008  | Keep Collections separate from ledger mutation                                       | Preserves outstanding balance integrity                                                    |
| DM-ADR-009  | Use value objects for money, snapshots, decisions, reasons, periods, and identifiers | Preserves immutability and business clarity                                                |
| DM-ADR-010  | Use domain services for cross-aggregate coordination                                 | Avoids oversized aggregates while preserving business rules                                |

## 20. Open Questions

The following questions are intentionally deferred to later architecture phases and do not block DM-1 draft review:

| Open Question                                                       | Deferred Phase                   |
| ------------------------------------------------------------------- | -------------------------------- |
| Exact numeric thresholds for approval matrix                        | Financial Governance Design      |
| Whether Credit Note and Debit Note become formal separate documents | Financial Document Design        |
| Insurance payer responsibility model                                | Insurance Billing Architecture   |
| Corporate payer responsibility model                                | Corporate Billing Architecture   |
| Government scheme eligibility and settlement                        | Scheme Billing Architecture      |
| External payment gateway settlement semantics                       | Payment Integration Architecture |
| External ERP/accounting integration                                 | Finance Integration Architecture |
| Patient portal billing self-service behavior                        | Patient Portal Architecture      |
| Detailed report definitions                                         | Reporting Architecture           |
| Exact test cases and acceptance criteria                            | QA Strategy                      |

## Final Domain Architecture Position

DM-1 v1.1 is a frozen architecture domain model derived from BPFA v1.2, FBR-1 v1.2, and Financial Domain Model Planning Baseline v1.1.

Status: ARCHITECTURE FROZEN.

This document is the official Enterprise Financial Domain Baseline for the Billing & Patient Financial Account domain. It does not approve implementation.
