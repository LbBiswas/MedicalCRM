# Billing Component Architecture

## 1. Document Information

| Attribute       | Value                                                                                                                                                |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project         | Hospital Management System                                                                                                                           |
| Module          | Billing Frontend                                                                                                                                     |
| Document Type   | Component Architecture                                                                                                                               |
| Version         | v1.0                                                                                                                                                 |
| Status          | Draft for Architecture Review                                                                                                                        |
| Author          | Enterprise Component Architecture Board                                                                                                              |
| Date            | 2026-07-24                                                                                                                                           |
| Source of Truth | Billing Frontend Business Architecture v1.1, Billing Frontend Information Architecture v1.1, Billing UI Navigation Flow v1.1                         |
| Scope           | Component hierarchy, responsibilities, ownership, composition, communication, lifecycle, state ownership, reuse, and governance for Billing Frontend |

## 2. Version History

| Version |       Date | Description                                     | Status                        |
| ------- | ---------: | ----------------------------------------------- | ----------------------------- |
| v1.0    | 2026-07-24 | Initial Billing Frontend Component Architecture | Draft for Architecture Review |

## 3. Purpose

This document defines the Component Architecture for the Billing Frontend. It decomposes the approved billing workflows into business-aligned component responsibilities and boundaries before technical architecture or implementation begins.

The component architecture preserves the frozen Billing Business Architecture, Information Architecture, and Navigation Flow. It does not define visual design, routing implementation, APIs, backend logic, database design, or frontend code.

## 4. Scope

### Included

| Area                      | Component Architecture Scope                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| Billing Module            | Root composition and domain-level ownership                                                         |
| Patient Financial Account | Account summary, ledger, related financial records, and account context components                  |
| Charge Sheet              | Charge sheet list, detail, entry, review, verification, posting, and history components             |
| Invoice                   | Invoice list, detail, line review, payable state, and payment entry components                      |
| Payment                   | Payment list, detail, allocation, collection, and receipt navigation components                     |
| Receipt                   | Receipt detail, proof, reference, and history components                                            |
| Refund                    | Refund request, review, approval, completion, and source reference components                       |
| Financial Adjustment      | Adjustment request, review, approval, application, and affected-object reference components         |
| Shared Components         | Search, filters, summaries, timelines, history, audit, alerts, validation, and reference components |

### Not Included

| Area                    | Exclusion                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------- |
| UI design               | No layout, styling, wireframes, visual hierarchy, or visual interaction specification   |
| Frontend implementation | No React code, props, hooks, state libraries, routing code, or component implementation |
| API design              | No endpoint, DTO, request, or response contract design                                  |
| Backend implementation  | No controller, service, repository, permission, or lifecycle changes                    |
| Database design         | No schema, persistence, or migration design                                             |
| Business rule changes   | Frozen business architecture remains authoritative                                      |

## 5. Architecture Principles

| Principle                     | Component Architecture Meaning                                                                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single Responsibility         | Each component owns one business presentation responsibility                                                                                        |
| High Cohesion                 | Related billing information and actions are grouped by business context                                                                             |
| Low Coupling                  | Components depend on stable business context, not unrelated module internals                                                                        |
| Composition Over Inheritance  | Complex billing workflows are composed from smaller business components                                                                             |
| Feature Isolation             | PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment components remain independently understandable                                 |
| Shared Component Reuse        | Common business presentation patterns are reused without duplicating billing logic                                                                  |
| Business-Driven Decomposition | Component boundaries follow financial workflows and information ownership                                                                           |
| Scalability                   | Future Insurance, Corporate Billing, Collections, Settlement, Gateway, and Reporting components can be added without redesigning current boundaries |
| Maintainability               | Component responsibilities remain explicit and reviewable                                                                                           |
| Testability                   | Components expose clear business inputs, outputs, states, and boundaries for downstream testing                                                     |
| Implementation Independence   | This document defines architecture, not code or technical mechanics                                                                                 |

## 6. Component Hierarchy

