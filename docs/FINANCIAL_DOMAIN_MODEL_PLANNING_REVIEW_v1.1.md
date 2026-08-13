# Financial Domain Model Planning Review

## Document Metadata

| Attribute              | Value                                                     |
| ---------------------- | --------------------------------------------------------- |
| Project                | Hospital Management System                                |
| Domain                 | Billing & Patient Financial Account                       |
| Document               | Financial Domain Model Planning Review                    |
| Version                | v1.1                                                      |
| Date                   | 2026-07-24                                                |
| Status                 | ARCHITECTURE FROZEN                                       |
| Document State         | Baseline                                                  |
| Architecture Status    | Frozen                                                    |
| Planning Status        | Approved                                                  |
| Review Status          | Completed                                                 |
| Architecture Decision  | Approved                                                  |
| Source Baseline 1      | BPFA Business Architecture v1.2 - ARCHITECTURE FROZEN     |
| Source Baseline 2      | Financial Business Rules FBR-1 v1.2 - ARCHITECTURE FROZEN |
| Next Intended Artifact | Financial Domain Model (DM-1)                             |
| Implementation Status  | NOT APPROVED                                              |

## Version History

| Version |       Date | Description                                                       | Status                       |
| ------- | ---------: | ----------------------------------------------------------------- | ---------------------------- |
| v1.0    | 2026-07-24 | Initial Financial Domain Model Planning Review                    | Architecture Planning Review |
| v1.1    | 2026-07-24 | Architecture Freeze after successful Planning Architecture Review | ARCHITECTURE FROZEN          |

## 1. Executive Summary

The purpose of DM-1 is to translate the frozen BPFA Business Architecture and frozen Financial Business Rules into an enterprise domain model. DM-1 must define business concepts, aggregate boundaries, entity ownership, value objects, domain services, domain events, lifecycle ownership, and invariants before any database, API, backend, frontend, or implementation design begins.

The required architecture inheritance path is:

```text
BPFA Business Architecture v1.2
↓
Financial Business Rules FBR-1 v1.2
↓
Financial Domain Model DM-1
↓
Downstream Design and Implementation
```

DM-1 must inherit the frozen business architecture because BPFA v1.2 defines the financial philosophy and ownership model. FBR-1 v1.2 defines the expected business behavior. DM-1 must not reinterpret or redesign those decisions. It must express them as domain boundaries, domain concepts, invariants, and business consistency boundaries.

Key planning conclusion:

The Billing & Patient Financial Account domain should be modeled as a cohesive financial domain with clearly separated sub-domain boundaries. At this planning stage, a single enterprise bounded context with internally separated subdomains appears safest for the first implementation, while preserving future separability for payment settlement, collections, and financial governance.

## 2. Domain Scope

### In Scope

| Area                         | Planning Scope                                                             |
| ---------------------------- | -------------------------------------------------------------------------- |
| Patient Financial Account    | Ledger ownership, financial history, balance integrity                     |
| Charge Sheets                | Department-originated financial source documents                           |
| Patient Charges              | Individual billable obligations originating from Charge Sheets             |
| Billing Service Catalog      | Pricing authority, service version, effective-date governance              |
| Invoices                     | Billing-owned payment demand generated from posted charges                 |
| Payments                     | Invoice settlement and advance handling                                    |
| Payment Allocation           | Allocation of completed payments and advances to invoices                  |
| Receipts                     | Proof of successful payment                                                |
| Refunds                      | Money returned against completed payment or advance                        |
| Adjustments and Reversals    | Immutable correction model                                                 |
| Credit Notes and Debit Notes | Formal correction governance candidates                                    |
| Financial Holds              | Compliance, dispute, insurance, administrative, and collection holds       |
| Collections                  | Outstanding follow-up governance                                           |
| Financial Governance         | Closing, reconciliation, approval matrix, period lock, write-off, bad debt |
| Audit Traceability           | Business-level trace from financial event to actor and source              |

### Out of Scope

| Area                             | Excluded     |
| -------------------------------- | ------------ |
| Database tables                  | Out of scope |
| Prisma models                    | Out of scope |
| REST or GraphQL APIs             | Out of scope |
| Backend services or repositories | Out of scope |
| Frontend screens                 | Out of scope |
| ORM mappings                     | Out of scope |
| ER diagrams                      | Out of scope |
| Class diagrams                   | Out of scope |
| Sequence diagrams                | Out of scope |
| Source code                      | Out of scope |

### Business Responsibilities

