# Financial Business Rules (FBR-1)

## 1. Document Metadata

| Attribute             | Value                               |
| --------------------- | ----------------------------------- |
| Project               | Hospital Management System          |
| Module                | Billing & Patient Financial Account |
| Document              | Financial Business Rules            |
| Version               | FBR-1 v1.2                          |
| Date                  | 2026-07-24                          |
| Source of Truth       | BPFA Business Architecture v1.2     |
| BPFA Baseline ID      | BPFA-BASELINE-001                   |
| Architecture Status   | Frozen                              |
| Document Status       | ARCHITECTURE FROZEN                 |
| Document State        | Baseline                            |
| Review Status         | Completed                           |
| Architecture Decision | Approved                            |
| Implementation Status | NOT APPROVED                        |
| Next Phase            | Financial Domain Model (DM-1)       |

### Version History

| Version    |       Date | Description                                                                   | Status                       |
| ---------- | ---------: | ----------------------------------------------------------------------------- | ---------------------------- |
| FBR-1 v1.0 | 2026-07-24 | Initial Financial Business Rules baseline draft                               | Reviewed                     |
| FBR-1 v1.1 | 2026-07-24 | Implemented Architecture Review Report findings AR-FBR-001 through AR-FBR-012 | Architecture Review Revision |
| FBR-1 v1.2 | 2026-07-24 | Architecture Freeze completed following successful Final Architecture Review  | ARCHITECTURE FROZEN          |

### Review Reference

| Review Artifact            | Status      |
| -------------------------- | ----------- |
| Architecture Review Report | Implemented |

## 2. Purpose

This document defines how the Billing & Patient Financial Account module behaves from a business perspective. It translates the frozen BPFA v1.2 Business Architecture into clear, atomic, auditable, and testable business rules.

This document does not define database design, APIs, frontend screens, backend services, source code, payment gateway behavior, insurance adjudication, tax engine implementation, or implementation details.

## 3. Scope

In scope:

| Area                                                                                    | Included |
| --------------------------------------------------------------------------------------- | -------- |
| Charge creation, verification, posting, cancellation, adjustment, and reversal          | Yes      |
| Charge Sheet rules                                                                      | Yes      |
| Patient Financial Account ledger rules                                                  | Yes      |
| Invoice creation, finalization, cancellation, partial invoicing, merge, and split rules | Yes      |
| Payment, partial payment, multiple payment, and advance payment rules                   | Yes      |
| Outstanding and balance rules                                                           | Yes      |
| Receipt rules                                                                           | Yes      |
| Discount, refund, adjustment, and cancellation business rules                           | Yes      |
| Business validation, exception, audit, and security rules                               | Yes      |

Out of scope:

| Area                             | Excluded |
| -------------------------------- | -------- |
| Database schema                  | Yes      |
| Prisma models                    | Yes      |
| REST or GraphQL APIs             | Yes      |
| Frontend or UI                   | Yes      |
| Backend implementation           | Yes      |
| Payment gateway integration      | Yes      |
| Insurance engine implementation  | Yes      |
| Corporate billing implementation | Yes      |
| Tax engine implementation        | Yes      |

## 4. Business Rule Philosophy

Financial business rules must protect the hospital, the patient, and the audit record. Each rule exists to preserve financial integrity, prevent unauthorized financial behavior, and ensure that all charge, invoice, payment, receipt, refund, adjustment, and cancellation events remain traceable.

Rules are written to be:

| Quality                | Meaning                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Atomic                 | One rule controls one business behavior                                                    |
| Auditable              | Every financially meaningful action leaves evidence                                        |
| Testable               | Rule compliance can be verified during QA                                                  |
| Non-ambiguous          | Actors, conditions, outcomes, and exceptions are explicit                                  |
| Healthcare compliant   | Patient and financial data are protected                                                   |
| Financially consistent | Balances and statuses cannot contradict ledger history                                     |
| Future scalable        | Future Pharmacy, IPD, Radiology, Insurance, and Corporate Billing can reuse the rule model |

## 5. Core Financial Principles

| Principle                                    | Business Meaning                                                        | BPFA Alignment                |
| -------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------- |
| Patient Financial Account is source of truth | Patient financial history is governed centrally                         | BPFA v1.2 Architecture Freeze |
| Departments create Charge Sheets only        | Departments do not generate invoices                                    | ADR-BPFA-002                  |
| Verified Charges post to PFA                 | Unverified charges cannot become invoiceable                            | ADR-BPFA-004                  |
| Billing Department generates final invoices  | Billing owns formal patient financial demand                            | ADR-BPFA-005                  |
| Payments are against invoices                | Payments are not posted directly to raw departmental charges            | ADR-BPFA-006                  |
| Receipts follow successful payment           | No receipt exists without successful payment                            | ADR-BPFA-007                  |
| Billing Service Catalog owns pricing         | No hardcoded pricing or department-owned pricing                        | ADR-BPFA-003                  |
| Financial records are immutable              | Corrections use adjustment, reversal, cancellation, or refund workflows | ADR-BPFA-008                  |
| Financial records cannot be hard deleted     | Financial history must never be lost                                    | ADR-BPFA-009                  |
| Historical prices remain unchanged           | Catalog changes do not mutate prior financial records                   | ADR-BPFA-010                  |

## 6. Charge Business Rules

### Purpose

Charge rules govern individual Patient Charges. A Patient Charge represents one billable patient financial event created from a department-owned Charge Sheet and priced from the Billing Service Catalog.

### Business Rules

#### FBR-CHG-001 - Patient Charge Creation

| Field              | Rule                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Rule ID            | FBR-CHG-001                                                                                                                                |
| Rule Name          | Patient Charge Creation                                                                                                                    |
| Purpose            | Ensure every billable patient event has a controlled financial record                                                                      |
| Business Rule      | A Patient Charge may be created only when a clinical or operational service becomes billable and the charge originates from a Charge Sheet |
| Validation         | Patient, hospital, Charge Sheet, charge source, catalog service, quantity, price basis, and charge reason must be known                    |
| Allowed Actors     | Authorized charge creators defined by the Charge Sheet Ownership Matrix                                                                    |
| Restricted Actors  | Billing-only users without charge creation authority, auditors, patients, unauthorized department users                                    |
| Preconditions      | Charge Sheet exists or is being created; selected service exists in Billing Service Catalog; service is eligible for charge generation     |
| Postconditions     | Patient Charge exists in Draft or Submitted state and remains traceable to exactly one Charge Sheet                                        |
| Exceptions         | Emergency charges may be created after service delivery but must still follow verification and posting rules                               |
| Audit Requirement  | Record actor, source module, patient, hospital, catalog service, amount basis, and timestamp                                               |
| Business Rationale | Prevents untraceable or department-independent financial charges                                                                           |
| Future Extension   | Future Radiology, Emergency, and Corporate Billing charge sources may reuse this rule                                                      |

#### FBR-CHG-002 - Charge Pricing Source

| Field              | Rule                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CHG-002                                                                                                                               |
| Rule Name          | Charge Pricing Source                                                                                                                     |
| Purpose            | Prevent hardcoded or unauthorized pricing                                                                                                 |
| Business Rule      | A Patient Charge must derive pricing from an approved Billing Service Catalog version unless it is an explicitly authorized custom charge |
| Validation         | Catalog service must be approved, active, effective for the charge date, and valid for the charge source                                  |
| Allowed Actors     | Authorized department charge creators; Hospital Administrator for catalog governance                                                      |
| Restricted Actors  | Users attempting to manually override catalog pricing without permission                                                                  |
| Preconditions      | Billing Service Catalog contains an eligible service version                                                                              |
| Postconditions     | Charge stores the applicable historical price context as business evidence                                                                |
| Exceptions         | Custom charges require explicit business justification and elevated authorization                                                         |
| Audit Requirement  | Record catalog service, service version, price basis, and override reason where applicable                                                |
| Business Rationale | Ensures pricing consistency and protects historical reproducibility                                                                       |
| Future Extension   | Package pricing and payer-specific pricing may extend this rule without replacing it                                                      |

#### FBR-CHG-003 - Charge Verification

| Field              | Rule                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CHG-003                                                                                                                       |
| Rule Name          | Charge Verification                                                                                                               |
| Purpose            | Ensure departmental accountability before financial posting                                                                       |
| Business Rule      | A Patient Charge must be verified by an authorized departmental verifier before it can be posted to the Patient Financial Account |
| Validation         | Charge must be Submitted; verifier must be authorized for the source department; charge must not be cancelled or reversed         |
| Allowed Actors     | Reception Manager, Lab Supervisor, Pharmacy Manager, Department Head, Nursing Supervisor, or equivalent authorized verifier       |
| Restricted Actors  | Original unauthorized users, patients, auditors, Billing users without department verification authority                          |
| Preconditions      | Charge is Submitted and belongs to a valid Charge Sheet                                                                           |
| Postconditions     | Charge becomes Verified and eligible for posting                                                                                  |
| Exceptions         | Self-verification policy must be decided in future detailed governance if creator and verifier are the same person                |
| Audit Requirement  | Record verifier, timestamp, department, charge details, and verification decision                                                 |
| Business Rationale | Prevents Billing from invoicing unconfirmed departmental charges                                                                  |
| Future Extension   | Dual verification may be added for high-value or controlled services                                                              |

#### FBR-CHG-004 - Charge Posting

| Field              | Rule                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CHG-004                                                                                                    |
| Rule Name          | Charge Posting to Patient Financial Account                                                                    |
| Purpose            | Move verified financial obligation into the patient ledger                                                     |
| Business Rule      | Only Verified Charges may be posted to the Patient Financial Account                                           |
| Validation         | Charge status must be Verified; patient and hospital context must match PFA; charge must not already be posted |
| Allowed Actors     | Billing Department or authorized posting workflow                                                              |
| Restricted Actors  | Unauthorized department users, auditors, patients                                                              |
| Preconditions      | Charge is Verified                                                                                             |
| Postconditions     | Charge becomes Posted and appears as a debit in the Patient Financial Ledger                                   |
| Exceptions         | Posting may be blocked if patient account is restricted by compliance hold                                     |
| Audit Requirement  | Record posting actor or system workflow, timestamp, ledger impact, and charge reference                        |
| Business Rationale | Ensures only validated financial obligations affect patient balance                                            |
| Future Extension   | Automated posting may be allowed after verification for low-risk departments                                   |

#### FBR-CHG-005 - Charge Cancellation

| Field              | Rule                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CHG-005                                                                                               |
| Rule Name          | Charge Cancellation                                                                                       |
| Purpose            | Stop invalid charges before they affect billing                                                           |
| Business Rule      | A charge may be cancelled only before posting or invoicing, unless handled through reversal or adjustment |
| Validation         | Charge must be Draft or Submitted unless a specific reversal rule applies                                 |
| Allowed Actors     | Authorized department verifier or manager                                                                 |
| Restricted Actors  | Patients, auditors, unauthorized staff                                                                    |
| Preconditions      | Charge has not been posted or invoiced                                                                    |
| Postconditions     | Charge becomes Cancelled and cannot be posted or invoiced                                                 |
| Exceptions         | Posted or invoiced charges require reversal, adjustment, or refund workflow instead of cancellation       |
| Audit Requirement  | Record cancellation actor, timestamp, reason, and prior status                                            |
| Business Rationale | Prevents silent financial deletion while allowing correction before financial impact                      |
| Future Extension   | High-value cancellation may require second approval                                                       |

#### FBR-CHG-006 - Charge Adjustment

| Field              | Rule                                                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CHG-006                                                                                                                        |
| Rule Name          | Charge Adjustment                                                                                                                  |
| Purpose            | Correct financial value without mutating original history                                                                          |
| Business Rule      | A posted or invoiced charge may not be edited directly; correction must be recorded as an Adjustment                               |
| Validation         | Original charge must exist; adjustment reason and authorization must be present; adjustment must not violate invoice/payment state |
| Allowed Actors     | Billing Department with adjustment permission; Finance oversight where required                                                    |
| Restricted Actors  | Department users without adjustment authority, patients, auditors                                                                  |
| Preconditions      | Charge is Posted, Partially Invoiced, or Fully Invoiced                                                                            |
| Postconditions     | Adjustment appears in Patient Financial Ledger and original charge remains visible                                                 |
| Exceptions         | Refund may be required if adjustment reduces an already paid invoice                                                               |
| Audit Requirement  | Record original amount, adjustment amount, reason, actor, approval if required, and timestamp                                      |
| Business Rationale | Preserves immutable history while supporting financial correction                                                                  |
| Future Extension   | Adjustment thresholds may require Finance approval                                                                                 |

#### FBR-CHG-007 - Charge Reversal

