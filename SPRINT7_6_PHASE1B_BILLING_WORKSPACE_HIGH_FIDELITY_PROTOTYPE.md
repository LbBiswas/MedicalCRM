# SPRINT7_6_PHASE1B_BILLING_WORKSPACE_HIGH_FIDELITY_PROTOTYPE_v1.0

## 1. Executive Summary

This document freezes the high-fidelity product specification for the Enterprise Patient Financial Workspace. It translates the approved Billing Workspace UX Redesign into an implementation-ready UI blueprint without changing backend architecture, APIs, routes, permissions, or business logic.

The final workspace is a patient-first billing cockpit for Reception, Billing Executive, Cashier, Finance Manager, Hospital Admin, and Department Admin users. It consolidates patient context, visit selection, PFA context, financial status, pending charges, documents, timeline, history, and smart actions into one primary operational screen.

Final decision: DESIGN FROZEN - READY FOR UI IMPLEMENTATION.

## 2. Design Philosophy

The workspace must feel like an enterprise hospital operations screen, not a marketing dashboard. The design should be dense, calm, scan-friendly, and action-oriented.

Principles:

- Patient first: every financial action starts from the selected patient and visit.
- Business identifiers only: UI must show UHID, PFA number, invoice number, receipt number, refund number, admission number, and payment number, never UUIDs.
- Backend authoritative: financial totals, grouping, statuses, pagination, and eligibility must come from approved backend contracts.
- Minimal navigation: daily work should happen inside the workspace whenever an approved backend contract exists.
- Clear risk hierarchy: financial warnings, insurance holds, discharge readiness, and refund states must be visually prioritized.
- Role-aware surface: users see the same workspace structure but different emphasis and action visibility.

## 3. Information Hierarchy

Priority 1: persistent operational context.

- Patient name
- UHID / patient number
- Visit selector
- Visit type
- PFA number
- Financial status ribbon
- Outstanding amount
- Pending charges amount
- Primary smart action

Priority 2: working content.

- Pending charge groups
- Invoice status
- Payment status
- Receipt availability
- Document availability
- Next best action

Priority 3: supporting context.

- Doctor
- Department
- Admission status
- Bed / room
- Insurance / corporate state
- Last payment
- Last document

Priority 4: audit and expansion.

- Timeline
- History
- Audit trail
- Version history
- Correlation metadata

## 4. Final Navigation

Primary Billing navigation:

```text
Billing
|
|-- Patient Financial Workspace
|-- Financial Operations
|   |-- Patient Accounts
|   |-- Charge Sheets
|   |-- Invoices
|   |-- Payments
|   |-- Receipts
|   |-- Refunds
|
|-- Audit & Ledger
|   |-- Ledger
|   |-- Allocations
|
|-- Reports
|   |-- Revenue Analytics
|   |-- Collection Summary
|   |-- Outstanding Summary
|
|-- Administration
    |-- Billing Services
    |-- Pricing Policies
    |-- Adjustments
```

Patient Financial Workspace is the default destination for Billing users. Existing entity pages remain available for deep links, exception handling, audit review, and advanced search.

## 5. Desktop Mockup

Target viewport: 1440px and wider.

