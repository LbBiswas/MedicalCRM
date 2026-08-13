# INITIAL_FULL_APPLICATION_PLAN

## 1. Executive Summary

This document captures the initial enterprise plan for building the full Hospital Management System application.

The plan establishes the application as an integrated hospital platform where clinical workflows, department-owned charge creation, billing, payment, receipts, refunds, ledger, documents, and final billing operate through governed enterprise architecture.

The central principle is:

Departments create and price charges. Billing reviews, invoices, collects, receipts, refunds, settles, and records the ledger.

## 2. Full Application Workflow

```mermaid
flowchart TD
  A["Hospital / Admin Setup"] --> B["Clinical Master Data"]
  B --> C["Patient Registration"]
  C --> D["Patient Financial Account Auto-Created / Reused"]

  D --> E["Clinical Activity"]
  E --> F["Appointment / Consultation"]
  E --> G["Laboratory"]
  E --> H["Radiology"]
  E --> I["Pharmacy"]
  E --> J["IPD / Room / Nursing / Procedures"]

  F --> K["Department-Owned Charge Creation"]
  G --> K
  H --> K
  I --> K
  J --> K

  K --> L["Approved Price Snapshot"]
  L --> M["Financial Charge Intake"]
  M --> N["Patient Financial Workspace"]
  N --> O["Charge Review"]
  O --> P["Approve / Post Charges"]
  P --> Q["Generate Invoice"]
  Q --> R["Collect Payment"]
  R --> S["Allocate Payment to Invoice"]
  S --> T["Generate Receipt"]
  T --> U["Financial Ledger Updated"]
  U --> V["Final Bill / Discharge Billing"]
```

## 3. Foundation Layer

The foundation layer provides the shared enterprise controls required by every module.

Planned capabilities:

- Authentication
- Authorization / RBAC
- Hospital context
- Tenant isolation
- Department setup
- User management
- Role management
- Permission enforcement
- Audit readiness
- Logging readiness

## 4. Patient Foundation

The patient foundation establishes patient identity, patient context, and financial account readiness.

Planned capabilities:

- Patient registration
- Patient profile
- Patient business identifier
- Patient Financial Account auto-create/reuse
- Patient demographic management
- Patient clinical/financial timeline
- Patient history views

Core flow:

```mermaid
flowchart TD
  A["New Patient Registration"] --> B["Validate Patient Details"]
  B --> C["Create Patient Record"]
  C --> D["Auto-Create or Reuse Patient Financial Account"]
  D --> E["Patient Ready for Clinical and Billing Workflows"]
```

## 5. Clinical Workflow Foundation

The clinical foundation connects patient activity to clinical departments.

Planned capabilities:

- Appointment booking
- Doctor selection
- Department selection
- Consultation workflow
- OPD workflow
- Clinical notes foundation
- Department workflow handoff
- Basic clinical activity tracking

Core flow:

```mermaid
flowchart TD
  A["Patient"] --> B["Appointment / Visit"]
  B --> C["Department"]
  C --> D["Doctor / Clinical Service"]
  D --> E["Clinical Activity Completed"]
  E --> F["Charge Source Event"]
```

## 6. Department-Owned Charge Sources

Charge creation belongs to the department where the clinical or operational activity occurs.

Planned charge sources:

- Appointment / consultation charges
- Laboratory charges
- Radiology charges
- Pharmacy charges
- Procedure charges
- Room charges
- Nursing charges
- IPD daily charges
- Emergency charges

Department charge responsibility:

```mermaid
flowchart TD
  A["Clinical / Department Activity"] --> B["Department-Owned Charge Event"]
  B --> C["Approved Price Snapshot"]
  C --> D["Financial Charge Intake"]
  D --> E["Billing Review"]
```

## 7. Pricing Architecture

Pricing must remain department-owned and governance-approved.

Approved pricing model:

```mermaid
flowchart TD
  A["Department Admin Proposes Price"] --> B["Main Admin Reviews"]
  B --> C["Main Admin Approves"]
  C --> D["Immutable Price Snapshot"]
  D --> E["Charge Intake Uses Snapshot"]
  E --> F["Billing Consumes Approved Charge"]
```

Rules:

- Department owns service pricing proposal.
- Main Admin owns price approval.
- Approved prices become immutable snapshots.
- Billing must not recreate or override department pricing.
- Billing consumes approved charge snapshots.
- Price changes must create new approved versions, not mutate historical charges.

## 8. Billing Core

Billing owns financial review and revenue-cycle processing. Billing does not own clinical charge creation.

Planned capabilities:

- Charge intake
- Pending charges
- Patient Financial Workspace
- Charge review
- Charge approval/posting
- Invoice generation
- Invoice detail
- Invoice lifecycle
- Outstanding balance calculation

Billing flow:

```mermaid
flowchart TD
  A["Financial Charge Intake"] --> B["Pending Charges"]
  B --> C["Patient Financial Workspace"]
  C --> D["Charge Review"]
  D --> E["Approve / Post Charges"]
  E --> F["Generate Invoice"]
```

