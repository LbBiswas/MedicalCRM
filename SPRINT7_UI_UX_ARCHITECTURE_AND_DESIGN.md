# Sprint 7 UI/UX Architecture and Design

## 1. Executive Summary

Sprint 7 defines the frontend UI/UX architecture and design baseline for the approved Sprint 6 Billing Module.

This document is governance-only. It does not implement React, Next.js, Tailwind, CSS, APIs, DTOs, backend changes, Prisma changes, Swagger changes, or database changes.

Sprint 7 UI/UX scope:

- Dashboard
- Patient Billing
- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger

The approved Sprint 6 backend APIs are the only frontend contract. No invented APIs are authorized.

Final decision:

🟢 READY FOR UI DESIGN FREEZE

## 2. Design Goals

The Sprint 7 billing UI must provide an operator-grade financial workflow for hospital revenue-cycle users.

Design goals:

- Make the full billing state understandable from patient account to ledger.
- Support fast payment capture and allocation without hiding financial constraints.
- Preserve auditability by clearly showing immutable receipts and ledger facts.
- Reduce operator error through clear status, validation, confirmation, and empty states.
- Reuse the existing billing frontend architecture, routing patterns, shared UI components, and permission strategy.
- Keep deferred modules visible only as future placeholders where appropriate.
- Preserve responsive usability for desktop-first financial operations.

## 3. UX Principles

- Financial clarity over visual decoration.
- Every amount must show currency context.
- Every money-moving action must require clear confirmation.
- Immutable records must be visually distinct from editable workflow records.
- Status labels must be readable without relying on color alone.
- Operators must always know which patient, PFA, invoice, payment, receipt, refund, or ledger fact they are acting on.
- Error messages must explain whether the issue is validation, permission, business rule, not found, conflict, or backend availability.
- Search and filtering must be predictable, compact, and repeatable.
- Screen layouts must support scanning, reconciliation, and repeated operational use.

## 4. User Personas

| Persona            | Needs                                                                                  | Primary Concerns                                             |
| ------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Billing Operator   | Search patient billing records, create payments, allocate payments, generate receipts. | Speed, clear validation, low error rate.                     |
| Cashier            | Capture payment and issue receipts.                                                    | Accurate payment entry, receipt proof, duplicate prevention. |
| Accounts Officer   | Review payments, refunds, and ledger history.                                          | Traceability, reconciliation, audit confidence.              |
| Finance Supervisor | Approve or process refund workflows where permitted.                                   | Control, risk visibility, immutable evidence.                |
| Auditor            | Inspect ledger and historical billing events.                                          | Read-only traceability, source references, hospital scope.   |

## 5. User Roles

Sprint 7 UI permission rendering must follow backend permission names exactly.

| Role               | UI Capability                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| Billing Operator   | Patient billing navigation, payment search/read/create, allocation action where authorized, receipt generation. |
| Cashier            | Payment creation, receipt generation, receipt reprint where authorized.                                         |
| Accounts Officer   | Payment, allocation, receipt, refund, and ledger review.                                                        |
| Finance Supervisor | Refund action visibility and financial oversight.                                                               |
| Auditor            | Ledger and financial history read-only access.                                                                  |

## 6. Navigation Architecture

Primary billing navigation:

- Billing Dashboard
- Patient Billing
- Payments
- Allocations
- Receipts
- Refunds
- Financial Ledger

Navigation principles:

- Dashboard provides summary and entry points.
- Patient Billing is the patient/PFA-centered workflow hub.
- Payments and Receipts support high-frequency cashier workflows.
- Refunds and Ledger support controlled review and audit workflows.
- Future modules remain out of scope and must not be interactive unless already approved.

Recommended route structure:

| Area            | Route Intent                              |
| --------------- | ----------------------------------------- |
| Dashboard       | Billing overview and quick actions        |
| Patient Billing | Patient/PFA billing workspace             |
| Payments        | Payment list, detail, create payment      |
| Allocations     | Allocation list, detail, allocate payment |
| Receipts        | Receipt list, detail, reprint receipt     |
| Refunds         | Refund list, detail, process refund       |
| Ledger          | Ledger timeline, detail, source lookup    |

Routes must map only to approved frontend routing governance during implementation planning.

## 7. Information Architecture

Primary entities:

