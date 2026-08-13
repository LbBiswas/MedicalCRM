# Sprint 6 Business Analysis

## 1. Executive Summary

Sprint 6 business analysis defines the next revenue-cycle workflows after Sprint 5 RC1.

Scope:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger

This document is business analysis only. It does not define database design, APIs, DTOs, Prisma, Swagger, RBAC, logging, or implementation details.

## 2. Complete Revenue Cycle

Patient

↓

Patient Financial Account

↓

Charge Sheet

↓

Invoice

↓

Payment

↓

Allocation

↓

Receipt

↓

Refund

↓

Financial Ledger

### Revenue Cycle Narrative

1. A patient is registered.
2. A Patient Financial Account is created or reused.
3. Billable services are captured through Charge Sheets.
4. Posted Charge Sheets become Invoices.
5. The patient, payer, or responsible party makes a Payment.
6. The Payment is allocated against one or more payable Invoices.
7. A Receipt is generated for completed payment activity.
8. Refunds are initiated when a valid overpayment, duplicate payment, cancellation, or approved financial correction exists.
9. The Financial Ledger records all financial events and provides the official chronological financial history for the patient account.

## 3. Payments

### 3.1 Business Objective

Capture money received from a patient, payer, insurer, or responsible party and associate it with the correct Patient Financial Account and billing context.

### 3.2 Actors

- Billing Operator
- Cashier
- Accounts Officer
- Patient or responsible payer
- Finance Supervisor

### 3.3 Preconditions

- Patient exists.
- Patient Financial Account exists and is active.
- At least one payable Invoice exists, unless advance payment is explicitly allowed.
- Payment method is accepted by hospital policy.
- Payment amount is greater than zero.

### 3.4 Business Workflow

1. Billing Operator identifies the patient or Patient Financial Account.
2. Operator reviews payable invoices and outstanding amounts.
3. Operator records payment details:
   - payer
   - payment method
   - amount
   - payment reference, if applicable
   - payment date
   - remarks, if applicable
4. System validates business eligibility.
5. Payment is recorded as a financial event.
6. Payment becomes available for allocation.
7. Operator proceeds to allocate payment or leaves it as unapplied/advance, depending on business policy.

### 3.5 Business Rules

- Payment amount must be positive.
- Payment must belong to one Patient Financial Account.
- Payment must be hospital-scoped.
- Payment cannot exceed payable balance unless advance payment is allowed.
- Payment method must be valid for the hospital.
- Payment reference may be mandatory for non-cash methods.
- Completed payment cannot be edited directly; corrections must use governed adjustment/refund workflows.
- Cancelled or failed payments must not be allocatable.

### 3.6 State Transitions

| State     | Allowed Next State | Business Meaning                          |
| --------- | ------------------ | ----------------------------------------- |
| Draft     | Completed          | Payment captured and accepted             |
| Draft     | Cancelled          | Payment entry abandoned before completion |
| Completed | Allocated          | Payment applied to invoice balance        |
| Completed | Refunded           | Payment fully or partially returned       |
| Completed | Partially Refunded | Some payment amount returned              |
| Failed    | None               | Payment failed and cannot be used         |

### 3.7 Failure Scenarios

- Patient Financial Account not active.
- Invoice not payable.
- Payment amount is zero or negative.
- Payment amount exceeds outstanding balance where advance payment is not allowed.
- Missing required payment reference.
- Duplicate payment reference.
- Payment method not supported.
- Hospital context mismatch.

### 3.8 Dependencies on Sprint 5

- Active Patient Financial Account.
- Invoice generated from posted Charge Sheet.
- Invoice outstanding amount.
- Existing Billing navigation foundation.
- Existing PFA and Invoice lifecycle rules.

### 3.9 Edge Cases

- Partial payment.
- Overpayment.
- Advance payment without invoice.
- Multiple payments for one invoice.
- One payment covering multiple invoices.
- Payment received by insurer instead of patient.
- Payment reversal after operator error.
- Duplicate card/bank transaction reference.

### 3.10 Open Business Questions