| Field              | Rule                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CHG-007                                                                                                                     |
| Rule Name          | Charge Reversal                                                                                                                 |
| Purpose            | Reverse an invalid posted financial obligation without deleting it                                                              |
| Business Rule      | A posted charge may be reversed only through an auditable reversal event                                                        |
| Validation         | Charge must be Posted or invoice-related; reversal reason must be mandatory; dependent invoice/payment state must be considered |
| Allowed Actors     | Billing Department with reversal authority; Finance may approve based on policy                                                 |
| Restricted Actors  | Patients, auditors, unauthorized department users                                                                               |
| Preconditions      | Charge has already affected the Patient Financial Account                                                                       |
| Postconditions     | Reversal offsets the original charge in the ledger                                                                              |
| Exceptions         | Fully paid charges may require refund or credit handling                                                                        |
| Audit Requirement  | Record reversal actor, reason, original charge, ledger impact, and timestamp                                                    |
| Business Rationale | Protects financial evidence while correcting invalid obligations                                                                |
| Future Extension   | Credit note support may formalize reversal output                                                                               |

### Validation Rules

| Validation             | Requirement                                                              |
| ---------------------- | ------------------------------------------------------------------------ |
| Patient ownership      | Charge must belong to one patient                                        |
| Hospital ownership     | Charge must belong to one hospital                                       |
| Charge Sheet ownership | Charge must belong to exactly one Charge Sheet                           |
| Catalog source         | Charge must use approved catalog pricing unless authorized custom charge |
| Duplicate prevention   | Same source event must not create duplicate active charges               |
| Status validity        | Charge action must match allowed lifecycle state                         |

### Exception Rules

| Exception                       | Handling                                                    |
| ------------------------------- | ----------------------------------------------------------- |
| Incorrect charge before posting | Cancel charge                                               |
| Incorrect charge after posting  | Adjust or reverse charge                                    |
| Incorrect charge after payment  | Adjustment and refund/credit workflow may be required       |
| Missing catalog service         | Charge creation blocked unless custom charge policy applies |

### Actor Responsibilities

| Actor               | Responsibility                                                  |
| ------------------- | --------------------------------------------------------------- |
| Department creator  | Create accurate charges from services performed                 |
| Department verifier | Confirm departmental charge correctness                         |
| Billing Department  | Post charges, invoice charges, adjust/reverse financial effects |
| Finance Department  | Oversee high-risk corrections and reconciliation                |
| Auditor             | Review charge evidence without modification                     |

### Business Notes

Charges are financial evidence. They must never be used as temporary UI-only records once they enter financial workflow.

### Future Considerations

Future pharmacy, radiology, emergency, and insurance modules should create charges through the same business rule model.

### Architecture Alignment

Aligned with BPFA v1.2 principles: PFA source of truth, departments create Charge Sheets only, verified charges post to PFA, no hard delete, immutable financial history.

## 7. Charge Sheet Business Rules

### Purpose

Charge Sheet rules govern the departmental document that groups one or more Patient Charges.

### Business Rules

#### FBR-CS-001 - Charge Sheet Creation

| Field              | Rule                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CS-001                                                                                                                |
| Rule Name          | Charge Sheet Creation                                                                                                     |
| Purpose            | Establish a department-owned source document for billable charges                                                         |
| Business Rule      | A Charge Sheet must be created by an authorized source department when one or more patient services become billable       |
| Validation         | Charge Sheet must identify patient, hospital, source module, source department, creator, and at least one intended charge |
| Allowed Actors     | Reception, Lab Technician, Pharmacist, Department Coordinator, Ward Incharge, or equivalent authorized source actor       |
| Restricted Actors  | Billing-only users without source authority, Finance-only users, auditors, patients                                       |
| Preconditions      | Patient service event exists or service has been completed                                                                |
| Postconditions     | Charge Sheet exists with one or more associated Patient Charges                                                           |
| Exceptions         | Future emergency workflows may allow delayed documentation but not bypass audit                                           |
| Audit Requirement  | Record creator, source, patient, hospital, timestamp, and charge count                                                    |
| Business Rationale | Creates traceable financial origin before billing                                                                         |
| Future Extension   | Bulk charge sheet creation may support IPD daily charges                                                                  |

#### FBR-CS-002 - Charge Sheet Verification

| Field              | Rule                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CS-002                                                                                                                    |
| Rule Name          | Charge Sheet Verification                                                                                                     |
| Purpose            | Confirm departmental correctness before posting charges                                                                       |
| Business Rule      | A Charge Sheet may be verified only by the authorized verification owner for its source department                            |
| Validation         | All required Patient Charges must be reviewable; cancelled charges must be excluded from posting; verifier must be authorized |
| Allowed Actors     | Reception Manager, Lab Supervisor, Pharmacy Manager, Department Head, Nursing Supervisor                                      |
| Restricted Actors  | Patients, auditors, unauthorized charge creators                                                                              |
| Preconditions      | Charge Sheet is Submitted and contains one or more Patient Charges                                                            |
| Postconditions     | Eligible Patient Charges become Verified                                                                                      |
| Exceptions         | Partial verification may be permitted when only some charges are valid; invalid charges remain cancelled or rejected          |
| Audit Requirement  | Record verifier, timestamp, accepted/rejected charges, and reason for rejected charges                                        |
| Business Rationale | Prevents unverifiable charges from entering PFA                                                                               |
| Future Extension   | Multi-step approval may be introduced for IPD packages or high-value procedures                                               |

#### FBR-CS-003 - Charge Sheet Non-Invoice Rule

| Field              | Rule                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Rule ID            | FBR-CS-003                                                                                                                     |
| Rule Name          | Charge Sheets Do Not Invoice                                                                                                   |
| Purpose            | Preserve BPFA separation between departments and Billing                                                                       |
| Business Rule      | A Charge Sheet must never be treated as an invoice or payment demand                                                           |
| Validation         | Charge Sheet may not be used as receipt, invoice, or payment document                                                          |
| Allowed Actors     | All actors may view according to permissions                                                                                   |
| Restricted Actors  | Any actor attempting to collect payment directly against Charge Sheet unless separately authorized by invoice/payment workflow |
| Preconditions      | Charge Sheet exists                                                                                                            |
| Postconditions     | Billing Department remains responsible for invoice generation                                                                  |
| Exceptions         | None within BPFA v1.2                                                                                                          |
| Audit Requirement  | Unauthorized invoice-like use must be auditable as policy violation                                                            |
| Business Rationale | Prevents fragmented departmental billing                                                                                       |
| Future Extension   | Estimate or pro forma documents may be designed later but must not replace invoices                                            |

### Validation Rules

| Validation             | Requirement                                                           |
| ---------------------- | --------------------------------------------------------------------- |
| Minimum charges        | Charge Sheet must contain one or more Patient Charges                 |
| Ownership              | Charge Sheet belongs to one patient, one hospital, one source context |
| Verification authority | Verifier must match Charge Sheet source ownership matrix              |
| No invoice behavior    | Charge Sheet cannot receive payment or generate receipt               |

### Exception Rules

| Exception                 | Handling                                      |
| ------------------------- | --------------------------------------------- |
| Empty Charge Sheet        | Submission blocked                            |
| Invalid charge line       | Charge line rejected or cancelled             |
| Unauthorized verification | Verification blocked and audit event recorded |

### Actor Responsibilities

| Actor                | Responsibility                                   |
| -------------------- | ------------------------------------------------ |
| Charge Sheet creator | Document service-based financial charges         |
| Verification owner   | Approve valid charges and reject invalid charges |
| Billing Department   | Use only posted charges for invoices             |

### Business Notes

One Charge Sheet contains one or more Patient Charges. Every Patient Charge belongs to exactly one Charge Sheet.

### Future Considerations

IPD and Pharmacy may generate high-volume Charge Sheets and may need future batch verification rules.

### Architecture Alignment

Aligned with BPFA v1.2 Charge Sheet and Patient Charge relationship, ownership matrix, and department non-invoice principle.

## 8. Patient Financial Account Rules

### Purpose

PFA rules govern the Patient Financial Ledger, including debit, credit, outstanding, advance, refund, adjustment, balance, and financial history.

### Business Rules

#### FBR-PFA-001 - Ledger Source of Truth

| Field              | Rule                                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PFA-001                                                                                                                                                                   |
| Rule Name          | Patient Financial Ledger Source of Truth                                                                                                                                      |
| Purpose            | Centralize patient financial history                                                                                                                                          |
| Business Rule      | The Patient Financial Account is the official patient financial ledger and must reflect all posted charges, invoices, payments, receipts, refunds, reversals, and adjustments |
| Validation         | Ledger entries must be traceable to approved financial events                                                                                                                 |
| Allowed Actors     | Billing and Finance may operate within authorized workflows; auditors may review                                                                                              |
| Restricted Actors  | Departments cannot directly mutate ledger balances outside approved posting workflows                                                                                         |
| Preconditions      | Financial event exists                                                                                                                                                        |
| Postconditions     | Ledger reflects event impact and current balance                                                                                                                              |
| Exceptions         | None; ledger must remain authoritative                                                                                                                                        |
| Audit Requirement  | Every ledger-impacting event must be auditable                                                                                                                                |
| Business Rationale | Prevents fragmented financial history                                                                                                                                         |
| Future Extension   | Insurance and corporate payer ledgers may extend the PFA view                                                                                                                 |

#### FBR-PFA-002 - Balance Calculation

| Field              | Rule                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PFA-002                                                                                                                               |
| Rule Name          | Patient Balance Calculation                                                                                                               |
| Purpose            | Ensure financial consistency                                                                                                              |
| Business Rule      | Patient balance must be calculated from ledger financial events: debits, credits, advances, payments, refunds, adjustments, and reversals |
| Validation         | Balance cannot be manually overwritten without an auditable adjustment                                                                    |
| Allowed Actors     | System-governed financial workflow; Finance review                                                                                        |
| Restricted Actors  | Any actor attempting direct balance manipulation                                                                                          |
| Preconditions      | Ledger contains financial events                                                                                                          |
| Postconditions     | Outstanding, advance, refund, and balance positions are consistent                                                                        |
| Exceptions         | Dispute holds may prevent collection but must not change balance                                                                          |
| Audit Requirement  | Balance-affecting events must include event source and actor                                                                              |
| Business Rationale | Prevents manual financial tampering                                                                                                       |
| Future Extension   | Payer responsibility allocation may extend balance calculation                                                                            |

#### FBR-PFA-003 - Advance Payment Handling

| Field              | Rule                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PFA-003                                                                                                                             |
| Rule Name          | Advance Payment Handling                                                                                                                |
| Purpose            | Support patient deposits without final invoice settlement                                                                               |
| Business Rule      | Advance payments may be recorded as credits in the Patient Financial Ledger and later allocated to invoices according to billing policy |
| Validation         | Patient, hospital, payer, amount, payment method, and reason must be known                                                              |
| Allowed Actors     | Billing Department, Finance-authorized cashier                                                                                          |
| Restricted Actors  | Clinical departments, auditors, patients                                                                                                |
| Preconditions      | Patient Financial Account exists                                                                                                        |
| Postconditions     | Advance credit is visible in ledger and available for future allocation                                                                 |
| Exceptions         | Refund of unused advance follows refund approval rules                                                                                  |
| Audit Requirement  | Record amount, method, actor, timestamp, and allocation status                                                                          |
| Business Rationale | Supports IPD deposits and pre-service collections                                                                                       |
| Future Extension   | Corporate or insurance advances may be added later                                                                                      |

### Validation Rules

| Validation           | Requirement                                                       |
| -------------------- | ----------------------------------------------------------------- |
| Ledger traceability  | Every ledger entry must reference a business event                |
| No direct mutation   | Balance cannot be directly edited                                 |
| Outstanding accuracy | Outstanding must reflect invoice and payment state                |
| Advance separation   | Advance amounts must remain distinguishable from invoice payments |

### Exception Rules

| Exception             | Handling                                        |
| --------------------- | ----------------------------------------------- |
| Ledger imbalance      | Financial workflow must stop for reconciliation |
| Unknown source event  | Ledger update blocked                           |
| Refund exceeds credit | Refund blocked                                  |

### Actor Responsibilities

| Actor              | Responsibility                                     |
| ------------------ | -------------------------------------------------- |
| Billing Department | Maintain operational invoice/payment ledger events |
| Finance Department | Reconcile and govern financial ledger              |
| Auditor            | Review ledger history                              |

### Business Notes

The PFA is a ledger view, not a bank account.

### Future Considerations

Future payer models may require patient balance, insurance balance, and corporate payer balance views.

### Architecture Alignment