- Patient
- Patient Financial Account
- Invoice
- Payment
- Allocation
- Receipt
- Refund
- Ledger Event

Information hierarchy:

1. Patient and PFA context
2. Outstanding invoice/payment state
3. Actions available under permission and status
4. Financial history
5. Immutable receipt and ledger evidence

Cross-screen context must preserve:

- patient identity
- PFA identity
- hospital scope
- source financial record
- status
- amount and currency
- timestamps
- actor/audit context where returned by API

## 8. Screen Inventory

| Screen                  | Purpose                                   | User                                        | Backend APIs Used                                                             | Primary Actions                    | Secondary Actions                             | Permissions                                                                  |
| ----------------------- | ----------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------- |
| Billing Dashboard       | Show billing health and quick links.      | Billing Operator, Cashier, Accounts Officer | Payment search, Receipt search, Refund search, Ledger search where authorized | Navigate to workflows              | Refresh summaries                             | Permission-gated per widget                                                  |
| Patient Billing         | Show patient/PFA billing position.        | Billing Operator                            | PFA/invoice/payment/receipt/refund/ledger APIs as available                   | Review account, start payment      | Open invoice/payment/receipt/ledger           | Module read permissions                                                      |
| Payment List            | Search and review payments.               | Cashier, Accounts Officer                   | `POST /billing/payments/search`, `GET /billing/payments`                      | Search payments, open detail       | Create payment                                | `billing.payment.search`, `billing.payment.read`, `billing.payment.create`   |
| Payment Details         | Inspect payment and allocations.          | Cashier, Accounts Officer                   | `GET /billing/payments/{id}`                                                  | Allocate payment, generate receipt | View linked invoice/ledger                    | `billing.payment.read`, `billing.payment.allocate`, `billing.receipt.create` |
| Create Payment          | Capture received money.                   | Cashier                                     | `POST /billing/payments`                                                      | Submit payment                     | Cancel, reset                                 | `billing.payment.create`                                                     |
| Allocation List         | Review payment allocations.               | Accounts Officer                            | `GET /billing/allocations`                                                    | Search allocations                 | Open allocation detail                        | `billing.payment.search`, `billing.payment.read`                             |
| Allocate Payment        | Apply payment to invoice.                 | Cashier, Accounts Officer                   | `POST /billing/payments/{id}/allocations`, `POST /billing/allocations`        | Submit allocation                  | Cancel                                        | `billing.payment.allocate`                                                   |
| Allocation Details      | Review allocation facts.                  | Accounts Officer                            | `GET /billing/allocations/{id}`                                               | View source payment/invoice        | View ledger                                   | `billing.payment.read`                                                       |
| Receipt List            | Search receipts.                          | Cashier, Accounts Officer                   | `POST /billing/receipts/search`, `GET /billing/receipts`                      | Search receipts                    | Open receipt detail                           | `billing.receipt.search`, `billing.receipt.read`                             |
| Receipt Details         | View immutable receipt proof.             | Cashier, Auditor                            | `GET /billing/receipts/{id}`, `GET /billing/receipts/number/{receiptNumber}`  | Reprint receipt                    | View payment/ledger                           | `billing.receipt.read`, `billing.receipt.reprint`                            |
| Reprint Receipt         | Create receipt copy.                      | Cashier                                     | `POST /billing/receipts/{id}/reprint`                                         | Confirm reprint                    | Cancel                                        | `billing.receipt.reprint`                                                    |
| Refund List             | Search refund records.                    | Finance Supervisor, Accounts Officer        | `POST /billing/refunds/search`, `GET /billing/refunds`                        | Search refunds                     | Open refund detail                            | `billing.refund.search`, `billing.refund.read`                               |
| Refund Details          | Inspect refund status and source payment. | Finance Supervisor                          | `GET /billing/refunds/{id}`                                                   | Process refund                     | Approve/reject if authorized by release scope | `billing.refund.read`, `billing.refund.create`                               |
| Process Refund          | Execute refund lifecycle action.          | Finance Supervisor                          | `POST /billing/refunds/{id}/process`                                          | Confirm process                    | Cancel                                        | `billing.refund.create`                                                      |
| Ledger Timeline         | Show immutable financial history.         | Auditor, Accounts Officer                   | `GET /billing/ledger`                                                         | Search ledger                      | Open ledger event                             | Ledger read authority                                                        |
| Ledger Details          | Show immutable ledger event.              | Auditor                                     | `GET /billing/ledger/{id}`                                                    | View source record                 | Return to timeline                            | Ledger read authority                                                        |
| Search Ledger by Source | Find ledger by source aggregate.          | Auditor                                     | `GET /billing/ledger/source/{aggregate}/{aggregateId}`                        | Search source facts                | Open event detail                             | Ledger read authority                                                        |

