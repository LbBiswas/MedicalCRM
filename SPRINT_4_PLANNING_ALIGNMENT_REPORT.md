# SPRINT_4_PLANNING_ALIGNMENT_REPORT

## 1. Executive Summary

Sprint 4 Planning Alignment Review is complete.

Sprint 4 Planning is aligned with the Billing roadmap and current project architecture. The planned scope, **Billing Invoice Management Foundation**, correctly follows the completed PFA, Charge Sheet, Patient Search, and Billing Service Search work. The invoice workflow is the required next billing step because posted Charge Sheets must become formal payment obligations before Payment and Receipt workflows can proceed.

Alignment result:

🟡 Sprint 4 Planning Aligned With Recommendations

Authorized next governance activity:

`SPRINT_4_PLANNING_FREEZE_v1.0`

Backend Contract Review and Sprint 4 implementation are not authorized by this report.

## 2. Business Alignment

| Business Area            | Alignment | Evidence                                                                               |
| ------------------------ | --------: | -------------------------------------------------------------------------------------- |
| Billing roadmap sequence |   Aligned | Frozen billing blueprint places Invoice after Charge Sheet and before Payment/Receipt. |
| Business objective       |   Aligned | Invoice Management converts posted charge evidence into formal payment demand.         |
| Hospital workflow        |   Aligned | Billing Department owns invoice generation and invoice worklists.                      |
| Financial integrity      |   Aligned | Planning keeps payments, receipts, refunds, and adjustments out of scope.              |
| Patient/PFA context      |   Aligned | Invoice planning depends on PFA and posted Charge Sheet context.                       |

Business alignment decision:

Aligned.

Mandatory note:

Sprint 4 must remain invoice-focused. Payment collection, receipt issuance, refund workflows, and invoice PDF/export must remain out of scope unless separately approved.

## 3. Architecture Alignment

| Architecture Area                        | Alignment | Notes                                                                                        |
| ---------------------------------------- | --------: | -------------------------------------------------------------------------------------------- |
| Existing modular backend architecture    |   Aligned | Planned work reuses existing Billing module structure.                                       |
| Controller/service/repository boundaries |   Aligned | Planning requires existing backend layering and contract review before frontend integration. |
| Existing frontend feature architecture   |   Aligned | Planning reuses `src/features/billing` and existing Billing routing.                         |
| Shared components                        |   Aligned | Planning calls for reused tables, dialogs, loaders, empty/error states, and status patterns. |
| React Query                              |   Aligned | Planning uses existing query/mutation conventions.                                           |
| No architectural drift                   |   Aligned | No new architecture, state library, routing hierarchy, or backend pattern is proposed.       |

Architecture alignment decision:

Aligned.

## 4. Backend Alignment

Current backend contains an Invoice module under `backend/src/modules/billing`.

| Planned Backend Capability         | Actual Backend Evidence                                       |             Alignment |
| ---------------------------------- | ------------------------------------------------------------- | --------------------: |
| Invoice search                     | `POST /billing/invoices/search` exists                        |              Verified |
| Invoice detail                     | `GET /billing/invoices/:id` exists                            |              Verified |
| Generate invoice from Charge Sheet | `POST /billing/invoices/from-charge-sheet` exists             |              Verified |
| Cancel invoice                     | `PATCH /billing/invoices/:id/cancel` exists                   |              Verified |
| Void invoice                       | `PATCH /billing/invoices/:id/void` exists                     | Needs Contract Review |
| DTOs                               | Invoice request/response DTOs exist                           |              Verified |
| Validation                         | Zod schemas exist for search, id, create, and action requests |              Verified |
| RBAC                               | Backend permissions exist as `billing.invoice.*`              |              Verified |
| Audit                              | Invoice routes apply audit middleware                         |              Verified |

Backend alignment decision:

Aligned with mandatory contract review.

Mandatory recommendation:

`PATCH /billing/invoices/:id/void` must remain excluded from Sprint 4 frontend scope unless contract review proves it is supported and planning freeze explicitly includes it.

## 5. Frontend Alignment

