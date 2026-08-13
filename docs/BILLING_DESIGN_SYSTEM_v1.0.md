# Billing Design System

## 1. Document Information

| Attribute       | Value                                                                                                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project         | Hospital Management System                                                                                                                                                                                                  |
| Module          | Billing Frontend                                                                                                                                                                                                            |
| Document Type   | Enterprise Design System                                                                                                                                                                                                    |
| Version         | v1.0                                                                                                                                                                                                                        |
| Status          | Draft for Architecture Review                                                                                                                                                                                               |
| Author          | Enterprise Design System Board                                                                                                                                                                                              |
| Date            | 2026-07-24                                                                                                                                                                                                                  |
| Source of Truth | Frozen Billing Backend Architecture, Billing Frontend Business Architecture, Billing Frontend Information Architecture, Billing UI Navigation Flow, Billing Component Architecture, Billing Frontend Technical Architecture |
| Scope           | Visual, behavioral, accessibility, consistency, content, responsive, and governance standards for Billing Frontend                                                                                                          |

## 2. Version History

| Version |       Date | Description                            | Status                        |
| ------- | ---------: | -------------------------------------- | ----------------------------- |
| v1.0    | 2026-07-24 | Initial Billing Frontend Design System | Draft for Architecture Review |

## 3. Purpose

This document defines the official enterprise Design System for the Billing Frontend. It establishes standards for visual language, design tokens, layouts, components, financial data presentation, forms, tables, interaction patterns, accessibility, responsive behavior, iconography, content, and governance.

The Design System supports implementation readiness while remaining implementation independent. It does not define frontend code, framework mechanics, HTML, CSS, APIs, backend behavior, database design, or pixel-perfect layouts.

## 4. Scope

### Included

| Area                   | Design System Scope                                                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Design Principles      | Enterprise design values for Billing workflows                                                                                               |
| Visual Language        | Hierarchy, spacing, grouping, density, whitespace, and financial emphasis                                                                    |
| Design Tokens          | Architecture-level standards for colors, typography, spacing, sizing, radius, elevation, shadows, opacity, icons, and animation              |
| Layout System          | Page, section, dashboard, worklist, detail, split-view, modal, drawer, and responsive principles                                             |
| Component Standards    | Behavioral standards for common enterprise interface elements                                                                                |
| Financial Presentation | Currency, amounts, taxes, discounts, outstanding balances, refunds, adjustments, receipts, invoices, payments, ledger, totals, and precision |
| Form Standards         | Labels, required fields, validation, help, errors, disabled, read-only, review, and approval modes                                           |
| Table Standards        | Sorting, filtering, search, sticky headers, pagination, bulk actions, selection, density, priority, and large dataset behavior               |
| Interaction Patterns   | Loading, saving, submitting, confirmations, navigation, empty states, retry, undo, session expiry, and conflicts                             |
| Accessibility          | Keyboard, screen reader, contrast, focus, labels, tables, dialogs, and error accessibility                                                   |
| Governance             | Design consistency and downstream review expectations                                                                                        |

### Excluded

| Area                    | Exclusion                                                    |
| ----------------------- | ------------------------------------------------------------ |
| Frontend implementation | No code, components, props, hooks, or state mechanics        |
| Framework references    | No framework-specific design implementation                  |
| HTML/CSS                | No markup, selectors, class names, variables, or stylesheets |
| Pixel-perfect layouts   | No exact screen measurements or visual mockups               |
| Backend/API design      | No endpoint, DTO, permission, validation, or service changes |
| Business rule changes   | Frozen business architecture remains authoritative           |

## 5. Design Principles

| Principle                  | Design Meaning                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Clarity                    | Billing screens must make financial context, status, and next action understandable                                    |
| Consistency                | Similar billing workflows must use consistent patterns and terminology                                                 |
| Efficiency                 | High-frequency billing tasks must minimize avoidable reading and movement                                              |
| Accessibility              | Billing must be usable by users relying on keyboard, assistive technology, and clear text feedback                     |
| Readability                | Financial and audit information must be easy to scan and verify                                                        |
| Safety                     | Destructive, irreversible, refund, adjustment, and approval actions require clear intent and consequence               |
| Feedback                   | Users must understand loading, saving, validation, success, failure, and conflict outcomes                             |
| Predictability             | Similar actions should behave consistently across PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment |
| Scalability                | Design patterns must support large hospitals, high-volume worklists, and future modules                                |
| Enterprise Professionalism | The experience must feel precise, restrained, trustworthy, and operationally focused                                   |
| Minimal Cognitive Load     | Users should not reconstruct relationships between patient, account, invoice, payment, and receipt manually            |
| Financial Data Accuracy    | Amounts, totals, statuses, and audit indicators must be presented without ambiguity                                    |