## 9. Dashboard Design

Dashboard widgets:

- Revenue Summary
- Outstanding Payments
- Today's Collections
- Pending Refunds
- Recent Receipts
- Quick Actions

Dashboard rules:

- Widgets must be permission-aware.
- Metrics must indicate loading and stale/error states.
- Empty states must distinguish no data from no permission.
- Quick actions must only show actions the user can perform.
- Financial summaries must show currency context.

Quick Actions:

- Create Payment
- Allocate Payment
- Search Receipts
- Search Refunds
- Open Ledger

## 10. Payments Module

### Payment List

Purpose:

- Search, filter, sort, and open payments.

Backend APIs:

- `POST /billing/payments/search`
- `GET /billing/payments`

Filters:

- search
- PFA
- invoice
- status
- payment method
- date range

Primary actions:

- Create payment
- Open payment details

### Payment Details

Purpose:

- Display payment summary, available allocation amount, invoice link, allocations, receipt/refund context, and ledger link.

Backend APIs:

- `GET /billing/payments/{id}`

Primary actions:

- Allocate payment
- Generate receipt

### Create Payment

Purpose:

- Capture received money against active PFA and optional invoice.

Backend API:

- `POST /billing/payments`

Fields:

- PFA
- invoice
- currency
- currency code
- payment method
- amount
- payment date
- external reference

Validation:

- amount positive
- currency code format
- required payment method
- backend conflict/error display

### Search & Filters

Search controls must support operator repetition:

- compact toolbar
- collapsible advanced filters
- preserved filter state during detail navigation
- clear reset action

## 11. Allocation Module

### Allocation List

Backend API:

- `GET /billing/allocations`

Purpose:

- Review allocation history by payment, invoice, status, and date.

### Allocate Payment

Backend APIs:

- `POST /billing/payments/{id}/allocations`
- `POST /billing/allocations`

Purpose:

- Apply available payment value to invoice outstanding.

UX rules:

- Show available payment amount.
- Show invoice outstanding amount.
- Require expected payment version and expected invoice version from loaded records.
- Confirm before submit.

### Allocation Details

Backend API:

- `GET /billing/allocations/{id}`

Purpose:

- Display immutable allocation facts and source payment/invoice links.

## 12. Receipt Module

### Receipt List

Backend APIs:

- `POST /billing/receipts/search`
- `GET /billing/receipts`

Purpose:

- Search receipts by payment, invoice, status, date, and receipt/payment number.

### Receipt Details

Backend APIs:

- `GET /billing/receipts/{id}`
- `GET /billing/receipts/number/{receiptNumber}`

Purpose:

- Display immutable payment proof.

UX rules:

- Mark original versus reissued copy.
- Do not present receipt as editable.
- Show payment context and issue timestamp.

### Reprint Receipt

Backend API:

- `POST /billing/receipts/{id}/reprint`

Purpose:

- Create governed receipt copy.

UX rules:

- Confirmation dialog required.
- Optional reason input.
- Success state opens the reissued receipt.

## 13. Refund Module

### Refund List

Backend APIs:

- `POST /billing/refunds/search`
- `GET /billing/refunds`

Purpose:

- Search refunds by payment, invoice, status, date, and refund/payment number.

### Refund Details

Backend API:

- `GET /billing/refunds/{id}`

Purpose:

- Review refund status, amount, source payment, reason, and version.

### Process Refund

Backend API:

- `POST /billing/refunds/{id}/process`

Purpose:

- Execute governed refund processing.

UX rules:

- Confirmation required.
- Show impact warning.
- Show backend conflict/version errors clearly.
- Never imply receipt mutation.

## 14. Financial Ledger Module

### Ledger Timeline

Backend API:

- `GET /billing/ledger`

Purpose:

- Show immutable chronological financial event history.

Filters:

- PFA
- payment
- invoice
- source aggregate
- source aggregate ID
- event type
- correlation ID
- event date range

### Ledger Details

Backend API:

- `GET /billing/ledger/{id}`

Purpose:

- Display immutable event fact with source references.

### Search Ledger

Backend API:

- `GET /billing/ledger/source/{aggregate}/{aggregateId}`

Purpose:

- Find ledger events for a source financial command.

## 15. Component Hierarchy

Recommended reusable component hierarchy:

- BillingModuleShell
- BillingPageHeader
- BillingSummaryCard
- BillingDataTable
- BillingSearchBar
- BillingFilterPanel
- BillingStatusBadge
- BillingMoneyText
- BillingDateTimeText
- BillingFormField
- BillingDrawer
- BillingModal
- BillingConfirmationDialog
- BillingTimeline
- BillingPagination
- BillingEmptyState
- BillingLoadingState
- BillingErrorState
- BillingPermissionDeniedState
- BillingToast

Components must reuse existing shared UI foundations where available and must not introduce duplicate design systems.

## 16. Design System

Typography:

- Clear hierarchy for page title, section title, table text, metadata, and status labels.
- Financial values use tabular alignment where supported.

Colors:

- Use semantic color roles only: success, warning, danger, info, neutral, disabled.
- Status must include text labels, not color alone.

Icons:

- Use existing icon system where available.
- Use icons for actions only when meaning is familiar or tooltip-supported.

Spacing:

- Dense but readable billing layouts.
- Avoid excessive marketing-style whitespace.

Buttons:

- Primary for one main action per surface.
- Secondary for navigation and neutral actions.
- Destructive/critical styling for refund processing or irreversible workflows.

Inputs:

- Labels required.
- Inline validation messages required.
- Currency and amount fields must be clear and aligned.

Tables:

- Sortable columns where API supports sorting.
- Sticky or persistent action column where useful.
- Empty, loading, and error states built into table surface.

Cards:

- Use cards for dashboard widgets and repeated summaries only.
- Do not nest cards inside cards.

Forms:

- Group financial fields logically.
- Confirm money-moving actions.

Alerts and Toasts:

- Inline alerts for blocking errors.
- Toasts for successful create/allocate/reprint/process actions.

## 17. Accessibility

Accessibility requirements:

- All workflows keyboard navigable.
- Dialogs trap focus and restore focus on close.
- Tables expose headers and row context.
- Form fields have visible labels.
- Validation messages are programmatically associated with inputs.
- Status badges include readable text.
- Color contrast must satisfy enterprise accessibility standards.
- Loading states must not trap keyboard focus.
- Error states must provide recovery actions.

## 18. Responsive Strategy

Desktop:

- Primary supported experience.
- Full tables, filters, side panels, and dashboard widgets.

Tablet:

- Condensed tables.
- Filter panel may collapse into drawer.
- Detail screens prioritize summary and actions.

Mobile:

- View-only where appropriate.
- Money-moving workflows may be restricted or simplified if operational risk is high.
- Tables convert to list rows only if implementation planning approves the pattern.

## 19. Security

UI responsibilities:

- Never render protected screens without authenticated session.
- Hide or disable actions based on exact backend permissions.
- Never invent frontend-only permission names.
- Preserve hospital context in all data requests.
- Avoid displaying sensitive financial data to unauthorized roles.
- Mask or minimize sensitive references where policy requires.
- Treat ledger as read-only in UI.
- Do not expose internal ledger write behavior.

## 20. API Integration Strategy