## 9. Revenue Cycle

The revenue cycle begins after billable charges are approved and invoiced.

Planned capabilities:

- Payment collection
- Payment detail
- Payment allocation
- Receipt generation
- Receipt reprint
- Refund processing
- Outstanding settlement
- Financial ledger
- Final bill
- Discharge billing

Revenue-cycle flow:

```mermaid
flowchart TD
  A["Invoice"] --> B["Collect Payment"]
  B --> C["Allocate Payment to Invoice"]
  C --> D["Generate Receipt"]
  D --> E["Update Financial Ledger"]
  E --> F["Outstanding / Settlement Review"]
  F --> G["Refund if Applicable"]
  F --> H["Final Bill / Discharge Billing"]
```

## 10. Patient Financial Workspace

The Patient Financial Workspace is the central financial operating screen for hospital staff.

Planned responsibilities:

- Display patient financial account
- Display pending charges
- Display approved/postable charges
- Display invoices
- Display payments
- Display receipts
- Display refunds
- Display ledger events
- Display outstanding balance
- Provide source navigation to clinical charge origin
- Support charge review workflow
- Support financial decision-making

The workspace must represent financial processing and financial visibility. It must never become the owner of charge creation.

## 11. Documents

The document platform supports independent financial and clinical documents.

Planned documents:

- Invoice
- Final Bill
- Payment Receipt
- Refund Receipt
- Lab Report
- Prescription
- Radiology Report
- Discharge Summary

Rules:

- Invoice and Final Bill are separate templates.
- Payment Receipt and Refund Receipt are separate templates.
- Templates reuse shared rendering, print, and PDF pipelines.
- Templates maintain independent metadata, registration, lifecycle, and versioning.

## 12. Enterprise Controls

The full application must preserve enterprise-grade controls.

Required controls:

- RBAC enforcement
- Tenant isolation
- Hospital isolation
- Business identifier routing
- No UUID exposure to users
- Audit logging
- Structured logging
- Correlation IDs
- Transaction safety
- Duplicate protection
- Immutable financial snapshots
- Permission-aware navigation
- PHI-safe workflows

## 13. Business Identifier Policy

Users must interact only with business identifiers.

Examples:

| Entity                    | Business Identifier Example |
| ------------------------- | --------------------------- |
| Patient                   | `PAT20260010`               |
| Patient Financial Account | `PFA-000001`                |
| Appointment               | `APT2026000001`             |
| Laboratory Order          | `LAB-2026-000001`           |
| Radiology Order           | `RAD2026000023`             |
| Radiology Service         | `RSV2026000001`             |
| Invoice                   | `INV2026000004`             |
| Payment                   | `PAY-2026-000001`           |
| Receipt                   | `RCT-2026-000001`           |
| Refund                    | `RFD-2026-000001`           |
| Ledger Entry              | `LED-2026-000001`           |

Rules:

- UUIDs remain internal only.
- URLs must use business identifiers wherever visible to users.
- Tables, forms, search, breadcrumbs, dialogs, and detail pages must not expose UUIDs.
- Backend may continue using UUIDs internally for relational integrity.

## 14. Future Enterprise Modules

Future planned modules:

- Billing analytics dashboard
- Advanced financial reports
- Export and print enhancements
- Insurance billing
- Corporate billing
- Package billing
- Role-based dashboard widgets
- Notification workflows
- Advanced search
- Performance optimization
- Audit enhancement
- Settlement dashboards

## 15. Implementation Roadmap

Recommended implementation order:

```mermaid
flowchart TD
  A["Foundation and Auth"] --> B["Patient and PFA Foundation"]
  B --> C["Appointment and OPD Workflow"]
  C --> D["Charge Intake Foundation"]
  D --> E["Patient Financial Workspace"]
  E --> F["Charge Review and Invoice"]
  F --> G["Payment and Receipt"]
  G --> H["Refund and Ledger"]
  H --> I["Department Integrations"]
  I --> J["Final Bill / Discharge Billing"]
  J --> K["Reports and Analytics"]
```

## 16. Current Strategic Direction

The application should continue building toward the enterprise financial architecture:

- Preserve department-owned charge creation.
- Preserve Billing as financial processor, not charge owner.
- Expand department charge adapters carefully.
- Maintain business identifier routing.
- Keep source navigation generic.
- Avoid frontend conditional spaghetti.
- Certify each workflow before expanding scope.

## 17. Final Recommendation

Proceed incrementally.

The full HMS application should be completed through governed modules, not broad rewrites. Each new department or financial workflow must prove:

- Stable source ownership
- Approved pricing snapshot
- Business identifier readiness
- RBAC readiness
- Hospital isolation
- PHI-safe navigation
- Charge Intake compatibility
- Billing Workspace compatibility

Final status:

🟢 INITIAL FULL APPLICATION PLAN DOCUMENTED
