# Billing UI Navigation Flow Architecture

## 1. Document Information

| Attribute       | Value                                                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project         | Hospital Management System                                                                                                                                      |
| Module          | Billing Frontend                                                                                                                                                |
| Document Type   | Navigation Flow Architecture                                                                                                                                    |
| Version         | v1.1                                                                                                                                                            |
| Status          | ARCHITECTURE FROZEN                                                                                                                                             |
| Author          | Enterprise Navigation Architecture Board                                                                                                                        |
| Date            | 2026-07-24                                                                                                                                                      |
| Source of Truth | Billing Frontend Business Architecture v1.1 and Billing Frontend Information Architecture v1.1                                                                  |
| Scope           | Navigation flow, workflow progression, context preservation, navigation guards, role-based navigation, deep linking, and recovery behavior for Billing Frontend |

## 2. Version History

| Version |       Date | Description                                                                            | Status                        |
| ------- | ---------: | -------------------------------------------------------------------------------------- | ----------------------------- |
| v1.0    | 2026-07-24 | Initial Billing Frontend Navigation Flow Architecture                                  | Draft for Architecture Review |
| v1.1    | 2026-07-24 | Incorporated approved ARB navigation governance additions                              | Architecture Review Revision  |
| v1.1    | 2026-07-24 | Approved and frozen as official Billing Frontend Navigation Flow Architecture baseline | ARCHITECTURE FROZEN           |

## 3. Purpose

This document defines the Navigation Flow Architecture for the Billing Frontend. It explains how authorized users move through billing information, how workflows progress across financial objects, how context is preserved, and how users recover from interruptions.

This document does not define visual layout, components, routing implementation, APIs, database structures, backend logic, or frontend code.

## 4. Scope

### Included

| Area                      | Navigation Scope                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Patient Financial Account | Navigation into and out of the primary billing context                                     |
| Charge Sheet              | Navigation for charge entry, review, verification, posting, cancellation, and archival     |
| Invoice                   | Navigation from posted charge eligibility to invoice detail and payment collection         |
| Payment                   | Navigation from invoice to payment and related receipt/refund contexts                     |
| Receipt                   | Navigation to proof-of-payment information                                                 |
| Refund                    | Navigation for eligible refund workflows and review                                        |
| Financial Adjustment      | Navigation for controlled correction workflows                                             |
| Role-Based Navigation     | Persona-specific landing, allowed, restricted, approval, and read-only paths               |
| Recovery Navigation       | Back, cancel, close, finish, interrupted flow, error recovery, and state restoration rules |

### Not Included

| Area                  | Exclusion                                                                   |
| --------------------- | --------------------------------------------------------------------------- |
| UI design             | No layouts, wireframes, styling, or component decisions                     |
| Implementation        | No React, Vite, routing code, state management, or technical implementation |
| API design            | No endpoint, DTO, or integration design                                     |
| Backend changes       | No backend behavior, validation, permission, or lifecycle changes           |
| Database design       | No schema, persistence, or migration design                                 |
| Business rule changes | Frozen business architecture remains authoritative                          |

## 5. Navigation Principles

| Principle                                    | Navigation Meaning                                                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Navigation follows business workflow         | Users move through Billing according to approved financial lifecycle                                                |
| PFA remains primary context                  | Patient Financial Account anchors patient-level billing movement                                                    |
| Minimize unnecessary movement                | Related financial records should be reachable from current context                                                  |
| Preserve business context                    | Patient, account, invoice, payment, refund, and adjustment context must remain understandable during navigation     |
| Back navigation must not lose workflow state | Returning should restore the meaningful prior business context                                                      |
| Navigation is role-aware                     | Users see permitted workflow paths according to business authority                                                  |
| Navigation is state-aware                    | Available paths depend on approved lifecycle states                                                                 |
| Navigation is implementation independent     | This document defines behavior, not technical routing or UI construction                                            |
| Navigation is scalable                       | Future Insurance, Corporate Billing, Collections, Gateway, Settlement, and Reporting areas can extend the structure |

## 6. Navigation Philosophy

Billing navigation is patient-centered and workflow-driven. The user begins from either a billing work area or a patient context, then moves into the Patient Financial Account as the primary business context. From there, users navigate into related financial objects such as Charge Sheets, Invoices, Payments, Receipts, Refunds, and Financial Adjustments.

Navigation should help users understand three questions at all times:

| Question                               | Navigation Responsibility                     |
| -------------------------------------- | --------------------------------------------- |
| Whose financial context am I in?       | Preserve patient and PFA context              |
| Which financial object am I acting on? | Preserve document-level context               |
| What can happen next?                  | Present state-aware and role-aware next paths |

## 7. Global Navigation Flow

Approved global navigation sequence:

```text
Billing Dashboard
  -> Patient Search
  -> Patient Financial Account
  -> Charge Sheet
  -> Invoice
  -> Payment
  -> Receipt
  -> Refund
  -> Financial Adjustment
```

| Flow Element           | Navigation Rule                                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Navigation Paths       | Users may enter through Billing Dashboard, patient context, or authorized worklists                                   |
| Return Paths           | Users may return to prior list, patient account, search result, or dashboard context                                  |
| Alternate Paths        | Users may enter Invoice, Payment, Receipt, Refund, or Adjustment directly when authorized and context can be resolved |
| Interrupted Flow       | Interrupted financial workflows should restore the last meaningful business context                                   |
| Business Recovery Flow | Users should be redirected to the nearest authorized parent context when a requested action is unavailable            |