| Responsibility                                      | Owner                                   |
| --------------------------------------------------- | --------------------------------------- |
| Charge generation                                   | Clinical / operational departments      |
| Charge verification                                 | Department verification owner           |
| Charge posting                                      | Billing-controlled financial workflow   |
| Invoice generation                                  | Billing Department                      |
| Payment collection                                  | Billing Department / authorized cashier |
| Reconciliation                                      | Finance Department                      |
| Refund, write-off, period lock, bad debt governance | Finance Department                      |
| Audit review                                        | Auditor                                 |

## 3. Domain Boundaries

The frozen BPFA and FBR baselines identify a financial domain made of several strong business boundaries:

| Boundary                  | Purpose                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------- |
| Charge Management         | Capture and verify billable patient charges from departments                                       |
| Patient Financial Account | Maintain ledger-style patient financial history                                                    |
| Billing / Invoice         | Convert posted charges into formal payment demand                                                  |
| Payment and Receipt       | Collect payment against invoices and issue proof of payment                                        |
| Collections               | Govern outstanding follow-up and collection holds                                                  |
| Financial Governance      | Govern approvals, period locks, closings, reconciliation, write-offs, bad debt, credit/debit notes |
| Billing Service Catalog   | Govern billable service pricing and versioning                                                     |

### One Bounded Context or Multiple?

Recommended planning position:

Use one primary bounded context for the initial BPFA financial domain, with explicitly named internal subdomains.

Why:

- BPFA v1.2 makes Patient Financial Account the source of truth.
- FBR-1 v1.2 creates tightly coupled financial invariants across charges, invoices, payments, receipts, adjustments, refunds, allocation, and ledger balance.
- Premature separation into multiple bounded contexts could weaken consistency and ownership clarity.
- The domain can still preserve conceptual boundaries for future modular separation.

Future separability candidates:

| Candidate               | Future Separation Reason                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| Payment Settlement      | Payment gateway, bank settlement, and reconciliation may grow independently               |
| Collections             | Collection workflows may become large and workflow-heavy                                  |
| Billing Service Catalog | Catalog governance may be shared across Pharmacy, IPD, Lab, and Corporate Billing         |
| Financial Governance    | Period locks, daily close, write-off, and bad debt may integrate with ERP/finance systems |

## 4. Bounded Context Candidates

These are candidates only. DM-1 should evaluate and finalize.

| Candidate Context       | Purpose                       | Business Responsibility                                                    | Owner                 | Primary Concepts                                                | Interactions                       | Dependencies            | Justification                                                      |
| ----------------------- | ----------------------------- | -------------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------- | ---------------------------------- | ----------------------- | ------------------------------------------------------------------ |
| BPFA Financial Core     | Central financial behavior    | Preserve PFA ledger, charge posting, invoice, payment, receipt consistency | Billing + Finance     | PFA, Charge, Invoice, Payment, Receipt, Adjustment, Refund      | All financial subdomains           | BPFA, FBR               | Safest initial context because core invariants are tightly related |
| Charge Management       | Department charge origination | Manage Charge Sheets and Patient Charges before posting                    | Departments + Billing | Charge Sheet, Patient Charge, Verification                      | PFA, Catalog, Invoice              | Billing Service Catalog | Department-originated but financially governed                     |
| Billing Service Catalog | Price governance              | Own service pricing, versions, effective dates, approval status            | Hospital Admin        | Billing Service, Category, Pricing Version, Tax/Discount Policy | Charge Management, Invoice         | Master Data             | Shared pricing authority across modules                            |
| Invoice Management      | Formal payment demand         | Generate and govern invoices from posted charges                           | Billing Department    | Invoice, Invoice Line, Invoice Status, Invoice Correction       | PFA, Payment, Receipt              | Posted Charges          | Invoice ownership is frozen to Billing                             |
| Payment and Receipt     | Collection and proof          | Manage payment completion, allocation, receipt issuance                    | Billing + Finance     | Payment, Allocation, Advance, Receipt, Settlement               | Invoice, PFA, Finance Governance   | Invoice                 | Payment is invoice-bound and receipt follows success               |
| Financial Governance    | Controls and reconciliation   | Govern approvals, holds, closings, write-offs, bad debt, period lock       | Finance Department    | Hold, Approval, Closing, Reconciliation, Write-Off, Bad Debt    | Payment, Invoice, PFA, Collections | Finance policy          | Governance concepts have strong ownership and audit demands        |
| Collections             | Outstanding follow-up         | Manage collection eligibility and status                                   | Billing + Finance     | Collection Case, Collection Hold, Collection Outcome            | PFA, Invoice, Payment              | Outstanding balance     | May expand into workflow-heavy future area                         |