## 6. Visual Language

| Area                           | Standard                                                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Visual Hierarchy               | Patient/account context, financial status, and required action receive primary emphasis                                             |
| Spacing Rhythm                 | Spacing should create clear relationships between account summary, lists, details, actions, and audit information                   |
| Alignment                      | Financial values, identifiers, and statuses should align consistently to support comparison                                         |
| Grouping                       | Related information must be grouped by business meaning: account, charges, invoice, payment, receipt, refund, adjustment, and audit |
| Information Density            | Billing screens should support operational scanning without hiding critical status or action information                            |
| Whitespace                     | Whitespace separates business contexts and prevents dense financial areas from becoming ambiguous                                   |
| Content Prioritization         | Summary and current state appear before detailed history, audit, and secondary references                                           |
| Financial Information Emphasis | Outstanding balances, payable amounts, refunds, adjustments, and status changes require clear emphasis                              |

## 7. Design Tokens

Design tokens are defined at an architecture level only. This document does not define framework variables, CSS, or implementation names.

| Token Category           | Standard                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| Primary Color Role       | Used for primary workflow continuation and selected navigation context                            |
| Secondary Color Role     | Used for secondary actions and supporting controls                                                |
| Success Color Role       | Used for completed, paid, verified, issued, or approved outcomes                                  |
| Warning Color Role       | Used for pending, attention-required, outstanding, or review-needed states                        |
| Error Color Role         | Used for failed, rejected, cancelled, blocked, invalid, or high-risk states                       |
| Info Color Role          | Used for neutral guidance, informational context, and non-blocking notices                        |
| Neutral Color Role       | Used for backgrounds, borders, dividers, muted labels, and structural hierarchy                   |
| Typography Hierarchy     | Supports page title, section heading, table heading, label, body, metadata, and audit text levels |
| Spacing Scale            | Supports compact operational layouts while preserving readable grouping                           |
| Sizing Scale             | Supports consistent control, badge, icon, table row, panel, and dialog sizing categories          |
| Border Radius Categories | Supports enterprise restrained surfaces with predictable grouping                                 |
| Elevation Levels         | Used sparingly to distinguish overlay, modal, drawer, and raised detail contexts                  |
| Shadows                  | Used only to reinforce depth and focus, not as decoration                                         |
| Opacity Usage            | Reserved for disabled, read-only, muted, or unavailable states                                    |
| Icon Sizing Categories   | Icons must remain consistent across actions, status, alerts, and navigation cues                  |
| Animation Philosophy     | Motion must be subtle, fast, purposeful, and never obscure financial state changes                |

## 8. Layout System

| Layout Area                    | Standard                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Page Structure                 | Pages should establish context, summary, primary content, and available actions in a predictable order                |
| Section Organization           | Sections should map to business context rather than visual decoration                                                 |
| Card Usage                     | Cards may group individual repeated items, summaries, or focused detail areas; nested card patterns should be avoided |
| Panel Usage                    | Panels may separate operational work areas such as filters, details, audit, or related records                        |
| Dashboard Organization         | Dashboard should summarize actionable billing work areas and route users to authorized workflows                      |
| Worklist Layouts               | Worklists should prioritize search, filters, status, key identifiers, and next action visibility                      |
| Detail Layouts                 | Detail views should prioritize identity, current status, financial values, related records, and audit evidence        |
| Split-View Guidance            | Split views may support list/detail continuity where context preservation is important                                |
| Modal Hierarchy                | Modal-style decisions must remain focused on confirmation, review, or short interruption contexts                     |
| Drawer Usage                   | Drawer-style areas may support contextual detail if parent context remains visible and recoverable                    |
| Responsive Behavior Principles | Layout should preserve task completion, readable financial values, and accessible actions across device sizes         |

## 9. Component Design Standards