## 8. Module Navigation

### 8.1 Patient Financial Account

| Navigation Attribute     | Definition                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Entry Points             | Billing Dashboard, Patient Search, Patient Detail, related financial records                                    |
| Exit Points              | Billing Dashboard, Patient Detail, Charge Sheets, Invoices, Payments, Receipts, Refunds, Adjustments            |
| Navigation Actions       | View account, review ledger, open related records, initiate allowed financial workflows                         |
| Forward Navigation       | PFA to charge sheet, invoice, payment, receipt, refund, adjustment detail                                       |
| Backward Navigation      | Return to patient detail, patient search results, or billing dashboard                                          |
| Cancel Navigation        | Cancel current workflow and return to PFA when patient/account context remains valid                            |
| Completion Navigation    | Return to PFA or newly created/updated financial record                                                         |
| Error Navigation         | Return to search or dashboard when account cannot be accessed                                                   |
| Exceptional Navigation   | Restricted access routes user away from unauthorized account detail                                             |
| Cross Module Navigation  | Patients and future source modules may open PFA when authorized                                                 |
| Role Based Navigation    | Receptionist and Cashier may have limited visibility; Billing Manager and Auditor may have broader review paths |
| Context Preservation     | Patient and PFA context must remain active while navigating child financial records                             |
| Context Restoration      | Returning from child records restores account summary context                                                   |
| Business Preconditions   | Patient and account context must be resolvable                                                                  |
| Business Exit Conditions | User leaves account, selects different patient, or completes a child workflow                                   |

### 8.2 Charge Sheet

| Navigation Attribute     | Definition                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Entry Points             | PFA, Billing Dashboard, Charge Sheet worklist                                                                  |
| Exit Points              | PFA, Charge Sheet list, Invoice eligibility context                                                            |
| Navigation Actions       | Create, edit while allowed, submit, verify, post, cancel, archive, view                                        |
| Forward Navigation       | Draft to submit path; submitted to verification path; verified to posting path; posted to invoice eligibility  |
| Backward Navigation      | Return to PFA or charge sheet worklist                                                                         |
| Cancel Navigation        | Cancel charge sheet workflow and return to parent context                                                      |
| Completion Navigation    | After posting, return to PFA or continue to invoice generation context                                         |
| Error Navigation         | If state blocks action, remain in charge sheet detail and expose current business status                       |
| Exceptional Navigation   | Cancelled or archived charge sheets remain viewable but do not continue active workflow                        |
| Cross Module Navigation  | Source module charges may lead into charge sheet context where approved                                        |
| Role Based Navigation    | Billing Executive manages operational flow; Billing Manager handles approvals/exceptions; Auditor reviews only |
| Context Preservation     | Patient and PFA context remains inherited                                                                      |
| Context Restoration      | Returning restores charge sheet list or PFA context                                                            |
| Business Preconditions   | PFA exists; charge sheet is in an eligible state                                                               |
| Business Exit Conditions | Charge sheet is posted, cancelled, archived, or user returns to parent context                                 |

### 8.3 Invoice

| Navigation Attribute     | Definition                                                                  |
| ------------------------ | --------------------------------------------------------------------------- |
| Entry Points             | PFA, posted charge context, invoice worklist                                |
| Exit Points              | PFA, Payment, Receipt, Refund, Invoice list                                 |
| Navigation Actions       | Generate, view, review, cancel where permitted, continue to payment         |
| Forward Navigation       | Posted charges to invoice; payable invoice to payment                       |
| Backward Navigation      | Return to PFA, posted charges, or invoice list                              |
| Cancel Navigation        | Cancel invoice workflow where approved and return to invoice context        |
| Completion Navigation    | After invoice generation, open invoice detail or return to PFA              |
| Error Navigation         | If no posted charges exist, return to PFA or charge sheet detail            |
| Exceptional Navigation   | Cancelled invoices remain reviewable but unavailable for payment collection |
| Cross Module Navigation  | PFA and charge sheet posting contexts may lead to invoice                   |
| Role Based Navigation    | Billing Executive generates; Cashier collects payment; Auditor reviews      |
| Context Preservation     | Patient, PFA, and invoice context are preserved during payment navigation   |
| Context Restoration      | Returning from payment restores invoice detail                              |
| Business Preconditions   | Eligible posted charges exist                                               |
| Business Exit Conditions | Invoice is generated, cancelled, paid, or user returns to parent context    |

### 8.4 Payment

| Navigation Attribute     | Definition                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| Entry Points             | Invoice detail, PFA, payment worklist                                                            |
| Exit Points              | Invoice detail, Receipt detail, Refund context, PFA                                              |
| Navigation Actions       | Record payment, view payment, review allocation, navigate to receipt                             |
| Forward Navigation       | Payable invoice to payment; completed payment to receipt                                         |
| Backward Navigation      | Return to invoice detail, payment list, or PFA                                                   |
| Cancel Navigation        | Cancel payment entry before completion and return to invoice                                     |
| Completion Navigation    | After completed payment, proceed to receipt or invoice detail                                    |
| Error Navigation         | Failed payment returns user to invoice/payment context                                           |
| Exceptional Navigation   | Voided or failed payments remain viewable but do not produce receipt eligibility unless approved |
| Cross Module Navigation  | Invoice and PFA contexts lead into payment                                                       |
| Role Based Navigation    | Cashier performs payment flow; Billing Manager and Auditor review                                |
| Context Preservation     | Patient, PFA, and invoice context remains preserved                                              |
| Context Restoration      | Returning from receipt/refund restores payment or invoice context                                |
| Business Preconditions   | Payable invoice or approved advance scenario exists                                              |
| Business Exit Conditions | Payment completed, failed, cancelled before completion, or user returns                          |