```text
Billing Module
  -> Billing Shell / Root Composition
  -> Billing Dashboard Composition
  -> Patient Financial Account
     -> Account Summary
     -> Ledger Summary
     -> Related Financial Records
     -> Account Activity History
  -> Charge Sheet
     -> Charge Sheet Search
     -> Charge Sheet List
     -> Charge Sheet Detail
     -> Charge Entry
     -> Charge Review
     -> Charge Verification
     -> Charge Posting
     -> Charge Sheet Timeline
  -> Invoice
     -> Invoice Search
     -> Invoice List
     -> Invoice Detail
     -> Invoice Line Review
     -> Invoice Payment Readiness
  -> Payment
     -> Payment Search
     -> Payment List
     -> Payment Detail
     -> Payment Collection
     -> Payment Allocation Summary
  -> Receipt
     -> Receipt Search
     -> Receipt Detail
     -> Receipt Proof Summary
  -> Refund
     -> Refund Search
     -> Refund Detail
     -> Refund Request
     -> Refund Approval
     -> Refund Source Reference
  -> Financial Adjustment
     -> Adjustment Search
     -> Adjustment Detail
     -> Adjustment Request
     -> Adjustment Approval
     -> Affected Object Reference
  -> Shared Billing Components
     -> Search
     -> Filters
     -> Financial Summary
     -> Timeline
     -> History
     -> Approval Summary
     -> Audit Summary
     -> Status Summary
     -> Document Viewer
     -> Reference Viewer
     -> Warning Summary
     -> Validation Summary
     -> Business Alerts
     -> Role Indicators
```

| Component Category    | Responsibility                                                                  |
| --------------------- | ------------------------------------------------------------------------------- |
| Root Components       | Establish billing module composition and domain-level page ownership            |
| Feature Components    | Own module-specific billing information and workflows                           |
| Business Components   | Present business records, status, decisions, history, and evidence              |
| Shared Components     | Present reusable billing information patterns without owning a billing workflow |
| Supporting Components | Provide summaries, references, warnings, validation, and activity context       |
| Review Components     | Support verification, approval, audit, and exception review responsibilities    |
| Search Components     | Present search/filter/sort responsibilities for financial records               |
| Summary Components    | Present high-level financial/account/document information                       |
| History Components    | Present lifecycle and activity history                                          |
| Approval Components   | Present approval state, reason, authority, and outcome evidence                 |

## 7. Component Responsibilities