Aligned with frozen Patient Financial Account and Patient Financial Ledger principles.

## 9. Invoice Business Rules

### Purpose

Invoice rules govern how Billing Department converts posted Patient Financial Account charges into formal payment demands.

### Business Rules

#### FBR-INV-001 - Invoice Creation

| Field              | Rule                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-INV-001                                                                                                           |
| Rule Name          | Invoice Creation from Posted Charges                                                                                  |
| Purpose            | Ensure invoices are generated only from financially valid charges                                                     |
| Business Rule      | An invoice may be created only from Posted Patient Charges in the Patient Financial Account                           |
| Validation         | Charges must be Posted, not cancelled, not reversed, and not already fully invoiced                                   |
| Allowed Actors     | Billing Department                                                                                                    |
| Restricted Actors  | Clinical departments, auditors, patients                                                                              |
| Preconditions      | PFA contains invoice-eligible Posted Charges                                                                          |
| Postconditions     | Invoice is created in Draft or Pending state and selected charges become invoice-linked according to invoice coverage |
| Exceptions         | Advance payments may exist before invoice but do not replace invoice creation                                         |
| Audit Requirement  | Record invoice creator, charge references, totals basis, and timestamp                                                |
| Business Rationale | Prevents departments from generating invoices and ensures billing authority                                           |
| Future Extension   | Insurance or corporate billing may influence payer responsibility but not bypass invoice rules                        |

#### FBR-INV-002 - Invoice Finalization

| Field              | Rule                                                                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-INV-002                                                                                                                                     |
| Rule Name          | Invoice Finalization                                                                                                                            |
| Purpose            | Convert reviewed invoice into official payable document                                                                                         |
| Business Rule      | A Draft invoice may be finalized only after Billing review confirms charge coverage, totals, discounts, taxes, and patient/payer responsibility |
| Validation         | Invoice must contain at least one eligible charge; totals must be internally consistent; no invalid charge statuses allowed                     |
| Allowed Actors     | Billing Department                                                                                                                              |
| Restricted Actors  | Clinical departments, auditors, patients                                                                                                        |
| Preconditions      | Invoice is Draft and has valid charge lines                                                                                                     |
| Postconditions     | Invoice becomes Pending and eligible for payment                                                                                                |
| Exceptions         | Invoice cannot be finalized if charge disputes or compliance holds are active                                                                   |
| Audit Requirement  | Record finalization actor, timestamp, final totals, and included charges                                                                        |
| Business Rationale | Establishes formal payment demand                                                                                                               |
| Future Extension   | Automated finalization rules may be added for low-risk outpatient billing                                                                       |

#### FBR-INV-003 - Partial Invoice

| Field              | Rule                                                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-INV-003                                                                                                                                                         |
| Rule Name          | Partial Invoice                                                                                                                                                     |
| Purpose            | Support staged billing without losing charge history                                                                                                                |
| Business Rule      | A Posted Charge may be partially invoiced only when business policy allows partial coverage by quantity, amount, date range, package split, or payer responsibility |
| Validation         | Partial invoice amount or quantity must not exceed uninvoiced charge balance                                                                                        |
| Allowed Actors     | Billing Department                                                                                                                                                  |
| Restricted Actors  | Clinical departments, auditors, patients                                                                                                                            |
| Preconditions      | Charge is Posted and has remaining uninvoiced value                                                                                                                 |
| Postconditions     | Charge becomes Partially Invoiced until fully covered                                                                                                               |
| Exceptions         | Some services may require full invoicing only                                                                                                                       |
| Audit Requirement  | Record original charge value, invoiced portion, remaining portion, and actor                                                                                        |
| Business Rationale | Supports IPD, payer split, packages, and long-running care episodes                                                                                                 |
| Future Extension   | Insurance and corporate split billing may extend this rule                                                                                                          |

#### FBR-INV-004 - Invoice Merge

| Field              | Rule                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-INV-004                                                                                                                                                   |
| Rule Name          | Invoice Merge                                                                                                                                                 |
| Purpose            | Support consolidated billing where clinically and financially valid                                                                                           |
| Business Rule      | Multiple Draft invoices for the same patient and hospital may be merged only before payment and only when their charge sources are eligible for consolidation |
| Validation         | Invoices must be Draft, unpaid, same patient, same hospital, and not cancelled                                                                                |
| Allowed Actors     | Billing Department                                                                                                                                            |
| Restricted Actors  | Clinical departments, auditors, patients                                                                                                                      |
| Preconditions      | Two or more merge-eligible Draft invoices exist                                                                                                               |
| Postconditions     | Consolidated invoice retains traceability to all included charges; superseded draft references remain auditable                                               |
| Exceptions         | Finalized, paid, cancelled, or refund-linked invoices cannot be merged                                                                                        |
| Audit Requirement  | Record merged invoice references, resulting invoice, actor, timestamp, and reason                                                                             |
| Business Rationale | Supports patient-friendly consolidated billing without losing source traceability                                                                             |
| Future Extension   | IPD discharge billing may use merge-like consolidation rules                                                                                                  |

#### FBR-INV-005 - Invoice Split

| Field              | Rule                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-INV-005                                                                                                                  |
| Rule Name          | Invoice Split                                                                                                                |
| Purpose            | Support separating charges for operational, payer, or patient responsibility reasons                                         |
| Business Rule      | A Draft invoice may be split only before payment and only when every resulting invoice remains traceable to original charges |
| Validation         | Split must preserve total financial value and charge traceability                                                            |
| Allowed Actors     | Billing Department                                                                                                           |
| Restricted Actors  | Clinical departments, auditors, patients                                                                                     |
| Preconditions      | Invoice is Draft and unpaid                                                                                                  |
| Postconditions     | Resulting invoices are Draft or Pending according to billing action and preserve source links                                |
| Exceptions         | Finalized paid invoices require refund/adjustment workflows instead                                                          |
| Audit Requirement  | Record source invoice, resulting invoices, reason, actor, and financial equivalence                                          |
| Business Rationale | Supports payer splits, patient requests, and operational correction                                                          |
| Future Extension   | Insurance and corporate billing may formalize payer-based splits                                                             |

#### FBR-INV-006 - Invoice Cancellation

| Field              | Rule                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-INV-006                                                                                                         |
| Rule Name          | Invoice Cancellation                                                                                                |
| Purpose            | Cancel invalid invoices without deleting financial history                                                          |
| Business Rule      | An invoice may be cancelled only when cancellation does not violate payment, receipt, refund, or ledger consistency |
| Validation         | Invoice must be Draft or Pending unless a separate refund/reversal policy applies                                   |
| Allowed Actors     | Billing Department with cancellation authority                                                                      |
| Restricted Actors  | Clinical departments, auditors, patients                                                                            |
| Preconditions      | Invoice exists and is cancellable                                                                                   |
| Postconditions     | Invoice becomes Cancelled and cannot receive new payment                                                            |
| Exceptions         | Paid or partially paid invoices require refund or adjustment workflow before closure                                |
| Audit Requirement  | Record actor, reason, timestamp, prior status, and financial impact                                                 |
| Business Rationale | Preserves evidence while stopping invalid payment demand                                                            |
| Future Extension   | Finance approval may be required above threshold                                                                    |

#### FBR-INV-007 - Invoice Reopening Policy

| Field                  | Rule                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-INV-007                                                                                                                                                                                             |
| Rule Name              | Invoice Reopening Policy                                                                                                                                                                                |
| Purpose                | Protect finalized invoices from mutation                                                                                                                                                                |
| Business Rule          | A finalized invoice cannot be reopened for direct mutation; corrections must use cancellation, adjustment, reversal, refund, Credit Note, or Debit Note governance depending on invoice lifecycle state |
| Validation             | Invoice status, payment status, receipt status, refund status, and correction reason must determine the allowed correction path                                                                         |
| Allowed Actors         | Billing Department with correction authority; Finance Department for approval where required                                                                                                            |
| Restricted Actors      | Clinical departments, auditors, patients, unauthorized billing users                                                                                                                                    |
| Preconditions          | Invoice has been finalized or has progressed beyond Draft                                                                                                                                               |
| Postconditions         | Original finalized invoice remains historically visible and any correction is recorded through the approved financial correction workflow                                                               |
| Exceptions             | Draft invoices may be edited before finalization according to invoice rules                                                                                                                             |
| Audit Requirement      | Record attempted reopening or correction decision, actor, reason, prior invoice status, and selected correction path                                                                                    |
| Business Rationale     | Prevents post-finalization invoice tampering and protects receipt/payment integrity                                                                                                                     |
| Future Extension       | Formal Credit Note and Debit Note artifacts may further specialize correction paths                                                                                                                     |
| Architecture Alignment | Aligns with BPFA v1.2 immutable financial records, invoice ownership, and no hard delete principles                                                                                                     |

### Validation Rules

| Validation            | Requirement                                                    |
| --------------------- | -------------------------------------------------------------- |
| Posted charges only   | Invoice cannot include unposted charges                        |
| Same patient/hospital | Invoice lines must belong to the invoice patient and hospital  |
| No over-invoicing     | Charge cannot be invoiced beyond remaining value               |
| Totals consistency    | Invoice totals must align with charge, discount, and tax rules |

### Exception Rules

| Exception      | Handling                                                      |
| -------------- | ------------------------------------------------------------- |
| Charge dispute | Invoice finalization blocked                                  |
| Payment exists | Merge/split/cancellation restricted                           |
| Refund exists  | Invoice edits blocked; financial correction workflow required |

### Actor Responsibilities

| Actor                | Responsibility                            |
| -------------------- | ----------------------------------------- |
| Billing Department   | Create, review, finalize, cancel invoices |
| Finance Department   | Review high-risk financial actions        |
| Clinical Departments | Provide verified charge evidence          |

### Business Notes

Invoices are payment demands. Charge Sheets are not invoices.

### Future Considerations

Insurance and corporate billing may introduce payer-specific invoices without changing invoice ownership.

### Architecture Alignment

Aligned with Billing Department invoice ownership and PFA source of truth.

## 10. Payment Business Rules

### Purpose

Payment rules govern collection of money against invoices and advance credits.

### Business Rules

#### FBR-PAY-001 - Payment Collection

| Field              | Rule                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PAY-001                                                                                              |
| Rule Name          | Payment Collection Against Invoice                                                                       |
| Purpose            | Ensure payment is tied to formal financial demand                                                        |
| Business Rule      | Payment must be collected against a valid invoice unless explicitly recorded as an advance payment       |
| Validation         | Invoice must be Pending or Partially Paid; payment amount must be positive; payment method must be valid |
| Allowed Actors     | Billing Department, Finance-authorized cashier                                                           |
| Restricted Actors  | Clinical departments, auditors, patients acting outside approved payment channel                         |
| Preconditions      | Invoice exists and has outstanding balance                                                               |
| Postconditions     | Payment is recorded; invoice paid and outstanding amounts are updated according to payment status        |
| Exceptions         | Advance payment may be accepted without final invoice                                                    |
| Audit Requirement  | Record payer, amount, method, actor, invoice, timestamp, and status                                      |
| Business Rationale | Ensures formal settlement and traceability                                                               |
| Future Extension   | Payment gateway authorization may extend status behavior                                                 |

#### FBR-PAY-002 - Partial Payment

| Field              | Rule                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PAY-002                                                                                       |
| Rule Name          | Partial Payment                                                                                   |
| Purpose            | Support real-world patient payment behavior                                                       |
| Business Rule      | A payment less than invoice outstanding balance may be accepted when partial payments are allowed |
| Validation         | Payment amount must be greater than zero and less than outstanding balance                        |
| Allowed Actors     | Billing Department, Finance-authorized cashier                                                    |
| Restricted Actors  | Unauthorized users                                                                                |
| Preconditions      | Invoice is Pending or Partially Paid                                                              |
| Postconditions     | Invoice becomes or remains Partially Paid and outstanding balance remains visible                 |
| Exceptions         | Certain services may require full payment by policy                                               |
| Audit Requirement  | Record amount, remaining balance, actor, and payment method                                       |
| Business Rationale | Supports patient affordability and hospital operational flexibility                               |
| Future Extension   | Payment plans may extend this rule                                                                |

#### FBR-PAY-003 - Multiple Payments