- Are advance payments allowed before invoice generation?
- Which payment methods are supported in Sprint 6?
- Is insurer payment in scope or only patient payment?
- Are partial payments allowed for all invoice types?
- Should payment reference be mandatory for UPI/card/bank transfer?
- Who can cancel a draft payment?

## 4. Payment Allocation

### 4.1 Business Objective

Apply received payment amounts to one or more payable invoices so outstanding balances are reduced accurately.

### 4.2 Actors

- Billing Operator
- Cashier
- Accounts Officer
- Finance Supervisor

### 4.3 Preconditions

- Payment exists.
- Payment is completed.
- Payment has available unapplied amount.
- Invoice exists.
- Invoice is payable.
- Invoice belongs to the same Patient Financial Account.

### 4.4 Business Workflow

1. Operator opens a completed payment.
2. Operator reviews available payment amount.
3. Operator selects payable invoice.
4. Operator enters allocation amount.
5. System validates payment and invoice relationship.
6. Allocation is applied.
7. Invoice outstanding balance is reduced.
8. Payment available balance is reduced.
9. Invoice may become partially paid or fully paid.

### 4.5 Business Rules

- Allocation amount must be positive.
- Allocation cannot exceed payment available amount.
- Allocation cannot exceed invoice outstanding amount.
- Payment and invoice must belong to the same Patient Financial Account.
- Duplicate allocation to the same invoice must be prevented unless explicitly allowed as multiple partial allocations.
- Allocation must preserve invoice outstanding balance integrity.
- Allocation must preserve payment available balance integrity.

### 4.6 State Transitions

| Entity     | From      | To                  | Business Meaning                           |
| ---------- | --------- | ------------------- | ------------------------------------------ |
| Payment    | Completed | Partially Allocated | Some amount applied                        |
| Payment    | Completed | Fully Allocated     | Entire amount applied                      |
| Invoice    | Pending   | Partially Paid      | Some outstanding amount paid               |
| Invoice    | Pending   | Paid                | Outstanding amount cleared                 |
| Allocation | New       | Applied             | Allocation accepted                        |
| Allocation | Applied   | Reversed            | Allocation reversed by governed correction |

### 4.7 Failure Scenarios

- Payment is not completed.
- Payment has no available amount.
- Invoice is not payable.
- Allocation amount exceeds available payment.
- Allocation amount exceeds invoice outstanding.
- Payment and invoice belong to different PFAs.
- Invoice was already paid.
- Duplicate allocation violates business policy.

### 4.8 Dependencies on Sprint 5

- Payment capture foundation.
- Invoice detail and outstanding balance.
- PFA relationship across payment and invoice.
- Existing optimistic version expectations from invoice workflows.

### 4.9 Edge Cases

- One payment allocated across multiple invoices.
- Multiple payments allocated to one invoice.
- Allocation after invoice cancellation attempt.
- Allocation reversal due to operator error.
- Small rounding differences.
- Payment available amount exactly equals invoice outstanding.

### 4.10 Open Business Questions

- Are multiple allocations from one payment to the same invoice allowed?
- Should allocation be automatic against oldest invoices or manual only?
- Are allocation reversals in Sprint 6 scope?
- How should rounding differences be handled?
- Can allocation happen immediately during payment creation?

## 5. Receipts

### 5.1 Business Objective

Provide official proof of payment to the patient or payer after valid payment activity.

### 5.2 Actors

- Billing Operator
- Cashier
- Patient or responsible payer
- Accounts Officer

### 5.3 Preconditions

- Payment exists.
- Payment is completed.
- Payment is valid and not cancelled or failed.
- Receipt has not already been generated where duplicate receipt prevention applies.

### 5.4 Business Workflow

1. Operator confirms payment completion.
2. Operator generates receipt.
3. Receipt captures payment details, payer details, hospital context, and amount.
4. Receipt is issued to patient or payer.
5. Receipt may later be reprinted/reissued as a copy without changing original financial facts.

### 5.5 Business Rules