```text
+--------------------------------------------------------------------------------------------------+
| Billing / Patient Financial Workspace                                     Search [Ctrl+K]        |
+--------------------------------------------------------------------------------------------------+
| Patient Context: Asha Rao | UHID PAT-000001 | Age 34 F | Mobile 9999999999 | Emergency: No       |
| Visit Selector: [OPD-2026-000231 - Active v] | PFA PFA-000087 | Dr. Sharma | Laboratory          |
+--------------------------------------------------------------------------------------------------+
| STATUS RIBBON: Partially Paid | Pending Charges | Advance Available | Insurance Hold             |
+--------------------------------------------------------------------------------------------------+
| Outstanding Rs 8,900 | Pending Charges Rs 2,700 | Paid Rs 5,000 | Advance Rs 1,200 | Refund Rs 0 |
+--------------------------------------------------------------------------------------------------+
| Journey: Registration -> Consultation -> Lab -> Pharmacy -> Billing Review -> Invoice -> Payment |
+--------------------------------------------------------------------------------------------------+
| [Generate Invoice] [Receive Payment] [Print Receipt] [More Actions v]       Next: Generate Invoice|
+---------------------------------------------------------------+----------------------------------+
| Tabs: Overview | Charges | Invoices | Payments | Documents    | Right Rail                       |
|       Timeline | History | Audit                              | Alerts                           |
|                                                               | - Insurance hold                 |
| Pending Charges                                               | - 3 pending lab charges          |
| Filters: Search | Department | Status | Date | Sort           |                                  |
|                                                               | Next Best Action                 |
| v Laboratory       Rs 1,500   3 charges   Ready               | Generate Invoice                 |
|   [ ] CHG-000141 CBC            Rs 500  Pending Review        | Reason: charges ready            |
|   [ ] CHG-000142 LFT            Rs 700  Pending Review        |                                  |
| v Pharmacy         Rs 1,200   4 charges   Review Required     | Recent Documents                 |
|   [ ] CHG-000152 Medicines      Rs 300  Verified              | INV2026000004                    |
|                                                               | RCT-2026-0003                    |
+---------------------------------------------------------------+----------------------------------+
```

Layout rules:

- Page max width: fluid full width within application shell.
- Content gutters: 24px desktop.
- Main grid: left content minmax(0, 1fr), right rail 320px.
- Header, patient context, status ribbon, summary, and smart action bar should remain sticky as a stacked top region until the user scrolls past the work area.
- Right rail remains sticky below the smart action bar.
- Main tabs remain sticky at top of work area.

## 6. Tablet Mockup

Target viewport: 768px to 1199px.

```text
+----------------------------------------------------------------+
| Workspace                                      Search [Ctrl+K]  |
| Asha Rao | PAT-000001 | PFA-000087 | OPD Active                |
+----------------------------------------------------------------+
| Visit [OPD-2026-000231 v]                                      |
+----------------------------------------------------------------+
| Partially Paid | Pending Charges | Advance Available            |
+----------------------------------------------------------------+
| Outstanding Rs 8,900 | Pending Rs 2,700 | Paid Rs 5,000         |
+----------------------------------------------------------------+
| [Generate Invoice] [Receive Payment] [More]                    |
+----------------------------------------------------------------+
| Tabs: Overview | Charges | Documents | Timeline | History       |
+----------------------------------------------------------------+
| Pending Charges                                                |
| Laboratory Rs 1,500                                            |
|   CHG-000141 CBC Rs 500                                        |
| Pharmacy Rs 1,200                                              |
|   CHG-000152 Medicines Rs 300                                  |
+----------------------------------------------------------------+
| Drawer: Alerts | Next Best Action | Recent Documents            |
+----------------------------------------------------------------+
```

Tablet behavior:

- Right rail becomes a collapsible drawer.
- Patient context condenses into two rows.
- Smart actions remain visible but wrap.
- Charge cards become single-column touch targets.
- Minimum touch target: 44px height.

## 7. Mobile Mockup

Target viewport: 360px to 767px.

```text
+--------------------------------------+
| Workspace                    Search  |
+--------------------------------------+
| Asha Rao                             |
| PAT-000001 | PFA-000087              |
| Visit: OPD-2026-000231 v             |
+--------------------------------------+
| Partially Paid                       |
| Pending Charges | Advance Available  |
+--------------------------------------+
| Outstanding                          |
| Rs 8,900                             |
| Pending Rs 2,700 | Paid Rs 5,000     |
+--------------------------------------+
| [Generate Invoice]                   |
| [Receive Payment] [More]             |
+--------------------------------------+
| Charges | Docs | Timeline | History  |
+--------------------------------------+
| Laboratory Rs 1,500                  |
| [ ] CHG-000141                       |
| Complete Blood Count                 |
| Rs 500                               |
+--------------------------------------+
| Bottom Sheet: Alerts / Next Action   |
+--------------------------------------+
```