| Screen                  | APIs Consumed                                                                | Loading Strategy  | Error Handling                       | Empty State                | Retry Strategy             |
| ----------------------- | ---------------------------------------------------------------------------- | ----------------- | ------------------------------------ | -------------------------- | -------------------------- |
| Dashboard               | Payment, Receipt, Refund, Ledger searches where authorized                   | Widget skeletons  | Per-widget errors                    | No records / no permission | Manual refresh             |
| Payment List            | `POST /billing/payments/search`, `GET /billing/payments`                     | Table skeleton    | Inline alert                         | No payments found          | Retry search               |
| Payment Details         | `GET /billing/payments/{id}`                                                 | Detail skeleton   | Not found / conflict / network alert | Not applicable             | Retry load                 |
| Create Payment          | `POST /billing/payments`                                                     | Button loading    | Field and business errors            | Not applicable             | Resubmit after correction  |
| Allocation List         | `GET /billing/allocations`                                                   | Table skeleton    | Inline alert                         | No allocations found       | Retry search               |
| Allocate Payment        | `POST /billing/payments/{id}/allocations`, `POST /billing/allocations`       | Button loading    | Validation/conflict display          | Not applicable             | Reload versions then retry |
| Receipt List            | `POST /billing/receipts/search`, `GET /billing/receipts`                     | Table skeleton    | Inline alert                         | No receipts found          | Retry search               |
| Receipt Details         | `GET /billing/receipts/{id}`, `GET /billing/receipts/number/{receiptNumber}` | Detail skeleton   | Not found alert                      | Not applicable             | Retry load                 |
| Reprint Receipt         | `POST /billing/receipts/{id}/reprint`                                        | Button loading    | Conflict/not found display           | Not applicable             | Retry after confirmation   |
| Refund List             | `POST /billing/refunds/search`, `GET /billing/refunds`                       | Table skeleton    | Inline alert                         | No refunds found           | Retry search               |
| Refund Details          | `GET /billing/refunds/{id}`                                                  | Detail skeleton   | Not found/conflict alert             | Not applicable             | Retry load                 |
| Process Refund          | `POST /billing/refunds/{id}/process`                                         | Button loading    | Version/conflict display             | Not applicable             | Reload then retry          |
| Ledger Timeline         | `GET /billing/ledger`                                                        | Timeline skeleton | Inline alert                         | No ledger events found     | Retry search               |
| Ledger Details          | `GET /billing/ledger/{id}`                                                   | Detail skeleton   | Not found alert                      | Not applicable             | Retry load                 |
| Search Ledger by Source | `GET /billing/ledger/source/{aggregate}/{aggregateId}`                       | Timeline skeleton | Inline alert                         | No source events found     | Retry search               |

API integration must use existing frontend query/cache patterns during implementation planning.

## 21. Future Extensibility

Reserve architecture for:

- Insurance Billing
- Online Payments
- Reporting
- Analytics
- Payment Gateway
- Cashier Closing

Rules:

- Do not implement future modules in Sprint 7.
- Do not create fake active workflows for deferred modules.
- Navigation may reserve disabled placeholders only where product governance approves.
- Component architecture should support future modules through reuse, not premature abstraction.

## 22. Risks

| Risk                                                              | Classification | Mitigation                                                                                 |
| ----------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------ |
| Payment/refund workflows are high-risk for operator error         | Medium         | Confirmation dialogs, clear amounts, backend error display.                                |
| Ledger could be misunderstood as editable                         | Medium         | Read-only visual treatment and immutable labels.                                           |
| Dense billing tables may degrade mobile usability                 | Medium         | Desktop-first design; mobile view-only where appropriate.                                  |
| Permission drift between frontend and backend                     | Medium         | Use exact backend permission names only.                                                   |
| Dashboard summary APIs may not provide aggregate widgets directly | Low            | Use approved existing search APIs or mark widget data as limited during frontend planning. |
| Future modules could visually imply available scope               | Low            | Disabled placeholders only with explicit "future" labels.                                  |

## 23. Freeze Readiness

| Area                     | Status | Assessment                                                                                                          |
| ------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------- |
| UI Architecture Ready    | Ready  | Scope, navigation, screens, and workflows are defined.                                                              |
| Navigation Ready         | Ready  | Billing navigation supports dashboard, patient billing, payments, allocations, receipts, refunds, and ledger.       |
| Component Strategy Ready | Ready  | Reusable component hierarchy is defined.                                                                            |
| Design System Ready      | Ready  | Typography, semantic colors, actions, inputs, tables, cards, forms, alerts, and toasts are defined at design level. |
| Accessibility Ready      | Ready  | Keyboard, focus, labels, contrast, and error messaging requirements are defined.                                    |
| API Integration Ready    | Ready  | Screens are mapped only to approved Sprint 6 backend APIs.                                                          |

Final decision:

🟢 READY FOR UI DESIGN FREEZE

Sprint 7 UI/UX Architecture and Design is ready for governance freeze.