| Field              | Rule                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PAY-003                                                                                   |
| Rule Name          | Multiple Payments                                                                             |
| Purpose            | Allow one invoice to be settled across multiple payments or methods                           |
| Business Rule      | An invoice may receive multiple completed payments until its outstanding balance reaches zero |
| Validation         | Total completed payments must not exceed payable balance unless handled as advance or refund  |
| Allowed Actors     | Billing Department, Finance-authorized cashier                                                |
| Restricted Actors  | Unauthorized users                                                                            |
| Preconditions      | Invoice has outstanding balance                                                               |
| Postconditions     | Invoice status reflects total paid amount                                                     |
| Exceptions         | Overpayment requires advance handling or correction according to policy                       |
| Audit Requirement  | Record each payment independently                                                             |
| Business Rationale | Supports split tender, partial settlement, and patient convenience                            |
| Future Extension   | Multi-payer insurance/corporate allocation may extend this rule                               |

#### FBR-PAY-004 - Outstanding Balance

| Field              | Rule                                                                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-PAY-004                                                                                                                                               |
| Rule Name          | Outstanding Balance                                                                                                                                       |
| Purpose            | Maintain clear unpaid financial obligation                                                                                                                |
| Business Rule      | Outstanding balance must equal payable invoice amount minus completed valid payments and applicable credits, plus refund/reversal impact where applicable |
| Validation         | Outstanding cannot be negative unless classified as advance or credit                                                                                     |
| Allowed Actors     | Financial workflow; Billing and Finance review                                                                                                            |
| Restricted Actors  | Direct manual edits by any actor                                                                                                                          |
| Preconditions      | Invoice and payment events exist                                                                                                                          |
| Postconditions     | Invoice status updates to Pending, Partially Paid, or Paid as appropriate                                                                                 |
| Exceptions         | Disputed balance may be placed on hold but not erased                                                                                                     |
| Audit Requirement  | Ledger-affecting events must be auditable                                                                                                                 |
| Business Rationale | Prevents balance inconsistency and collection disputes                                                                                                    |
| Future Extension   | Payer responsibility can divide outstanding into patient, insurer, and corporate portions                                                                 |

#### FBR-PAY-005 - Payment Allocation

| Field                  | Rule                                                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-PAY-005                                                                                                                                                    |
| Rule Name              | Payment Allocation                                                                                                                                             |
| Purpose                | Ensure completed payments and advance credits are applied to invoices in a controlled, auditable manner                                                        |
| Business Rule          | A completed payment or available advance credit may be allocated to one or more valid invoices only through an authorized allocation decision                  |
| Validation             | Payment or advance must be valid, available, not fully allocated, and allocation amount must not exceed available payment value or invoice outstanding balance |
| Allowed Actors         | Billing Department, Finance-authorized cashier, Finance Department for reconciliation oversight                                                                |
| Restricted Actors      | Clinical departments, auditors, patients outside future self-service flows, unauthorized billing users                                                         |
| Preconditions          | Completed payment or available advance credit exists; one or more eligible invoices have outstanding balance                                                   |
| Postconditions         | Allocated amount reduces invoice outstanding balance and updates Patient Financial Ledger credit application history                                           |
| Exceptions             | Allocation to cancelled, fully paid, refunded, or cross-patient invoices is blocked                                                                            |
| Audit Requirement      | Record allocation actor, payment or advance source, invoice references, allocation amounts, remaining unapplied amount, and timestamp                          |
| Business Rationale     | Prevents unapplied cash, over-allocation, cross-invoice confusion, and reconciliation disputes                                                                 |
| Future Extension       | Insurance, corporate billing, and government scheme allocations may extend allocation responsibility rules                                                     |
| Architecture Alignment | Aligns with BPFA v1.2 Payment against Invoice, Patient Financial Ledger, and audit principles                                                                  |

#### FBR-PAY-006 - Financial Settlement and Reconciliation

| Field                  | Rule                                                                                                                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rule ID                | FBR-PAY-006                                                                                                                                                                                                                                                        |
| Rule Name              | Financial Settlement and Reconciliation                                                                                                                                                                                                                            |
| Purpose                | Distinguish operational payment completion from finance settlement and reconciliation                                                                                                                                                                              |
| Business Rule          | Payment Completion confirms hospital receipt or acceptance of payment, while Financial Settlement confirms funds are reconciled with finance records; Financial Reconciliation validates that payment records, receipts, cashier totals, and finance records agree |
| Validation             | Completed payment must be traceable to method, actor, invoice or advance, receipt where applicable, and settlement/reconciliation status                                                                                                                           |
| Allowed Actors         | Billing Department for payment completion; Finance Department for settlement and reconciliation governance                                                                                                                                                         |
| Restricted Actors      | Clinical departments, auditors for mutation, patients                                                                                                                                                                                                              |
| Preconditions          | Payment has been completed or submitted through a recognized payment method                                                                                                                                                                                        |
| Postconditions         | Payment remains financially traceable through completion, settlement, and reconciliation states without changing original payment evidence                                                                                                                         |
| Exceptions             | Payment gateway or bank settlement delays do not invalidate a completed payment but must be visible for reconciliation                                                                                                                                             |
| Audit Requirement      | Record settlement and reconciliation actor, date, outcome, discrepancies, and resolution where applicable                                                                                                                                                          |
| Business Rationale     | Prevents confusion between collected payment, bank settlement, and finance reconciliation                                                                                                                                                                          |
| Future Extension       | Payment gateway, bank, and corporate settlement workflows may extend this rule                                                                                                                                                                                     |
| Architecture Alignment | Aligns with BPFA v1.2 Payment Lifecycle, Finance Department responsibility, and auditability principles                                                                                                                                                            |

### Validation Rules

| Validation        | Requirement                                              |
| ----------------- | -------------------------------------------------------- |
| Positive amount   | Payments must be positive                                |
| Valid invoice     | Payment must reference valid invoice or approved advance |
| No overcollection | Overpayment must become advance or trigger correction    |
| Method required   | Payment method must be captured                          |

### Exception Rules

| Exception                  | Handling                                        |
| -------------------------- | ----------------------------------------------- |
| Failed payment             | Does not reduce outstanding                     |
| Duplicate payment attempt  | Must be prevented or flagged for reconciliation |
| Payment after cancellation | Blocked                                         |

### Actor Responsibilities

| Actor              | Responsibility               |
| ------------------ | ---------------------------- |
| Billing Department | Collect operational payments |
| Finance Department | Reconcile payments           |
| Auditor            | Review payment history       |

### Business Notes

Payments are performed against invoices. Advance payments are credits in the Patient Financial Ledger until allocated.

### Future Considerations

Payment gateway integration may add asynchronous payment statuses.

### Architecture Alignment

Aligned with BPFA payment against invoice and PFA ledger principles.

## 11. Receipt Business Rules

### Purpose

Receipt rules govern proof of successful payment.

### Business Rules

#### FBR-RCT-001 - Receipt Generation

| Field              | Rule                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------ |
| Rule ID            | FBR-RCT-001                                                                          |
| Rule Name          | Receipt Generation After Payment                                                     |
| Purpose            | Ensure proof of payment is issued only for successful collection                     |
| Business Rule      | A receipt may be generated only after payment is successfully completed              |
| Validation         | Payment status must be Completed; payment must reference invoice or approved advance |
| Allowed Actors     | Billing Department, Finance-authorized cashier                                       |
| Restricted Actors  | Clinical departments, auditors, patients except self-view where approved             |
| Preconditions      | Completed payment exists                                                             |
| Postconditions     | Receipt becomes immutable proof of payment                                           |
| Exceptions         | Failed, pending, or void payments cannot generate receipts                           |
| Audit Requirement  | Record receipt generation actor, timestamp, payment, invoice, and amount             |
| Business Rationale | Prevents false proof of payment                                                      |
| Future Extension   | Digital receipt delivery may be added later                                          |

#### FBR-RCT-002 - Receipt Immutability

| Field              | Rule                                                                           |
| ------------------ | ------------------------------------------------------------------------------ |
| Rule ID            | FBR-RCT-002                                                                    |
| Rule Name          | Receipt Immutability                                                           |
| Purpose            | Preserve financial evidence                                                    |
| Business Rule      | A generated receipt cannot be edited or hard deleted                           |
| Validation         | Corrections must occur through refund, void, reversal, or adjustment workflows |
| Allowed Actors     | Auditors may review; Billing may reprint or reissue copy                       |
| Restricted Actors  | Any actor attempting to alter original receipt                                 |
| Preconditions      | Receipt exists                                                                 |
| Postconditions     | Receipt remains historically accurate                                          |
| Exceptions         | Receipt copy may be generated with clear copy marker                           |
| Audit Requirement  | Reprint/reissue actions should be auditable                                    |
| Business Rationale | Protects legal and financial defensibility                                     |
| Future Extension   | Electronic signature or QR validation may extend receipt governance            |

### Validation Rules

| Validation             | Requirement                                          |
| ---------------------- | ---------------------------------------------------- |
| Completed payment only | Receipt requires successful payment                  |
| Traceability           | Receipt must trace to payment and invoice or advance |
| No edit                | Receipt cannot be modified                           |

### Exception Rules

| Exception                 | Handling                                |
| ------------------------- | --------------------------------------- |
| Failed payment            | No receipt                              |
| Duplicate receipt request | Reissue copy, not new financial receipt |

### Actor Responsibilities

| Actor              | Responsibility                    |
| ------------------ | --------------------------------- |
| Billing Department | Generate and provide receipt      |
| Finance Department | Reconcile receipt/payment records |
| Auditor            | Review receipt history            |

### Business Notes

Receipt is evidence of payment, not evidence of clinical service completion.

### Future Considerations

Electronic receipts may later include secure verification.

### Architecture Alignment

Aligned with BPFA receipt follows successful payment principle.

## 12. Discount Rules

### Purpose

Discount rules govern reductions in patient financial obligation.

### Business Rules

#### FBR-DSC-001 - Discount Eligibility

| Field              | Rule                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Rule ID            | FBR-DSC-001                                                                              |
| Rule Name          | Discount Eligibility                                                                     |
| Purpose            | Prevent unauthorized financial concessions                                               |
| Business Rule      | Discounts may be applied only when permitted by catalog, policy, role, and invoice state |
| Validation         | Discount type, amount, reason, eligibility, and authorization must be present            |
| Allowed Actors     | Billing Department with discount permission; Finance approval when required              |
| Restricted Actors  | Clinical departments, auditors, patients                                                 |
| Preconditions      | Charge or invoice is discount-eligible                                                   |
| Postconditions     | Discount reduces payable amount and is visible in financial history                      |
| Exceptions         | Non-discountable services cannot receive discount without elevated policy override       |
| Audit Requirement  | Record discount amount, reason, actor, approval, and affected financial item             |
| Business Rationale | Prevents revenue leakage and fraud                                                       |
| Future Extension   | Discount approval thresholds and campaign policies may be added                          |

### Validation Rules

| Validation             | Requirement                                  |
| ---------------------- | -------------------------------------------- |
| Reason required        | Every discount must have business reason     |
| Authorization required | Discount must match actor privilege          |
| No negative totals     | Discount cannot make payable amount negative |

### Exception Rules

| Exception              | Handling                          |
| ---------------------- | --------------------------------- |
| Unauthorized discount  | Block and audit                   |
| Discount after payment | Requires adjustment/refund policy |

### Actor Responsibilities

| Actor              | Responsibility              |
| ------------------ | --------------------------- |
| Billing Department | Apply permitted discounts   |
| Finance Department | Govern high-value discounts |

### Business Notes

Discount is a financial concession and must be auditable.

### Future Considerations

Discount policies may later integrate with insurance, corporate contracts, or welfare schemes.

### Architecture Alignment

Aligned with BPFA fraud prevention, audit, and catalog governance.

## 13. Refund Rules

### Purpose

Refund rules govern returning money to patient or payer.

### Business Rules

#### FBR-RFD-001 - Refund Approval

| Field              | Rule                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Rule ID            | FBR-RFD-001                                                                                                        |
| Rule Name          | Refund Approval                                                                                                    |
| Purpose            | Ensure money returned is authorized and traceable                                                                  |
| Business Rule      | Refund may be processed only against completed payment or available advance credit and must follow approval policy |
| Validation         | Refund amount must not exceed refundable amount; reason and approval must be present                               |
| Allowed Actors     | Billing Department with refund permission; Finance approver where required                                         |
| Restricted Actors  | Clinical departments, auditors, patients                                                                           |
| Preconditions      | Completed payment or refundable advance exists                                                                     |
| Postconditions     | Refund appears in ledger and payment/invoice status updates accordingly                                            |
| Exceptions         | Failed, pending, void, or already fully refunded payments are not refundable                                       |
| Audit Requirement  | Record payment, invoice, amount, reason, requester, approver, and timestamp                                        |
| Business Rationale | Prevents unauthorized cash outflow                                                                                 |
| Future Extension   | Payment gateway refunds may extend operational status handling                                                     |

### Validation Rules

