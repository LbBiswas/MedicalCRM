# SPRINT_5_PLANNING_REVIEW_REPORT

## 1. Executive Summary

Sprint 5 Planning Review has been completed as a read-only governance activity.

Reviewed source artifact:

- `SPRINT_5_PLANNING_REPORT.md`

Referenced governance baseline:

- Sprint 4 Project Closure v1.1
- BPFA Business Architecture v1.2
- Financial Business Rules FBR-1 v1.2
- Current backend billing module structure
- Current frontend billing module structure

The proposed Sprint 5 scope, **Payment Collection and Receipt Foundation**, is correct, business-aligned, and implementable with governance preconditions. The planning appropriately follows Sprint 4 Invoice Management Foundation and keeps refunds, adjustments, reports, PDF/print/export, dashboards, and payment gateway integration out of scope.

The review finds no architectural blocker. The current architecture supports Sprint 5 without redesign. Backend capability appears ready for formal contract review, while frontend readiness depends on contract freeze and correction of payment/receipt permission naming during implementation governance.

Final Decision:

🟡 Planning Approved With Recommendations

Authorize ONLY:

`SPRINT_5_PLANNING_ALIGNMENT_v1.0`

No implementation is authorized.

## 2. Scope Validation

The Sprint 5 Planning Report limits scope to the following approved functional areas:

| Functional Scope |                Review Result | Notes                                                                                                                                              |
| ---------------- | ---------------------------: | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payment Search   |                     APPROVED | Correctly follows invoice foundation and backend candidate route availability.                                                                     |
| Payment Detail   |                     APPROVED | Required for audit, allocation visibility, and receipt eligibility.                                                                                |
| Create Payment   |                     APPROVED | Required to record money received against invoice/PFA.                                                                                             |
| Allocate Payment |                     APPROVED | Required to reduce invoice outstanding balance and prevent unapplied payment ambiguity.                                                            |
| Receipt Search   |                     APPROVED | Required for operational lookup and audit traceability.                                                                                            |
| Receipt Detail   |                     APPROVED | Required because receipt is immutable financial evidence.                                                                                          |
| Generate Receipt |                     APPROVED | Correctly follows completed payment per BPFA/FBR rules.                                                                                            |
| Receipt Reprint  | APPROVED WITH RECOMMENDATION | Backend candidate route exists; persistence of reprint reason must remain documented as accepted technical debt unless ACR approves schema change. |

Deferred scope validation:

| Deferred Scope                        |                                          Review Result |
| ------------------------------------- | -----------------------------------------------------: |
| Refunds                               |                                     Correctly deferred |
| Financial Adjustments                 |                                     Correctly deferred |
| Reversals                             |                                     Correctly deferred |
| Credit Notes / Debit Notes            |                                     Correctly deferred |
| Payment Gateway                       |                                     Correctly deferred |
| Settlement / Reconciliation Dashboard |                                     Correctly deferred |
| Cashier Shift Closing                 |                                     Correctly deferred |
| PDF / Print / Export                  |                                     Correctly deferred |
| Email / SMS Receipt Sharing           |                                     Correctly deferred |
| Reports / Dashboard Widgets           |                                     Correctly deferred |
| Database Schema Changes               | Correctly excluded unless governance discovers blocker |

Scope assessment:

The proposed scope is appropriate. It is narrow enough for a controlled sprint and complete enough to deliver a usable payment-to-receipt foundation.

## 3. Dependency Validation

| Dependency                | Required For                                    |                                         Planning Coverage | Review Result             |
| ------------------------- | ----------------------------------------------- | --------------------------------------------------------: | ------------------------- |
| Patient Financial Account | Payment creation and financial ownership        |                                                   Covered | VALID                     |
| Invoice                   | Invoice-bound payments and allocation           |                                                   Covered | VALID                     |
| Payment                   | Payment search/detail/create                    |                                                   Covered | VALID                     |
| Payment Allocation        | Invoice outstanding balance reduction           |                                                   Covered | VALID                     |
| Receipt                   | Proof of successful payment                     |                                                   Covered | VALID                     |
| Patient Financial Ledger  | Financial history and audit continuity          | Mentioned but should be emphasized during contract review | VALID WITH RECOMMENDATION |
| Billing Service Catalog   | Indirect dependency via posted charges/invoices |                           Already frozen in prior sprints | VALID                     |
| Charge Sheets             | Upstream invoice generation source              |                           Already frozen in prior sprints | VALID                     |
| Authentication / RBAC     | Payment and receipt permissions                 |                                                   Covered | VALID                     |
| Tenant / Hospital Context | Hospital-scoped financial records               |                                                   Covered | VALID                     |
| Audit Trail               | Financial event evidence                        |                                                   Covered | VALID                     |
| Governed QA Data          | End-to-end mutation QA                          |                                                   Covered | VALID                     |

No mandatory dependency was missed.

Recommendation:

During Sprint 5 Planning Alignment, explicitly state that payment, allocation, and receipt actions must remain traceable to Patient Financial Ledger behavior even if Sprint 5 frontend does not implement a ledger screen.

