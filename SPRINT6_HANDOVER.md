# Sprint 6 Handover

## Recommended Sprint 6 Scope

Sprint 6 should begin only after governed planning. Recommended scope:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding Settlement
- Invoice Payment Lifecycle

Sprint 6 implementation is not authorized by this handover.

## Dependencies from Sprint 5

| Dependency                       | Sprint 5 Status | Sprint 6 Relevance                                                |
| -------------------------------- | --------------- | ----------------------------------------------------------------- |
| Patient Registration Integration | Ready           | Ensures patients have PFAs for downstream billing                 |
| Patient Financial Accounts       | Ready           | Required for payments, receipts, refunds, ledger, settlement      |
| Charge Sheets                    | Ready           | Source of posted billable charges                                 |
| Invoices                         | Ready           | Payment and allocation target                                     |
| Audit & Logging                  | Ready           | Required for financial operations traceability                    |
| RBAC                             | Ready           | Permission model must be extended through existing framework only |
| Billing Dashboard                | Ready           | Sprint 6 modules can be enabled after governance                  |

## Sprint 6 Planning Preconditions

- Confirm final business scope before planning freeze.
- Review existing backend payment, receipt, refund, and ledger capabilities.
- Do not assume existing APIs are approved without contract review.
- Prepare governed QA data:
  - Active PFA
  - Posted charge sheet
  - Payable invoice
  - Completed payment
  - Allocation candidate
  - Issued receipt
  - Refund candidate
  - Ledger entries
  - Limited-permission QA users

## Architecture Constraints

- Reuse existing Billing architecture.
- Reuse existing IAM/RBAC framework.
- Reuse existing audit/logging infrastructure.
- Preserve hospital/tenant isolation.
- Preserve response envelope conventions.
- No Prisma/schema changes without governance.
- No DTO/API changes without backend contract governance.

## Payments

Planning should cover:

- Payment search
- Payment detail
- Create payment
- Payment status/lifecycle
- Validation against active PFA and payable invoice
- Amount and outstanding-balance checks
- Audit events
- RBAC enforcement

## Payment Allocation

Planning should cover:

- Allocation from payment to invoice
- Available amount validation
- Invoice outstanding validation
- Duplicate allocation prevention
- Optimistic locking
- Transaction boundaries
- Audit trail

## Receipts

Planning should cover:

- Receipt generation after completed payment/allocation
- Receipt detail
- Receipt reprint
- Immutable original receipt behavior
- Duplicate receipt prevention
- Audit trail

## Refunds

Planning should cover:

- Refund eligibility
- Refund request/create
- Refund detail/search
- Cumulative refundable balance
- Payment/invoice/PFA relationships
- Audit and RBAC

## Financial Ledger

Planning should cover:

- Ledger entry creation from invoice/payment/refund/adjustment events
- Ledger search/detail
- Patient Financial Account balance impact
- Reconciliation assumptions
- Auditability

## Outstanding Settlement

Planning should cover:

- Invoice outstanding balance updates
- Allocation effects
- Receipt effects
- Refund effects
- PFA outstanding/current/advance balance behavior

## Invoice Payment Lifecycle

Planning should cover:

- Payable invoice statuses
- Partial payment
- Full payment
- Overpayment prevention
- Settlement state
- Cancellation/rollback constraints after payment activity

## Risks to Carry Forward

- Frontend legacy typecheck debt can obscure sprint-owned type errors.
- Full mutation QA requires disposable governed data.
- Raw identifier UX should be improved only if backend DTOs support richer display fields.
- Expected-version UX should avoid manual operator entry where contract support exists.
- OpenAPI should define reusable DTO schemas before external API publication.

## Recommended Governance Sequence

1. Sprint 6 Planning
2. Planning Review
3. Planning Alignment
4. Planning Freeze
5. Backend Contract Review
6. Backend Contract Freeze
7. Backend API QA
8. Frontend Planning
9. Frontend Contract Review
10. Frontend Contract Freeze
11. Frontend Implementation Planning
12. Frontend Implementation
13. Frontend Implementation Review
14. Frontend QA
15. Project QA
16. Final Freeze
17. Closure

## Handover Decision

Sprint 6 may begin planning after Sprint 5 RC1 certification.

Sprint 6 implementation is not authorized.