| Validation        | Requirement                                  |
| ----------------- | -------------------------------------------- |
| Refundable source | Refund requires completed payment or advance |
| Amount limit      | Refund cannot exceed refundable balance      |
| Reason required   | Refund must include business reason          |

### Exception Rules

| Exception            | Handling                                                            |
| -------------------- | ------------------------------------------------------------------- |
| Refund after receipt | Receipt remains immutable; refund creates separate financial record |
| Partial refund       | Invoice/payment becomes partially refunded where applicable         |

### Actor Responsibilities

| Actor              | Responsibility               |
| ------------------ | ---------------------------- |
| Billing Department | Initiate approved refund     |
| Finance Department | Approve and reconcile refund |
| Auditor            | Review refund history        |

### Business Notes

Refund does not delete payment or receipt history.

### Future Considerations

Refund approvals may become threshold-based.

### Architecture Alignment

Aligned with immutable financial records and PFA ledger refund concept.

## 14. Adjustment Rules

### Purpose

Adjustment rules govern auditable financial corrections.

### Business Rules

#### FBR-ADJ-001 - Adjustment Instead of Mutation

| Field              | Rule                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-ADJ-001                                                                                                                           |
| Rule Name          | Adjustment Instead of Mutation                                                                                                        |
| Purpose            | Preserve immutable financial history                                                                                                  |
| Business Rule      | Finalized, posted, invoiced, paid, or receipted financial records cannot be directly edited; corrections must use adjustment workflow |
| Validation         | Adjustment must reference original financial event, amount, reason, and approval when required                                        |
| Allowed Actors     | Billing Department and Finance according to policy                                                                                    |
| Restricted Actors  | Clinical departments, auditors, patients                                                                                              |
| Preconditions      | Original financial event exists                                                                                                       |
| Postconditions     | Adjustment is recorded as new financial event                                                                                         |
| Exceptions         | Draft records may be corrected before financial posting where policy allows                                                           |
| Audit Requirement  | Record before/after business effect, reason, actor, and approval                                                                      |
| Business Rationale | Protects financial defensibility                                                                                                      |
| Future Extension   | Debit note and credit note workflows may formalize adjustment output                                                                  |

### Validation Rules

| Validation      | Requirement                                     |
| --------------- | ----------------------------------------------- |
| Original event  | Adjustment must reference event being corrected |
| Reason          | Reason is mandatory                             |
| Non-destructive | Adjustment cannot erase original event          |

### Exception Rules

| Exception        | Handling                                  |
| ---------------- | ----------------------------------------- |
| Draft correction | May be edited before posting/finalization |
| Paid correction  | May require refund or credit handling     |

### Actor Responsibilities

| Actor              | Responsibility                          |
| ------------------ | --------------------------------------- |
| Billing Department | Initiate operational adjustments        |
| Finance Department | Approve/reconcile high-risk adjustments |

### Business Notes

Adjustment changes financial position but not historical evidence.

### Future Considerations

Credit and debit notes may become formal artifacts.

### Architecture Alignment

Aligned with immutable financial records and no hard delete.

## 15. Cancellation Rules

### Purpose

Cancellation rules govern controlled stopping of charges and invoices.

### Business Rules

#### FBR-CAN-001 - Cancellation Before Financial Settlement

| Field              | Rule                                                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-CAN-001                                                                                                                                                                  |
| Rule Name          | Cancellation Before Financial Settlement                                                                                                                                     |
| Purpose            | Stop invalid financial documents before payment or posting consequences become irreversible                                                                                  |
| Business Rule      | Cancellation is allowed only when the financial object is in a cancellable lifecycle state and cancellation does not contradict ledger, invoice, payment, or receipt history |
| Validation         | Object must be cancellable; reason required; actor authorized                                                                                                                |
| Allowed Actors     | Source department verifier for pre-posted charges; Billing Department for invoices                                                                                           |
| Restricted Actors  | Patients, auditors, unauthorized users                                                                                                                                       |
| Preconditions      | Object exists and is not in immutable terminal state                                                                                                                         |
| Postconditions     | Object becomes Cancelled and cannot proceed to next financial state                                                                                                          |
| Exceptions         | Paid, receipted, refunded, or ledger-posted cases require adjustment, reversal, or refund                                                                                    |
| Audit Requirement  | Record actor, reason, previous status, new status, and timestamp                                                                                                             |
| Business Rationale | Prevents inappropriate financial continuation while preserving history                                                                                                       |
| Future Extension   | Approval workflows may vary by amount and department                                                                                                                         |

### Validation Rules

| Validation        | Requirement                                     |
| ----------------- | ----------------------------------------------- |
| Cancellable state | Only allowed statuses may be cancelled          |
| Reason required   | Every cancellation must explain business reason |
| No hard delete    | Cancelled object remains visible for audit      |

### Exception Rules

| Exception                  | Handling                                |
| -------------------------- | --------------------------------------- |
| Paid invoice cancellation  | Block; use refund/adjustment workflow   |
| Posted charge cancellation | Block; use reversal/adjustment workflow |

### Actor Responsibilities

| Actor               | Responsibility                         |
| ------------------- | -------------------------------------- |
| Department verifier | Cancel invalid pre-posted charges      |
| Billing Department  | Cancel eligible invoices               |
| Finance Department  | Review high-risk cancellation patterns |

### Business Notes

Cancellation prevents future financial progression; it does not remove history.

### Future Considerations

Cancellation reasons may become standardized master data.

### Architecture Alignment

Aligned with immutable financial history and no hard delete.

## 16. Business Validation Rules

### Purpose

Validation rules define business conditions that must be true before financial actions proceed.

### Business Rules

#### FBR-VAL-001 - Duplicate Prevention

| Field              | Rule                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-VAL-001                                                                                                                  |
| Rule Name          | Duplicate Financial Event Prevention                                                                                         |
| Purpose            | Prevent duplicate charges, invoices, payments, and receipts                                                                  |
| Business Rule      | The same source event must not create duplicate active financial obligations or duplicate payment/receipt evidence           |
| Validation         | Source event, patient, hospital, charge source, invoice/payment context, and lifecycle state must be checked for duplication |
| Allowed Actors     | All financial workflows must enforce this rule                                                                               |
| Restricted Actors  | Any actor attempting duplicate submission                                                                                    |
| Preconditions      | Financial action is requested                                                                                                |
| Postconditions     | Duplicate is blocked or flagged for reconciliation                                                                           |
| Exceptions         | Repeat services must have distinct source evidence                                                                           |
| Audit Requirement  | Duplicate attempts should be recorded when financially meaningful                                                            |
| Business Rationale | Prevents double billing and financial disputes                                                                               |
| Future Extension   | Idempotency may be formalized in implementation architecture                                                                 |

#### FBR-VAL-002 - Security Validation Before Financial Action

| Field              | Rule                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Rule ID            | FBR-VAL-002                                                                                                                                |
| Rule Name          | Security Validation Before Financial Action                                                                                                |
| Purpose            | Ensure unauthorized users cannot perform financial actions                                                                                 |
| Business Rule      | Every financial action must validate authentication, hospital context, role, permission, and actor responsibility before action is allowed |
| Validation         | User identity, tenant membership, role, permission, action ownership, and workflow state must be valid                                     |
| Allowed Actors     | Actors with required permission and business responsibility                                                                                |
| Restricted Actors  | Unauthenticated, cross-tenant, unauthorized, or responsibility-mismatched users                                                            |
| Preconditions      | Financial action is attempted                                                                                                              |
| Postconditions     | Authorized action proceeds or unauthorized action is blocked                                                                               |
| Exceptions         | None for protected financial actions                                                                                                       |
| Audit Requirement  | Denied high-risk financial attempts should be auditable                                                                                    |
| Business Rationale | Protects PHI, financial integrity, and fraud controls                                                                                      |
| Future Extension   | Step-up authentication may be added for refunds and high-value discounts                                                                   |

### Validation Rules

| Validation        | Requirement                                                             |
| ----------------- | ----------------------------------------------------------------------- |
| Required patient  | Patient must be valid for patient financial actions                     |
| Required hospital | Hospital context must be valid                                          |
| Required actor    | Actor must be known for every financial action                          |
| Required reason   | Cancellation, refund, adjustment, reversal, and discount require reason |
| Required state    | Lifecycle state must allow requested action                             |

### Exception Rules

| Exception                 | Handling                                     |
| ------------------------- | -------------------------------------------- |
| Missing mandatory data    | Action blocked                               |
| Invalid status transition | Action blocked and audited where appropriate |
| Cross-tenant access       | Action blocked and security event recorded   |

### Actor Responsibilities

| Actor                | Responsibility                                     |
| -------------------- | -------------------------------------------------- |
| All financial actors | Provide complete and accurate business information |
| Finance/Audit        | Review exceptions and suspicious patterns          |

### Business Notes

Business validation is separate from technical validation. This document defines only business validation.

### Future Considerations

Future Financial Domain Model should preserve each validation as domain invariant or policy.

### Architecture Alignment

Aligned with BPFA security, audit, tenant isolation, and immutability principles.

## 17. Business Exception Rules

### Purpose

Exception rules define how abnormal but expected business situations are handled.

### Business Rules

#### FBR-EXC-001 - Financial Dispute Hold

| Field              | Rule                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-EXC-001                                                                                                |
| Rule Name          | Financial Dispute Hold                                                                                     |
| Purpose            | Allow disputed financial items to pause collection without erasing history                                 |
| Business Rule      | A disputed charge, invoice, or balance may be placed on hold, but its financial history must remain intact |
| Validation         | Dispute reason, responsible department, and review owner must be known                                     |
| Allowed Actors     | Billing Department, Finance Department                                                                     |
| Restricted Actors  | Unauthorized department users, patients, auditors                                                          |
| Preconditions      | Financial dispute exists                                                                                   |
| Postconditions     | Collection may be paused; ledger remains unchanged unless adjustment/reversal is approved                  |
| Exceptions         | Emergency service continuation policy is outside this document                                             |
| Audit Requirement  | Record dispute reason, actor, and resolution outcome                                                       |
| Business Rationale | Supports patient disputes while preserving financial evidence                                              |
| Future Extension   | Formal dispute workflow may be added                                                                       |

### Validation Rules

| Validation           | Requirement                                          |
| -------------------- | ---------------------------------------------------- |
| Reason required      | Every exception requires business reason             |
| Owner required       | Every exception requires responsible reviewer        |
| No silent correction | Exception does not alter financial history by itself |

### Exception Rules

| Exception             | Handling                                             |
| --------------------- | ---------------------------------------------------- |
| Operational emergency | May defer billing but not bypass financial recording |
| Missing approval      | Exception action blocked                             |

### Actor Responsibilities

| Actor              | Responsibility                            |
| ------------------ | ----------------------------------------- |
| Billing Department | Identify and manage operational exception |
| Finance Department | Resolve financial exception               |
| Auditor            | Review exception history                  |

### Business Notes

Exceptions must be visible, governed, and time-bound where possible.

### Future Considerations

Exception SLA rules may be defined in a later governance phase.

### Architecture Alignment

Aligned with auditability and immutable financial history.

## 18. Audit Rules

### Purpose

Audit rules ensure all financial behavior is attributable and reviewable.

### Business Rules

#### FBR-AUD-001 - Mandatory Financial Audit

| Field              | Rule                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rule ID            | FBR-AUD-001                                                                                                                                      |
| Rule Name          | Mandatory Financial Audit                                                                                                                        |
| Purpose            | Ensure every financial action has traceable evidence                                                                                             |
| Business Rule      | Every charge, verification, posting, invoice, payment, receipt, discount, refund, adjustment, reversal, and cancellation event must be auditable |
| Validation         | Actor, hospital, patient where applicable, event type, timestamp, source, reason where applicable, and outcome must be known                     |
| Allowed Actors     | System records audit for all authorized actors; auditors may view                                                                                |
| Restricted Actors  | Any actor modifying or deleting audit evidence                                                                                                   |
| Preconditions      | Financial action occurs                                                                                                                          |
| Postconditions     | Audit evidence exists                                                                                                                            |
| Exceptions         | None for financial events                                                                                                                        |
| Audit Requirement  | This rule is itself mandatory audit baseline                                                                                                     |
| Business Rationale | Supports compliance, fraud investigation, and financial accountability                                                                           |
| Future Extension   | Audit analytics may detect anomalies                                                                                                             |

### Validation Rules

| Validation       | Requirement                                                        |
| ---------------- | ------------------------------------------------------------------ |
| Actor required   | Financial audit must identify actor or system workflow             |
| Reason required  | High-risk actions require reason                                   |
| Outcome required | Successful and blocked events may both require audit based on risk |

### Exception Rules

