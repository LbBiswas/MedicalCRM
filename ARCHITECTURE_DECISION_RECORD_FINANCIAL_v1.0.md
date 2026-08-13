# ARCHITECTURE_DECISION_RECORD_FINANCIAL_v1.0

## 1. Executive Summary

This ADR approves the Enterprise Financial Architecture for the HMS platform.

The final architecture moves the system from a module-driven Billing workflow to a patient-centric Enterprise Financial Platform. Billing modules remain internally, but daily financial operations are orchestrated through a Patient Financial Workspace.

Guiding philosophy:

```text
One Patient
  ↓
One Financial Context
  ↓
Department-Owned Charges
  ↓
Enterprise Financial Service
  ↓
Billing Review
  ↓
Invoice / Payment / Receipt / Refund / Settlement
```

The current enterprise-grade financial core is preserved. The system will evolve through controlled implementation, not rewrite.

## 2. Problem Statement

The previous billing-centric workflow has several limitations:

- Operators move repeatedly between Invoice, Payment, Receipt, Refund, Ledger, and PFA screens.
- Patient context is fragmented across multiple module pages.
- Billing performs too much operational charge work.
- Department ownership of financial events is unclear.
- Pricing ownership is inconsistent across modules.
- Repeated patient/document searches increase operator effort.
- Future insurance, corporate billing, settlement, analytics, and department-originated charges require stronger architecture boundaries.

## 3. Business Goals

The architecture must achieve:

- Patient-centric financial workflow.
- Clear department charge ownership.
- Billing as financial processor, not universal charge creator.
- Main Admin governed pricing approval.
- Department Admin pricing proposal workflow.
- Immutable historical financial snapshots.
- Enterprise-grade auditability.
- Reduced operator navigation.
- Scalable OPD, IPD, Emergency, Insurance, and Corporate workflows.
- Preservation of existing stable financial modules.

## 4. Architectural Decisions

| Decision                       | Status   | Reason                                                  | Benefit                          | Trade-off                         |
| ------------------------------ | -------- | ------------------------------------------------------- | -------------------------------- | --------------------------------- |
| Patient Financial Workspace    | Approved | Operators need one patient financial context            | Fewer clicks, less context loss  | Larger workspace complexity       |
| Enterprise Financial Service   | Approved | Charges need centralized validation/intake              | Consistent financial rules       | Requires careful boundary design  |
| Department-Owned Charges       | Approved | Departments create the billable activity                | Better accountability            | Requires department integration   |
| Department-Owned Pricing       | Approved | Pricing belongs to service owner                        | Better governance                | Requires approval workflow        |
| Main Admin Price Approval      | Approved | Price changes need enterprise control                   | Prevents unauthorized pricing    | Adds approval step                |
| Immutable Charge Snapshots     | Approved | Historical billing must remain stable                   | Financial integrity              | More storage and mapping          |
| Billing as Financial Processor | Approved | Billing should review, invoice, collect, refund, settle | Better responsibility separation | Existing workflows need migration |
| State-Driven UI                | Approved | Actions depend on financial state                       | Safer operator workflow          | Requires strong state mapping     |
| Reuse Existing Financial Core  | Approved | Current core is enterprise-grade                        | Lower risk                       | Requires integration discipline   |
| Business Identifier UI         | Approved | Hospital users must not work with UUIDs                 | Better usability and safety      | Requires mapping discipline       |

## 5. Alternatives Considered

| Alternative                          | Advantages                         | Disadvantages                                     | Decision                |
| ------------------------------------ | ---------------------------------- | ------------------------------------------------- | ----------------------- |
| Keep Current Billing Dashboard       | Low change, already working        | Fragmented workflow, weaker future scalability    | Rejected as final model |
| Separate OPD/IPD Billing Systems     | Tailored workflows                 | Duplicate logic, fragmented finance               | Rejected                |
| Department-Level Payments            | Department autonomy                | Duplicated cashier/payment logic                  | Rejected                |
| Department-Owned Invoices            | Local control                      | Breaks centralized billing/legal document control | Rejected                |
| Multiple Independent Billing Modules | Simple per module                  | No single patient financial truth                 | Rejected                |
| Direct Ledger Updates by Departments | Fast write path                    | Unsafe, bypasses validation                       | Rejected                |
| Full Rewrite                         | Clean slate                        | High risk, unnecessary loss of stable core        | Rejected                |
| Hybrid Architecture                  | Preserves core, improves ownership | Requires phased migration                         | Approved                |

## 6. Final Architecture

### Enterprise Revenue Flow

