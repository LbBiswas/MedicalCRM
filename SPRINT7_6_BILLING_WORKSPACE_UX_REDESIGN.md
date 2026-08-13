# SPRINT7_6_BILLING_WORKSPACE_UX_REDESIGN_v2.0

## 1. Executive Summary

Sprint 7.6 redesigns the Billing experience around a single primary Patient Financial Workspace. The current Billing module is functionally broad and enterprise-capable, but its user experience is still module-first: Patient Financial Accounts, Charge Sheets, Invoices, Payments, Allocations, Receipts, Refunds, and Ledger each sit as separate destinations. That structure is useful for administration and audit, but it creates extra navigation for reception, billing executives, and cashiers who think in terms of one patient visit, not one backend aggregate at a time.

The proposed design keeps the existing backend architecture, Enterprise Pending Charge API, document framework, routes, permissions, and data ownership intact. It changes the product posture: Billing Dashboard becomes a secondary navigation and discovery surface; Patient Financial Workspace becomes the main working cockpit for patient financial activity.

Final recommendation: YES, the Patient Financial Workspace should become the primary Billing experience, with targeted implementation improvements before production rollout.

## 2. Current UX Analysis

Current Billing navigation exposes:

- Billing landing page
- Patient Financial Workspace
- Patient Accounts
- Charge Sheets
- Invoices
- Payments
- Allocations
- Receipts
- Refunds
- Financial Ledger
- Financial Adjustments placeholder

Current strengths:

- Strong separation of domain modules.
- Business identifier policy is already visible in many screens.
- Enterprise document framework exists for invoices, final bills, payment receipts, and refund receipts.
- Pending Charge API is now authoritative for pending charge review.
- Individual operational pages are useful for search, audit, and exception handling.

Current problems:

- Primary navigation is module-centric, not patient-centric.
- A cashier receiving payment must move from patient/PFA context to invoice/payment/receipt pages.
- Invoice, payment, receipt, refund, and ledger pages duplicate patient financial context instead of orbiting around one patient workspace.
- Billing landing page encourages search and quick actions but still sends users into separate modules.
- Workspace smart actions are visible but disabled, so the most promising screen is not yet the daily operational center.
- Charge review, documents, timeline, and history are present but not yet elevated into a complete operator workflow.

Current user pain points:

- Too many clicks to answer: “What does this patient owe?”
- Too many routes to complete: review charges -> invoice -> payment -> receipt.
- Users can lose patient context when moving between module pages.
- Separate search screens increase the chance of opening the wrong patient, invoice, or payment.
- Audit and ledger detail are necessary but visually equal to daily workflow in navigation.

## 3. Current Navigation Problems

The current navigation treats all Billing entities as peers. That is technically clean, but operationally heavy.

Main issues:

- Patient Financial Workspace is not visually promoted as the primary entry.
- Billing Dashboard duplicates cross-module shortcuts that should mostly live inside the workspace.
- Financial Ledger is visible at the same level as daily cashier tasks, even though it is mostly audit-oriented.
- Allocations are exposed as a standalone module, but most users expect allocation from Payment Detail or the workspace.
- Receipts and refunds are standalone pages, but many daily workflows start from payment state, not receipt state.
- Reports and administration are not clearly separated from daily operations.

## 4. New Navigation

Recommended future navigation:

```text
Billing
|
|-- Patient Financial Workspace  *
|-- Financial Operations
|   |-- Patient Financial Accounts
|   |-- Charge Sheets
|   |-- Invoices
|   |-- Payments
|   |-- Receipts
|   |-- Refunds
|
|-- Audit & Ledger
|   |-- Financial Ledger
|   |-- Allocations
|
|-- Reports
|   |-- Revenue Analytics
|   |-- Outstanding Summary
|   |-- Collection Summary
|
|-- Administration
    |-- Billing Services
    |-- Pricing Policies
    |-- Financial Adjustments
```

Why:

- Daily users start with patient context.
- Finance/audit users still retain specialized module access.
- Future analytics and administration do not compete with cashier workflows.
- Existing routes can remain; only navigation priority changes.

## 5. Workspace Architecture

The final workspace should be arranged as a high-density patient financial cockpit:

```text
Workspace Header
Patient Search / Current Patient Switcher
Patient Context Bar
Financial Summary Strip
Journey Panel
Primary Smart Actions

Main Work Area
|-- Overview
|-- Pending Charges
|-- Invoices
|-- Payments & Receipts
|-- Refunds
|-- Documents
|-- Timeline
|-- History
|-- Audit

Right Rail
|-- Alerts
|-- Collection Status
|-- Recent Documents
|-- Next Best Action
```

Placement principles:

- Patient identity and balance must always remain visible.
- Pending Charges should be the default work tab before invoice generation.
- Documents, Timeline, History, and Audit should be one click away but not dominate the initial view.
- Smart Actions should sit near the financial summary, not buried inside detail pages.

## 6. Information Hierarchy

Always visible:

- Patient Name
- UHID / Patient Number
- PFA Number
- Visit Type
- Admission Status
- Outstanding
- Advance
- Pending Charges
- Paid
- Collection Status
- Primary Smart Action