| Exception     | Handling                                                       |
| ------------- | -------------------------------------------------------------- |
| Audit failure | Financial action should not be considered complete             |
| Missing actor | Action blocked unless system workflow is explicitly identified |

### Actor Responsibilities

| Actor      | Responsibility                     |
| ---------- | ---------------------------------- |
| All actors | Operate under identifiable account |
| Auditor    | Review audit evidence              |
| Finance    | Review financial controls          |

### Business Notes

Audit is not optional documentation; it is part of financial governance.

### Future Considerations

Audit review dashboards and anomaly detection may be added later.

### Architecture Alignment

Aligned with BPFA audit principles and ESAD security expectations.

## 19. Security Rules

### Purpose

Security rules protect financial and patient information.

### Business Rules

#### FBR-SEC-001 - Least Privilege Financial Access

| Field              | Rule                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Rule ID            | FBR-SEC-001                                                                                                                |
| Rule Name          | Least Privilege Financial Access                                                                                           |
| Purpose            | Prevent unauthorized financial access or mutation                                                                          |
| Business Rule      | Users may perform only financial actions permitted by their role, responsibility, hospital context, and workflow authority |
| Validation         | Authentication, tenant membership, permission, role, and source responsibility must be valid                               |
| Allowed Actors     | Role-authorized users                                                                                                      |
| Restricted Actors  | Unauthenticated users, unauthorized users, cross-tenant users, patients except self-service future flows                   |
| Preconditions      | User attempts financial action                                                                                             |
| Postconditions     | Action proceeds only if authorized                                                                                         |
| Exceptions         | None for protected financial action                                                                                        |
| Audit Requirement  | High-risk denied access should be auditable                                                                                |
| Business Rationale | Protects PHI, financial records, and fraud controls                                                                        |
| Future Extension   | MFA or approval workflow may be required for refunds and high-value actions                                                |

### Validation Rules

| Validation       | Requirement                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| Authentication   | Required for every financial action                                                                |
| Tenant isolation | Required for every financial record                                                                |
| RBAC             | Required for create, verify, post, invoice, payment, refund, adjustment, report, and audit actions |
| PHI minimization | Financial views should not expose unnecessary clinical detail                                      |

### Exception Rules

| Exception                    | Handling           |
| ---------------------------- | ------------------ |
| Cross-tenant request         | Block              |
| Unauthorized refund/discount | Block and audit    |
| Audit tampering              | Block and escalate |

### Actor Responsibilities

| Actor                  | Responsibility                     |
| ---------------------- | ---------------------------------- |
| Hospital Administrator | Assign roles responsibly           |
| Billing Department     | Operate within billing permissions |
| Finance Department     | Govern financial controls          |
| Auditor                | Review without mutation            |

### Business Notes

Financial security must account for both money movement and PHI exposure.

### Future Considerations

Patient portal self-service billing access must be read-limited and privacy-aware.

### Architecture Alignment

Aligned with BPFA security principles and ESAD requirements.

## 20. Financial Governance Rules

### Purpose

Financial Governance Rules define enterprise controls that protect cash handling, corrections, approvals, period integrity, collections, and finance oversight. These rules do not redesign BPFA; they strengthen governance around the frozen BPFA financial model.

### Business Rules

#### FBR-GOV-001 - Credit Note Governance

| Field                  | Rule                                                                                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-001                                                                                                                                                                                                                  |
| Rule Name              | Credit Note Governance                                                                                                                                                                                                       |
| Purpose                | Define business governance for reducing patient or payer financial obligation after invoice-related financial activity                                                                                                       |
| Business Rule          | A Credit Note applies when an approved post-invoice correction reduces the amount owed or creates a patient/payer credit, and it must be related to an Adjustment or Reversal decision without mutating the original invoice |
| Validation             | Original invoice or charge must exist; credit reason, amount basis, approval, and affected financial item must be known                                                                                                      |
| Allowed Actors         | Billing Department with correction authority; Finance Department where approval is required                                                                                                                                  |
| Restricted Actors      | Clinical departments, auditors for mutation, patients                                                                                                                                                                        |
| Preconditions          | A finalized invoice, posted charge, or paid financial event requires approved downward correction                                                                                                                            |
| Postconditions         | Credit is reflected in Patient Financial Ledger while original financial record remains immutable                                                                                                                            |
| Exceptions             | Pre-posting errors should use cancellation instead of Credit Note governance                                                                                                                                                 |
| Audit Requirement      | Record original financial event, credit reason, actor, approver, ledger effect, and timestamp                                                                                                                                |
| Business Rationale     | Provides formal governance for post-invoice financial reductions without deleting history                                                                                                                                    |
| Future Extension       | Credit Note may become a formal financial document in later design phases                                                                                                                                                    |
| Architecture Alignment | Aligns with BPFA v1.2 adjustment, reversal, immutability, and ledger principles                                                                                                                                              |

#### FBR-GOV-002 - Debit Note Governance

| Field                  | Rule                                                                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-002                                                                                                                                                                 |
| Rule Name              | Debit Note Governance                                                                                                                                                       |
| Purpose                | Define business governance for increasing patient or payer financial obligation after invoice-related financial activity                                                    |
| Business Rule          | A Debit Note applies when an approved post-invoice correction increases the amount owed and must be related to an Adjustment decision without mutating the original invoice |
| Validation             | Original invoice or charge must exist; debit reason, amount basis, approval, and affected financial item must be known                                                      |
| Allowed Actors         | Billing Department with correction authority; Finance Department where approval is required                                                                                 |
| Restricted Actors      | Clinical departments, auditors for mutation, patients                                                                                                                       |
| Preconditions          | A finalized invoice or posted financial event requires approved upward correction                                                                                           |
| Postconditions         | Debit is reflected in Patient Financial Ledger as an additional obligation while original financial record remains immutable                                                |
| Exceptions             | Services not yet posted should be corrected through normal charge workflow                                                                                                  |
| Audit Requirement      | Record original financial event, debit reason, actor, approver, ledger effect, and timestamp                                                                                |
| Business Rationale     | Provides formal governance for post-invoice financial increases without invoice mutation                                                                                    |
| Future Extension       | Debit Note may become a formal financial document in later design phases                                                                                                    |
| Architecture Alignment | Aligns with BPFA v1.2 adjustment, immutable invoice, and Patient Financial Ledger principles                                                                                |

#### FBR-GOV-003 - Write-Off Governance

| Field                  | Rule                                                                                                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-003                                                                                                                                                                                                                     |
| Rule Name              | Write-Off Governance                                                                                                                                                                                                            |
| Purpose                | Govern authorized removal of collectible expectation without deleting financial history                                                                                                                                         |
| Business Rule          | A write-off may be applied only when Finance approves that an outstanding balance should no longer be actively collected, and it must be recorded as a financial governance event distinct from discount, refund, or adjustment |
| Validation             | Outstanding balance, write-off reason, approval, patient/payer context, and financial impact must be known                                                                                                                      |
| Allowed Actors         | Finance Department; Billing Department may request                                                                                                                                                                              |
| Restricted Actors      | Clinical departments, auditors for mutation, patients, unauthorized billing users                                                                                                                                               |
| Preconditions          | Valid outstanding balance exists and collection is not appropriate or is no longer viable                                                                                                                                       |
| Postconditions         | Ledger reflects write-off event while original invoice, charge, payment, and receipt history remains visible                                                                                                                    |
| Exceptions             | Patient concession before invoicing should use discount policy, not write-off                                                                                                                                                   |
| Audit Requirement      | Record requester, approver, amount, reason, financial period, and timestamp                                                                                                                                                     |
| Business Rationale     | Distinguishes governed revenue loss from discounts, refunds, and operational corrections                                                                                                                                        |
| Future Extension       | Bad debt workflows and collection agency integration may extend this rule                                                                                                                                                       |
| Architecture Alignment | Aligns with BPFA v1.2 Financial Responsibility Matrix and immutable ledger                                                                                                                                                      |

#### FBR-GOV-004 - Bad Debt Classification

| Field                  | Rule                                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-004                                                                                                                            |
| Rule Name              | Bad Debt Classification                                                                                                                |
| Purpose                | Classify long-outstanding or uncollectible balances without silently erasing them                                                      |
| Business Rule          | A balance may be classified as bad debt only through Finance governance after collection eligibility and review criteria are satisfied |
| Validation             | Outstanding balance, aging or collection basis, responsible payer, review decision, and approval must be known                         |
| Allowed Actors         | Finance Department                                                                                                                     |
| Restricted Actors      | Clinical departments, auditors for mutation, patients, Billing Department without Finance approval                                     |
| Preconditions          | Outstanding balance remains unresolved after applicable collection review                                                              |
| Postconditions         | Balance is classified for financial governance while ledger history remains intact                                                     |
| Exceptions             | Active disputes or insurance holds may defer bad debt classification                                                                   |
| Audit Requirement      | Record classification reason, approver, amount, date, and future collection status                                                     |
| Business Rationale     | Supports revenue governance without bypassing PFA history                                                                              |
| Future Extension       | Collections and external recovery workflows may extend this rule                                                                       |
| Architecture Alignment | Aligns with BPFA v1.2 outstanding, financial history, and Finance oversight principles                                                 |

#### FBR-GOV-005 - Financial Hold / Billing Hold

| Field                  | Rule                                                                                                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-005                                                                                                                                                                               |
| Rule Name              | Financial Hold / Billing Hold                                                                                                                                                             |
| Purpose                | Pause selected billing, collection, or release activities without modifying ledger balance                                                                                                |
| Business Rule          | A Compliance Hold, Dispute Hold, Insurance Hold, Administrative Hold, or Collection Hold may restrict workflow progression but must not change Patient Financial Ledger balance by itself |
| Validation             | Hold type, reason, owner, scope, patient/account context, and release condition must be known                                                                                             |
| Allowed Actors         | Billing Department, Finance Department, authorized administrative owner based on hold type                                                                                                |
| Restricted Actors      | Unauthorized department users, auditors for mutation, patients                                                                                                                            |
| Preconditions          | A valid business reason exists to pause billing, collection, discharge clearance, or follow-up                                                                                            |
| Postconditions         | Hold is visible for governed workflows and ledger balance remains unchanged                                                                                                               |
| Exceptions             | Emergency clinical service rules are outside this financial governance rule                                                                                                               |
| Audit Requirement      | Record hold placement, owner, reason, release action, and timestamps                                                                                                                      |
| Business Rationale     | Prevents hidden operational blocking and protects ledger integrity                                                                                                                        |
| Future Extension       | Hold SLA, escalation, and notification rules may be added later                                                                                                                           |
| Architecture Alignment | Aligns with BPFA v1.2 Patient Financial Ledger and audit principles                                                                                                                       |

#### FBR-GOV-006 - Cashier Shift Closing

| Field                  | Rule                                                                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-006                                                                                                                                                          |
| Rule Name              | Cashier Shift Closing                                                                                                                                                |
| Purpose                | Ensure payment collections are operationally accountable by cashier shift                                                                                            |
| Business Rule          | A cashier or billing counter shift must be closed through a governed closing process that summarizes collections, refunds, voids, discrepancies, and handover status |
| Validation             | Cashier, shift period, payment methods, completed payments, refunds, voids, expected totals, declared totals, and discrepancies must be known                        |
| Allowed Actors         | Billing cashier, Billing supervisor, Finance Department for review                                                                                                   |
| Restricted Actors      | Clinical departments, auditors for mutation, patients                                                                                                                |
| Preconditions          | Shift has payment activity or has been opened for collection operations                                                                                              |
| Postconditions         | Shift is closed and available for daily closing or Finance reconciliation                                                                                            |
| Exceptions             | Unresolved discrepancies must be carried as unreconciled items                                                                                                       |
| Audit Requirement      | Record closer, reviewer where applicable, totals, discrepancy reason, and timestamp                                                                                  |
| Business Rationale     | Protects cash handling and operational accountability                                                                                                                |
| Future Extension       | Cash drawer and POS device integration may extend this rule                                                                                                          |
| Architecture Alignment | Aligns with BPFA v1.2 Finance reconciliation and auditability principles                                                                                             |

#### FBR-GOV-007 - Daily Closing and End-of-Day Reconciliation