| Component Type      | Behavioral Standard                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Buttons             | Clearly distinguish primary, secondary, destructive, approval, and navigation actions    |
| Inputs              | Support clear labels, validation, formatting expectations, and accessible entry          |
| Dropdowns           | Present controlled option selection with clear selected value and unavailable state      |
| Date Pickers        | Support date selection without hiding required billing context                           |
| Search              | Preserve search criteria and result context during navigation                            |
| Tables              | Support scanning, sorting, filtering, pagination, and status visibility                  |
| Tabs                | Group peer information areas without hiding required workflow steps                      |
| Cards               | Present focused summaries or repeated items without becoming page-level decoration       |
| Badges              | Communicate status using consistent label, tone, and hierarchy                           |
| Status Indicators   | Reinforce lifecycle state, eligibility, and blocked/available actions                    |
| Dialogs             | Support focused decisions with clear consequence and recovery                            |
| Modals              | Use for constrained review or confirmation where workflow context remains recoverable    |
| Drawers             | Use for contextual supporting detail where parent context remains meaningful             |
| Accordions          | Use for secondary or progressive disclosure information, not critical required state     |
| Breadcrumbs         | Preserve business context and safe return paths                                          |
| Pagination          | Communicate current location within large worklists                                      |
| Timeline            | Present lifecycle progression and audit-relevant status history                          |
| Tooltips            | Explain unfamiliar icons or compact labels without containing essential instructions     |
| Notifications       | Communicate outcome, warning, or recovery state without replacing inline validation      |
| Progress Indicators | Communicate loading, saving, submitting, or processing state without implying completion |

## 10. Financial Data Presentation

| Financial Data       | Presentation Standard                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| Currency             | Always show currency context where ambiguity is possible                                          |
| Amounts              | Align and format amounts consistently for comparison                                              |
| Discounts            | Present discount values distinctly from charges and payments                                      |
| Taxes                | Present tax values as part of approved financial breakdown when available                         |
| Outstanding Balances | Emphasize outstanding amounts and payment urgency without alarmist styling                        |
| Refunds              | Present refund values as controlled money-return activity                                         |
| Adjustments          | Present adjustment values as correction evidence, not edits to original records                   |
| Receipts             | Present receipt values as proof of completed payment                                              |
| Invoices             | Present invoice totals, payable amounts, paid amounts, and remaining balances clearly             |
| Payment Status       | Use consistent state language for pending, completed, failed, voided, and refund-related contexts |
| Ledger Presentation  | Ledger information should preserve chronological and financial meaning                            |
| Audit Visibility     | Actor, timestamp, reason, and status evidence should remain accessible where authorized           |
| Negative Values      | Negative values must be visually and textually distinguishable from charges and receivables       |
| Positive Values      | Positive values must be understandable as charge, payment, refund, or adjustment based on context |
| Totals               | Totals must be visually associated with their source rows and calculation scope                   |
| Precision            | Financial precision must be consistent and avoid rounding ambiguity                               |

## 11. Form Design Standards

| Form Area            | Standard                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| Labels               | Every field requires a clear business label                                                             |
| Required Fields      | Required fields must be visibly distinguishable before submission                                       |
| Validation           | Validation messages must appear near the affected field and summarize blocking issues where appropriate |
| Inline Help          | Help text should clarify business meaning without replacing training or policy                          |
| Error Presentation   | Errors should describe what is wrong and what the user can do next                                      |
| Success Confirmation | Successful actions should confirm the completed business outcome                                        |
| Disabled States      | Disabled controls must communicate unavailable or unauthorized action state                             |
| Read-only States     | Read-only fields must be visibly non-editable while remaining readable                                  |
| Review Mode          | Review mode emphasizes verification of information before action                                        |
| Approval Mode        | Approval mode emphasizes authority, consequence, reason, and final outcome                              |

## 12. Table Design Standards

| Table Area             | Standard                                                                                            |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| Sorting                | Sorting must preserve business meaning and visible criteria                                         |
| Filtering              | Filters should map to approved business criteria and remain visible or recoverable                  |
| Searching              | Search terms should be retained while users review results                                          |
| Sticky Headers         | Header persistence may support large operational lists where helpful                                |
| Pagination             | Pagination should clearly communicate result range and movement                                     |
| Bulk Actions           | Bulk actions require strict authority and lifecycle eligibility clarity                             |
| Selection Behavior     | Selection must be obvious, reversible, and context-safe                                             |
| Density                | Table density should support high-volume billing work without sacrificing readability               |
| Column Priority        | Identifiers, patient/account context, status, amount, and action eligibility receive priority       |
| Large Dataset Behavior | Large lists must support scanning, filtering, sorting, and pagination without overwhelming the user |

## 13. Interaction Patterns