## 4. Architecture Assessment

| Architecture Area     | Review Finding                                                                                                                            |                                Result |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------: |
| Business Architecture | Payment follows invoice; receipt follows successful payment. Sprint 5 aligns with BPFA v1.2.                                              |                                  PASS |
| Business Rules        | FBR payment and receipt rules support the planned workflow.                                                                               |                                  PASS |
| Backend Layering      | Current backend has payment and receipt controllers, routes, validators, DTOs, services, repositories, mappers, and tests.                |              PASS FOR CONTRACT REVIEW |
| Frontend Layering     | Billing frontend has module shell, navigation, routes, placeholder pages, API/hook patterns, shared components, and React Query patterns. |                                  PASS |
| Database Architecture | Prisma schema already includes Payment, PaymentAllocation, Receipt, Invoice, PFA, and ledger models.                                      |                                  PASS |
| RBAC Architecture     | Backend permissions exist with singular `billing.payment.*` and `billing.receipt.*` names.                                                | PASS WITH FRONTEND ALIGNMENT REQUIRED |
| Audit Architecture    | Backend routes use audit middleware for payment and receipt actions.                                                                      |                                  PASS |
| Tenant Architecture   | Routes use authentication and tenant middleware; hospital-scoped repository pattern exists.                                               |                                  PASS |

Architectural blockers:

None identified.

Architecture recommendations:

1. Do not redesign Billing architecture.
2. Do not introduce payment gateway abstractions in Sprint 5.
3. Do not introduce reporting/print/PDF architecture in Sprint 5.
4. Keep all frontend implementation inside the existing `src/features/billing` architecture.
5. Treat exact backend permission names as the source of truth.

## 5. Backend Readiness

Planning correctly identifies existing backend capability for contract review.

Backend candidate payment endpoints:

| Method | Endpoint                            | Planning Status | Review Result             |
| ------ | ----------------------------------- | --------------: | ------------------------- |
| `POST` | `/billing/payments/search`          |        Included | READY FOR CONTRACT REVIEW |
| `GET`  | `/billing/payments/:id`             |        Included | READY FOR CONTRACT REVIEW |
| `POST` | `/billing/payments`                 |        Included | READY FOR CONTRACT REVIEW |
| `POST` | `/billing/payments/:id/allocations` |        Included | READY FOR CONTRACT REVIEW |

Backend candidate receipt endpoints:

| Method | Endpoint                        | Planning Status | Review Result             |
| ------ | ------------------------------- | --------------: | ------------------------- |
| `POST` | `/billing/receipts/search`      |        Included | READY FOR CONTRACT REVIEW |
| `GET`  | `/billing/receipts/:id`         |        Included | READY FOR CONTRACT REVIEW |
| `POST` | `/billing/receipts`             |        Included | READY FOR CONTRACT REVIEW |
| `POST` | `/billing/receipts/:id/reprint` |        Included | READY FOR CONTRACT REVIEW |

Backend readiness assessment:

The backend appears ready for Sprint 5 Backend Contract Review. This review intentionally does not certify implementation quality, DTO correctness, or live behavior. Those must be verified in `SPRINT_5_BACKEND_CONTRACT_REVIEW_v1.0` and subsequent Backend API QA.

Backend recommendations:

1. Contract review must verify response wrapper, status codes, DTOs, pagination, sorting, filtering, RBAC, validation, audit, tenant isolation, and optimistic locking.
2. API QA must use correctly formatted JSON request files or verified escaping to avoid the Sprint 4 curl/PowerShell issue.
3. Governed disposable data must exist for payable invoices, active PFAs, payments, allocations, and receipts.
4. Receipt reprint reason behavior must be documented exactly as implemented.

## 6. Frontend Readiness

The proposed frontend pages are sufficient for Sprint 5.

| Proposed Screen / Workflow | Required | Review Result |
| -------------------------- | -------: | ------------- |
| Payment List               |      Yes | INCLUDED      |
| Payment Detail             |      Yes | INCLUDED      |
| Create Payment             |      Yes | INCLUDED      |
| Allocate Payment           |      Yes | INCLUDED      |
| Receipt List               |      Yes | INCLUDED      |
| Receipt Detail             |      Yes | INCLUDED      |
| Generate Receipt           |      Yes | INCLUDED      |
| Reprint Receipt            |      Yes | INCLUDED      |

No mandatory screen was omitted.

Frontend readiness notes:

- Current Billing frontend already contains enabled PFA, Charge Sheet, Service Search, Patient Search, and Invoice implementations.
- Current Payments and Receipts frontend routes/pages are placeholders and disabled in navigation.
- Existing shared Billing components and React Query patterns are suitable for Sprint 5.
- Frontend permission constants currently contain plural placeholder names for payments and receipts. These must be corrected during frontend contract freeze/implementation using exact backend permissions.

Frontend recommendation:

Sprint 5 frontend planning should explicitly decide whether Create Payment and Allocate Payment are full pages or dialogs. Either is acceptable if contract-aligned, accessible, and testable.