## 5. Aggregate Candidate Review

These are candidates only and are not class or database designs.

| Aggregate Candidate       | Purpose                                                                   | Ownership                                               | Lifecycle                                                                                             | Consistency Boundary                                                        | Potential Child Concepts                                                        | Potential Value Objects                                |
| ------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Patient Financial Account | Own patient ledger and financial history                                  | Billing / Finance                                       | Active across patient financial history                                                               | Ledger integrity, balance, outstanding, advance, refund, adjustment history | Ledger Entry, Balance Snapshot, Account Hold                                    | Money, Balance, Ledger Reference, Financial Period     |
| Charge Sheet              | Own department-originated charge group                                    | Source Department                                       | Draft, Submitted, Verified, Cancelled                                                                 | One Charge Sheet contains one or more Patient Charges                       | Patient Charge, Verification Record                                             | Charge Source, Verification Decision, Service Snapshot |
| Patient Charge            | Own billable patient event                                                | Source Department before posting; Billing after posting | Draft, Submitted, Verified, Posted, Partially Invoiced, Fully Invoiced, Cancelled, Adjusted, Reversed | Charge amount, status, catalog trace, invoice coverage                      | Adjustment Reference, Reversal Reference                                        | Money, Quantity, Service Version Snapshot              |
| Billing Service Catalog   | Own billable service definitions and price versions                       | Hospital Admin                                          | Draft, Submitted, Approved, Active, Inactive, Superseded                                              | Catalog version validity and pricing authority                              | Service Version, Pricing Rule, Tax Profile Reference, Discount Policy Reference | Effective Date Range, Service Code, Approval Status    |
| Invoice                   | Own formal payment demand                                                 | Billing Department                                      | Draft, Pending, Partially Paid, Paid, Cancelled, Partially Refunded, Refunded                         | Invoice totals, charge coverage, payment eligibility, immutability          | Invoice Line, Invoice Correction, Invoice Status History                        | Invoice Number, Money, Tax Summary, Discount Summary   |
| Payment                   | Own payment attempt/completion and allocation                             | Billing Department / Finance                            | Pending, Completed, Failed, Void, Partially Refunded, Refunded                                        | Payment amount, method, completion, allocation, refund relationship         | Payment Allocation, Settlement Record, Refund Reference                         | Payment Method, Money, Payment Status                  |
| Receipt                   | Own proof of successful payment                                           | Billing Department                                      | Issued / Reissued Copy                                                                                | Receipt immutability and payment traceability                               | Receipt Copy Record                                                             | Receipt Number, Receipt Reference                      |
| Refund                    | Own returned money event                                                  | Billing + Finance                                       | Requested, Approved, Completed, Rejected candidate lifecycle                                          | Refund amount, approval, payment relationship                               | Refund Approval, Refund Reason                                                  | Money, Approval Decision                               |
| Adjustment                | Own financial correction event                                            | Billing + Finance                                       | Requested, Approved, Applied, Rejected candidate lifecycle                                            | Correction without original mutation                                        | Approval Record, Ledger Impact                                                  | Adjustment Reason, Money                               |
| Financial Governance Case | Own governance workflow for holds, write-off, bad debt, period correction | Finance Department                                      | Open, Approved, Resolved, Rejected candidate lifecycle                                                | Approval, reason, financial governance state                                | Approval Record, Hold Record, Reconciliation Exception                          | Risk Level, Approval Decision, Financial Period        |
| Collection Case           | Own outstanding follow-up                                                 | Billing + Finance                                       | Eligible, Active, On Hold, Completed, Written Off candidate lifecycle                                 | Outstanding follow-up and collection status                                 | Collection Action, Collection Hold                                              | Aging Bucket, Collection Status                        |

## 6. Entity Candidate Review