Mobile behavior:

- Overview and Charges merge into the first screen.
- Non-critical patient fields move into a patient details bottom sheet.
- Documents, timeline, history, and audit are tabs below the primary actions.
- Right rail becomes a bottom sheet opened from “Alerts” or “Next”.
- Bulk selection remains possible but must use large check rows.

## 8. Patient Context Design

Always visible:

- Patient name
- UHID / patient number
- Visit selector
- PFA number
- Visit type
- Admission status
- Doctor
- Department
- Emergency indicator when true

Collapsible:

- Age
- Gender
- Contact
- Insurance details
- Corporate details
- Bed
- Room
- Admission date
- Attendant/contact person

Quick actions:

- Change visit
- Open patient profile
- Copy business identifiers
- View admission details

Status badges:

- OPD, IPD, Emergency, Follow-up
- Active, Discharge Ready, Closed
- Insurance Hold
- Corporate Pending
- High Priority / Emergency

## 9. Financial Summary Design

Metrics:

- Outstanding
- Pending Charges
- Paid
- Advance
- Refund
- Insurance Payable
- Corporate Payable
- Last Payment

Visual hierarchy:

- Outstanding is the largest metric.
- Pending Charges and Paid sit next to Outstanding.
- Advance and Refund are secondary.
- Insurance and Corporate appear only when applicable.

Color rules:

- Outstanding: amber when pending, red when overdue/high-risk, green when zero.
- Paid: green.
- Advance: blue.
- Refund: violet or neutral warning depending status.
- Insurance/Corporate hold: amber.

Overflow behavior:

- Desktop shows up to 8 metrics.
- Tablet shows 4 primary metrics, secondary metrics scroll horizontally.
- Mobile shows Outstanding as hero metric, then compact chips.

## 10. Charge Review Design

Overview and Charges should merge for daily workflow. The first workspace screen should contain patient summary plus pending charges because charge review is the main path to invoice generation.

Charge review structure:

- Backend grouped department sections.
- Department header shows icon, department name, pending amount, charge count, readiness badge.
- Expand/collapse per department.
- Charge cards show selection checkbox, charge number, service name, amount, quantity, status, date, and source.
- Detail expansion shows service version, pricing version, discount, tax, source module, patient business ID, PFA number.

Selection behavior:

- Individual charge selection.
- Department select all.
- Clear selection.
- Selection summary bar appears when one or more charges are selected.
- Bulk actions remain disabled until backend supports invoice generation from selected charges.

Future invoice compatibility:

- Interim Invoice: selected charges across departments.
- Department Invoice: selected charges within one department.
- Final Invoice: all eligible pending charges for the active visit/PFA.

## 11. Documents Design

Document card types:

- Invoice
- Final Bill
- Payment Receipt
- Refund Receipt
- Prescription
- Lab Report
- Consent
- Discharge Summary

Each card displays:

- Document type icon
- Business document number
- Status
- Created/issued date
- Amount where relevant
- Source module
- Actions: Preview, Print, Download, Share

Document grouping:

- Financial Documents
- Clinical Documents
- Admission/Discharge Documents
- Consent and Forms

Document actions:

- Preview opens side panel on desktop, full-screen modal on mobile.
- Print and PDF use existing document framework.
- Share is reserved for future governed implementation.

## 12. Timeline Design

The timeline is unified and chronological.

Event types:

- Registration
- Visit/admission events
- Clinical events
- Charge creation
- Invoice generation
- Payment collection
- Receipt generation
- Refund request/process
- Document print/download
- Audit events

Filters:

- All
- Clinical
- Financial
- Documents
- Audit

Display:

- Date/time
- Event title
- Business reference
- Actor label when available
- Status badge
- Expand details for metadata

## 13. History Design

History sections:

- Invoices
- Payments
- Receipts
- Refunds
- Adjustments
- User actions
- Version history

Each history row:

- Business identifier
- Status
- Amount
- Created/updated date
- Actor when available
- Action affordance to open detail