| Field                  | Rule                                                                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-007                                                                                                                                               |
| Rule Name              | Daily Closing and End-of-Day Reconciliation                                                                                                               |
| Purpose                | Ensure daily financial activity is reviewed and reconciled                                                                                                |
| Business Rule          | Daily Closing must reconcile completed payments, receipts, refunds, voids, cashier shift totals, and unresolved discrepancies for a hospital business day |
| Validation             | Business date, hospital, cashier shifts, payment summaries, receipt summaries, refund totals, voids, and unreconciled items must be known                 |
| Allowed Actors         | Finance Department; Billing supervisor may prepare                                                                                                        |
| Restricted Actors      | Clinical departments, auditors for mutation, patients                                                                                                     |
| Preconditions          | Business day has financial activity or open cashier shifts                                                                                                |
| Postconditions         | Day is closed for operational finance review or marked with unresolved reconciliation exceptions                                                          |
| Exceptions             | Unreconciled payment handling may prevent final closure until resolved or escalated                                                                       |
| Audit Requirement      | Record closer, reviewer, totals, discrepancies, resolution notes, and timestamp                                                                           |
| Business Rationale     | Ensures daily revenue accountability and reduces financial leakage                                                                                        |
| Future Extension       | Bank statement and payment gateway reconciliation may extend this rule                                                                                    |
| Architecture Alignment | Aligns with BPFA v1.2 Finance Department governance, auditability, and observability principles                                                           |

#### FBR-GOV-008 - Unreconciled Payment Handling

| Field                  | Rule                                                                                                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rule ID                | FBR-GOV-008                                                                                                                                                                                |
| Rule Name              | Unreconciled Payment Handling                                                                                                                                                              |
| Purpose                | Govern payment records that do not match expected finance totals                                                                                                                           |
| Business Rule          | Any payment, refund, void, or receipt discrepancy identified during shift or daily closing must be classified as unreconciled until reviewed and resolved by authorized Finance governance |
| Validation             | Discrepancy type, amount, payment method, actor, expected value, declared value, and review owner must be known                                                                            |
| Allowed Actors         | Finance Department; Billing supervisor may report                                                                                                                                          |
| Restricted Actors      | Clinical departments, auditors for mutation, patients                                                                                                                                      |
| Preconditions          | Reconciliation discrepancy is detected                                                                                                                                                     |
| Postconditions         | Discrepancy is tracked until resolved, escalated, or adjusted through approved financial correction workflow                                                                               |
| Exceptions             | Minor operational variances may still require reason and approval based on policy                                                                                                          |
| Audit Requirement      | Record discrepancy, owner, status changes, resolution, and approvals                                                                                                                       |
| Business Rationale     | Prevents unresolved cash/payment mismatches from disappearing                                                                                                                              |
| Future Extension       | Automated anomaly detection may extend this rule                                                                                                                                           |
| Architecture Alignment | Aligns with BPFA v1.2 auditability, Finance oversight, and immutable financial history                                                                                                     |

#### FBR-GOV-009 - Financial Period Lock

| Field                  | Rule                                                                                                                                                                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-009                                                                                                                                                                                                                   |
| Rule Name              | Financial Period Lock                                                                                                                                                                                                         |
| Purpose                | Protect closed financial periods from retrospective mutation                                                                                                                                                                  |
| Business Rule          | Once a financial period is closed, financial records within that period cannot be modified directly; corrections must occur through approved Adjustment, Reversal, Credit Note, or Debit Note governance in an allowed period |
| Validation             | Financial period status, original event date, correction date, correction type, reason, and approval must be known                                                                                                            |
| Allowed Actors         | Finance Department                                                                                                                                                                                                            |
| Restricted Actors      | Billing Department without Finance approval, clinical departments, auditors for mutation, patients                                                                                                                            |
| Preconditions          | Financial period has been closed or locked                                                                                                                                                                                    |
| Postconditions         | Original period remains intact and correction is recorded through approved current or allowed-period financial event                                                                                                          |
| Exceptions             | Regulatory or statutory corrections require separate Finance governance                                                                                                                                                       |
| Audit Requirement      | Record period, original event, correction event, approver, reason, and timestamp                                                                                                                                              |
| Business Rationale     | Prevents retrospective tampering and protects financial reporting integrity                                                                                                                                                   |
| Future Extension       | Accounting period and external ERP integration may extend this rule                                                                                                                                                           |
| Architecture Alignment | Aligns with BPFA v1.2 immutable financial records and no hard delete principles                                                                                                                                               |

#### FBR-GOV-010 - Approval Matrix Baseline

| Field                  | Rule                                                                                                                                                                                                            |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-010                                                                                                                                                                                                     |
| Rule Name              | Approval Matrix Baseline                                                                                                                                                                                        |
| Purpose                | Establish baseline governance for high-risk financial actions                                                                                                                                                   |
| Business Rule          | Discounts, refunds, cancellations, adjustments, reversals, write-offs, bad debt classification, period corrections, and high-risk holds must follow role-based, risk-based, and threshold-based approval policy |
| Validation             | Action type, risk level, actor role, approval role, reason, and approval outcome must be known                                                                                                                  |
| Allowed Actors         | Authorized approvers defined by hospital financial governance                                                                                                                                                   |
| Restricted Actors      | Requesters approving their own restricted actions unless explicitly allowed by policy; unauthorized users                                                                                                       |
| Preconditions          | Financial action requires approval based on type, risk, role, or threshold                                                                                                                                      |
| Postconditions         | Action proceeds only after approval or remains blocked/escalated                                                                                                                                                |
| Exceptions             | Emergency operational handling may defer approval only where future policy allows, without bypassing audit                                                                                                      |
| Audit Requirement      | Record requester, approver, decision, reason, timestamp, and escalation path                                                                                                                                    |
| Business Rationale     | Prevents fraud, conflict of interest, and uncontrolled financial concessions                                                                                                                                    |
| Future Extension       | Numeric thresholds and approval chains will be defined in later financial governance design                                                                                                                     |
| Architecture Alignment | Aligns with BPFA v1.2 Financial Responsibility Matrix, Finance oversight, and audit principles                                                                                                                  |

#### FBR-GOV-011 - Collections Governance

| Field                  | Rule                                                                                                                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule ID                | FBR-GOV-011                                                                                                                                                                                                          |
| Rule Name              | Collections Governance                                                                                                                                                                                               |
| Purpose                | Govern follow-up and resolution of outstanding balances                                                                                                                                                              |
| Business Rule          | Outstanding balances may enter collections based on eligibility such as age, amount, payer type, discharge status, patient category, or Finance policy; collection activity must not modify ledger balance by itself |
| Validation             | Outstanding amount, invoice, patient/payer responsibility, eligibility reason, collection owner, and status must be known                                                                                            |
| Allowed Actors         | Billing Department for operational follow-up; Finance Department for governance and escalation                                                                                                                       |
| Restricted Actors      | Clinical departments, auditors for mutation, patients except future self-service payment flows                                                                                                                       |
| Preconditions          | Outstanding balance exists and is eligible for collection follow-up                                                                                                                                                  |
| Postconditions         | Collection status is tracked until paid, held, disputed, written off, classified as bad debt, or otherwise resolved through approved financial workflow                                                              |
| Exceptions             | Insurance Hold, Dispute Hold, Compliance Hold, or Administrative Hold may pause collection                                                                                                                           |
| Audit Requirement      | Record collection owner, actions, status changes, holds, outcomes, and timestamps                                                                                                                                    |
| Business Rationale     | Supports revenue cycle management without bypassing PFA ledger integrity                                                                                                                                             |
| Future Extension       | External collection agency and automated reminder workflows may extend this rule                                                                                                                                     |
| Architecture Alignment | Aligns with BPFA v1.2 outstanding, Patient Financial Ledger, and Finance governance principles                                                                                                                       |

### Validation Rules

| Validation        | Requirement                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------- |
| Governance actor  | Finance or authorized Billing actor must be known for governance actions                     |
| Reason required   | Governance actions require reason                                                            |
| Approval required | High-risk governance actions require approval according to Approval Matrix                   |
| Ledger protection | Holds, collections, and reconciliation classifications do not directly modify ledger balance |
| Period integrity  | Closed periods cannot be directly mutated                                                    |

### Exception Rules

| Exception                    | Handling                                           |
| ---------------------------- | -------------------------------------------------- |
| Unapproved governance action | Block and audit where appropriate                  |
| Reconciliation discrepancy   | Classify as unreconciled until resolved            |
| Closed period correction     | Use approved correction event, not direct mutation |
| Collection hold              | Pause collection without changing ledger balance   |

### Actor Responsibilities

| Actor                | Responsibility                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| Billing Department   | Request corrections, collect payments, perform operational follow-up, prepare shift/daily close data |
| Finance Department   | Approve financial governance actions, reconcile, close periods, classify write-offs/bad debt         |
| Clinical Departments | Provide charge evidence only; no financial governance mutation                                       |
| Auditor              | Review governance evidence without mutation                                                          |

### Business Notes

Financial governance rules define control behavior, not implementation. They preserve BPFA ownership boundaries while preparing the rules baseline for enterprise finance operations.

### Future Considerations

Numeric thresholds, exact approval chains, payment gateway settlement formats, external collections, and accounting integration must be defined in later architecture phases.

### Architecture Alignment

Aligned with BPFA v1.2 Financial Responsibility Matrix, Financial Ownership Principle, immutable ledger, auditability, and Finance Department governance.

## 21. Future Business Rules

### Purpose

Future rules identify approved extension areas without implementing or redesigning BPFA.

### Business Rules

| Future Area         | Future Business Rule Direction                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| Pharmacy Billing    | Pharmacy sale creates Charge Sheet and Patient Charges; invoice remains Billing-owned          |
| IPD Billing         | Daily and event-based IPD charges post to PFA before discharge invoice                         |
| Radiology           | Imaging orders create Charge Sheets following same verification and posting model              |
| Emergency           | Emergency charges may be documented after urgent service but must still be verified and posted |
| Insurance           | Payer responsibility may divide outstanding balance but must not bypass PFA                    |
| Corporate Billing   | Corporate payer invoices may extend invoice responsibility rules                               |
| Payment Gateway     | Gateway status may extend Payment lifecycle without changing receipt rule                      |
| Credit/Debit Notes  | May formalize adjustment and reversal outputs                                                  |
| Approval Thresholds | Discounts, refunds, cancellations, and adjustments may require amount-based approvals          |

### Validation Rules

Future extensions must not contradict BPFA v1.2.

### Exception Rules

Any required architectural change must go through Architecture Change Request.

### Actor Responsibilities

Enterprise Architecture Governance Board owns approval of future business-rule changes.

### Business Notes

Future rules are directional only and do not authorize implementation.

### Future Considerations

Each future area requires its own business rule, domain, database, API, frontend, and QA freeze.

### Architecture Alignment

Aligned with BPFA future scalability.

## 22. Architecture Compliance

| BPFA v1.2 Frozen Principle                                       | FBR-1 Compliance |
| ---------------------------------------------------------------- | ---------------- |
| Patient Financial Account is financial source of truth           | PASS             |
| Patient Financial Account is a Patient Financial Ledger          | PASS             |
| Departments generate Charge Sheets only                          | PASS             |
| Departments never generate invoices                              | PASS             |
| Charge Sheets contain one or more Patient Charges                | PASS             |
| Every Patient Charge belongs to exactly one Charge Sheet         | PASS             |
| Verified Charges are posted to PFA                               | PASS             |
| Billing Department generates Final Invoice                       | PASS             |
| Payments are performed against Invoice                           | PASS             |
| Receipts are generated after successful payment                  | PASS             |
| Billing Service Catalog owns pricing                             | PASS             |
| Financial records are immutable                                  | PASS             |
| Financial records cannot be hard deleted                         | PASS             |
| Historical prices remain unchanged                               | PASS             |
| Finance Department governs reconciliation and financial controls | PASS             |
| Holds do not modify Patient Financial Ledger balance             | PASS             |
| Closed financial periods preserve immutable history              | PASS             |

## 23. Business Rule Decision Log

| Decision ID | Decision                                                                                             | Rationale                                       | BPFA Mapping                                                |
| ----------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| FBR-DL-001  | Charges originate only from Charge Sheets                                                            | Preserves departmental source accountability    | ADR-BPFA-002, ADR-BPFA-011                                  |
| FBR-DL-002  | Only Verified Charges may be posted                                                                  | Prevents unsupported billing                    | ADR-BPFA-004                                                |
| FBR-DL-003  | Invoice creation uses Posted Charges only                                                            | Preserves PFA as source of truth                | ADR-BPFA-001, ADR-BPFA-005                                  |
| FBR-DL-004  | Payment must target invoice unless advance                                                           | Preserves formal settlement                     | ADR-BPFA-006                                                |
| FBR-DL-005  | Receipts require Completed payment                                                                   | Prevents false proof of payment                 | ADR-BPFA-007                                                |
| FBR-DL-006  | Corrections use adjustment/reversal/refund                                                           | Preserves immutable history                     | ADR-BPFA-008                                                |
| FBR-DL-007  | Discounts and refunds require authorization and reason                                               | Prevents fraud and revenue leakage              | Security and Audit Principles                               |
| FBR-DL-008  | Balance is ledger-derived                                                                            | Prevents manual financial tampering             | Patient Financial Ledger                                    |
| FBR-DL-009  | Payment allocation is governed separately from payment completion                                    | Prevents unapplied cash and allocation disputes | ADR-BPFA-006, Patient Financial Ledger                      |
| FBR-DL-010  | Financial governance controls closing, reconciliation, holds, write-offs, bad debt, and period locks | Protects enterprise financial controls          | ADR-BPFA-008, ADR-BPFA-009, Financial Responsibility Matrix |
| FBR-DL-011  | Finalized invoices cannot be reopened for mutation                                                   | Protects invoice immutability                   | ADR-BPFA-005, ADR-BPFA-008                                  |
| FBR-DL-012  | Collections follow-up does not directly mutate ledger balance                                        | Preserves outstanding balance integrity         | Patient Financial Ledger                                    |

