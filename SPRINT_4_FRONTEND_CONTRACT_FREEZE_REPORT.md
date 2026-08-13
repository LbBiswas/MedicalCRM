# SPRINT_4_FRONTEND_CONTRACT_FREEZE_REPORT

## 1. Executive Summary

Sprint 4 Frontend Contract Freeze is complete for the **Billing Invoice Management frontend**.

The frontend contract is officially frozen for implementation planning. The frozen scope is limited to Invoice List, Invoice Detail, Generate Invoice from Posted Charge Sheet, and Cancel Invoice. The frontend must consume only the officially frozen Sprint 4 backend invoice contract.

The contract freeze accepts the recommendation that existing plural placeholder invoice permissions must be replaced during implementation with the frozen backend singular permission names.

Final Decision:

🟡 Frontend Contract Frozen With Accepted Recommendations

Authorized next governance activity:

`SPRINT_4_FRONTEND_IMPLEMENTATION_PLANNING_v1.0`

Frontend Implementation is not authorized.

## 2. Scope Freeze

Only the following Sprint 4 frontend modules are approved and frozen:

| Module           | Freeze Status | Notes                                                                                                 |
| ---------------- | ------------: | ----------------------------------------------------------------------------------------------------- |
| Invoice List     |        FROZEN | Search, filter, sort, paginate, and navigate to invoice detail.                                       |
| Invoice Detail   |        FROZEN | Display frozen invoice response data, invoice lines, totals, audit, status, and cancellation context. |
| Generate Invoice |        FROZEN | Generate invoice from posted Charge Sheet only.                                                       |
| Cancel Invoice   |        FROZEN | Cancel eligible invoice with reason and optimistic locking.                                           |

Scope freeze decision:

FROZEN.

## 3. Route Freeze

Only the following frontend routes are frozen for Sprint 4 implementation planning:

| Route                   | Purpose        | Freeze Status |
| ----------------------- | -------------- | ------------: |
| `/billing/invoices`     | Invoice List   |        FROZEN |
| `/billing/invoices/:id` | Invoice Detail |        FROZEN |

Route governance:

- Reuse the existing Billing module route hierarchy.
- Replace the existing Invoice placeholder with the frozen Invoice List screen.
- Add only the frozen Invoice Detail route.
- No additional routes are approved.

Route freeze decision:

FROZEN.

## 4. API Freeze

Only the following backend APIs are frozen for Sprint 4 frontend consumption:

| Frontend Flow    | Method | Endpoint                              | Permission               | Freeze Status |
| ---------------- | ------ | ------------------------------------- | ------------------------ | ------------: |
| Invoice Search   | POST   | `/billing/invoices/search`            | `billing.invoice.search` |        FROZEN |
| Invoice Detail   | GET    | `/billing/invoices/:id`               | `billing.invoice.read`   |        FROZEN |
| Generate Invoice | POST   | `/billing/invoices/from-charge-sheet` | `billing.invoice.create` |        FROZEN |
| Cancel Invoice   | PATCH  | `/billing/invoices/:id/cancel`        | `billing.invoice.cancel` |        FROZEN |

API governance:

- No undocumented API may be consumed.
- `PATCH /billing/invoices/:id/void` is excluded.
- Payment, receipt, refund, PDF, print, report, dashboard, and notification APIs are excluded.

API freeze decision:

FROZEN.

## 5. DTO Freeze

### Request DTOs

| DTO                               | Frozen Fields                                                                                             | Freeze Status |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------: |
| `SearchInvoicesDto`               | `search`, `patientId`, `pfaId`, `status`, `dateFrom`, `dateTo`, `page`, `size`, `sortBy`, `sortDirection` |        FROZEN |
| `CreateInvoiceFromChargeSheetDto` | `chargeSheetId`                                                                                           |        FROZEN |
| `InvoiceActionDto`                | `expectedVersion`, `reason`                                                                               |        FROZEN |

