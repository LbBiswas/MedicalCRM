# Billing Module Foundation

Status: Sprint 2 Phase B read-only Charge Sheet foundation.

This module currently contains Billing foundation and shell artifacts:

- module constants
- permission constants
- shared module configuration
- shared module-level types
- route constants
- navigation metadata
- reusable Billing layout and shell
- reusable Billing placeholder presentation component
- presentation-only placeholder pages
- read-only Patient Financial Account list and detail
- read-only Charge Sheet list and detail
- verified Billing API integration for approved read endpoints
- TanStack Query hooks for approved read workflows
- barrel exports
- foundation and presentation tests

The remaining future workflow placeholder pages intentionally display only the module title and "Coming in Future Sprint" messaging. They do not contain forms, tables, API calls, TanStack Query usage, business validation, calculations, mock financial data, reports, charts, dashboard metrics, or Billing workflows.

## Accessibility baseline

- Billing routes render inside a labelled module landmark.
- Billing shell pages use semantic headings with stable accessible names.
- Patient Financial Account and Charge Sheet read pages use labelled search forms and accessible tables.
- Placeholder unavailable states expose status semantics.
- Permission denied state exposes alert semantics.
- Sidebar navigation remains link-based and keyboard reachable through the existing HMS layout.

## Scope boundary

The Billing frontend module must not import legacy `src/components/Bills` implementations.

Future Billing implementation phases must extend this foundation without depending on legacy `src/components/Bills` implementation details.

Sprint 2 Phase B intentionally remains read-only for Charge Sheets. It does not implement create, update, submit, verify, post, delete, archive, date range search, direct PFA filtering, Charge Sheet Summary inside PFA, ledger, invoices, payments, receipts, refunds, adjustments, reports, or frontend financial calculations.