- Receipt can be generated only for completed payment.
- Receipt amount must match receipted payment amount.
- Receipt must not mutate original payment amount.
- Duplicate original receipt must be prevented.
- Reprint must not alter original receipt.
- Receipt must identify whether it is original or reissued copy.
- Receipt should remain immutable after issuance.

### 5.6 State Transitions

| State  | Allowed Next State | Business Meaning                               |
| ------ | ------------------ | ---------------------------------------------- |
| Draft  | Issued             | Receipt officially generated                   |
| Issued | Reissued Copy      | Copy produced without mutating original        |
| Issued | Cancelled          | Only if governance allows receipt cancellation |

### 5.7 Failure Scenarios

- Payment not found.
- Payment not completed.
- Receipt already exists.
- Payment has no receiptable amount.
- Payer details incomplete.
- Receipt reprint requested for non-issued receipt.

### 5.8 Dependencies on Sprint 5

- Payment record.
- Payment completion status.
- PFA relationship.
- Invoice/payment allocation context where required.
- Existing receipt baseline from prior Sprint 5 planning artifacts.

### 5.9 Edge Cases

- Receipt for partial payment.
- Receipt for advance payment.
- Receipt reprint after refund.
- Receipt copy requested multiple times.
- Receipt generated before allocation.
- Receipt for insurer payment.

### 5.10 Open Business Questions

- Is receipt generation allowed before allocation?
- Should one receipt cover one payment only, or multiple payments?
- Is receipt cancellation in scope?
- Should receipt include invoice references?
- Should receipt include refund history after refund occurs?

## 6. Refunds

### 6.1 Business Objective

Return eligible payment amounts to the patient or payer when a valid refund condition exists.

### 6.2 Actors

- Billing Operator
- Accounts Officer
- Finance Supervisor
- Patient or responsible payer
- Auditor

### 6.3 Preconditions

- Original payment exists.
- Original payment is completed.
- Refundable balance exists.
- Refund reason is valid.
- Required approval is available if hospital policy requires it.

### 6.4 Business Workflow

1. Operator identifies original payment and refund reason.
2. Operator reviews refundable balance.
3. Operator enters refund amount and refund method.
4. Finance Supervisor reviews if approval is required.
5. Refund is approved or rejected.
6. Approved refund is processed.
7. Payment refundable balance is reduced.
8. Ledger records refund event.

### 6.5 Business Rules

- Refund amount must be positive.
- Refund amount cannot exceed refundable balance.
- Refund must reference an original payment.
- Refund reason is mandatory.
- Duplicate refund for same reason/payment should be prevented where applicable.
- Refunded amount must reduce available/refundable payment balance.
- Refund must not make invoice/payment balances negative.
- Refund should preserve historical payment and receipt records.

### 6.6 State Transitions

| State     | Allowed Next State | Business Meaning                   |
| --------- | ------------------ | ---------------------------------- |
| Requested | Approved           | Refund approved for processing     |
| Requested | Rejected           | Refund denied                      |
| Approved  | Processed          | Money returned                     |
| Approved  | Cancelled          | Refund abandoned before processing |
| Processed | None               | Final financial event              |

### 6.7 Failure Scenarios

- Payment not found.
- Payment not completed.
- Refund amount exceeds refundable balance.
- Missing refund reason.
- Duplicate refund request.
- Refund method invalid.
- Approval missing.
- Refund would create negative balance.

### 6.8 Dependencies on Sprint 5

- Completed payment.
- Receipt history.
- Allocation status.
- Invoice outstanding and paid status.
- PFA balances.

### 6.9 Edge Cases

- Partial refund.
- Full refund.
- Refund after partial allocation.
- Refund after receipt reprint.
- Refund for overpayment.
- Refund for cancelled invoice.
- Refund to different payment method.
- Multiple refund requests against one payment.

### 6.10 Open Business Questions

- Is approval mandatory for all refunds?
- Are refunds allowed before receipt generation?
- Are refunds allowed against allocated payments?
- Can refund method differ from original payment method?
- Should refund reverse allocation automatically?
- What refund statuses are required for Sprint 6?

## 7. Financial Ledger

### 7.1 Business Objective

Maintain the official chronological financial history of each Patient Financial Account.