### 8.5 Receipt

| Navigation Attribute     | Definition                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| Entry Points             | Completed payment, invoice detail, PFA, receipt search                                   |
| Exit Points              | Payment detail, invoice detail, PFA, receipt list                                        |
| Navigation Actions       | View receipt, review proof of payment                                                    |
| Forward Navigation       | Completed payment to receipt                                                             |
| Backward Navigation      | Return to payment, invoice, PFA, or receipt list                                         |
| Cancel Navigation        | Not applicable to issued receipt review; close returns to parent context                 |
| Completion Navigation    | Receipt viewing completes by returning to payment, invoice, or PFA                       |
| Error Navigation         | If receipt is unavailable, return to payment context                                     |
| Exceptional Navigation   | Missing receipt from completed payment requires business recovery through payment detail |
| Cross Module Navigation  | Receipt may be reached from payment, invoice, or PFA                                     |
| Role Based Navigation    | Cashier and billing users view; Auditor reviews evidence                                 |
| Context Preservation     | Receipt inherits payment, invoice, PFA, and patient context                              |
| Context Restoration      | Closing receipt restores source context                                                  |
| Business Preconditions   | Completed payment exists                                                                 |
| Business Exit Conditions | User returns to parent financial context                                                 |

### 8.6 Refund

| Navigation Attribute     | Definition                                                                        |
| ------------------------ | --------------------------------------------------------------------------------- |
| Entry Points             | Payment detail, invoice detail, PFA, refund worklist                              |
| Exit Points              | Payment detail, invoice detail, PFA, refund list                                  |
| Navigation Actions       | Request, review, approve, complete, view                                          |
| Forward Navigation       | Eligible payment/invoice to refund request; approved refund to completion         |
| Backward Navigation      | Return to source payment/invoice/PFA or refund worklist                           |
| Cancel Navigation        | Cancel refund request where approved and return to source context                 |
| Completion Navigation    | Completed refund returns to source payment/invoice or PFA                         |
| Error Navigation         | Ineligible refund returns user to source financial object                         |
| Exceptional Navigation   | Rejected refunds remain reviewable as evidence                                    |
| Cross Module Navigation  | Refund inherits source payment, invoice, and PFA context                          |
| Role Based Navigation    | Billing Manager handles approvals; Billing Executive may request; Auditor reviews |
| Context Preservation     | Source payment/invoice and PFA context must remain visible                        |
| Context Restoration      | Returning restores the source financial object                                    |
| Business Preconditions   | Refundable payment or balance exists                                              |
| Business Exit Conditions | Refund completed, rejected, cancelled, or user returns to source                  |

### 8.7 Financial Adjustment

| Navigation Attribute     | Definition                                                                        |
| ------------------------ | --------------------------------------------------------------------------------- |
| Entry Points             | PFA, affected financial object, adjustment worklist                               |
| Exit Points              | PFA, affected financial object, adjustment list                                   |
| Navigation Actions       | Request, review, approve, apply, view                                             |
| Forward Navigation       | Affected object or PFA to adjustment request; approved adjustment to application  |
| Backward Navigation      | Return to affected object, PFA, or adjustment list                                |
| Cancel Navigation        | Cancel adjustment request where approved and return to source context             |
| Completion Navigation    | Applied adjustment returns to PFA or affected object                              |
| Error Navigation         | Invalid correction context returns user to source financial record                |
| Exceptional Navigation   | Rejected adjustments remain reviewable as correction evidence                     |
| Cross Module Navigation  | Adjustment may reference PFA, charge, invoice, payment, refund, or ledger context |
| Role Based Navigation    | Billing Manager handles approvals; Billing Executive may request; Auditor reviews |
| Context Preservation     | Affected record and PFA context must remain preserved                             |
| Context Restoration      | Returning restores source record context                                          |
| Business Preconditions   | Correctable financial position and authorized context exist                       |
| Business Exit Conditions | Adjustment applied, rejected, cancelled, or user returns                          |

## 9. Workflow Navigation

### 9.1 Patient Billing

| Step Type          | Navigation Definition                                                                   |
| ------------------ | --------------------------------------------------------------------------------------- |
| Start              | Billing Dashboard or Patient Search                                                     |
| Intermediate Steps | Select patient, open PFA, review balance and related financial records                  |
| Decision Nodes     | Does PFA exist? Are there pending charges, invoices, payments, refunds, or adjustments? |
| Success Path       | User reaches the appropriate financial workflow from PFA                                |
| Failure Path       | Missing account or restricted access returns user to search or authorized support path  |
| Cancellation Path  | Cancel returns to patient context or Billing Dashboard                                  |
| Exit               | PFA detail, worklist, or dashboard                                                      |

### 9.2 Charge Entry

| Step Type          | Navigation Definition                                                      |
| ------------------ | -------------------------------------------------------------------------- |
| Start              | PFA or Charge Sheet worklist                                               |
| Intermediate Steps | Open/create charge sheet, review charge lines, save or submit              |
| Decision Nodes     | Is charge sheet complete? Is user authorized? Is lifecycle state editable? |
| Success Path       | Charge sheet submitted for verification                                    |
| Failure Path       | User remains in charge sheet context with current business status          |
| Cancellation Path  | Cancel returns to PFA or charge sheet list                                 |
| Exit               | Charge sheet detail, PFA, or worklist                                      |