## 7. API Readiness

The planned API list is complete for the approved Sprint 5 business workflow.

| Workflow         | Required API                             | Included | Result |
| ---------------- | ---------------------------------------- | -------: | ------ |
| Search payments  | `POST /billing/payments/search`          |      Yes | PASS   |
| View payment     | `GET /billing/payments/:id`              |      Yes | PASS   |
| Create payment   | `POST /billing/payments`                 |      Yes | PASS   |
| Allocate payment | `POST /billing/payments/:id/allocations` |      Yes | PASS   |
| Search receipts  | `POST /billing/receipts/search`          |      Yes | PASS   |
| View receipt     | `GET /billing/receipts/:id`              |      Yes | PASS   |
| Generate receipt | `POST /billing/receipts`                 |      Yes | PASS   |
| Reprint receipt  | `POST /billing/receipts/:id/reprint`     |      Yes | PASS   |

Potentially useful but not mandatory APIs:

| API Need              | Review Position                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------- |
| Invoice search/detail | Already Sprint 4; may be reused but not part of new Sprint 5 contract expansion.            |
| PFA search/detail     | Already prior Billing scope; may be reused but not part of new Sprint 5 contract expansion. |
| Patient search        | Already Sprint 3A; may be reused for operator UX.                                           |

No missing endpoint is required for the approved Sprint 5 payment-to-receipt foundation.

## 8. Risk Assessment

| Risk                               | Severity | Review Assessment                                                          | Recommendation                                                                         |
| ---------------------------------- | -------: | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Sprint scope size                  |   Medium | Payment plus receipt is substantial but coherent.                          | Keep refunds/adjustments out of Sprint 5.                                              |
| Backend contract assumptions       |   Medium | Backend capability exists but is not Sprint 5-certified yet.               | Require formal contract review and API QA before frontend implementation.              |
| Permission mismatch                |   Medium | Frontend placeholders use plural names while backend uses singular names.  | Mandatory alignment before implementation.                                             |
| QA data availability               |     High | Payment/receipt workflows require payable invoices and completed payments. | Prepare disposable governed QA data before API/browser QA.                             |
| Financial balance mutation         |     High | Allocation updates invoice balances.                                       | Require optimistic locking and regression QA around invoice status/outstanding amount. |
| Receipt immutability               |   Medium | Receipt must not be edited; reprint creates copy.                          | Contract review must certify immutability and reprint semantics.                       |
| Receipt reprint reason persistence |      Low | Current technical debt says reason may not persist.                        | Accept only if documented; schema change requires ACR.                                 |
| Legacy frontend typecheck debt     |   Medium | Not Sprint-owned but affects quality gate interpretation.                  | Keep sprint-owned type checks separate and track legacy debt.                          |
| Scope creep into PDF/print/reports |   Medium | User-visible receipt often invites print/PDF requests.                     | Explicitly freeze PDF/print/export as out of scope.                                    |

Risk conclusion:

Risks are manageable if planning alignment and contract governance enforce the identified preconditions.

## 9. Governance Assessment

The proposed governance sequence is appropriate and should be retained with one clarification.

Validated governance sequence:

1. Planning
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

Governance result:

PASS.

Clarification:

The user-provided sequence omits explicit Backend Implementation. Because the backend appears already implemented, Sprint 5 may treat backend work as contract certification and remediation-only. If Backend Contract Review discovers a blocking implementation defect, remediation must be governed separately and must not alter frozen API/DTO/schema/permission contracts without approval.

## 10. Recommendations

Mandatory recommendations before Sprint 5 implementation:

1. Complete `SPRINT_5_PLANNING_ALIGNMENT_v1.0`.
2. Freeze planning before any contract or implementation activity.
3. Perform backend contract review for payment and receipt endpoints.
4. Freeze exact backend payment and receipt contracts.
5. Verify payment and receipt API behavior with governed QA data.
6. Align frontend permission constants to singular backend permissions:
   - `billing.payment.search`
   - `billing.payment.read`
   - `billing.payment.create`
   - `billing.payment.allocate`
   - `billing.receipt.search`
   - `billing.receipt.read`
   - `billing.receipt.create`
   - `billing.receipt.reprint`
7. Preserve out-of-scope boundaries for refunds, adjustments, reports, PDF/print/export, dashboards, and payment gateway integration.
8. Prepare disposable QA data covering active PFA, payable invoice, payment, allocation, and receipt.

Optional recommendations:

1. During frontend planning, decide whether Create Payment and Allocate Payment should be modal workflows or full-page workflows.
2. Add contract tests that reject plural payment/receipt permission usage.
3. Document receipt reprint reason limitation as accepted debt if no schema ACR is approved.
4. Include a release-readiness checklist for invoice balance regression after allocation.

Final Decision:

🟡 Planning Approved With Recommendations

Authorize ONLY:

`SPRINT_5_PLANNING_ALIGNMENT_v1.0`

Do NOT authorize implementation.