| Candidate                 | Should Become Entity? | Reasoning                                                              |
| ------------------------- | --------------------- | ---------------------------------------------------------------------- |
| Patient Financial Account | Yes                   | Requires identity and owns patient financial history across time       |
| Ledger Entry              | Likely yes            | Individual financial movements require traceability and audit identity |
| Charge Sheet              | Yes                   | Department source document needs identity and lifecycle                |
| Patient Charge            | Yes                   | Individual billable event needs identity, lifecycle, and audit trace   |
| Billing Service           | Yes                   | Catalog service needs identity, lifecycle, and versioning              |
| Service Version           | Likely yes            | Historical pricing version must be distinguishable                     |
| Invoice                   | Yes                   | Formal financial document with lifecycle and identity                  |
| Invoice Line              | Likely yes            | Requires traceability to charges and invoice coverage                  |
| Payment                   | Yes                   | Financial transaction requires identity and lifecycle                  |
| Payment Allocation        | Likely yes            | Allocation needs independent audit and reconciliation trace            |
| Receipt                   | Yes                   | Proof of payment requires identity and immutability                    |
| Refund                    | Yes                   | Money-return event requires identity and approval trace                |
| Adjustment                | Yes                   | Correction event requires identity and audit evidence                  |
| Reversal                  | Yes                   | Reversal must be traceable and distinct from deletion                  |
| Credit Note               | Candidate entity      | Formal financial artifact may need identity when adopted               |
| Debit Note                | Candidate entity      | Formal financial artifact may need identity when adopted               |
| Financial Hold            | Likely yes            | Holds need lifecycle, owner, release evidence                          |
| Collection Case           | Candidate entity      | Required if collection workflow expands beyond simple status           |
| Daily Closing             | Candidate entity      | Closing event requires identity and reconciliation trace               |
| Cashier Shift Closing     | Candidate entity      | Shift financial summary requires identity                              |
| Financial Period          | Candidate entity      | Period lock and period governance require identity                     |

## 7. Value Object Candidate Review

| Candidate Value Object     | Why It Should Be Immutable                                                |
| -------------------------- | ------------------------------------------------------------------------- |
| Money                      | Amount and currency must be treated consistently                          |
| Quantity                   | Charge quantity should be explicit and validated                          |
| Service Code               | Catalog code should have stable business meaning                          |
| Invoice Number             | Formal document identifier should be immutable after issue                |
| Receipt Number             | Proof-of-payment identifier must not change                               |
| Effective Date Range       | Catalog versions depend on immutable period meaning                       |
| Approval Decision          | Approved/rejected decision should be immutable evidence                   |
| Verification Decision      | Department verification decision should not mutate silently               |
| Ledger Impact              | Debit/credit/adjustment impact should remain auditable                    |
| Payment Method             | Business method should be explicit and validated                          |
| Aging Bucket               | Collection categorization should be deterministic                         |
| Financial Period Reference | Links events to accounting period meaning                                 |
| Reason                     | Cancellation/refund/adjustment/write-off reason should be explicit        |
| Balance Snapshot           | Point-in-time balance view should preserve audit context                  |
| Service Snapshot           | Historical service name/code/price/tax/discount context should not change |

## 8. Domain Service Candidate Review

Domain services should be considered when the operation spans multiple aggregates and cannot naturally belong to one aggregate without creating oversized ownership.

| Candidate Domain Service           | Purpose                                                  | Business Ownership | Dependencies                              |
| ---------------------------------- | -------------------------------------------------------- | ------------------ | ----------------------------------------- |
| Charge Posting Service             | Posts verified charges into PFA                          | Billing Department | Charge Sheet, Patient Charge, PFA         |
| Invoice Generation Service         | Converts posted charges into invoice                     | Billing Department | PFA, Patient Charge, Invoice              |
| Payment Allocation Service         | Allocates payments/advances to invoices                  | Billing + Finance  | Payment, Invoice, PFA                     |
| Ledger Balance Service             | Determines ledger-derived balances                       | Finance oversight  | PFA, Ledger Entries                       |
| Refund Governance Service          | Coordinates refund eligibility and approval              | Finance Department | Payment, Invoice, PFA, Approval           |
| Adjustment Governance Service      | Applies correction policy without mutation               | Billing + Finance  | Charge, Invoice, PFA, Approval            |
| Financial Hold Service             | Applies and releases holds without ledger mutation       | Billing + Finance  | PFA, Invoice, Collection                  |
| Closing and Reconciliation Service | Coordinates shift close, daily close, unreconciled items | Finance Department | Payment, Receipt, Closing, Reconciliation |
| Period Lock Service                | Governs closed period correction behavior                | Finance Department | Financial Period, Ledger Events           |
| Collections Eligibility Service    | Determines if outstanding balance enters collection      | Billing + Finance  | PFA, Invoice, Payment, Holds              |

## 9. Domain Event Candidate Review