### 9.3 Charge Verification

| Step Type          | Navigation Definition                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| Start              | Submitted charge sheet worklist or detail                                    |
| Intermediate Steps | Review charge sheet and charge lines, verify or reject/cancel where approved |
| Decision Nodes     | Are charges valid? Is verifier authorized?                                   |
| Success Path       | Verified charge sheet can move toward posting                                |
| Failure Path       | Verification blocked or rejected returns to charge sheet detail              |
| Cancellation Path  | Return to submitted charge sheet worklist                                    |
| Exit               | Charge sheet detail, PFA, or posting context                                 |

### 9.4 Invoice Generation

| Step Type          | Navigation Definition                                            |
| ------------------ | ---------------------------------------------------------------- |
| Start              | PFA or posted charge context                                     |
| Intermediate Steps | Review invoice-eligible posted charges, generate invoice         |
| Decision Nodes     | Are posted charges eligible? Is user authorized?                 |
| Success Path       | Invoice detail opens or user returns to PFA with invoice visible |
| Failure Path       | No eligible charges returns to PFA or charge sheet context       |
| Cancellation Path  | Return to PFA or invoice list                                    |
| Exit               | Invoice detail, payment flow, or PFA                             |

### 9.5 Payment Collection

| Step Type          | Navigation Definition                                        |
| ------------------ | ------------------------------------------------------------ |
| Start              | Invoice detail or payment worklist                           |
| Intermediate Steps | Review payable invoice, record payment, review allocation    |
| Decision Nodes     | Is invoice payable? Is payment valid? Is user authorized?    |
| Success Path       | Payment completes and receipt becomes reachable              |
| Failure Path       | Failed or invalid payment returns to invoice/payment context |
| Cancellation Path  | Cancel before completion returns to invoice detail           |
| Exit               | Receipt detail, invoice detail, payment list, or PFA         |

### 9.6 Receipt Generation

| Step Type          | Navigation Definition                               |
| ------------------ | --------------------------------------------------- |
| Start              | Completed payment                                   |
| Intermediate Steps | Open receipt evidence from payment, invoice, or PFA |
| Decision Nodes     | Does completed payment exist? Is receipt available? |
| Success Path       | Receipt detail is reachable                         |
| Failure Path       | Return to payment detail for business recovery      |
| Cancellation Path  | Close/return to source context                      |
| Exit               | Payment, invoice, PFA, or receipt list              |

### 9.7 Refund Processing

| Step Type          | Navigation Definition                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| Start              | Eligible payment, invoice, PFA, or refund worklist                           |
| Intermediate Steps | Request refund, review source evidence, approve or complete where authorized |
| Decision Nodes     | Is payment refundable? Is approval required? Is user authorized?             |
| Success Path       | Completed refund appears in PFA/source context                               |
| Failure Path       | Ineligible, rejected, or restricted refund returns to source context         |
| Cancellation Path  | Cancel request where approved and return to source record                    |
| Exit               | Refund detail, source payment/invoice, PFA, or refund list                   |

### 9.8 Financial Adjustment

| Step Type          | Navigation Definition                                                             |
| ------------------ | --------------------------------------------------------------------------------- |
| Start              | PFA, affected financial object, or adjustment worklist                            |
| Intermediate Steps | Request adjustment, review reason/source evidence, approve/apply where authorized |
| Decision Nodes     | Is correction justified? Is source context valid? Is approval authority present?  |
| Success Path       | Applied adjustment appears in PFA and affected object context                     |
| Failure Path       | Rejected or invalid adjustment returns to source context                          |
| Cancellation Path  | Cancel request where approved and return to source record                         |
| Exit               | Adjustment detail, affected object, PFA, or adjustment list                       |

## 10. Role Based Navigation

| Role              | Landing Page                               | Allowed Navigation                                                            | Restricted Navigation                                                            | Approval Navigation                                        | Read Only Navigation                                     | Workflow Completion                                            |
| ----------------- | ------------------------------------------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------- |
| Receptionist      | Patient Search or Billing Dashboard        | Patient financial summary, invoice/payment status where authorized            | Restricted refund, adjustment, verification, posting, and payment approval paths | None in current scope                                      | PFA summary, invoice/receipt visibility where authorized | Return to patient context or direct patient to billing/cashier |
| Billing Executive | Billing Dashboard or Charge Sheet worklist | PFA, charge sheets, invoices, payments, receipts, operational billing records | Higher-risk approvals where not authorized                                       | Charge verification/posting where assigned                 | Financial records outside assigned authority             | Charge sheet, invoice, or account workflow completion          |
| Cashier           | Payment worklist or Invoice detail         | Invoice payment, payment review, receipt review                               | Charge verification, posting, refund approval, adjustment approval               | None unless separately authorized                          | Invoice and receipt evidence                             | Payment completed and receipt reachable                        |
| Billing Manager   | Billing Dashboard or exception worklists   | Refunds, adjustments, oversight, approvals, billing records                   | Administrative platform areas outside assigned authority                         | Refund and adjustment approval; billing exception handling | Full financial review where authorized                   | Approval, completion, or exception closure                     |
| Administrator     | Administrative entry or Billing Dashboard  | Operational visibility according to governance                                | Direct financial actions unless granted                                          | Access governance outside billing workflow                 | Billing module visibility where authorized               | Administrative review completed                                |
| Auditor           | Audit search or Billing Dashboard          | Read-only PFA, charge, invoice, payment, receipt, refund, adjustment evidence | All mutation and approval paths                                                  | None                                                       | Audit and evidence navigation                            | Audit review completed and returned to search/context          |