History should be read-only by default. Operational actions belong in Smart Actions or contextual detail panels.

## 14. Smart Action Design

Primary action slot:

- One dominant action based on Next Best Action.

Secondary action slots:

- Up to three visible actions on desktop.
- Up to two visible actions on tablet.
- One visible primary plus More on mobile.

Overflow menu:

- Print Invoice
- Print Receipt
- Generate Final Bill
- Issue Refund
- Share Documents
- Export
- Close Visit

Confirmation dialogs:

- Use explicit document/action name.
- Show financial amount affected.
- Show patient and PFA business identifiers.
- Require reason for refund, cancellation, or close visit actions where backend requires it.

Disabled states:

- Show lock/alert icon.
- Explain missing condition: no pending charges, invoice already paid, permission unavailable, insurance hold, backend data unavailable.

## 15. Search Design

Global Billing Search supports:

- UHID / patient number
- Patient name
- Mobile
- PFA number
- Invoice number
- Receipt number
- Payment number
- Refund number
- Admission number
- Recent searches

Behavior:

- Shortcut: Ctrl+K / Cmd+K.
- Search opens command palette on desktop and full-screen search on mobile.
- Suggestions grouped by Patients, Visits, Financial Accounts, Documents, Payments.
- Selecting patient opens workspace.
- Selecting invoice/payment/receipt opens workspace with context where possible, otherwise opens detail page.
- Never require UUID entry.

## 16. Visit Selector Design

Placement:

- Directly below patient identity in the patient context card.
- Always visible when the patient has more than one visit.
- Collapsed single-chip when only one active visit exists.

Supported visit types:

- OPD
- IPD
- Emergency
- Follow-up

Selector content:

- Visit/admission number
- Visit type
- Status
- Start date
- Department
- Doctor
- PFA number
- Outstanding amount

Behavior:

- Changing visit updates current PFA and all workspace panels.
- Warn before switching visit if unsaved selections exist.
- Closed visits remain selectable in read-only mode.
- Active/emergency visits sort first.

## 17. Financial Status Ribbon

Ribbon is persistent below patient context.

State priority from highest to lowest:

1. Emergency
2. Insurance Hold
3. Corporate Pending
4. Refund Pending
5. Discharge Ready
6. Pending
7. Partially Paid
8. Advance Available
9. Settled

Color guidance:

- Settled: green.
- Pending: amber.
- Partially Paid: blue.
- Advance Available: cyan/blue.
- Insurance Hold: amber with shield icon.
- Corporate Pending: amber with building icon.
- Refund Pending: violet.
- Discharge Ready: green/blue.
- Emergency: red.

Visibility:

- Desktop: full ribbon labels.
- Tablet: compact labels.
- Mobile: primary state label plus secondary chips.

## 18. Next Best Action

Panel location:

- Desktop: top of right rail.
- Tablet: collapsible drawer.
- Mobile: bottom sheet summary and primary button.

Priority rules:

1. If critical hold exists, recommend resolving hold.
2. If pending charges are ready, recommend Generate Invoice.
3. If invoice is payable, recommend Receive Payment.
4. If completed payment lacks receipt, recommend Generate Receipt.
5. If discharge ready with balance, recommend Complete Discharge Billing.
6. If settled, recommend Print/Share Documents.
7. If no actionable state exists, show “No action required”.

Fallback behavior:

- If backend eligibility data is unavailable, show “Review workspace data” and avoid enabling financial mutations.
- If user lacks permission, show the recommended action as locked with reason.

## 19. Accessibility Guidelines

Keyboard:

- Ctrl+K / Cmd+K opens global search.
- Tab order: global search, visit selector, status ribbon, summary, smart actions, tabs, work content, right rail.
- Arrow keys move within tabs and grouped charges.
- Space toggles charge selection.
- Enter opens charge details.

Focus:

- Visit selector returns focus to selected visit chip after close.
- Dialogs trap focus and restore focus to invoking action.
- Error banners receive programmatic focus when blocking.

Contrast:

- All text must meet WCAG AA.
- Status must not rely on color alone; use icon and text.

Screen readers:

- Announce patient and PFA when workspace context changes.
- Announce selected charge count.
- Announce async loading and refresh states.
- Use meaningful labels for document actions.

States:

- Loading: skeletons for patient context, summary, and charges.
- Empty: explain what is absent and next safe step.
- Error: show retry and non-technical explanation.
- Offline: preserve visible cached context as read-only and disable mutations.

## 20. Design Tokens

Spacing:

- 4px base unit.
- 8px compact gaps.
- 12px form/control gaps.
- 16px card padding.
- 24px section spacing.
- 32px page-level separation.

Corner radius:

- 6px cards and controls.
- 8px dialogs and major panels.
- 999px status chips.

Elevation:

- Level 0: flat content.
- Level 1: cards.
- Level 2: sticky header/right rail.
- Level 3: popovers and command palette.
- Level 4: dialogs/bottom sheets.

Typography:

- Page title: 24px / 32px / 700.
- Section title: 16px / 24px / 600.
- Metric value: 20px / 28px / 700 desktop, 18px mobile.
- Body: 14px / 20px.
- Metadata: 12px / 16px.

Status colors:

- Green: settled/paid/success.
- Amber: pending/waiting/hold.
- Blue: active/partially paid/advance.
- Red: emergency/blocking/overdue.
- Violet: refund.
- Gray: unavailable/closed.

Iconography:

- Patient: user icon.
- Visit: clipboard/calendar.
- PFA: wallet/cards.
- Charges: list/clipboard.
- Invoice/final bill: receipt/document.
- Payment: credit card/cash.
- Receipt: receipt.
- Refund: rotate/return.
- Ledger/audit: scroll/shield.

Animation:

- 120ms hover/focus transitions.
- 180ms expand/collapse.
- 240ms drawer/bottom sheet.
- Avoid decorative animation in dense operational workflows.

## 21. Future Expansion Strategy

Reserved panels:

- Insurance: payer status, claim progress, coverage split.
- Corporate: plan, approval, credit limit.
- Package Billing: package consumption, exclusions, balance.
- Approvals: pending approvals and exception routing.
- Analytics: patient-level financial insights.
- Patient Portal: publishable documents and communication state.
- AI Recommendations: non-authoritative suggestions only, never financial source of truth.

Expansion rules:

- Add future panels as tabs or right-rail cards.
- Do not overload patient context with long payer details.
- Do not replace backend-owned financial summary calculations with frontend approximations.
- Keep all future modules business-identifier first.

## 22. Implementation Notes

- Preserve existing Billing routes.
- Promote workspace in navigation before removing any module pages.
- Workspace search should be implemented before enabling smart actions.
- Visit selector requires a governed read model for multiple active visits if not already available.
- Pending Charge cards must consume backend grouping, pagination, sorting, and summary.
- Smart actions must rely on backend eligibility or explicit existing contract states.
- Entity pages remain deep-link and exception surfaces.
- Document actions must reuse the existing Enterprise Document Framework.
- No UUIDs in labels, URLs, breadcrumbs, cards, dialogs, or search input examples.

## 23. Risks

- Visit selector may expose missing visit/PFA association data if backend read models are incomplete.
- Multi-invoice strategy needs precise backend eligibility before actions can be safely enabled.
- Dense information architecture may overwhelm new reception users without role-specific emphasis.
- Mobile workflows must not expose high-risk financial actions too casually.
- Insurance/corporate/package areas must remain reserved until governed backend support exists.
- Next Best Action must not become a hidden rules engine in the frontend.

## 24. Final Recommendation

Approve the high-fidelity design for UI implementation.

Conditions for implementation:

- Implement in phases.
- Keep backend as source of truth.
- Keep existing entity pages as secondary surfaces.
- Do not enable financial mutations until backend eligibility and confirmation flows are approved.
- Preserve business identifier policy throughout.

## Final Decision

🟢 DESIGN FROZEN - READY FOR UI IMPLEMENTATION