| Domain Event Candidate | Trigger                             | Business Meaning                               | Possible Consumers                     | Audit Importance |
| ---------------------- | ----------------------------------- | ---------------------------------------------- | -------------------------------------- | ---------------- |
| ChargeSheetCreated     | Charge Sheet created                | Department initiated financial source document | Audit, Charge Management, PFA planning | High             |
| PatientChargeCreated   | Patient Charge created              | Billable event recorded                        | Audit, Charge Verification             | High             |
| ChargeVerified         | Department verifier approves charge | Charge eligible for posting                    | Billing, Audit                         | High             |
| ChargePostedToPFA      | Verified charge posted              | Ledger debit created                           | PFA, Invoice, Audit                    | Critical         |
| InvoiceGenerated       | Posted charges converted to invoice | Payment demand created                         | Payment, Receipt, Audit                | Critical         |
| InvoiceFinalized       | Draft invoice becomes payable       | Payment allowed                                | Payment, Collections                   | High             |
| PaymentCompleted       | Payment successful                  | Settlement can proceed, receipt can be issued  | Receipt, Allocation, PFA               | Critical         |
| PaymentAllocated       | Payment/advance allocated           | Invoice balance affected                       | Invoice, PFA, Audit                    | Critical         |
| ReceiptIssued          | Successful payment proof issued     | Immutable receipt exists                       | Patient, Audit                         | Critical         |
| RefundApproved         | Refund authorized                   | Money return can proceed                       | Payment, PFA, Finance                  | Critical         |
| AdjustmentApplied      | Financial correction applied        | Ledger updated without mutation                | PFA, Audit                             | Critical         |
| FinancialHoldPlaced    | Hold applied                        | Workflow paused without balance change         | Billing, Collections, Audit            | High             |
| CollectionStarted      | Outstanding enters collection       | Follow-up begins                               | Billing, Finance                       | Medium           |
| DailyClosingCompleted  | Business day closed                 | Finance reconciliation complete                | Finance, Audit                         | Critical         |
| FinancialPeriodLocked  | Period locked                       | Historical direct mutation blocked             | Finance, Audit                         | Critical         |

## 10. Business Invariant Review

Critical invariants DM-1 must preserve:

| Invariant                                                                    | Reason                                   |
| ---------------------------------------------------------------------------- | ---------------------------------------- |
| Patient Financial Account is the source of truth                             | Prevents fragmented financial history    |
| Ledger balance is derived from ledger events                                 | Prevents manual financial tampering      |
| One Charge Sheet contains one or more Patient Charges                        | Preserves department source traceability |
| Every Patient Charge belongs to exactly one Charge Sheet                     | Prevents orphan charges                  |
| Only Verified Charges can be posted                                          | Protects department accountability       |
| Only Posted Charges can be invoiced                                          | Preserves PFA-first architecture         |
| Departments never generate invoices                                          | Preserves ownership separation           |
| Finalized invoices cannot be reopened for mutation                           | Protects invoice immutability            |
| Payments are made against invoices unless advance                            | Preserves formal financial settlement    |
| Receipts require completed payment                                           | Prevents false proof of payment          |
| Financial records cannot be hard deleted                                     | Preserves evidence                       |
| Adjustments and reversals do not mutate original events                      | Preserves immutable history              |
| Holds do not change ledger balance                                           | Prevents hidden balance manipulation     |
| Closed periods cannot be directly modified                                   | Protects finance reporting               |
| Refunds cannot exceed refundable amount                                      | Prevents unauthorized outflow            |
| Payment allocation cannot exceed payment availability or invoice outstanding | Prevents financial inconsistency         |

## 11. Lifecycle Review

| Lifecycle Candidate | Complexity Review                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Charge              | Complex; includes Draft, Submitted, Verified, Posted, Partially Invoiced, Fully Invoiced, Cancelled, Adjusted, Reversed |
| Charge Sheet        | Moderate; drives group-level source and verification behavior                                                           |
| Invoice             | Complex; formal document with Draft, Pending, Partially Paid, Paid, Cancelled, Partially Refunded, Refunded             |
| Payment             | Complex; Pending, Completed, Failed, Void, Partially Refunded, Refunded, plus settlement/reconciliation dimensions      |
| Receipt             | Simple but strict; issued after completed payment and immutable                                                         |
| Adjustment          | Moderate to complex; approval and ledger impact must be governed                                                        |
| Refund              | Moderate to complex; depends on payment, receipt, invoice, approval, and ledger state                                   |
| Collection          | Potentially complex; outstanding, hold, completion, bad debt, write-off interactions                                    |
| Write-Off           | Governance-heavy; Finance-owned and audit-critical                                                                      |
| Financial Hold      | Moderate; hold type, owner, release, and no-balance-change invariant                                                    |
| Financial Period    | Governance-heavy; affects correction eligibility                                                                        |
| Daily Closing       | Reconciliation-heavy; depends on payments, receipts, refunds, voids, shifts                                             |

## 12. Cross-Domain Interaction Review