## 11. Context Preservation

| Context                   | Preserved                                                                | Replaced                      | Inherited                                         | Restored                                   | Reset                                                     |
| ------------------------- | ------------------------------------------------------------------------ | ----------------------------- | ------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------- |
| Patient Context           | Moving from patient to PFA or child financial record                     | Selecting a different patient | Child financial records inherit patient meaning   | Returning from child record to PFA/patient | Leaving patient financial flow entirely                   |
| Financial Account Context | Moving from PFA to charge, invoice, payment, receipt, refund, adjustment | Opening a different PFA       | Child financial records inherit PFA context       | Returning from child object                | Leaving Billing or selecting another patient              |
| Invoice Context           | Moving from invoice to payment, receipt, or refund                       | Opening another invoice       | Payment and receipt inherit invoice meaning       | Returning from payment/receipt/refund      | Returning to PFA or invoice list without selected invoice |
| Payment Context           | Moving from payment to receipt or refund                                 | Opening another payment       | Receipt and refund inherit payment meaning        | Returning from receipt/refund              | Returning to invoice/PFA without selected payment         |
| Refund Context            | Reviewing refund source and completion evidence                          | Opening another refund        | Source payment/invoice/PFA context informs refund | Returning to source record                 | Returning to refund list or PFA                           |
| Adjustment Context        | Reviewing affected record and correction evidence                        | Opening another adjustment    | Affected object and PFA context inform adjustment | Returning to affected object               | Returning to adjustment list or PFA                       |

## 12. Navigation Guards

| Guard                                 | Business Navigation Restriction                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Invoice before charge posting         | User cannot navigate to invoice generation unless posted charges are eligible                   |
| Payment before invoice                | User cannot collect payment without payable invoice or approved advance scenario                |
| Receipt before payment                | User cannot reach receipt issuance without completed payment                                    |
| Refund without eligible payment       | User cannot initiate refund without refundable payment or balance                               |
| Adjustment without authorized context | User cannot create adjustment without valid affected financial record and authority             |
| Immutable history                     | User cannot navigate from immutable record view into mutation workflow                          |
| Tenant isolation                      | User cannot navigate into billing information outside authorized hospital context               |
| Role restriction                      | User cannot access navigation paths outside assigned business authority                         |
| Invalid lifecycle state               | User cannot proceed into actions blocked by current financial object state                      |
| Missing parent context                | User must resolve parent patient/account/source record context before child workflow navigation |

## 13. Back Navigation

| Back Behavior       | Navigation Rule                                                                        |
| ------------------- | -------------------------------------------------------------------------------------- |
| Browser Back        | Returns to previous meaningful page state where access and context remain valid        |
| Application Back    | Returns to parent business context, such as PFA, invoice, payment, or worklist         |
| Cancel              | Abandons incomplete workflow and returns to source context without implying completion |
| Close               | Exits detail/review context and restores source page                                   |
| Finish              | Completes successful workflow and navigates to resulting record or parent context      |
| Return to List      | Restores the worklist from which the record was opened                                 |
| Return to Search    | Restores search context where user entered from search                                 |
| Return to Dashboard | Leaves active workflow and returns to Billing Dashboard                                |
| State Restoration   | Restores patient/account/document context when returning from child financial records  |

## 14. Deep Linking Strategy

| Deep Link Target                 | Navigation Expectation                                                         |
| -------------------------------- | ------------------------------------------------------------------------------ |
| Direct Patient Financial Account | Authorized user opens PFA with patient/account context resolved                |
| Direct Charge Sheet              | Authorized user opens charge sheet with patient/PFA context visible            |
| Direct Invoice                   | Authorized user opens invoice with patient/PFA and payment context available   |
| Direct Payment                   | Authorized user opens payment with invoice/PFA context available               |
| Direct Receipt                   | Authorized user opens receipt with payment/invoice/PFA context available       |
| Direct Refund                    | Authorized user opens refund with source payment/invoice/PFA context available |
| Direct Adjustment                | Authorized user opens adjustment with affected record/PFA context available    |
| Unauthorized Deep Link           | User is redirected to authorized recovery context                              |
| Missing Record Deep Link         | User is directed to search or parent list recovery context                     |
| Invalid State Deep Link          | User may view record if authorized, but blocked actions remain unavailable     |

## 15. Modal vs Full Page Navigation

This document does not prescribe UI patterns. From a navigation architecture perspective:

| Navigation Context               | Business Guidance                                                                             |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| Full Page Navigation             | Appropriate for primary financial objects and workflows requiring strong context preservation |
| Temporary Review Context         | May be used for quick evidence review only if source context remains recoverable              |
| Approval or Confirmation Context | Must not hide the source object or business consequence                                       |
| Financial Record Detail          | Must remain directly addressable and recoverable                                              |
| Audit Review                     | Should preserve source and related financial record navigation                                |

## 16. Unsaved Workflow Strategy