| Component                     | Purpose                                      | Business Responsibility                                                | Owned Information                    | Consumed Information                            | Produced Information                       | Dependencies                | Business Preconditions                           | Business Exit Conditions                          |
| ----------------------------- | -------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------- | ------------------------------------------ | --------------------------- | ------------------------------------------------ | ------------------------------------------------- |
| Billing Root Composition      | Own Billing module composition               | Coordinate top-level billing areas                                     | Billing domain context               | User role, hospital context, navigation context | Billing domain availability                | Frozen billing architecture | Authorized billing access                        | User leaves Billing                               |
| Billing Dashboard Composition | Present billing entry and work areas         | Guide users to worklists and patient/account context                   | Work area visibility                 | Role visibility, financial queue summaries      | Selected work area                         | Billing Root                | Billing user authorized                          | Work area opened                                  |
| PFA Summary                   | Present patient financial source of truth    | Summarize account identity and financial position                      | Account summary display              | Patient, account, ledger summary                | Selected account context                   | PFA feature                 | PFA exists and user authorized                   | User opens child financial object or exits        |
| Ledger Summary                | Present financial movement summary           | Communicate account activity without mutating evidence                 | Ledger presentation                  | PFA activity                                    | Ledger visibility context                  | PFA Summary                 | Ledger data available                            | User reviews or opens related record              |
| Charge Sheet Detail           | Present charge source document               | Display lifecycle, lines, source, status, and evidence                 | Charge sheet detail context          | PFA, patient, charge lines                      | Selected charge sheet action context       | Charge Sheet feature        | Charge sheet exists                              | User completes, cancels, or returns               |
| Charge Entry                  | Support charge sheet creation/edit state     | Capture business charge information while allowed                      | In-progress charge sheet information | PFA, patient, eligible services                 | Draft/submitted charge sheet context       | Charge Sheet Detail         | Editable charge state                            | Submitted, saved, cancelled, or returned          |
| Charge Verification           | Support charge approval review               | Present verification decision context                                  | Verification evidence context        | Submitted charge sheet                          | Verified/rejected decision context         | Charge Sheet Detail         | Submitted state and authorized verifier          | Verified, rejected, cancelled, or returned        |
| Charge Posting                | Support movement to posted charge visibility | Present posting decision context                                       | Posting evidence context             | Verified charge sheet                           | Posted charge context                      | Charge Verification         | Verified state and authorized poster             | Posted, blocked, or returned                      |
| Invoice Detail                | Present invoice obligation                   | Display invoice identity, lines, totals, status, and payment readiness | Invoice detail context               | PFA, posted charges, payments                   | Selected invoice action context            | Invoice feature             | Invoice exists or eligible charge context exists | Payment started, cancelled, or returned           |
| Invoice Line Review           | Present invoice coverage evidence            | Show covered posted charges and invoice line meaning                   | Invoice line presentation            | Invoice and charge references                   | Line review context                        | Invoice Detail              | Invoice exists                                   | User returns to invoice detail                    |
| Payment Collection            | Support payment workflow                     | Present collection context for payable invoice                         | Payment entry context                | Invoice, PFA, payment method context            | Completed/failed payment context           | Payment feature             | Payable invoice and authorized cashier           | Payment completed, failed, cancelled, or returned |
| Payment Allocation Summary    | Present payment allocation result            | Explain how payment affects invoice obligations                        | Allocation presentation              | Payment and invoice                             | Allocation visibility context              | Payment Detail              | Payment allocation exists                        | User returns to payment/invoice                   |
| Receipt Proof Summary         | Present proof of payment                     | Show receipt evidence for completed payment                            | Receipt presentation                 | Payment, invoice, PFA                           | Receipt review context                     | Receipt feature             | Completed payment and receipt exist              | User returns to source context                    |
| Refund Request                | Support refund initiation                    | Present source evidence and refund request context                     | Refund request context               | Payment, invoice, PFA                           | Requested refund context                   | Refund feature              | Refundable source and authorization              | Requested, cancelled, or returned                 |
| Refund Approval               | Support refund governance                    | Present approval decision context                                      | Refund approval evidence             | Refund request, source payment/invoice          | Approved/rejected/completed refund context | Refund Detail               | Pending refund and approver authority            | Approved, rejected, completed, or returned        |
| Adjustment Request            | Support correction initiation                | Present affected object and adjustment reason context                  | Adjustment request context           | PFA or affected financial object                | Requested adjustment context               | Adjustment feature          | Correctable context and authorization            | Requested, cancelled, or returned                 |
| Adjustment Approval           | Support correction governance                | Present approval/application context                                   | Adjustment approval evidence         | Adjustment request and affected object          | Applied/rejected adjustment context        | Adjustment Detail           | Pending adjustment and approver authority        | Applied, rejected, or returned                    |
| Audit Summary                 | Present audit evidence                       | Show actor, state, timestamp, and reason where available               | Audit presentation                   | Financial record lifecycle evidence             | Audit review context                       | Shared Billing Components   | User has audit/read authority                    | User returns to record detail                     |

## 8. Component Composition

| Composition Type        | Rule                                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Parent Components       | Root and feature components own business context and compose child components                                           |
| Child Components        | Child components present bounded information for the parent context                                                     |
| Sibling Components      | Siblings coordinate through the parent business context, not through direct ownership of each other                     |
| Nested Composition      | Nested components must remain within the parent workflow boundary                                                       |
| Reusable Composition    | Shared components can be used across features when they do not own feature-specific business behavior                   |
| Shared Composition      | Shared summaries, filters, timelines, alerts, and audit views present common information patterns                       |
| Composition Rules       | Parent context determines child availability, child components report business outcomes to parent context               |
| Composition Constraints | Components must not create alternate workflows, duplicate authoritative financial state, or bypass role/lifecycle rules |

## 9. Feature Components