### 7.2 Actors

- Accounts Officer
- Billing Operator
- Finance Supervisor
- Auditor
- Hospital Administrator

### 7.3 Preconditions

- Patient Financial Account exists.
- Financial event occurs:
  - invoice
  - payment
  - allocation
  - receipt
  - refund
  - adjustment, if later approved

### 7.4 Business Workflow

1. A financial event occurs in the revenue cycle.
2. Ledger records event type, amount, direction, reference, and resulting account impact.
3. Ledger maintains chronological order.
4. Finance users review ledger for account history, reconciliation, and audit.
5. Ledger supports downstream settlement and reporting in future governed scope.

### 7.5 Business Rules

- Ledger entries must be immutable once recorded.
- Every financially material event must produce a ledger entry.
- Ledger must preserve debit/credit meaning.
- Ledger must remain hospital-scoped.
- Ledger must maintain patient account traceability.
- Ledger must not be edited directly by operators.
- Corrections must use governed financial events, not direct ledger mutation.

### 7.6 State Transitions

Ledger entries are immutable. Business state transitions happen in source financial documents, while ledger records the result.

| Ledger Entry State | Meaning                                 |
| ------------------ | --------------------------------------- |
| Posted             | Entry recorded and active               |
| Reversed           | Entry offset by governed reversal event |

### 7.7 Failure Scenarios

- Financial event missing required account reference.
- Ledger event amount is invalid.
- Ledger event would violate balance integrity.
- Source document is not in valid state.
- Duplicate ledger event for same source action.

### 7.8 Dependencies on Sprint 5

- PFA identity and balances.
- Invoice lifecycle.
- Payment capture.
- Payment allocation.
- Receipt generation.
- Refund workflow.

### 7.9 Edge Cases

- Reversal entries.
- Refund after full settlement.
- Partial payment and partial refund.
- Advance balance movement.
- Multiple invoices under one PFA.
- Historical correction.
- Rounding differences.

### 7.10 Open Business Questions

- Which ledger event types are required in Sprint 6?
- Should ledger update PFA balances immediately or reflect source document balances?
- Are reversal entries in Sprint 6 scope?
- Is ledger read-only for all operators?
- What reconciliation views are required, if any?

## 8. Cross-Module Business Rules

- All financial activity must belong to one hospital context.
- All financial activity must be traceable to a Patient Financial Account.
- Invoice payment state must reflect allocation outcomes.
- Receipt generation must not alter payment or invoice financial facts.
- Refund processing must not create negative balances.
- Ledger must reflect financial events, not drive them directly.
- Corrections must be explicit financial events.
- Historical financial records should remain immutable wherever possible.

## 9. Cross-Module Failure Scenarios

- Patient exists but no active PFA exists.
- PFA exists but invoice is not payable.
- Payment exists but has no available amount.
- Allocation would overpay invoice.
- Receipt requested before payment completion.
- Refund requested without refundable balance.
- Ledger event cannot be tied to source financial event.
- Hospital mismatch between PFA, invoice, payment, receipt, or refund.

## 10. Sprint 6 Business Readiness Questions

1. Are advance payments in scope?
2. Are insurer payments in scope?
3. Are partial payments allowed?
4. Are multiple allocations to one invoice allowed?
5. Is automatic allocation in scope or manual only?
6. Can receipt be generated before allocation?
7. Is receipt cancellation in scope?
8. Are refund approvals mandatory?
9. Can refunds be issued to a different payment method?
10. Are ledger reversal entries in scope?
11. Which financial documents are immutable?
12. What settlement states must invoices support?
13. What operator roles participate in payment and refund approval?
14. What governed QA data is required before implementation validation?

## 11. Final Business Analysis Recommendation

Sprint 6 business planning should proceed with Payments, Payment Allocation, Receipts, Refunds, and Financial Ledger as one connected revenue-cycle scope.

Before any technical planning begins, business governance must resolve the open questions around:

- advance payments
- partial payments
- automatic versus manual allocation
- receipt timing
- refund approvals
- ledger reversal behavior
- invoice settlement states

No implementation is authorized by this document.