| Scenario                    | Navigation Rule                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| Unsaved Charge Sheet        | Leaving workflow should require a business-aware decision to continue, save where allowed, or discard |
| Unsaved Payment             | Leaving before completion should return to invoice context without recording payment                  |
| Unsaved Refund Request      | Leaving should return to source payment/invoice/PFA context without implying request creation         |
| Unsaved Adjustment Request  | Leaving should return to affected financial object without implying correction                        |
| Role Change or Session Loss | User should recover to safe authorized context, not continue a restricted workflow                    |
| Context Replacement         | Selecting another patient or financial object resets the unsaved workflow context                     |

## 17. Error Recovery Navigation

| Error Condition        | Recovery Navigation                                                                |
| ---------------------- | ---------------------------------------------------------------------------------- |
| Unauthorized Access    | Return to authorized landing page or permitted billing area                        |
| Forbidden Action       | Remain in record view and show only allowed navigation paths                       |
| Missing Parent Context | Return to search, worklist, or dashboard                                           |
| Record Not Found       | Return to search or relevant list                                                  |
| Invalid Business State | Return to record detail with current state as the navigation anchor                |
| Workflow Conflict      | Restore record detail and require user to review latest business state             |
| Interrupted Session    | Return to login and then restore authorized landing context after session recovery |
| Search Failure         | Preserve search context and allow return to previous result state                  |

## 18. Navigation State Matrix

The Navigation State Matrix defines business navigation expectations for major Billing workflows. It does not define routing implementation, technical state management, or user interface behavior.

| Workflow                  | Current Business State               | Current Navigation Context                | Allowed Next Navigation                                           | Allowed Previous Navigation                       | Blocked Navigation                                                                   | Completion Navigation                                     | Recovery Navigation                           |
| ------------------------- | ------------------------------------ | ----------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------- | --------------------------------------------- |
| Patient Financial Account | Account available and authorized     | Patient and PFA context                   | Charge Sheets, Invoices, Payments, Receipts, Refunds, Adjustments | Patient Search, Patient Detail, Billing Dashboard | Unauthorized account, different tenant account, unrelated patient record             | Return to PFA summary or selected child financial record  | Return to Patient Search or Billing Dashboard |
| Charge Sheet              | Draft                                | PFA and charge sheet context              | Continue charge entry, submit where complete                      | PFA, Charge Sheet list                            | Invoice, payment, receipt, refund, immutable review paths                            | Submitted Charge Sheet detail                             | Return to PFA or Charge Sheet list            |
| Charge Sheet              | Submitted                            | PFA and charge sheet context              | Verification path where authorized                                | PFA, Charge Sheet list                            | Posting before verification, invoice before posting, payment                         | Verified Charge Sheet detail                              | Return to submitted worklist                  |
| Charge Sheet              | Verified                             | PFA and charge sheet context              | Posting path where authorized                                     | PFA, Charge Sheet list                            | Payment, receipt, refund, final invoice payment path                                 | Posted Charge Sheet detail or invoice eligibility context | Return to Charge Sheet detail                 |
| Charge Sheet              | Posted                               | PFA and charge sheet context              | Invoice eligibility and Invoice context                           | PFA, Charge Sheet list                            | Edit, resubmit, reverify, payment without invoice                                    | Invoice context or PFA with posted charge visibility      | Return to PFA                                 |
| Invoice                   | Eligible posted charges available    | PFA and invoice generation context        | Invoice detail, payment collection when payable                   | PFA, posted charge context                        | Invoice generation without posted charges, receipt before payment                    | Invoice detail                                            | Return to PFA or posted charge context        |
| Payment                   | Payable invoice                      | Invoice and payment context               | Completed payment, receipt detail                                 | Invoice detail, PFA                               | Payment without invoice, refund before completion, receipt before completion         | Receipt detail or invoice detail                          | Return to invoice detail                      |
| Receipt                   | Completed payment exists             | Payment, invoice, and receipt context     | Payment detail, invoice detail, PFA                               | Payment detail, Invoice detail                    | Mutation of issued receipt, receipt before payment                                   | Return to payment, invoice, or PFA                        | Return to payment detail                      |
| Refund                    | Refundable source exists             | Payment, invoice, PFA, and refund context | Refund request, approval, completion where authorized             | Source payment, invoice, PFA                      | Refund without eligible payment, duplicate unauthorized refund, receipt mutation     | Refund detail or source financial record                  | Return to source payment/invoice/PFA          |
| Financial Adjustment      | Correctable financial context exists | PFA or affected financial object context  | Adjustment request, approval, application where authorized        | Affected financial object, PFA                    | Adjustment without source, adjustment without authority, mutation of original record | Adjustment detail or affected object                      | Return to affected object or PFA              |

## 19. Navigation Decision Matrix

The Navigation Decision Matrix defines business decisions that determine movement between billing contexts. It does not define technical route resolution, implementation logic, or screen construction.