| Frontend Area      | Actual State                                                                 | Alignment |
| ------------------ | ---------------------------------------------------------------------------- | --------: |
| Billing route base | Existing Billing routes are present                                          |  Verified |
| Invoice route      | `BILLING_ROUTES.INVOICES` exists as `/billing/invoices`                      |  Verified |
| Invoice page       | Current frontend has `InvoicesPlaceholderPage`                               |  Verified |
| React Query        | Billing module already uses React Query for Charge Sheets and service search |   Aligned |
| Shared UI          | Existing Billing shared components and app shared components are available   |   Aligned |
| Routing strategy   | Planning reuses existing Billing route hierarchy                             |   Aligned |
| UI redesign risk   | Planning limits work to invoice pages/workflow                               |   Aligned |

Frontend alignment decision:

Aligned with one mandatory permission correction before implementation.

Mandatory finding:

Current frontend billing constants include `billing.invoices.read`, while backend permissions use singular `billing.invoice.read`. Sprint 4 planning correctly identified this as a risk. Planning Freeze must require use of backend-verified permission names only.

## 6. Database Alignment

Current Prisma schema contains invoice database support.

| Database Area           | Evidence                                                   | Alignment |
| ----------------------- | ---------------------------------------------------------- | --------: |
| Invoice model           | `model Invoice` exists                                     |  Verified |
| Invoice line model      | `model InvoiceLine` exists                                 |  Verified |
| Invoice status enum     | `InvoiceStatus` exists                                     |  Verified |
| Invoice business key    | Unique `[hospitalId, invoiceNumber]` exists                |  Verified |
| Patient/PFA indexes     | Invoice indexes include hospital/patient and hospital/PFA  |  Verified |
| Worklist indexes        | Invoice indexes include status/date and outstanding/status |  Verified |
| Invoice line uniqueness | Unique invoice line and charge coverage constraints exist  |  Verified |

Database alignment decision:

Aligned.

No schema changes are required for Sprint 4 planning based on current evidence.

If backend contract review discovers a schema gap, it must be classified as a separate architecture/schema issue and not silently corrected during Sprint 4 implementation.

## 7. Security Alignment

| Security Area      |                   Alignment | Evidence                                                                               |
| ------------------ | --------------------------: | -------------------------------------------------------------------------------------- |
| Authentication     |                     Aligned | Invoice router uses `authMiddleware`.                                                  |
| Tenant isolation   |                     Aligned | Invoice router uses `tenantMiddleware`.                                                |
| RBAC               | Aligned With Recommendation | Backend uses `billing.invoice.*`; frontend constants must align before implementation. |
| Audit logging      |                     Aligned | Invoice routes use audit middleware.                                                   |
| PHI protection     |                     Aligned | Planning limits patient data display to invoice context and authorized users.          |
| Input validation   |                     Aligned | Backend Zod validation exists; frontend planning keeps backend as source of truth.     |
| Optimistic locking |                     Aligned | Invoice action DTO includes `expectedVersion`.                                         |

Security alignment decision:

Aligned with mandatory permission-name alignment.

## 8. API Alignment

| Planned Endpoint                           | Actual Backend |        Classification | Notes                                                            |
| ------------------------------------------ | -------------- | --------------------: | ---------------------------------------------------------------- |
| `POST /billing/invoices/search`            | Exists         |              Verified | Uses `billing.invoice.search`.                                   |
| `GET /billing/invoices/:id`                | Exists         |              Verified | Uses `billing.invoice.read`.                                     |
| `POST /billing/invoices/from-charge-sheet` | Exists         |              Verified | Uses `billing.invoice.create`.                                   |
| `PATCH /billing/invoices/:id/cancel`       | Exists         |              Verified | Uses `billing.invoice.cancel`.                                   |
| `PATCH /billing/invoices/:id/void`         | Exists         | Needs Contract Review | Must not be surfaced unless approved; Sprint 4 plan excludes it. |

API alignment decision:

Aligned with mandatory backend contract review.

Contract review must verify:

