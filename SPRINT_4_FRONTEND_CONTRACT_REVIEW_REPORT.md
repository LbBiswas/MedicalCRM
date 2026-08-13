# SPRINT_4_FRONTEND_CONTRACT_REVIEW_REPORT

## 1. Executive Summary

Sprint 4 Frontend Contract Review is complete.

The approved Sprint 4 Frontend Planning Report conforms to the frozen Sprint 4 Backend Invoice contract. The planned frontend scope is limited to Invoice List, Invoice Detail, Generate Invoice from Posted Charge Sheet, and Cancel Invoice.

The review confirms that the planned screens, routes, API consumption, DTO usage, permissions, UX states, shared components, accessibility expectations, responsive behaviour, and scope boundaries are aligned with the frozen backend contract.

One mandatory implementation recommendation remains:

The current frontend placeholder uses plural invoice permission naming (`billing.invoices.read`). Sprint 4 frontend implementation must replace this with the frozen backend singular invoice permissions:

- `billing.invoice.search`
- `billing.invoice.read`
- `billing.invoice.create`
- `billing.invoice.cancel`

Final Decision:

🟡 Frontend Contract Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_FRONTEND_CONTRACT_FREEZE_v1.0`

Frontend Implementation is not authorized.

## 2. Route Review

| Planned Route           | Review Result | Notes                                                                   |
| ----------------------- | ------------: | ----------------------------------------------------------------------- |
| `/billing/invoices`     |      APPROVED | Existing placeholder route may be replaced by the Invoice List screen.  |
| `/billing/invoices/:id` |      APPROVED | Planned as Invoice Detail route under existing Billing route hierarchy. |

Route compliance:

- No additional invoice routes are approved.
- No payment, receipt, refund, PDF, print, report, dashboard, or void routes are approved.
- Existing Billing module hierarchy under `/billing` must be reused.

Route review decision:

Approved.

## 3. Screen Review

| Screen / Flow         | Frozen Backend Scope                       | Review Result |
| --------------------- | ------------------------------------------ | ------------: |
| Invoice List          | `POST /billing/invoices/search`            |      APPROVED |
| Invoice Detail        | `GET /billing/invoices/:id`                |      APPROVED |
| Generate Invoice flow | `POST /billing/invoices/from-charge-sheet` |      APPROVED |
| Cancel Invoice dialog | `PATCH /billing/invoices/:id/cancel`       |      APPROVED |

Screen compliance:

- Invoice List maps directly to frozen invoice search.
- Invoice Detail maps directly to frozen invoice detail.
- Generate Invoice is planned only from posted Charge Sheet context.
- Cancel Invoice is planned only from Invoice Detail and requires reason plus `expectedVersion`.

Screen review decision:

Approved.

## 4. API Contract Review

| Frontend Action     | Frozen Endpoint                       | Method | Permission               | Review Result |
| ------------------- | ------------------------------------- | ------ | ------------------------ | ------------: |
| Search invoices     | `/billing/invoices/search`            | POST   | `billing.invoice.search` |      APPROVED |
| Load invoice detail | `/billing/invoices/:id`               | GET    | `billing.invoice.read`   |      APPROVED |
| Generate invoice    | `/billing/invoices/from-charge-sheet` | POST   | `billing.invoice.create` |      APPROVED |
| Cancel invoice      | `/billing/invoices/:id/cancel`        | PATCH  | `billing.invoice.cancel` |      APPROVED |

API contract compliance:

- No undocumented APIs are planned.
- `PATCH /billing/invoices/:id/void` remains excluded.
- No payment, receipt, refund, export, report, print, or dashboard API consumption is planned.
- Frontend must use the existing API client conventions and consume `response.data.data`.

API review decision:

Approved.

## 5. DTO Review

| DTO                               | Planned Frontend Use                                   | Review Result |
| --------------------------------- | ------------------------------------------------------ | ------------: |
| `SearchInvoicesDto`               | Invoice List search, filter, sort, pagination request. |      APPROVED |
| `PaginatedInvoicesDto`            | Invoice List response and pagination.                  |      APPROVED |
| `InvoiceResponseDto`              | Invoice Detail, Generate success, Cancel success.      |      APPROVED |
| `InvoiceLineResponseDto`          | Invoice Detail line table.                             |      APPROVED |
| `InvoicePatientDto`               | Invoice patient context display.                       |      APPROVED |
| `CreateInvoiceFromChargeSheetDto` | Generate Invoice mutation payload.                     |      APPROVED |
| `InvoiceActionDto`                | Cancel Invoice mutation payload.                       |      APPROVED |

DTO compliance:

- No frontend-owned DTO extensions are approved.
- Frontend must not assume payment collections, receipt collections, refund collections, PFA balance expansion, patient gender, patient age, or alternate mobile aliases exist in invoice responses.
- Frontend must display only frozen DTO fields or locally formatted representations of those fields.

DTO review decision:

Approved.

## 6. Permission Review

| Frozen Permission        | Planned Use                                     | Review Result |
| ------------------------ | ----------------------------------------------- | ------------: |
| `billing.invoice.search` | Invoice navigation and Invoice List access.     |      APPROVED |
| `billing.invoice.read`   | Invoice Detail route and View action.           |      APPROVED |
| `billing.invoice.create` | Generate Invoice action on posted Charge Sheet. |      APPROVED |
| `billing.invoice.cancel` | Cancel action on eligible Invoice Detail.       |      APPROVED |

Current frontend finding:

| Existing Value          |          Review Result | Required Action Before Implementation Completion                                  |
| ----------------------- | ---------------------: | --------------------------------------------------------------------------------- |
| `billing.invoices.read` | MISALIGNED PLACEHOLDER | Replace with frozen singular permissions during Sprint 4 frontend implementation. |

Permission review decision:

Approved with mandatory recommendation.

## 7. UX Review

| UX Area              | Review Result | Notes                                                                                                             |
| -------------------- | ------------: | ----------------------------------------------------------------------------------------------------------------- |
| Navigation flow      |      APPROVED | Patient → Charge Sheet → Posted Charge Sheet → Generate Invoice → Invoice List → Invoice Detail → Cancel Invoice. |
| Empty states         |      APPROVED | Planned for empty invoice list and empty invoice lines.                                                           |
| Loading states       |      APPROVED | Planned skeletons and disabled controls.                                                                          |
| Error handling       |      APPROVED | Planned validation, business, unauthorized, forbidden, not-found, and retry states.                               |
| Success flow         |      APPROVED | Generate redirects to generated Invoice Detail or refreshed invoice context; cancel updates detail state.         |
| Confirmation dialogs |      APPROVED | Generate and cancel actions require confirmation; cancel captures reason.                                         |

UX review decision:

Approved.

## 8. Shared Component Review

| Component / Pattern      | Review Result | Notes                                                        |
| ------------------------ | ------------: | ------------------------------------------------------------ |
| BillingModuleShell       |      APPROVED | Reuse for Invoice List and Invoice Detail.                   |
| Search Toolbar           |      APPROVED | Planned for Invoice List search.                             |
| Filter Panel             |      APPROVED | Planned for status, patient ID, PFA ID, date range, sorting. |
| DataTable                |      APPROVED | Planned for invoice list and lines.                          |
| Pagination               |      APPROVED | Planned for backend-driven pagination.                       |
| Status Badge             |      APPROVED | Planned for invoice status display.                          |
| Confirmation Dialog      |      APPROVED | Planned for generate and cancel flows.                       |
| Loading Skeleton         |      APPROVED | Planned for list/detail loading.                             |
| Error Alert / ErrorState |      APPROVED | Planned for blocking and mutation errors.                    |
| Toast                    |      APPROVED | Planned for success/failure notifications.                   |

Shared component compliance:

- Existing shared component system must be reused.
- No duplicate component library or parallel design system is approved.

Shared component review decision:

Approved.

## 9. Accessibility Review

| Accessibility Area    | Review Result | Notes                                                                              |
| --------------------- | ------------: | ---------------------------------------------------------------------------------- |
| Keyboard navigation   |      APPROVED | Planned for filters, pagination, row actions, and dialogs.                         |
| Screen reader support |      APPROVED | Planned semantic headings, form labels, table labels, and non-color-only statuses. |
| Focus management      |      APPROVED | Planned dialog focus handling and post-action focus recovery.                      |
| Color contrast        |      APPROVED | Planned contrast-safe status and financial displays.                               |
| Accessible validation |      APPROVED | Planned field-associated errors and alert semantics.                               |

Accessibility review decision:

Approved.

## 10. Responsive Review

| Viewport | Review Result | Notes                                                                                |
| -------- | ------------: | ------------------------------------------------------------------------------------ |
| Desktop  |      APPROVED | Full filters, tables, actions, and multi-column detail layout.                       |
| Tablet   |      APPROVED | Wrapping filters and usable table layout.                                            |
| Mobile   |      APPROVED | Stacked controls, visible primary actions, usable overflow, and non-clipped dialogs. |

Responsive review decision:

Approved.

## 11. Scope Compliance

| Excluded Scope          | Review Result |
| ----------------------- | ------------: |
| Payments                |      EXCLUDED |
| Receipts                |      EXCLUDED |
| Refunds                 |      EXCLUDED |
| PDF                     |      EXCLUDED |
| Print                   |      EXCLUDED |
| Reporting               |      EXCLUDED |
| Dashboard widgets       |      EXCLUDED |
| Void workflow           |      EXCLUDED |
| API changes             |      EXCLUDED |
| DTO changes             |      EXCLUDED |
| Backend changes         |      EXCLUDED |
| Database/Prisma changes |      EXCLUDED |

Scope compliance decision:

Approved.

## 12. Risks

| Risk                                                                                                                             | Severity | Recommendation                                                                          | Blocks Contract Review |
| -------------------------------------------------------------------------------------------------------------------------------- | -------: | --------------------------------------------------------------------------------------- | ---------------------: |
| Existing frontend placeholder permission uses `billing.invoices.read`, which conflicts with frozen backend singular permissions. |     HIGH | Must be corrected during implementation and verified in implementation review.          |                     No |
| QA database previously had zero invoices, limiting live detail/cancel success-path validation.                                   |   MEDIUM | Prepare governed disposable invoice data before frontend Browser QA.                    |                     No |
| Generate Invoice mutates backend state.                                                                                          |   MEDIUM | Browser QA must use approved disposable Charge Sheet data or resettable QA environment. |                     No |
| Void endpoint exists in backend but is explicitly excluded.                                                                      |      LOW | Do not expose Void action or permission.                                                |                     No |
| Invoice status/timestamps may appear unusual because backend creates invoices as `PENDING` with `finalizedBy/finalizedAt`.       |      LOW | Display backend values as-is; do not invent lifecycle labels.                           |                     No |

## 13. Final Recommendation

🟡 Frontend Contract Approved With Recommendations

Sprint 4 Frontend Contract Review is approved with one mandatory implementation recommendation:

Frontend implementation must remove plural invoice permission usage and consume only the frozen backend singular invoice permissions:

- `billing.invoice.search`
- `billing.invoice.read`
- `billing.invoice.create`
- `billing.invoice.cancel`

Authorized next governance activity:

`SPRINT_4_FRONTEND_CONTRACT_FREEZE_v1.0`

Not authorized:

- Frontend Implementation
- Backend changes
- API changes
- DTO changes
- Permission changes beyond aligning frontend constants to frozen backend values
- Database changes
- Prisma/schema changes
- Payment, receipt, refund, PDF, print, reporting, dashboard, or void workflows