```text
Department Activity
  ↓
Department Charge Event
  ↓
Enterprise Financial Service
  ↓
Validated Pending Charge
  ↓
Billing Review
  ↓
Invoice
  ↓
Payment
  ↓
Allocation
  ↓
Receipt
  ↓
Refund / Settlement / Final Bill
  ↓
Ledger / Audit / Documents
```

### OPD Flow

```text
Patient Registration
  ↓
PFA Provision
  ↓
Appointment
  ↓
Consultation
  ↓
Department Charges
  ↓
Billing Review
  ↓
Invoice
  ↓
Payment
  ↓
Receipt
  ↓
Visit Closure
```

### IPD Flow

```text
Admission
  ↓
PFA / Admission Financial Context
  ↓
Room / Doctor / Lab / Pharmacy / Procedure Charges
  ↓
Interim Billing
  ↓
Payments / Advances / Refunds
  ↓
Final Bill
  ↓
Settlement
  ↓
Discharge
```

## 7. Architecture Principles

1. One Patient -> One Financial Context.
2. One enterprise financial core.
3. Departments own billable activity.
4. Billing owns review, invoice, payment, receipt, refund, settlement, and final bill.
5. Pricing belongs to departments and is approved by Main Admin.
6. Snapshots are immutable.
7. Ledger is immutable.
8. UI is state-driven.
9. Business identifiers are shown to users; UUIDs remain internal.
10. Reuse before rewrite.
11. No duplicate financial engines.
12. No direct ledger bypass.
13. No financial operation without hospital/tenant context.
14. Every financial action must be auditable.

## 8. Responsibility Matrix

| Actor / Component            | Responsibilities                                                           |
| ---------------------------- | -------------------------------------------------------------------------- |
| Department                   | Creates source activity and charge events                                  |
| Enterprise Financial Service | Validates, normalizes, and accepts financial charge events                 |
| Billing                      | Reviews charges, invoices, payments, refunds, receipts, settlement         |
| Cashier                      | Receives payments and issues receipts                                      |
| Department Admin             | Proposes pricing for department services                                   |
| Main Admin                   | Approves/rejects pricing and governs financial configuration               |
| Auditor                      | Reviews ledger, audit trail, documents, and financial evidence             |
| Patient                      | Receives invoices, receipts, refunds, final bill                           |
| Ledger                       | Records immutable financial facts                                          |
| Document Framework           | Renders invoice, final bill, receipt, refund receipt, and future documents |

## 9. Pricing Governance

Pricing rules:

```text
Department Admin proposes price
  ↓
Main Admin reviews
  ↓
Approved price becomes active
  ↓
Charge uses approved active price
  ↓
Transaction stores immutable snapshot
```

Governance rules:

- Billing never edits department prices.
- Historical prices are never recalculated.
- Approved price versions remain traceable.
- Rejected prices never become active.
- Superseded prices remain available for historical audit.
- Every charge records the price snapshot used at creation time.

## 10. Navigation Decision

Current navigation:

```text
Billing Dashboard
  ↓
Patient Accounts
  ↓
Charge Sheets
  ↓
Invoices
  ↓
Payments
  ↓
Receipts
  ↓
Refunds
  ↓
Ledger
```

Approved navigation:

```text
Billing Dashboard
  ↓
Patient Search
  ↓
Patient Financial Workspace
  ↓
Context-Aware Smart Action
  ↓
Completion
```

Reason:

- Reduces repeated searches.
- Preserves patient context.
- Reduces operator mistakes.
- Improves billing speed.
- Keeps module pages available for advanced search and audit.

## 11. Workspace Decision

The Patient Financial Workspace becomes the primary Billing operational screen because it consolidates:

- Patient summary
- PFA
- Pending charges
- Financial summary
- Smart actions
- Invoices
- Payments
- Receipts
- Refunds
- Ledger
- Documents
- Timeline
- Audit

Existing modules remain internally and may still be opened for specialist workflows.

## 12. Reuse Strategy

The following existing parts are preserved:

| Existing Asset                         | Decision |
| -------------------------------------- | -------- |
| PFA foundation                         | Preserve |
| PFA auto-provisioning                  | Preserve |
| Invoice engine                         | Preserve |
| Payment engine                         | Preserve |
| Allocation engine                      | Preserve |
| Receipt engine                         | Preserve |
| Refund engine                          | Preserve |
| Ledger foundation                      | Preserve |
| AuditLog infrastructure                | Preserve |
| ApprovalDecision foundation            | Preserve |
| Business number sequences              | Preserve |
| Repository/service/controller layering | Preserve |
| Validators and DTO boundaries          | Preserve |
| RBAC foundation                        | Preserve |
| React Query frontend pattern           | Preserve |
| BillingModuleShell/shared components   | Preserve |
| Enterprise Document Framework          | Preserve |
| Print/PDF pipeline                     | Preserve |