## 24. Business Rule Traceability Appendix

| Rule Family                     | Rule IDs                        | BPFA Principle / ADR Mapping                                                            |
| ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------- |
| Charge Rules                    | FBR-CHG-001 through FBR-CHG-007 | ADR-BPFA-002, ADR-BPFA-003, ADR-BPFA-004, ADR-BPFA-008, ADR-BPFA-009, ADR-BPFA-011      |
| Charge Sheet Rules              | FBR-CS-001 through FBR-CS-003   | ADR-BPFA-002, ADR-BPFA-011, Charge Sheet Ownership Matrix                               |
| Patient Financial Account Rules | FBR-PFA-001 through FBR-PFA-003 | ADR-BPFA-001, ADR-BPFA-012, Patient Financial Ledger                                    |
| Invoice Rules                   | FBR-INV-001 through FBR-INV-007 | ADR-BPFA-001, ADR-BPFA-005, ADR-BPFA-008, Invoice Lifecycle                             |
| Payment Rules                   | FBR-PAY-001 through FBR-PAY-006 | ADR-BPFA-006, Payment Lifecycle, Patient Financial Ledger                               |
| Receipt Rules                   | FBR-RCT-001 through FBR-RCT-002 | ADR-BPFA-007, Receipt Model                                                             |
| Discount Rules                  | FBR-DSC-001                     | Billing Service Catalog, Security Principles, Audit Principles                          |
| Refund Rules                    | FBR-RFD-001                     | Patient Financial Ledger, Payment Lifecycle, Audit Principles                           |
| Adjustment Rules                | FBR-ADJ-001                     | ADR-BPFA-008, ADR-BPFA-009, Patient Financial Ledger                                    |
| Cancellation Rules              | FBR-CAN-001                     | Charge Lifecycle, Invoice Lifecycle, No Hard Delete                                     |
| Business Validation Rules       | FBR-VAL-001 through FBR-VAL-002 | Security Principles, Tenant Isolation, Audit Principles                                 |
| Business Exception Rules        | FBR-EXC-001                     | Patient Financial Ledger, Financial Event Timeline                                      |
| Audit Rules                     | FBR-AUD-001                     | Audit Principles                                                                        |
| Security Rules                  | FBR-SEC-001                     | Security Principles                                                                     |
| Financial Governance Rules      | FBR-GOV-001 through FBR-GOV-011 | ADR-BPFA-008, ADR-BPFA-009, ADR-BPFA-012, ADR-BPFA-014, Financial Responsibility Matrix |

## 25. Review Checklist

| Review Item                                                                                 | Status |
| ------------------------------------------------------------------------------------------- | ------ |
| No database design included                                                                 | PASS   |
| No API design included                                                                      | PASS   |
| No UI design included                                                                       | PASS   |
| No implementation code included                                                             | PASS   |
| All rules align with BPFA v1.2                                                              | PASS   |
| Rule IDs are present                                                                        | PASS   |
| Rules are business-focused                                                                  | PASS   |
| Rules cover charges                                                                         | PASS   |
| Rules cover Charge Sheets                                                                   | PASS   |
| Rules cover PFA ledger                                                                      | PASS   |
| Rules cover invoices                                                                        | PASS   |
| Rules cover payments                                                                        | PASS   |
| Rules cover receipts                                                                        | PASS   |
| Rules cover discounts, refunds, adjustments, and cancellations                              | PASS   |
| Rules cover validation and exceptions                                                       | PASS   |
| Rules cover audit and security                                                              | PASS   |
| Rules cover payment allocation and settlement                                               | PASS   |
| Rules cover credit note and debit note governance                                           | PASS   |
| Rules cover write-off and bad debt                                                          | PASS   |
| Rules cover financial holds and collections                                                 | PASS   |
| Rules cover cashier shift closing, daily closing, reconciliation, and unreconciled payments | PASS   |
| Rules cover financial period lock and approval matrix baseline                              | PASS   |
| Rule traceability appendix added                                                            | PASS   |
| Future extensions are identified without implementation                                     | PASS   |

## 26. Architecture Readiness

| Readiness Category         |  Score | Notes                                                                                                              |
| -------------------------- | -----: | ------------------------------------------------------------------------------------------------------------------ |
| BPFA Alignment             | 98/100 | Fully aligned with frozen BPFA v1.2                                                                                |
| Business Rule Completeness | 97/100 | Incorporates EARB findings for allocation, settlement, governance, holds, closing, collections, and period control |
| Auditability               | 96/100 | Every major financial event includes audit requirement                                                             |
| Testability                | 95/100 | Rules are atomic and can be translated into acceptance criteria                                                    |
| Future Scalability         | 95/100 | Future modules can reuse charge sheet, ledger, allocation, and governance model                                    |
| Implementation Readiness   | 93/100 | Ready for final architecture review before Financial Domain Model                                                  |

## Architecture Recommendation

Approve FBR-1 v1.1 for Final Architecture Review as the revised Financial Business Rules baseline for the Billing & Patient Financial Account module. This document is not frozen and does not authorize implementation.

## Document Readiness Score

Overall Document Readiness Score: 96/100.

## Next Phase Recommendation

The recommended next phase is Financial Domain Model (DM-1).

## Revision Summary

| Revision Item                     | Status                                                                     |
| --------------------------------- | -------------------------------------------------------------------------- |
| Total review findings received    | 12                                                                         |
| Total review findings implemented | 12                                                                         |
| Deferred items                    | None                                                                       |
| BPFA compliance confirmation      | Confirmed; FBR-1 v1.1 remains aligned with BPFA Business Architecture v1.2 |
| Architecture readiness            | READY FOR FINAL ARCHITECTURE REVIEW                                        |

Implemented findings:

| Finding ID                                                                                                | Implementation Status |
| --------------------------------------------------------------------------------------------------------- | --------------------- |
| AR-FBR-001 Payment Allocation                                                                             | Implemented           |
| AR-FBR-002 Credit Note / Debit Note Governance                                                            | Implemented           |
| AR-FBR-003 Write-Off and Bad Debt                                                                         | Implemented           |
| AR-FBR-004 Financial Hold / Billing Hold                                                                  | Implemented           |
| AR-FBR-005 Cashier Shift Closing, Daily Closing, End-of-Day Reconciliation, Unreconciled Payment Handling | Implemented           |
| AR-FBR-006 Financial Period Lock                                                                          | Implemented           |
| AR-FBR-007 Approval Matrix Baseline                                                                       | Implemented           |
| AR-FBR-008 Invoice Reopening Policy                                                                       | Implemented           |
| AR-FBR-009 Business Rule Traceability                                                                     | Implemented           |
| AR-FBR-010 Financial Governance Rule Organization                                                         | Implemented           |
| AR-FBR-011 Settlement Rules                                                                               | Implemented           |
| AR-FBR-012 Collections Rules                                                                              | Implemented           |

## Architecture Baseline

| Baseline Attribute         | Value                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| Baseline ID                | FBR-BASELINE-001                                                                                        |
| Baseline Name              | Financial Business Rules Baseline                                                                       |
| Version                    | v1.2                                                                                                    |
| Status                     | Frozen                                                                                                  |
| Owner                      | Enterprise Architecture Board                                                                           |
| Business Owner             | Billing Department                                                                                      |
| Approval Authority         | Enterprise Architecture Governance Board                                                                |
| Dependent Documents        | BPFA Business Architecture v1.2                                                                         |
| Future Dependent Documents | Financial Domain Model (DM-1), Database Model, API Specification, Frontend Architecture, Implementation |

## Architecture Freeze Certificate

| Certificate Attribute         | Value                                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Document Name                 | Financial Business Rules (FBR-1)                                                                                                                                                                             |
| Version                       | v1.2                                                                                                                                                                                                         |
| Freeze Date                   | 2026-07-24                                                                                                                                                                                                   |
| Architecture Status           | ARCHITECTURE FROZEN                                                                                                                                                                                          |
| Approved By                   | Enterprise Architecture Governance Board                                                                                                                                                                     |
| Architecture Review Completed | Yes                                                                                                                                                                                                          |
| Baseline ID                   | FBR-BASELINE-001                                                                                                                                                                                             |
| Certification Statement       | This document has successfully completed Enterprise Architecture Review and is certified as the official immutable Financial Business Rules baseline. Future architectural work shall inherit this baseline. |

## Governance Rules

| Governance Area              | Rule                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------ |
| Business Rule Change Control | Business rules cannot be modified directly after freeze                        |
| Architecture Change Request  | Any change requires a formal Architecture Change Request (ACR)                 |
| Future Enhancements          | Future enhancements require Architecture Review before adoption                |
| Downstream Alignment         | Downstream artifacts shall remain aligned with this baseline                   |
| Architecture Decisions       | Architecture decisions remain authoritative                                    |
| Traceability                 | Traceability to BPFA v1.2 and FBR rule IDs shall be preserved                  |
| Business Ownership           | Business ownership shall not change without governance approval                |
| Baseline Integrity           | This frozen baseline must not be altered outside approved governance processes |

## Immutable Baseline Statement

The Financial Business Rules document is now frozen.

It represents the authoritative business rule baseline for the Hospital Management System Billing & Patient Financial Account domain.

It is the source of truth for all downstream financial architecture.

No direct modifications are permitted.

Future revisions require controlled governance through an approved Architecture Change Request.

## Downstream Architecture Dependencies

All future architecture, design, implementation, and testing work must conform to this Financial Business Rules baseline.

| Downstream Area               | Dependency Requirement                                                            |
| ----------------------------- | --------------------------------------------------------------------------------- |
| Financial Domain Model (DM-1) | Must translate frozen business rules into enterprise domain models                |
| Database Design               | Must represent rule-governed financial concepts without changing business meaning |
| API Contracts                 | Must expose behavior consistent with frozen business rules                        |
| Application Services          | Must enforce frozen business rules without bypassing BPFA ownership               |
| Frontend                      | Must support workflows consistent with frozen business behavior                   |
| Backend                       | Must implement the frozen rules without introducing contradictory behavior        |
| Reporting                     | Must derive reports from rule-compliant financial history                         |
| Integration                   | Must preserve BPFA and FBR rule ownership across modules                          |
| Testing                       | Must validate rule conformance                                                    |
| Audit                         | Must preserve traceability and governance evidence                                |

## Freeze Summary

| Freeze Item                       | Status                                               |
| --------------------------------- | ---------------------------------------------------- |
| Architecture Reviews Completed    | Completed                                            |
| Business Rule Review Completed    | Completed                                            |
| Governance Review Completed       | Completed                                            |
| BPFA Alignment Verified           | Verified                                             |
| Architecture Integrity Verified   | Verified                                             |
| Ready for Domain Modeling         | Yes                                                  |
| Ready for Database Design         | Yes, after DM-1                                      |
| Ready for API Design              | Yes, after DM-1 and database design alignment        |
| Ready for Implementation Planning | Yes, after downstream architecture and design phases |

## Next Architecture Phase

The next approved architecture activity is Financial Domain Model (DM-1).

Purpose:

Translate the frozen BPFA Business Architecture v1.2 and frozen Financial Business Rules FBR-1 v1.2 into enterprise domain models, including business entities, aggregate boundaries, ownership rules, lifecycle invariants, and domain events.

Implementation remains not approved until downstream architecture and design artifacts are completed and approved.

## Architecture Certification Statement

The Financial Business Rules (FBR) Version 1.2 is hereby certified as the official Architecture Baseline for the Hospital Management System Billing & Patient Financial Account domain.

This document is designated ARCHITECTURE FROZEN and shall serve as the authoritative source for all downstream domain modeling, database design, API design, application development, testing, and future architectural governance.