### Response DTOs

| DTO                      | Frozen Use                                                        | Freeze Status |
| ------------------------ | ----------------------------------------------------------------- | ------------: |
| `PaginatedInvoicesDto`   | Invoice List response and pagination.                             |        FROZEN |
| `InvoiceResponseDto`     | Invoice Detail, Generate Invoice success, Cancel Invoice success. |        FROZEN |
| `InvoiceLineResponseDto` | Invoice line table and financial snapshots.                       |        FROZEN |
| `InvoicePatientDto`      | Patient context display.                                          |        FROZEN |

DTO governance:

- No frontend-owned DTO extensions are approved.
- Frontend must not assume payment collections, receipt collections, refund collections, PFA balance expansion, patient gender, patient age, or alternate mobile aliases exist in invoice responses.
- Frontend may format frozen DTO values for display but must not invent new contract fields.

DTO freeze decision:

FROZEN.

## 6. Permission Freeze

Only the following permissions are frozen for Sprint 4 frontend implementation planning:

| Permission               | Frontend Use                                    | Freeze Status |
| ------------------------ | ----------------------------------------------- | ------------: |
| `billing.invoice.search` | Invoice navigation and Invoice List access.     |        FROZEN |
| `billing.invoice.read`   | Invoice Detail route and View action.           |        FROZEN |
| `billing.invoice.create` | Generate Invoice action on posted Charge Sheet. |        FROZEN |
| `billing.invoice.cancel` | Cancel action on eligible Invoice Detail.       |        FROZEN |

Permission governance:

- No new permissions are approved.
- `billing.invoice.void` is excluded.
- Existing plural placeholder permissions, including `billing.invoices.read`, must be replaced during implementation.
- Frontend must consume backend permission values exactly.

Permission freeze decision:

FROZEN WITH ACCEPTED RECOMMENDATION.

## 7. UX Freeze

The following UX behaviour is frozen:

| UX Area                | Frozen Requirement                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation flow        | Patient → Charge Sheet → Posted Charge Sheet → Generate Invoice → Invoice List → Invoice Detail → Cancel Invoice.                      |
| Invoice List loading   | Show skeleton/loading state and disable unsafe repeated actions while fetching.                                                        |
| Invoice Detail loading | Show detail skeleton while loading invoice data.                                                                                       |
| Empty states           | Show empty Invoice List state and empty Invoice Lines state when backend returns no content.                                           |
| Error handling         | Show validation, business, unauthorized, forbidden, not-found, and retry states using backend messages where appropriate.              |
| Generate confirmation  | Confirm before generating invoice from posted Charge Sheet.                                                                            |
| Cancel confirmation    | Require explicit cancel dialog with non-empty reason.                                                                                  |
| Success flow           | Generate success navigates to generated invoice detail or refreshed invoice context; cancel success updates invoice detail and status. |

UX freeze decision:

FROZEN.

## 8. Shared Component Freeze

The frontend implementation must reuse the existing shared component system and Billing module shell.

| Component / Pattern      | Freeze Status |
| ------------------------ | ------------: |
| BillingModuleShell       |        FROZEN |
| Search Toolbar           |        FROZEN |
| Filter Panel             |        FROZEN |
| DataTable                |        FROZEN |
| Pagination               |        FROZEN |
| Status Badge             |        FROZEN |
| Confirmation Dialog      |        FROZEN |
| Error Alert / ErrorState |        FROZEN |
| Loading Skeleton         |        FROZEN |
| Toast                    |        FROZEN |

Shared component governance:

- No duplicate component system is approved.
- Existing shared frontend components must be reused where suitable.
- Any new invoice-specific presentation component must stay inside the frozen Billing frontend module boundary.

Shared component freeze decision:

FROZEN.

## 9. Accessibility Freeze

The following accessibility requirements are frozen:

| Accessibility Area       | Frozen Requirement                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Keyboard navigation      | Filters, pagination, row actions, Generate action, Cancel action, and dialogs must be keyboard accessible. |
| Screen reader support    | Pages require semantic headings, table labels, form labels, and non-color-only status text.                |
| Focus management         | Dialogs must manage focus and return focus after close; major success/error updates must be reachable.     |
| Color contrast           | Status badges, financial totals, alerts, and action states must meet contrast expectations.                |
| Validation accessibility | Field errors must be associated with fields; blocking errors should use alert semantics.                   |

Accessibility freeze decision:

FROZEN.

## 10. Responsive Freeze

Responsive behaviour is frozen as follows:

| Viewport | Frozen Behaviour                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------------------- |
| Desktop  | Full filter grid, visible invoice table columns, inline row actions, multi-column invoice detail sections.     |
| Tablet   | Filters wrap cleanly, tables remain usable, detail sections reduce columns without overlap.                    |
| Mobile   | Controls stack, primary actions remain visible, tables/dialogs remain usable, no clipped confirmation actions. |

Responsive governance:

- Required actions must not be hidden.
- Invoice numbers, statuses, and totals must remain readable.
- Dialogs must fit mobile viewport constraints.

Responsive freeze decision:

FROZEN.

## 11. Out-of-Scope Freeze

The following are explicitly excluded from Sprint 4 Frontend:

| Out-of-Scope Item     | Freeze Status |
| --------------------- | ------------: |
| Payments              |      EXCLUDED |
| Receipts              |      EXCLUDED |
| Refunds               |      EXCLUDED |
| PDF                   |      EXCLUDED |
| Print                 |      EXCLUDED |
| Reporting             |      EXCLUDED |
| Dashboard             |      EXCLUDED |
| Void workflow         |      EXCLUDED |
| Backend changes       |      EXCLUDED |
| API changes           |      EXCLUDED |
| DTO changes           |      EXCLUDED |
| Database changes      |      EXCLUDED |
| Prisma/schema changes |      EXCLUDED |

Out-of-scope freeze decision:

FROZEN.

## 12. Accepted Recommendations

| Recommendation                                                                                                             | Acceptance | Implementation Planning Impact                          |
| -------------------------------------------------------------------------------------------------------------------------- | ---------: | ------------------------------------------------------- |
| Replace existing plural invoice permission placeholder `billing.invoices.read`.                                            |   ACCEPTED | Mandatory during implementation.                        |
| Use only frozen singular permissions `billing.invoice.*`.                                                                  |   ACCEPTED | Must be verified before implementation review.          |
| Prepare governed disposable invoice data for Browser QA.                                                                   |   ACCEPTED | Required for success-path Generate and Cancel QA.       |
| Do not expose backend Void endpoint.                                                                                       |   ACCEPTED | No void UI, route, API hook, or permission consumption. |
| Display backend lifecycle values as returned, including `PENDING` invoice status and `finalizedBy/finalizedAt` if present. |   ACCEPTED | Do not invent alternative invoice lifecycle labels.     |
| Treat invoice-line duplicate prevention as current backend behaviour.                                                      |   ACCEPTED | Do not rely on visible charge coverage mutation.        |

Accepted recommendations decision:

Accepted as non-blocking.

## 13. Final Recommendation

🟡 Frontend Contract Frozen With Accepted Recommendations

Sprint 4 Frontend Contract is officially frozen and ready for implementation planning.

Authorized next governance activity:

`SPRINT_4_FRONTEND_IMPLEMENTATION_PLANNING_v1.0`

Not authorized:

- Frontend Implementation
- Backend Implementation
- API changes
- DTO changes
- Permission changes outside replacing plural frontend placeholder permissions with frozen backend permission values
- Database changes
- Prisma/schema changes
- Payment workflow
- Receipt workflow
- Refund workflow
- PDF
- Print
- Reporting
- Dashboard
- Void workflow