## 13. Non-Negotiable Rules

1. Departments never create invoices.
2. Departments never receive payments.
3. Departments never issue receipts.
4. Departments never post directly to ledger.
5. Billing never edits department pricing.
6. Billing does not own department charge creation.
7. Enterprise Financial Service validates every charge before financial processing.
8. Snapshots never change after charge creation.
9. Ledger events are immutable.
10. UUIDs must not be exposed in business UI.
11. Business identifiers must be used in visible screens, breadcrumbs, search, and documents.
12. Invoice and Final Bill remain separate templates.
13. Payment Receipt and Refund Receipt remain separate templates.
14. No duplicate financial engine may be introduced.
15. Existing financial core must be reused unless a future ADR supersedes this decision.
16. Every financial action requires authentication, permission, hospital scope, and auditability.
17. Patient Financial Workspace remains the primary Billing operator interface.
18. Module pages remain available for advanced workflows and audit.

## 14. Future Extension Guidelines

Future modules must integrate through the approved architecture.

Insurance:

- Integrate through PFA, invoice, claim responsibility, ledger, and settlement.
- Must not bypass Billing or Enterprise Financial Service.

Corporate:

- Use payer responsibility and settlement workflows.
- Must preserve patient financial context.

Packages:

- Package price approval follows pricing governance.
- Package charges must snapshot package components.

Emergency:

- May create urgent charges.
- Must still pass through Enterprise Financial Service.

Multi Hospital:

- All financial records must remain hospital scoped.
- Cross-hospital financial visibility requires explicit governance.

Analytics and Reports:

- Must read from approved financial sources.
- Must not become a second ledger.

## 15. Migration Strategy

Approved migration strategy: controlled evolution.

Phases:

1. Preserve current Billing core.
2. Introduce Patient Financial Workspace.
3. Introduce Enterprise Financial Service.
4. Move department charge creation gradually.
5. Add pricing proposal and approval workflows.
6. Enforce snapshot consistency.
7. Expand ledger coverage.
8. Migrate OPD first.
9. Migrate IPD next.
10. Add insurance, corporate, analytics, and reporting later.

Backward compatibility is mandatory during transition.

## 16. Accepted Risks

Accepted risks:

- Existing module navigation may coexist with workspace during rollout.
- Operators may require training during workflow transition.
- Data may temporarily originate from old and new charge paths.
- Workspace may require staged loading to avoid performance issues.
- Some department modules may migrate later.
- State synchronization must be handled carefully.

These are accepted only under controlled implementation and governance review.

## 17. Success Criteria

The architecture is successful when:

- Operators complete common billing flows from the workspace.
- Patient searches are reduced.
- Navigation between billing modules is reduced.
- No duplicate financial logic is introduced.
- Department charges are traceable to source modules.
- Billing no longer manually owns department charge creation.
- Approved pricing and snapshots are enforced.
- Ledger and audit evidence remain consistent.
- Business identifiers replace visible UUID usage.
- Existing invoice/payment/receipt/refund behavior remains stable.

## 18. Governance Rules

1. This ADR governs all future financial implementation.
2. No architectural deviation is allowed without a superseding ADR.
3. Every financial feature must reference this ADR.
4. All charge-producing modules must integrate through Enterprise Financial Service.
5. All pricing changes require approved pricing governance.
6. Database changes require formal architecture and migration review.
7. API changes require contract review.
8. Frontend workflow changes require UX governance review.
9. Document template changes require document framework governance.
10. Ledger changes require financial architecture review.

## 19. Roadmap

Approved roadmap milestones:

1. Patient Financial Workspace.
2. Enterprise Financial Service.
3. Department-originated charge creation.
4. Pricing governance.
5. Snapshot enforcement.
6. Expanded central ledger.
7. OPD revenue cycle stabilization.
8. IPD interim and final bill workflows.
9. Insurance billing.
10. Corporate billing.
11. Revenue analytics.
12. Financial reports.
13. Department dashboards.
14. Role-based financial workspace variations.

## 20. Final Decision

🟢 ARCHITECTURE APPROVED - READY FOR CONTROLLED IMPLEMENTATION

The Enterprise Financial Architecture is approved as the governing architecture for future financial platform work. The architecture is frozen for controlled implementation. Future changes require a new or superseding ADR.