| Interaction                    | Ownership Boundary                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Charge Sheet to Patient Charge | Source Department owns origin and verification; Billing consumes only verified/postable output |
| Patient Charge to PFA          | Billing-controlled posting moves verified charge into financial ledger                         |
| PFA to Invoice                 | Billing generates invoice from posted charges                                                  |
| Invoice to Payment             | Billing collects payment against invoice                                                       |
| Payment to Receipt             | Receipt is issued only after successful payment                                                |
| Payment to Allocation          | Billing/Finance applies payment or advance to invoice outstanding                              |
| Invoice to Collections         | Outstanding invoices may become collection candidates                                          |
| Governance to PFA              | Holds, write-offs, period locks, and reconciliation govern behavior without bypassing ledger   |
| Catalog to Charges             | Catalog provides price authority and service version snapshot                                  |

## 13. Consistency Boundary Review

### Strong Consistency Required

| Area                                          | Reason                                                              |
| --------------------------------------------- | ------------------------------------------------------------------- |
| Charge posting to PFA                         | Ledger must not miss or duplicate posted charge                     |
| Invoice finalization                          | Invoice totals and included charges must be consistent              |
| Payment completion and invoice balance impact | Outstanding balance must not become inconsistent                    |
| Payment allocation                            | Allocation must not exceed available payment or invoice outstanding |
| Receipt issuance                              | Receipt must not exist without completed payment                    |
| Refund application                            | Refund must not exceed refundable amount                            |
| Period lock correction                        | Closed period invariants must hold                                  |

### Eventual Consistency May Be Acceptable

| Area                           | Reason                                                                    |
| ------------------------------ | ------------------------------------------------------------------------- |
| Reporting summaries            | Reports may refresh asynchronously if source records remain authoritative |
| Dashboard metrics              | Operational metrics may tolerate slight delay                             |
| Notifications                  | Alerts can be eventually delivered                                        |
| Collection reminders           | Follow-up notifications can lag behind ledger updates                     |
| External settlement visibility | Bank/gateway settlement may arrive later than payment completion          |

## 14. Transaction Boundary Review

This section identifies planning concerns only and does not design transactions.

Likely transaction boundary concerns:

| Boundary Concern                     | Planning Reason                                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Posting Verified Charge to PFA       | Charge status and ledger event must not diverge                                                 |
| Invoice Creation from Posted Charges | Invoice and charge invoice-coverage state must remain consistent                                |
| Invoice Finalization                 | Final totals and payable status must be consistent                                              |
| Payment Completion                   | Payment, invoice balance, allocation where applicable, and receipt eligibility must be coherent |
| Payment Allocation                   | Payment availability and invoice outstanding must update consistently                           |
| Refund                               | Refund, payment status, invoice status, and ledger impact must remain coherent                  |
| Adjustment/Reversal                  | Correction event and ledger impact must remain coherent                                         |
| Daily Closing                        | Closing summary and reconciliation exceptions must be coherent                                  |
| Financial Period Lock                | Lock state and allowed correction behavior must be coherent                                     |

## 15. Traceability Planning

DM-1 must maintain traceability through the following chain:

```text
BPFA Principle / ADR
↓
FBR Rule ID
↓
Bounded Context
↓
Aggregate Candidate
↓
Entity / Value Object Candidate
↓
Domain Invariant
↓
Downstream API / Implementation / Test
```

Traceability requirements:

| Traceability Level  | Requirement                                                                           |
| ------------------- | ------------------------------------------------------------------------------------- |
| BPFA to FBR         | Every domain concept must map to frozen business architecture or business rule        |
| FBR to Aggregate    | Every aggregate candidate must identify governing rule families                       |
| Aggregate to Entity | Entity candidates must exist because of lifecycle, identity, ownership, or audit need |
| Entity to API       | Future APIs must not expose behavior that contradicts aggregate ownership             |
| Entity to Test      | Future tests must validate business invariants                                        |

## 16. Naming Standards

Recommended naming conventions for DM-1:

| Artifact Type    | Naming Standard                   | Example                                     |
| ---------------- | --------------------------------- | ------------------------------------------- |
| Bounded Contexts | Business capability noun phrase   | Billing Financial Core                      |
| Aggregates       | Singular business noun            | Invoice, Payment, Patient Financial Account |
| Aggregate Roots  | Same as aggregate business owner  | Invoice, Charge Sheet                       |
| Entities         | Singular identity-bearing concept | Patient Charge, Payment Allocation          |
| Value Objects    | Singular immutable concept        | Money, Service Snapshot                     |
| Domain Services  | Business operation + Service      | Payment Allocation Service                  |
| Domain Events    | Past-tense business event         | Payment Completed                           |
| Policies         | Business concept + Policy         | Refund Approval Policy                      |
| Specifications   | Condition + Specification         | Invoice Eligibility Specification           |
| Repositories     | Aggregate root + Repository       | Invoice Repository                          |