- Exact response wrapper
- Exact invoice status values
- Actual create-from-charge-sheet behavior
- Duplicate prevention behavior
- Cancellation lifecycle rules
- Whether `void` is unsupported, reserved, or out of scope
- Pagination and sorting response contract
- Error shape for validation, conflict, permission denied, and not found cases

## 9. Risk Assessment

| Risk                                                            | Severity | Alignment Decision | Required Treatment                                                        |
| --------------------------------------------------------------- | -------: | ------------------ | ------------------------------------------------------------------------- |
| Permission naming mismatch: frontend plural vs backend singular |     High | Confirmed          | Mandatory correction during implementation after planning freeze.         |
| Backend contract assumptions                                    |     High | Controlled         | Backend Contract Review must occur after Planning Freeze.                 |
| QA dataset readiness                                            |     High | Confirmed          | Prepare posted Charge Sheet and active PFA before Browser QA.             |
| Invoice lifecycle assumptions                                   |   Medium | Controlled         | Contract review must verify backend-supported statuses/actions.           |
| Void endpoint confusion                                         |   Medium | Controlled         | Exclude from Sprint 4 unless explicitly approved.                         |
| Legacy frontend typecheck debt                                  |   Medium | Accepted           | Track separately; Sprint-owned files must remain clean.                   |
| Payment expectation from invoice detail                         |   Medium | Controlled         | Payment action must remain disabled/not implemented until Payment sprint. |

Risk assessment result:

Risks are known, bounded, and manageable through Planning Freeze and Backend Contract Review.

## 10. Technical Debt Review

| Sprint 3B Debt                                           | Impact On Sprint 4             | Treatment                                                                 |
| -------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| OpenAPI no-results documentation note for service search | No direct impact               | Optional; do not include unless docs are touched by contract governance.  |
| Missing non-authorized browser QA account                | Impacts Sprint 4 permission QA | Environment recommendation: create governed invoice-permission test user. |
| Missing multi-page service-version dataset               | No direct invoice impact       | Deferred.                                                                 |
| Backend dev watcher sandbox issue                        | Environment only               | Use stable compiled backend startup for QA.                               |
| Browser request-body export limitation                   | Tooling only                   | Use API probes plus browser workflow evidence.                            |
| Legacy frontend TypeScript errors                        | Possible validation noise      | Do not fix unrelated debt; require zero Sprint-owned TypeScript errors.   |

Technical debt decision:

Sprint 3B accepted debt does not block Sprint 4 planning alignment. Sprint 4 should carry forward only environment recommendations needed for Browser QA.

## 11. Recommendations

### Mandatory Recommendations

1. Freeze Sprint 4 as **Billing Invoice Management Foundation**.
2. Require backend contract review after Planning Freeze and before implementation.
3. Align frontend invoice permissions to backend-verified `billing.invoice.*` permission names.
4. Exclude `PATCH /billing/invoices/:id/void` from frontend scope unless explicitly approved by contract governance.
5. Do not introduce database/schema changes in Sprint 4 unless a separate architecture correction is approved.
6. Keep Payment, Receipt, Refund, PDF/export, reporting, and payment gateway workflows out of Sprint 4.

### Optional Recommendations

1. Consider documenting the backend `void` behavior during contract review to avoid operator confusion.
2. Add invoice-specific status badge tests during implementation.
3. Add focused invoice utility tests to avoid relying on broad legacy typecheck status.

### Environment Recommendations

1. Prepare at least one active PFA.
2. Prepare at least one posted Charge Sheet eligible for invoice generation.
3. Prepare one invoice with cancellation eligibility.
4. Prepare one unauthorized/limited user for RBAC Browser QA.
5. Ensure QA database has enough invoice rows to test pagination where feasible.

## 12. Final Recommendation

Sprint 4 Planning is aligned with the enterprise architecture, Billing roadmap, current backend, current frontend, database model, security posture, and multi-tenant strategy.

Final Decision:

🟡 Sprint 4 Planning Aligned With Recommendations

Authorized next governance activity:

`SPRINT_4_PLANNING_FREEZE_v1.0`

Backend Contract Review and Sprint 4 implementation are not authorized by this report.