Secondary but quickly visible:

- Doctor
- Department
- Age
- Gender
- Contact
- Visit Number
- Last Payment
- Last Invoice
- Insurance / Corporate status

Collapsible:

- Bed
- Room
- Detailed contact
- Full insurance information
- Corporate plan details
- Audit metadata
- Request/correlation information

## 7. Desktop Wireframe

```text
+--------------------------------------------------------------------------------+
| Billing / Patient Financial Workspace                     [Search patient/PFA]  |
| Asha Rao | UHID PAT-000001 | PFA-000001 | OPD | Active | Dr. Sharma | Lab       |
+--------------------------------------------------------------------------------+
| Outstanding  Rs 900 | Advance Rs 300 | Pending Rs 700 | Paid Rs 300 | Status Due |
+--------------------------------------------------------------------------------+
| Journey: Registration -> Consultation -> Lab -> Pharmacy -> Billing -> Payment  |
+--------------------------------------------------------------------------------+
| [Generate Invoice] [Receive Payment] [Print Invoice] [More Actions]             |
+------------------------------+-------------------------------------------------+
| Main Tabs                    | Right Rail                                       |
| [Overview][Charges][Docs]    | Alerts                                          |
| [Timeline][History][Audit]   | - Pending lab charges                           |
|                              | - Payment due                                   |
| Pending Charges              | Recent Documents                                |
|  v Laboratory Rs 500         | - INV2026000001                                 |
|    CHG-2026-000001 CBC       | - RCT-2026-000001                               |
|  v Pharmacy Rs 200           | Next Best Action                                |
|    CHG-2026-000002 Medicine  | - Generate invoice                              |
+------------------------------+-------------------------------------------------+
```

## 8. Tablet Wireframe

```text
+------------------------------------------------------+
| Patient Financial Workspace       [Patient Search]   |
| Asha Rao | PAT-000001 | PFA-000001 | Active          |
+------------------------------------------------------+
| Outstanding Rs 900 | Pending Rs 700 | Paid Rs 300    |
+------------------------------------------------------+
| Journey: Registration > Lab > Billing > Payment      |
+------------------------------------------------------+
| [Generate Invoice] [Receive Payment] [More]          |
+------------------------------------------------------+
| Tabs: Overview | Charges | Documents | History       |
+------------------------------------------------------+
| Pending Charges                                      |
| Laboratory Rs 500                                    |
|   CHG-2026-000001 Complete Blood Count               |
| Pharmacy Rs 200                                      |
|   CHG-2026-000002 Paracetamol                        |
+------------------------------------------------------+
| Alerts / Recent Documents collapsible drawer         |
+------------------------------------------------------+
```

## 9. Mobile Wireframe

```text
+--------------------------------+
| Workspace          [Search]    |
| Asha Rao                       |
| PAT-000001 | PFA-000001        |
| Active | OPD                   |
+--------------------------------+
| Outstanding Rs 900             |
| Pending Rs 700 | Paid Rs 300   |
+--------------------------------+
| [Generate Invoice]             |
| [Receive Payment] [More]       |
+--------------------------------+
| Journey: Lab > Billing > Pay   |
+--------------------------------+
| Tabs                           |
| Overview | Charges | Docs      |
+--------------------------------+
| Charges                        |
| Laboratory                     |
| CHG-2026-000001                |
| Complete Blood Count           |
| Rs 500                         |
+--------------------------------+
| Bottom Sheet: Alerts / Actions |
+--------------------------------+
```

## 10. OPD Workflow

1. Reception opens Patient Financial Workspace from Billing.
2. Reception searches patient by UHID, mobile, patient name, or PFA number.
3. Workspace shows patient context, visit state, and active PFA.
4. Consultation and department charges flow into pending charges via the Enterprise Pending Charge API.
5. Billing Executive opens Pending Charges and reviews department groups.
6. Billing Executive selects eligible charges and generates invoice.
7. Cashier receives payment from the workspace.
8. Receipt is generated and appears in Documents and Timeline.
9. Patient exits with receipt/final bill where applicable.

OPD design priority:

- Speed.
- Minimal clicks.
- Strong patient identity confirmation.
- Clear “amount due now.”

## 11. IPD Workflow

1. Admission creates or reuses PFA.
2. Workspace shows admission status, bed, room, doctor, department, and running balance.
3. Daily charges, investigations, procedures, medicines, and services appear in Pending Charges by department.
4. Billing team reviews grouped charges during stay without forcing early finalization.
5. Interim invoices may be generated when required.
6. At discharge, final billing mode summarizes all outstanding charges, invoices, payments, refunds, and documents.
7. Cashier receives final settlement.
8. Receipt/final bill/discharge document set is available from Documents.
9. Ledger and audit capture immutable financial history.

IPD design priority:

- Running financial picture.
- Department-level transparency.
- Discharge readiness.
- Final settlement confidence.

## 12. Role-Based UX

Reception:

- Sees patient search, patient context, PFA status, admission/visit status.
- Primary actions: open workspace, confirm patient, view basic dues.
- Hidden or secondary: refunds, ledger, financial adjustments.

Billing Executive:

- Sees pending charges, invoices, documents, timeline, history.
- Primary actions: generate invoice, review charges, print invoice/final bill.
- Needs department grouping, charge status badges, and invoice readiness signals.

Cashier:

- Sees outstanding, payable invoices, payments, receipts, last payment.
- Primary actions: receive payment, generate receipt, print receipt.
- Refund initiation visible only when eligible.

Finance Manager:

- Sees exceptions, refunds, ledger links, audit, collection status.
- Primary actions: review high-value refunds, audit ledger, inspect settlement.

Hospital Admin:

- Sees configuration/admin entry points separately.
- Uses workspace only for investigation, not routine configuration.

Department Admin:

- Sees department charges and charge status.
- No payment/receipt primary action unless role permits.

## 13. Smart Actions

Primary actions:

- Generate Invoice: visible when pending charges exist and user has invoice permission.
- Receive Payment: visible when invoice/outstanding amount is payable and user has payment permission.
- Generate Receipt: visible when completed payment lacks receipt.
- Generate Final Bill: visible during discharge/final settlement flow.

Secondary actions:

- Issue Refund.
- Print Invoice.
- Print Receipt.
- Print Final Bill.
- Share Documents.
- Export.
- Close Visit.

Visibility rules:

- Actions should appear only when contextually valid.
- Disabled actions should explain why they are unavailable.
- High-risk actions such as refund and close visit need confirmation.
- Smart Actions should never create hidden backend behavior; they only invoke approved contracts.

## 14. Future Readiness

Insurance:

- Add payer panel in patient context and financial summary.
- Show covered, non-covered, preauthorization, claim status.

Corporate:

- Add corporate eligibility and credit limit indicators.
- Show employee/plan identifiers without exposing internal IDs.

Package Billing:

- Add package utilization and excluded charges in Pending Charges.

Multi Hospital / Multi Branch:

- Keep hospital/branch context in header and audit rail.
- Do not mix charges across hospital scope.

Department Pricing:

- Preserve service/pricing version metadata in charge detail expansion.

Approval Workflow:

- Add approval status badges and exception queue in right rail.

Financial Analytics:

- Keep analytics in Reports, with drill-back into workspace by patient/PFA.

Patient Portal:

- Workspace documents should become the source for portal-publishable artifacts.

## 15. Migration Strategy

Screens that become secondary:

- Billing landing page.
- Patient Accounts list.
- Invoice list.
- Payment list.
- Receipt list.
- Refund list.
- Allocation list.

Screens that remain:

- Detail pages for deep links, audit, direct search results, and advanced workflows.
- Financial Ledger for immutable audit review.
- Charge Sheets for department/billing operations that still require charge-sheet lifecycle management.

Screens that can eventually be retired or hidden for most users:

- Standalone Allocation list for non-finance roles.
- Placeholder pages once workspace actions are complete.

Screens that stay admin/audit only:

- Ledger.
- Financial Adjustments.
- Billing configuration.
- Analytics and reports.

## 16. UX Risks

- Information overload: the workspace can become too dense if every domain is shown at once.
- Role confusion: users may see actions that are technically available but not relevant to their job.
- Performance: the workspace depends on multiple read models; loading strategy must prioritize patient context and summary first.
- Training: users moving from module pages to workspace workflows need short workflow training.
- Missing backend fields: insurance, corporate, bed, room, doctor, and visit details may require future read models.
- Action safety: invoice/payment/refund actions must avoid accidental execution from a dense screen.
- Mobile complexity: mobile must favor summary and primary actions over full audit/history.

## 17. Implementation Roadmap

Phase 1: Workspace Priority and Navigation

- Promote Patient Financial Workspace as primary Billing entry.
- Keep Billing landing page as secondary.
- Add patient/PFA search as the first workspace interaction.
- Preserve current standalone modules.

Phase 2: Workspace Operational Actions

- Enable Generate Invoice from approved pending charges.
- Enable Receive Payment from workspace context.
- Enable Generate Receipt after completed payment.
- Add action eligibility reasons and confirmations.

Phase 3: Enterprise Completion

- Add final bill mode.
- Add refund workflow in workspace.
- Add role-specific workspace views.
- Add insurance/corporate/package panels when backend read models exist.
- Add audit/right-rail refinements and analytics drillbacks.

## 18. Final Recommendation

YES, if designing this product from scratch today, the Patient Financial Workspace should be approved as the primary Billing experience.

Reason:

- Hospital staff work from patient context first, not entity modules first.
- The current architecture already supports patient-centered aggregation through PFA, Pending Charge API, invoices, payments, receipts, refunds, and ledger.
- The workspace can reduce navigation, lower wrong-patient risk, and make billing state easier to understand.
- Existing module pages remain valuable as secondary audit/search/admin surfaces.

Required improvements before implementation:

- Make workspace search patient/PFA aware.
- Add contextual smart-action eligibility rules.
- Define right-rail alert priority.
- Preserve business identifier policy everywhere.
- Keep backend-owned calculations authoritative.
- Add responsive behavior that avoids mobile overload.

## Final Decision

🟡 APPROVED WITH RECOMMENDED IMPROVEMENTS