| Feature                   | Responsibilities                                                 | Contained Components                                                        | Business Boundaries                                                                              | Dependencies                                | Lifecycle                                                       |
| ------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------- | --------------------------------------------------------------- |
| Patient Financial Account | Present primary billing context and related financial records    | Account Summary, Ledger Summary, Related Records, History, Audit Summary    | Does not own charge, invoice, payment, refund, or adjustment workflows beyond navigation/context | Patient context, billing authorization      | Opened, reviewed, navigated, restored, exited                   |
| Charge Sheet              | Present charge entry, review, verification, posting, and history | Search, List, Detail, Entry, Review, Verification, Posting, Timeline        | Does not invoice or collect payment                                                              | PFA, patient, source context, authorization | Draft, Submitted, Verified, Posted, Cancelled, Archived         |
| Invoice                   | Present invoice obligation and payment readiness                 | Search, List, Detail, Line Review, Payment Readiness, Audit Summary         | Does not collect payment directly; leads to Payment feature                                      | PFA, posted charges, authorization          | Created, payable, paid/partially paid, cancelled/refund-related |
| Payment                   | Present collection and allocation                                | Search, List, Detail, Collection, Allocation Summary, Audit Summary         | Does not issue receipt unless payment is completed                                               | Invoice, PFA, cashier authorization         | Pending, completed, failed, voided/refund-related               |
| Receipt                   | Present proof-of-payment evidence                                | Search, Detail, Proof Summary, Reference Viewer, Audit Summary              | Does not mutate completed payment                                                                | Payment, invoice, PFA                       | Issued, retained, reissue evidence where approved               |
| Refund                    | Present controlled money return workflow                         | Search, Detail, Request, Approval, Source Reference, Audit Summary          | Does not mutate receipt or original payment evidence                                             | Payment, invoice, PFA, approval authority   | Requested, Approved, Rejected, Completed, Cancelled             |
| Financial Adjustment      | Present controlled correction workflow                           | Search, Detail, Request, Approval, Affected Object Reference, Audit Summary | Does not mutate original financial record                                                        | PFA, affected object, approval authority    | Requested, Approved, Rejected, Applied, Cancelled               |

## 10. Shared Components

| Shared Component   | Business Responsibility                                                                 |
| ------------------ | --------------------------------------------------------------------------------------- |
| Search             | Locate authorized billing records by approved search context                            |
| Filters            | Narrow financial lists by approved business criteria                                    |
| Financial Summary  | Present account/document financial position at a summary level                          |
| Timeline           | Present lifecycle progression and current business state                                |
| History            | Present retained business activity history                                              |
| Approval Summary   | Present approval requirement, authority, decision, and outcome context                  |
| Audit Summary      | Present actor, timestamp, status, and reason evidence where authorized                  |
| Status Summary     | Present current lifecycle or financial state                                            |
| Document Viewer    | Present financial document evidence without altering source record                      |
| Reference Viewer   | Present source or related financial object context                                      |
| Warning Summary    | Present business warnings such as invalid state, blocked workflow, or restricted action |
| Validation Summary | Present business validation feedback without redefining backend rules                   |
| Business Alerts    | Present high-priority financial conditions and required user attention                  |
| Role Indicators    | Present business authority context where helpful for navigation and governance          |

## 11. Component Communication

| Communication Type           | Business Rule                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parent to Child              | Parent provides business context, visibility boundary, and lifecycle state to child components                                                                |
| Child to Parent              | Child reports selected record, completed action, cancelled flow, blocked state, or review outcome to parent context                                           |
| Sibling Coordination         | Sibling components coordinate through the parent business context                                                                                             |
| Shared Context               | Patient, PFA, invoice, payment, refund, and adjustment context may be shared only within authorized workflow boundaries                                       |
| Business Event Communication | Events such as charge posted, invoice generated, payment completed, receipt issued, refund completed, and adjustment applied update related business contexts |
| Context Sharing              | Shared context must preserve patient, hospital, and financial object meaning                                                                                  |
| Component Isolation          | Feature components must not directly own or mutate another feature's business responsibility                                                                  |
| Communication Constraints    | Communication must not bypass backend authority, RBAC, lifecycle, audit, or tenant isolation                                                                  |