| Business Action         | Source Context                                    | Destination                                      | Business Preconditions                                      | Failure Destination                 | Recovery Navigation                              |
| ----------------------- | ------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------- | ----------------------------------- | ------------------------------------------------ |
| Open PFA                | Billing Dashboard, Patient Search, Patient Detail | Patient Financial Account Detail                 | Patient exists and user is authorized                       | Patient Search or Billing Dashboard | Refine patient search or return to dashboard     |
| Generate Invoice        | PFA or posted charge context                      | Invoice Detail                                   | Posted charges are eligible and user is authorized          | PFA or Charge Sheet Detail          | Review charge posting status                     |
| Record Payment          | Invoice Detail                                    | Payment Detail or Receipt Detail                 | Invoice is payable and user is authorized                   | Invoice Detail                      | Review invoice status or return to PFA           |
| View Receipt            | Payment Detail, Invoice Detail, PFA               | Receipt Detail                                   | Completed payment and receipt evidence exist                | Payment Detail                      | Review payment completion state                  |
| Request Refund          | Payment Detail, Invoice Detail, PFA               | Refund Detail or Refund workflow context         | Refundable payment or balance exists and user is authorized | Source Payment, Invoice, or PFA     | Review refund eligibility and source record      |
| Approve Refund          | Refund Detail or Refund worklist                  | Refund Detail with approval state                | Refund is pending approval and user has authority           | Refund Detail                       | Return to refund worklist or source record       |
| Create Adjustment       | PFA or affected financial object                  | Adjustment Detail or Adjustment workflow context | Correctable financial context exists and user is authorized | Affected financial object or PFA    | Review source financial record                   |
| Approve Adjustment      | Adjustment Detail or Adjustment worklist          | Adjustment Detail with approval state            | Adjustment is pending approval and user has authority       | Adjustment Detail                   | Return to adjustment worklist or affected record |
| View Audit Evidence     | Financial record detail                           | Audit evidence context within record             | User has read/audit authority                               | Financial record detail             | Return to authorized record view                 |
| Search Financial Record | Billing Dashboard or module worklist              | Search Results or Record Detail                  | Search criteria and authorization permit visibility         | Search Context                      | Refine search or reset filters                   |

## 20. Concurrent Navigation Strategy

Concurrent navigation defines business expectations when users or sessions interact with the same billing information from multiple places. This section does not define WebSockets, React, technical state synchronization, locking implementation, or client-side conflict mechanisms.

| Scenario                             | Business Expectation                                                                                   | Navigation Recovery                                                  | Context Synchronization                                                                  | Conflict Resolution                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Multiple Browser Tabs                | Each tab must preserve its own visible business context while relying on authoritative financial state | Return to current record detail or parent context when state differs | Related billing information should reflect authoritative business outcome when revisited | Latest approved backend financial state prevails                         |
| Same Financial Record Opened Twice   | Duplicate views must not imply duplicate workflow authority                                            | Restore record detail and review current lifecycle state             | User should understand whether an action is still available                              | Invalid duplicate action is blocked by business state                    |
| Record Updated by Another User       | User should not continue through stale navigation if state changed                                     | Return to record detail with current business state as anchor        | Parent and child contexts align to updated status                                        | Updated record state determines next allowed navigation                  |
| Record State Changed During Workflow | Workflow continuation depends on latest lifecycle eligibility                                          | Return to source record or worklist                                  | Current state replaces prior workflow assumption                                         | Blocked workflow requires review of latest state                         |
| Session Timeout                      | Navigation should recover to safe authentication flow and authorized landing context                   | Return to login, then authorized billing landing context             | Previous sensitive financial context must not be assumed after timeout                   | User re-enters workflow through authorized context                       |
| Permission Changes During Navigation | Newly unauthorized paths become unavailable                                                            | Return to permitted billing area                                     | Navigation visibility follows current authority                                          | Current permission model prevails                                        |
| Concurrent Approval                  | Only one approval outcome should govern the record                                                     | Return to approval detail or worklist                                | Approval status reflects authoritative outcome                                           | Completed approval blocks duplicate approval path                        |
| Workflow Conflict                    | User should recover to the affected financial record, not an unrelated page                            | Return to record detail                                              | Parent context updates to current lifecycle state                                        | Conflict is resolved by current record state and authorized next actions |
| Navigation Recovery                  | Recovery should favor nearest valid parent business context                                            | Return to PFA, source record, worklist, or dashboard                 | Patient/account context is preserved where still valid                                   | Invalid child context is abandoned                                       |
| Context Synchronization              | Related records should not present contradictory financial meaning                                     | Refresh business context through approved navigation                 | PFA, invoice, payment, receipt, refund, and adjustment relationships remain coherent     | Authoritative financial state resolves inconsistencies                   |

## 21. Navigation Performance Principles

Navigation performance principles define business expectations for efficient billing movement. They do not define frontend optimization, technical performance implementation, caching, or code structure.

| Principle                             | Business Meaning                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Minimize Navigation Depth             | High-frequency billing tasks should require the fewest meaningful business steps                        |
| Reduce Context Switching              | Users should not be forced to leave patient/account context for related financial work                  |
| Preserve Workflow Continuity          | Completing one billing action should naturally lead to the next eligible business context               |
| Avoid Redundant Navigation            | Users should not repeatedly reselect patient, account, invoice, or source context when it remains valid |
| Keep Parent Context Available         | Child financial records should retain visible relationship to their parent business context             |
| Prevent Circular Navigation           | Users should not be trapped in loops between lists, detail pages, and workflow pages                    |
| Reduce User Cognitive Load            | Navigation should make the current business object and next valid action obvious                        |
| Support Fast Operational Workflows    | Cashier and billing worklists should support direct movement to high-volume tasks                       |
| Maintain Predictable Navigation       | Similar billing records should follow consistent entry, exit, completion, and recovery paths            |
| Optimize High Frequency Billing Tasks | Patient lookup, invoice review, payment collection, and receipt access should remain direct             |

## 22. Future Expansion