Naming rules:

- Use BPFA and FBR terminology exactly.
- Avoid technical suffixes in business-domain names unless the artifact type requires it.
- Do not invent alternate synonyms for frozen terms.
- Prefer patient-facing and finance-facing language over technical abbreviations.

## 17. Architecture Risks

| Risk                        | Description                                                          | Mitigation                                                                                       |
| --------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Oversized PFA aggregate     | PFA may become too large if it owns every financial concept directly | Separate ledger ownership from operational aggregates while preserving source-of-truth invariant |
| Incorrect invoice ownership | Departments may attempt to own invoices                              | Enforce Billing Department ownership in DM-1 invariants                                          |
| Leaky boundaries            | Payment, invoice, and ledger concepts may mutate each other directly | Define clear aggregate ownership and domain service orchestration candidates                     |
| Anemic domain model         | Rules may be pushed into application services later                  | Convert FBR rules into domain invariants and policies                                            |
| Transaction coupling        | Too many concepts may be forced into one consistency boundary        | Identify strong vs eventual consistency boundaries before implementation                         |
| Duplicate concepts          | Adjustment, reversal, credit note, debit note may overlap            | Define correction taxonomy clearly in DM-1                                                       |
| Domain leakage              | Database/API terms may distort business model                        | Keep DM-1 business-first and implementation-free                                                 |
| Over-normalization          | Excess conceptual splitting may weaken business readability          | Model concepts by lifecycle and ownership, not storage concerns                                  |
| Under-modeling governance   | Holds, closing, period lock, write-off may be treated as flags only  | Treat governance concepts as identity/lifecycle candidates where appropriate                     |

## 18. Readiness Assessment

| Readiness Area                |  Score | Notes                                                      |
| ----------------------------- | -----: | ---------------------------------------------------------- |
| BPFA Baseline Clarity         | 98/100 | Business architecture is frozen and stable                 |
| FBR Completeness              | 96/100 | FBR v1.2 is frozen and governance-ready                    |
| Domain Boundary Clarity       | 92/100 | Candidate boundaries are clear enough for DM-1             |
| Aggregate Candidate Readiness | 91/100 | Strong candidate list exists; finalization belongs to DM-1 |
| Invariant Readiness           | 95/100 | Critical invariants are well-defined                       |
| Governance Readiness          | 94/100 | Finance governance rules are mature                        |
| Traceability Readiness        | 94/100 | Traceability chain is defined                              |
| Overall Readiness             | 94/100 | Ready to proceed to DM-1                                   |

## 19. Recommendations

Recommendation:

Proceed to Financial Domain Model (DM-1).

Reasoning:

- BPFA Business Architecture v1.2 is frozen.
- FBR-1 v1.2 is frozen.
- Core business ownership is stable.
- Financial governance rules are complete enough for domain modeling.
- Candidate bounded contexts, aggregates, entities, value objects, services, events, invariants, and lifecycles are identifiable without additional planning.

DM-1 should not revisit the business philosophy. It should formalize the domain model from the frozen baselines.

## 20. Architecture Planning Checklist

| Planning Area        | Status                       | Notes                                        |
| -------------------- | ---------------------------- | -------------------------------------------- |
| Domain Scope         | Complete                     | BPFA/FBR financial domain scope understood   |
| Bounded Contexts     | Candidate Review Complete    | Finalization deferred to DM-1                |
| Aggregate Candidates | Candidate Review Complete    | Finalization deferred to DM-1                |
| Entities             | Candidate Review Complete    | Identity-bearing concepts identified         |
| Value Objects        | Candidate Review Complete    | Immutable concepts identified                |
| Domain Services      | Candidate Review Complete    | Cross-aggregate operations identified        |
| Domain Events        | Candidate Review Complete    | Business events identified                   |
| Invariants           | Complete                     | Critical invariants identified               |
| Lifecycle            | Candidate Review Complete    | Lifecycle complexity reviewed                |
| Consistency          | Complete                     | Strong/eventual consistency areas identified |
| Transactions         | Planning Concerns Identified | No transaction design performed              |
| Traceability         | Complete                     | BPFA -> FBR -> DM-1 chain defined            |
| Naming               | Complete                     | Naming standards recommended                 |
| Governance           | Complete                     | Risk and governance planning complete        |

## 21. Next Approved Activity

The next approved activity is:

Financial Domain Model (DM-1)

DM-1 shall translate the frozen BPFA Business Architecture v1.2 and frozen FBR-1 v1.2 into the official enterprise domain model for the Billing & Patient Financial Account domain.

DM-1 must remain implementation-free and must not introduce database, API, UI, backend, or code-level decisions.

## Final Planning Decision

The Financial Domain Model Planning Review is complete.

Status: Architecture Planning Review.

Decision: Proceed to Financial Domain Model (DM-1).

## Architecture Baseline

| Baseline Attribute         | Value                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Baseline ID                | DMP-BASELINE-001                                                                                                    |
| Baseline Name              | Financial Domain Model Planning Baseline                                                                            |
| Owner                      | Enterprise Architecture                                                                                             |
| Business Owner             | Billing & Finance Architecture                                                                                      |
| Approval Authority         | Enterprise Architecture Governance Board (EAGB)                                                                     |
| Dependent Documents        | BPFA v1.2; FBR-1 v1.2                                                                                               |
| Future Dependent Documents | Financial Domain Model (DM-1); Logical Data Model; API Contracts; Application Services; Implementation Architecture |

## Planning Freeze Certificate

This certificate confirms that the Financial Domain Model Planning Review has successfully completed the required enterprise governance path.

| Certification Item         | Status              |
| -------------------------- | ------------------- |
| Planning                   | Completed           |
| Architecture Review        | Completed           |
| Governance Assessment      | Completed           |
| Readiness Evaluation       | Completed           |
| Planning Baseline Approval | Approved            |
| Freeze Status              | ARCHITECTURE FROZEN |

The Financial Domain Model Planning Review is now approved as the official planning baseline for the Financial Domain Model (DM-1).

## Governance Rules

| Governance Area       | Rule                                                                                                      |
| --------------------- | --------------------------------------------------------------------------------------------------------- |
| Baseline Immutability | This planning baseline is immutable after freeze                                                          |
| Change Control        | Planning decisions shall not be modified without an approved Architecture Change Request (ACR)            |
| Traceability          | All future domain modeling activities must remain traceable to this baseline                              |
| DM-1 Inheritance      | DM-1 must inherit this planning baseline                                                                  |
| Downstream Alignment  | Future architecture, design, testing, and implementation artifacts must remain aligned with this baseline |
| Governance Approval   | Any deviation requires Enterprise Architecture Governance Board approval                                  |

## Immutable Baseline Statement

This document is now the authoritative planning reference for Financial Domain Model (DM-1).

Future revisions require formal governance approval through an Architecture Change Request.

No direct modifications are permitted outside controlled enterprise architecture governance.

## Downstream Architecture Dependencies

This planning baseline governs the following downstream architecture and delivery artifacts:

| Downstream Artifact           | Governance Requirement                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Financial Domain Model (DM-1) | Must derive bounded contexts, aggregates, entities, value objects, domain services, events, invariants, and lifecycle analysis from this baseline |
| Logical Data Model            | Must preserve domain ownership and invariant meaning from DM-1 and this planning baseline                                                         |
| Database Design               | Must not contradict domain boundaries and business invariants derived from this baseline                                                          |
| API Contracts                 | Must expose behavior consistent with approved domain model and planning baseline                                                                  |
| Application Services          | Must respect domain ownership and consistency boundaries derived from this baseline                                                               |
| Implementation                | Must remain traceable to BPFA v1.2, FBR-1 v1.2, and this planning baseline                                                                        |
| Testing                       | Must validate conformance to baseline-derived domain behavior                                                                                     |
| Integration                   | Must preserve ownership boundaries and traceability across financial and clinical modules                                                         |

Future architecture documents must remain aligned with this baseline.

## Architecture Freeze Summary

| Freeze Item                   | Status    |
| ----------------------------- | --------- |
| Planning Completed            | Completed |
| Architecture Review Completed | Completed |
| Critical Findings             | None      |
| High-Severity Findings        | None      |
| Planning Approved             | Approved  |
| Planning Frozen               | Frozen    |
| Ready for DM-1                | Yes       |

## Next Approved Architecture Activity

The next authorized architecture activity is:

Financial Domain Model (DM-1) Draft Architecture.

DM-1 shall be derived from:

```text
BPFA v1.2
↓
FBR-1 v1.2
↓
Financial Domain Model Planning Baseline v1.1
```

## Architecture Certification Statement

Financial Domain Model Planning Review v1.1 is the official immutable architecture planning baseline for Financial Domain Model (DM-1).

This baseline has successfully completed governance review and architecture approval.

No implementation artifacts are contained within this document.