## 12. Component Lifecycle

| Lifecycle Stage   | Component Responsibility                                                              |
| ----------------- | ------------------------------------------------------------------------------------- |
| Creation          | Establish business context and information boundary                                   |
| Activation        | Present authorized information and available business navigation/actions              |
| Interaction       | Support business selection, review, validation, confirmation, approval, or navigation |
| Business Decision | Present the current state and eligible next action without redefining rules           |
| Completion        | Communicate completed workflow outcome to parent context                              |
| Cancellation      | Return to source context without implying business completion                         |
| Error Recovery    | Preserve nearest valid business context and guide user to safe recovery               |
| Deactivation      | Clear or restore context according to navigation architecture                         |

## 13. State Ownership

| State Type                    | Owner                                 | Component Responsibility                                                            |
| ----------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------- |
| Authoritative Financial State | Backend Billing Module                | Present current state without redefining it                                         |
| Patient Context               | Parent Billing/PFA context            | Preserve patient identity across child financial records                            |
| Financial Account Context     | Patient Financial Account feature     | Anchor related charge, invoice, payment, receipt, refund, and adjustment navigation |
| Workflow State                | Feature component parent              | Coordinate child component availability and completion                              |
| Review State                  | Review/approval component parent      | Present decision context and outcome                                                |
| Search/Filter State           | Search and list parent context        | Preserve business search meaning while user remains in that work area               |
| Error State                   | Active parent context                 | Recover to nearest valid business context                                           |
| Audit State                   | Audit Summary / record detail context | Present audit evidence where authorized                                             |

## 14. Reusability Strategy

| Reuse Area              | Strategy                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| Search and Filters      | Use shared business search/filter patterns across billing lists                                            |
| Status and Timeline     | Use shared lifecycle presentation patterns across charge, invoice, payment, refund, and adjustment records |
| Audit and History       | Use shared evidence presentation patterns for financial traceability                                       |
| Approval                | Use shared approval summary patterns while preserving feature-specific workflow ownership                  |
| Financial Summary       | Use reusable summary patterns for account, invoice, payment, refund, and adjustment contexts               |
| Reference Components    | Use shared reference presentation for linked patient/account/document context                              |
| Validation and Warnings | Use shared feedback patterns that do not redefine backend validation                                       |
| Business Alerts         | Use reusable alerts for financial conditions and blocked workflows                                         |

## 15. Architecture Governance

| Governance Rule                   | Requirement                                                                                                            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Preserve business architecture    | Components must not change approved workflows or business rules                                                        |
| Preserve information architecture | Components must respect approved page hierarchy and information ownership                                              |
| Preserve navigation architecture  | Components must follow approved navigation flow and context rules                                                      |
| Preserve backend authority        | Components must not become a source of financial truth                                                                 |
| Preserve RBAC                     | Components must remain role-aware and permission-aligned                                                               |
| Preserve tenant isolation         | Components must not mix hospital or patient financial context                                                          |
| Preserve auditability             | Financial action and review components must keep audit evidence reachable                                              |
| Preserve immutability             | Components must not present immutable records as editable                                                              |
| Avoid duplicate logic             | Shared components must prevent repeated business presentation patterns without centralizing feature business ownership |

## 16. Future Expansion

| Future Area             | Component Expansion Rule                                                              |
| ----------------------- | ------------------------------------------------------------------------------------- |
| Insurance Billing       | Add insurance responsibility components without replacing PFA or invoice ownership    |
| Corporate Billing       | Add sponsor/corporate financial components while preserving patient financial context |
| Payment Gateway         | Add gateway outcome components without changing payment and receipt ownership         |
| Collections             | Add collections components from PFA and invoice contexts                              |
| Finance Settlement      | Add settlement review components from payment and receipt contexts                    |
| Reporting               | Add reporting components separate from transactional components                       |
| Multi-branch Operations | Add branch-aware components without weakening tenant isolation                        |

## 17. Exclusions

This Component Architecture does not define:

| Excluded Area            | Reason                                                                         |
| ------------------------ | ------------------------------------------------------------------------------ |
| UI design                | Reserved for UX/UI design artifacts                                            |
| Wireframes               | Reserved for visual architecture and design                                    |
| React code               | Reserved for implementation sprints                                            |
| Component props or hooks | Reserved for technical architecture and implementation                         |
| Routing                  | Frozen navigation architecture governs flow; technical routing is out of scope |
| APIs                     | Existing backend contracts remain authoritative                                |
| Database                 | Persistence architecture is out of scope                                       |
| Backend behavior         | Backend Billing Architecture remains frozen                                    |
| Business rule changes    | Business Architecture v1.1 remains frozen                                      |

## 18. Architecture Readiness

| Readiness Area                     | Status           |
| ---------------------------------- | ---------------- |
| Business Architecture alignment    | Ready for review |
| Information Architecture alignment | Ready for review |
| Navigation Flow alignment          | Ready for review |
| Component hierarchy                | Ready for review |
| Component responsibilities         | Ready for review |
| Component composition              | Ready for review |
| Shared component boundaries        | Ready for review |
| Feature component boundaries       | Ready for review |
| Communication model                | Ready for review |
| Lifecycle and state ownership      | Ready for review |
| Reusability and governance         | Ready for review |

## 19. Review Checklist

| Review Item                                                                                                    | Status |
| -------------------------------------------------------------------------------------------------------------- | ------ |
| Preserves Billing Frontend Business Architecture v1.1                                                          | Yes    |
| Preserves Billing Frontend Information Architecture v1.1                                                       | Yes    |
| Preserves Billing UI Navigation Flow v1.1                                                                      | Yes    |
| Includes all approved billing modules                                                                          | Yes    |
| Defines root, feature, business, shared, supporting, review, search, summary, history, and approval components | Yes    |
| Defines responsibilities, ownership, and dependencies                                                          | Yes    |
| Defines composition and communication rules                                                                    | Yes    |
| Defines lifecycle and state ownership                                                                          | Yes    |
| Defines reusability strategy                                                                                   | Yes    |
| Defines architecture governance                                                                                | Yes    |
| Avoids UI design                                                                                               | Yes    |
| Avoids implementation details                                                                                  | Yes    |
| Avoids API/database/backend changes                                                                            | Yes    |

## 20. Glossary

| Term                  | Meaning                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Root Component        | Top-level billing composition owner                                                             |
| Feature Component     | Component group responsible for one billing feature area                                        |
| Business Component    | Component responsible for presenting a specific business object, decision, summary, or evidence |
| Shared Component      | Reusable component pattern that does not own feature-specific workflow                          |
| Supporting Component  | Component that supports context, warnings, validation, references, or summaries                 |
| Review Component      | Component used for verification, approval, audit, or exception review                           |
| Component Boundary    | The limit of responsibility and ownership for a component                                       |
| Component Composition | Parent-child assembly of components into business workflows                                     |
| State Ownership       | Responsibility for presenting, preserving, or restoring business state                          |

## 21. References

| Reference                                                      | Purpose                                                                       |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Billing Frontend Business Architecture v1.1                    | Frozen business scope, workflow, persona, constraint, and assumption baseline |
| Billing Frontend Information Architecture v1.1                 | Frozen information hierarchy, ownership, context, and search baseline         |
| Billing UI Navigation Flow v1.1                                | Frozen navigation, context preservation, and recovery baseline                |
| Billing & Patient Financial Account Business Architecture v1.2 | Frozen backend-aligned business architecture baseline                         |
| Financial Business Rules FBR-1                                 | Financial rule source for downstream alignment                                |

## 22. Architecture Baseline Statement

This document is the Component Architecture baseline for the Billing Frontend. It defines component hierarchy, responsibilities, ownership, composition, communication, lifecycle, state ownership, reuse, and governance without defining UI design, routing implementation, APIs, database structures, backend behavior, or frontend code.

All downstream Billing Frontend technical architecture, component design, implementation, and testing documents must conform to this Component Architecture and must not contradict the frozen Billing Frontend Business Architecture v1.1, frozen Billing Frontend Information Architecture v1.1, or frozen Billing UI Navigation Flow v1.1.