| Pattern                | Standard                                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Loading                | Loading states should preserve page context and avoid implying missing data                                                  |
| Saving                 | Saving states should prevent duplicate financial actions and clarify in-progress status                                      |
| Submitting             | Submission should communicate validation, progress, success, and failure states                                              |
| Confirmation           | High-impact actions require clear confirmation of consequence                                                                |
| Deletion Confirmation  | Hard deletion is not a standard financial behavior; cancellation or correction language should align with approved lifecycle |
| Navigation Transitions | Transitions should preserve business context and prevent disorientation                                                      |
| Empty States           | Empty states should explain business absence and next authorized direction                                                   |
| No Search Result       | Users should understand that criteria returned no authorized matches                                                         |
| Retry                  | Retry should be offered only where it does not risk duplicate financial action                                               |
| Undo                   | Undo is not assumed for financial records; corrections follow approved workflows                                             |
| Session Expiration     | Users must be protected from continuing sensitive financial workflows after session loss                                     |
| Conflict Handling      | Changed records must guide users back to current authoritative state                                                         |

## 14. Accessibility

| Area                  | Standard                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| Keyboard Navigation   | All workflows must be reachable and operable without pointer-only interaction                         |
| Focus Order           | Focus should follow business workflow order and preserve context                                      |
| Visible Focus         | Focus state must be clear for controls, tables, dialogs, and navigation elements                      |
| Labels                | Controls, fields, actions, and status indicators require accessible names                             |
| Error Accessibility   | Errors must be perceivable, associated with affected fields, and summarized when blocking             |
| Dialog Accessibility  | Dialogs and confirmations must preserve focus and return users to source context                      |
| Table Accessibility   | Tables require understandable headers, row context, and action association                            |
| Color Independence    | Status and financial meaning must not rely on color alone                                             |
| Contrast              | Text, financial values, controls, and status indicators must meet enterprise readability expectations |
| Screen Reader Support | Important status, validation, and financial context must be announced meaningfully                    |

## 15. Responsive Design

| Area             | Standard                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Desktop          | Supports dense operational worklists, detail review, and multi-section financial context              |
| Laptop           | Preserves primary workflow actions and financial values with reduced but clear density                |
| Tablet           | Prioritizes search, context, status, and key actions while avoiding horizontal overflow               |
| Mobile           | Supports essential review and limited operational actions with clear progressive disclosure           |
| Tables           | Tables must remain usable through prioritization, scrolling strategy, or alternate detail progression |
| Dialogs          | Dialogs must remain readable and actionable on narrow screens                                         |
| Financial Values | Amounts and totals must not be clipped or separated from meaning                                      |
| Navigation       | Navigation should preserve current patient/account context at all sizes                               |

## 16. Iconography

| Area            | Standard                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------ |
| Action Icons    | Icons may support common actions but must not replace unclear business labels where risk is high |
| Status Icons    | Status icons must supplement text labels and color, not replace them                             |
| Financial Icons | Financial icons should remain restrained and consistent                                          |
| Warning Icons   | Warning and error icons should draw attention without creating panic                             |
| Size Categories | Icon sizes should align with control, status, list, and navigation contexts                      |
| Accessibility   | Icons require accessible labels or nearby text where meaning is not obvious                      |

## 17. Content Standards

| Area              | Standard                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Terminology       | Use approved Billing terms from frozen architecture documents                                                                           |
| Action Labels     | Labels should describe the business action, such as generate invoice, record payment, view receipt, request refund, or apply adjustment |
| Status Text       | Status wording must match approved lifecycle terms                                                                                      |
| Error Text        | Error text should be direct, respectful, and recovery-oriented                                                                          |
| Confirmation Text | Confirmations should state consequence and affected financial object                                                                    |
| Empty State Text  | Empty states should describe business absence and next eligible action                                                                  |
| Audit Text        | Audit labels should clearly distinguish actor, timestamp, reason, and lifecycle outcome                                                 |
| Financial Text    | Amounts and financial labels must avoid ambiguous abbreviations                                                                         |

## 18. Design Governance

| Governance Area          | Rule                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Architecture Alignment   | Design standards must not contradict frozen Billing architecture baselines             |
| Component Consistency    | Similar financial workflows should use consistent visual and behavioral standards      |
| Accessibility Compliance | Accessibility is a baseline requirement, not an optional enhancement                   |
| Financial Safety         | High-risk actions require clear context, consequence, and confirmation                 |
| Content Governance       | Terminology must remain aligned with approved business language                        |
| Change Control           | Design system changes require review before downstream implementation changes          |
| Future Extension         | New Billing areas must reuse approved design standards before introducing new patterns |