| Future Area             | Navigation Expansion Rule                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Insurance Billing       | Add responsibility and claim navigation without replacing PFA as primary context           |
| Corporate Billing       | Add sponsor/corporate responsibility navigation while preserving patient financial context |
| Payment Gateway         | Add gateway outcome navigation after payment without changing payment/receipt flow         |
| Collections             | Add outstanding account/invoice follow-up paths from PFA and invoice lists                 |
| Finance Settlement      | Add settlement review navigation from payment and receipt areas                            |
| Reporting               | Add aggregated navigation separate from transactional workflows                            |
| Multi-branch Operations | Add branch-aware navigation without weakening tenant isolation                             |

## 23. Exclusions

This Navigation Flow Architecture does not define:

| Excluded Area          | Reason                                                          |
| ---------------------- | --------------------------------------------------------------- |
| UI layout              | Reserved for UX/UI architecture                                 |
| Wireframes             | Reserved for visual and interaction design artifacts            |
| Components             | Reserved for component architecture                             |
| Frontend code          | Reserved for implementation sprints                             |
| Routing code           | Reserved for technical routing implementation                   |
| APIs                   | Existing backend contracts remain authoritative                 |
| Database               | Existing persistence architecture remains outside this document |
| Backend behavior       | Frozen backend architecture remains authoritative               |
| New business workflows | Frozen Business Architecture v1.1 remains authoritative         |

## 24. Architecture Readiness

| Readiness Area                     | Status           |
| ---------------------------------- | ---------------- |
| Business Architecture alignment    | Ready for review |
| Information Architecture alignment | Ready for review |
| Global navigation flow             | Ready for review |
| Module navigation                  | Ready for review |
| Workflow navigation                | Ready for review |
| Role-based navigation              | Ready for review |
| Context preservation               | Ready for review |
| Navigation guards                  | Ready for review |
| Deep linking strategy              | Ready for review |
| Error recovery navigation          | Ready for review |

## 25. Review Checklist

| Review Item                                                                             | Status |
| --------------------------------------------------------------------------------------- | ------ |
| Preserves frozen Billing Frontend Business Architecture v1.1                            | Yes    |
| Preserves frozen Billing Frontend Information Architecture v1.1                         | Yes    |
| Includes PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Financial Adjustment | Yes    |
| Defines global navigation flow                                                          | Yes    |
| Defines role-based navigation                                                           | Yes    |
| Defines workflow navigation                                                             | Yes    |
| Defines context preservation                                                            | Yes    |
| Defines navigation guards                                                               | Yes    |
| Defines back navigation                                                                 | Yes    |
| Defines deep linking strategy                                                           | Yes    |
| Defines navigation state matrix                                                         | Yes    |
| Defines navigation decision matrix                                                      | Yes    |
| Defines concurrent navigation strategy                                                  | Yes    |
| Defines navigation performance principles                                               | Yes    |
| Avoids UI design                                                                        | Yes    |
| Avoids implementation details                                                           | Yes    |
| Avoids API/database/backend changes                                                     | Yes    |

## 26. Glossary

| Term                       | Meaning                                                                                            |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| Navigation Context         | The business object or workflow area anchoring user movement                                       |
| Patient Financial Account  | Primary patient-level billing context                                                              |
| Forward Navigation         | Movement toward the next business step                                                             |
| Backward Navigation        | Movement to a prior parent or source context                                                       |
| Completion Navigation      | Movement after successful workflow outcome                                                         |
| Error Navigation           | Recovery movement after blocked or failed business flow                                            |
| Deep Linking               | Direct entry into a financial record or workflow context                                           |
| Navigation Guard           | Business restriction that prevents invalid movement                                                |
| Context Restoration        | Returning to the prior meaningful business context                                                 |
| Navigation State Matrix    | Business mapping of current state, allowed movement, blocked movement, completion, and recovery    |
| Navigation Decision Matrix | Business action mapping that defines destination, preconditions, failure destination, and recovery |
| Concurrent Navigation      | Business behavior when multiple sessions or users interact with the same financial context         |

## 27. References

| Reference                                                      | Purpose                                               |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| Billing Frontend Business Architecture v1.1                    | Frozen business workflow and persona baseline         |
| Billing Frontend Information Architecture v1.1                 | Frozen information hierarchy and context baseline     |
| Billing & Patient Financial Account Business Architecture v1.2 | Frozen backend-aligned business architecture baseline |
| Financial Business Rules FBR-1                                 | Financial rule source for downstream alignment        |

## 28. Architecture Freeze Record

| Attribute                | Value                               |
| ------------------------ | ----------------------------------- |
| Document Name            | BILLING_UI_NAVIGATION_FLOW_v1.1.md  |
| Version                  | v1.1                                |
| Status                   | ARCHITECTURE FROZEN                 |
| Review Authority         | Architecture Review Board (ARB)     |
| Freeze Date              | 2026-07-24                          |
| Approval Result          | APPROVED                            |
| Next Downstream Document | BILLING_COMPONENT_ARCHITECTURE_v1.0 |

## 29. Architecture Baseline Statement

This document is the official frozen Navigation Flow Architecture baseline for the Billing Frontend. It defines business navigation behavior, workflow movement, context preservation, recovery navigation, and role-aware movement without defining UI design, technical routing, APIs, database structures, backend behavior, or implementation code.

All downstream Billing Frontend UX, routing, component, integration, implementation, and testing documents must conform to this frozen Navigation Flow Architecture baseline and must not contradict the frozen Billing Frontend Business Architecture v1.1 or frozen Billing Frontend Information Architecture v1.1.