## 19. Exclusions

This Design System does not define:

| Excluded Area             | Reason                                             |
| ------------------------- | -------------------------------------------------- |
| React code                | Reserved for implementation                        |
| HTML/CSS                  | Reserved for implementation                        |
| Framework-specific tokens | Reserved for technical design and implementation   |
| Pixel-perfect layouts     | Reserved for UI design artifacts                   |
| Wireframes                | Reserved for UX/UI design                          |
| Backend/API behavior      | Frozen backend architecture remains authoritative  |
| Database design           | Out of scope                                       |
| Business rule changes     | Frozen business architecture remains authoritative |

## 20. Design Readiness

| Readiness Area                     | Status           |
| ---------------------------------- | ---------------- |
| Business Architecture alignment    | Ready for review |
| Information Architecture alignment | Ready for review |
| Navigation Flow alignment          | Ready for review |
| Component Architecture alignment   | Ready for review |
| Technical Architecture alignment   | Ready for review |
| Design principles                  | Ready for review |
| Visual language                    | Ready for review |
| Design tokens                      | Ready for review |
| Layout system                      | Ready for review |
| Component standards                | Ready for review |
| Financial data presentation        | Ready for review |
| Forms and tables                   | Ready for review |
| Interaction patterns               | Ready for review |
| Accessibility                      | Ready for review |
| Responsive behavior                | Ready for review |
| Governance                         | Ready for review |

## 21. Review Checklist

| Review Item                                                | Status |
| ---------------------------------------------------------- | ------ |
| Preserves frozen Billing Backend Architecture              | Yes    |
| Preserves frozen Billing Frontend Business Architecture    | Yes    |
| Preserves frozen Billing Frontend Information Architecture | Yes    |
| Preserves frozen Billing UI Navigation Flow                | Yes    |
| Preserves frozen Billing Component Architecture            | Yes    |
| Preserves frozen Billing Frontend Technical Architecture   | Yes    |
| Defines design principles                                  | Yes    |
| Defines visual language                                    | Yes    |
| Defines architecture-level design tokens                   | Yes    |
| Defines layout system standards                            | Yes    |
| Defines component design standards                         | Yes    |
| Defines financial data presentation standards              | Yes    |
| Defines form and table standards                           | Yes    |
| Defines interaction patterns                               | Yes    |
| Defines accessibility and responsive standards             | Yes    |
| Avoids implementation details                              | Yes    |
| Avoids framework references                                | Yes    |
| Avoids HTML/CSS and code                                   | Yes    |

## 22. Glossary

| Term                | Meaning                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| Design System       | Enterprise standards for consistent visual, behavioral, accessibility, and content design |
| Visual Language     | Shared principles for hierarchy, grouping, spacing, density, and emphasis                 |
| Design Token        | Architecture-level design decision category used to preserve consistency                  |
| Financial Emphasis  | Design treatment that helps users identify important financial values and states          |
| Interaction Pattern | Standard behavior for user actions, feedback, recovery, and workflow progression          |
| Empty State         | Business condition where expected information is not available                            |
| Review Mode         | State where the user verifies information before a decision or action                     |
| Approval Mode       | State where authorized users approve, reject, or complete governed financial actions      |
| Responsive Design   | Design behavior that preserves usability across viewport sizes and devices                |

## 23. References

| Reference                                      | Purpose                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Billing Frontend Business Architecture v1.1    | Frozen business scope, workflow, persona, constraints, and assumptions         |
| Billing Frontend Information Architecture v1.1 | Frozen information hierarchy, ownership, search, context, and refresh baseline |
| Billing UI Navigation Flow v1.1                | Frozen navigation flow, context preservation, and recovery baseline            |
| Billing Component Architecture v1.1            | Frozen component hierarchy, responsibility, ownership, and boundary baseline   |
| Billing Frontend Technical Architecture v1.1   | Frozen logical technical architecture baseline                                 |
| Billing Backend Architecture                   | Frozen backend billing capability and authority baseline                       |

## 24. Design Baseline Statement

This document is the Design System baseline for the Billing Frontend. It defines enterprise visual, behavioral, accessibility, content, responsive, financial presentation, interaction, and governance standards without defining code, HTML, CSS, framework-specific implementation, API contracts, backend changes, database design, or pixel-perfect UI layouts.

All downstream Billing Frontend implementation, UX review, UI QA, and accessibility audit activities must conform to this Design System and must not contradict any frozen Billing architecture baseline.
