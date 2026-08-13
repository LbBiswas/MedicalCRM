# Billing Design System

## 1. Document Information

| Attribute       | Value                                                                                                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project         | Hospital Management System                                                                                                                                                                                                  |
| Module          | Billing Frontend                                                                                                                                                                                                            |
| Document Type   | Enterprise Design System                                                                                                                                                                                                    |
| Version         | v1.1                                                                                                                                                                                                                        |
| Status          | DESIGN SYSTEM FROZEN                                                                                                                                                                                                        |
| Author          | Enterprise Design System Board                                                                                                                                                                                              |
| Date            | 2026-07-24                                                                                                                                                                                                                  |
| Source of Truth | Frozen Billing Backend Architecture, Billing Frontend Business Architecture, Billing Frontend Information Architecture, Billing UI Navigation Flow, Billing Component Architecture, Billing Frontend Technical Architecture |
| Scope           | Visual, behavioral, accessibility, consistency, content, responsive, and governance standards for Billing Frontend                                                                                                          |

## 2. Version History

| Version |       Date | Description                                                             | Status                        |
| ------- | ---------: | ----------------------------------------------------------------------- | ----------------------------- |
| v1.0    | 2026-07-24 | Initial Billing Frontend Design System                                  | Draft for Architecture Review |
| v1.1    | 2026-07-24 | Incorporated approved ARB design governance additions                   | Architecture Review Revision  |
| v1.1    | 2026-07-24 | Approved and frozen as official Billing Frontend Design System baseline | DESIGN SYSTEM FROZEN          |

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

## 18. Component Variant Matrix

The Component Variant Matrix defines enterprise design governance for approved component behavior. It does not define implementation, UI mockups, framework mechanics, or visual specifications.

| Component           | Supported Variants                                                     | Primary Purpose                                        | Recommended Usage                                                       | Usage Restrictions                                                  | Behavioral Consistency Expectations                                        |
| ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Buttons             | Primary, secondary, destructive, approval, navigation, text/action     | Trigger business action or movement                    | Use according to action priority and financial risk                     | Do not use destructive or approval variants for ordinary navigation | Similar actions use consistent labels, ordering, and confirmation behavior |
| Inputs              | Text, numeric, currency, read-only, disabled                           | Capture or present structured values                   | Use appropriate input meaning for billing data                          | Do not use editable inputs for immutable records                    | Validation and read-only behavior remain consistent                        |
| Dropdowns           | Single selection, grouped, disabled, read-only                         | Select controlled options                              | Use for finite approved choices                                         | Do not use for open-ended search                                    | Selection behavior and unavailable states remain consistent                |
| Date Pickers        | Single date, date range, read-only                                     | Capture or review dates                                | Use for billing dates and filter criteria                               | Do not hide required date context                                   | Date selection and display remain predictable                              |
| Search              | Global, module, patient, invoice, payment, receipt, refund, adjustment | Locate authorized records                              | Use within approved search contexts                                     | Do not imply unauthorized record visibility                         | Criteria, result, and no-result behavior remain consistent                 |
| Tables              | Worklist, history, ledger, review, read-only                           | Present structured records                             | Use for financial lists and comparable values                           | Do not overload with unrelated business contexts                    | Sorting, filtering, pagination, and selection remain consistent            |
| Tabs                | Peer section grouping                                                  | Organize related information                           | Use for equal-priority sections                                         | Do not hide required sequential workflow steps                      | Selected and disabled tab behavior remains consistent                      |
| Cards               | Summary, repeated record, focused detail                               | Group bounded information                              | Use for summaries and discrete repeated records                         | Avoid nested card structures                                        | Card purpose and action placement remain consistent                        |
| Badges              | Status, role, category, warning                                        | Communicate concise state                              | Use with text labels and approved status meaning                        | Do not rely on color alone                                          | Label, tone, and state mapping remain consistent                           |
| Status Indicators   | Lifecycle, payment, approval, warning                                  | Reinforce state and eligibility                        | Use near relevant financial object                                      | Do not replace explanatory text for critical states                 | Same status means same design behavior across modules                      |
| Dialogs             | Confirmation, warning, approval, review                                | Support focused decision                               | Use for high-impact or interruptive decisions                           | Do not contain long workflows                                       | Consequence, action, and cancellation behavior remain consistent           |
| Modals              | Short review, confirmation, constrained detail                         | Temporarily focus user on a contained task             | Use only when parent context remains recoverable                        | Do not use for complex multi-step workflows                         | Open, close, cancel, and completion behavior remain consistent             |
| Drawers             | Contextual detail, supporting reference                                | Present related detail while preserving parent context | Use for secondary context where appropriate                             | Do not replace primary record detail pages                          | Parent context and return behavior remain consistent                       |
| Accordions          | Progressive disclosure                                                 | Hide secondary details until needed                    | Use for optional supporting information                                 | Do not hide critical required information                           | Expand/collapse behavior remains predictable                               |
| Breadcrumbs         | Context navigation                                                     | Show hierarchy and return path                         | Use for billing context depth                                           | Do not replace primary navigation                                   | Labels and parent paths remain consistent                                  |
| Pagination          | List movement                                                          | Navigate large result sets                             | Use for worklists and search results                                    | Do not hide current result position                                 | Page movement and result range remain consistent                           |
| Timeline            | Lifecycle history                                                      | Present state progression                              | Use for charge, invoice, payment, refund, adjustment, and audit history | Do not replace current status summary                               | Chronology and event meaning remain consistent                             |
| Tooltips            | Clarification                                                          | Explain compact labels or unfamiliar icons             | Use for supplemental explanation                                        | Do not contain essential instructions                               | Tooltip content remains short and non-critical                             |
| Notifications       | Outcome, warning, informational feedback                               | Communicate non-blocking result                        | Use for system or workflow feedback                                     | Do not replace inline validation or audit evidence                  | Severity, persistence, and dismissal behavior remain consistent            |
| Progress Indicators | Loading, saving, processing                                            | Communicate temporary waiting state                    | Use during background or foreground work                                | Do not imply completion before authoritative result                 | Progress state wording remains consistent                                  |

## 19. Design Token Usage Matrix

The Design Token Usage Matrix defines architecture intent for token categories. It does not define CSS variables, framework tokens, class names, or implementation-specific values.

| Token Category | Intended Usage                                            | Appropriate Context                                                     | Must Not Be Used For                                          |
| -------------- | --------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| Primary        | Main continuation and selected business focus             | Primary action, selected navigation, key workflow progression           | Error, warning, destructive, or completed state meaning       |
| Secondary      | Supporting actions and lower-priority controls            | Alternate action, secondary navigation, contextual control              | Primary financial workflow completion                         |
| Success        | Positive completed outcomes                               | Paid, verified, issued, approved, completed                             | Pending, warning, or financial risk states                    |
| Warning        | Attention and pending states                              | Outstanding, review required, pending approval, incomplete workflow     | Confirmed success or terminal failure                         |
| Error          | Blocking, failed, rejected, cancelled, destructive states | Validation failure, rejected action, cancelled record, blocked workflow | Ordinary emphasis or decorative highlight                     |
| Info           | Neutral guidance and contextual information               | Help, informational notice, non-blocking context                        | Financial totals or critical action emphasis                  |
| Neutral        | Structure and low-emphasis information                    | Backgrounds, borders, dividers, labels, secondary text                  | Critical state communication by itself                        |
| Typography     | Information hierarchy and readability                     | Page titles, section headings, labels, values, metadata, audit text     | Decorative typography unrelated to task clarity               |
| Spacing        | Grouping and information relationship                     | Sections, tables, forms, panels, summaries                              | Artificial separation that breaks business context            |
| Sizing         | Control and content scale consistency                     | Inputs, buttons, badges, icons, rows, panels                            | Arbitrary visual emphasis disconnected from business priority |
| Elevation      | Context separation                                        | Modals, dialogs, drawers, overlays, focused detail                      | Decorative depth or nested visual complexity                  |
| Shadows        | Subtle depth support                                      | Temporary overlays and focused surfaces                                 | Primary status meaning or decoration                          |
| Opacity        | Disabled, muted, or unavailable states                    | Disabled controls, inactive hints, secondary metadata                   | Hiding required financial information                         |
| Icons          | Action, status, warning, and navigation reinforcement     | Buttons, alerts, status, table actions, breadcrumbs                     | Replacing critical labels for high-risk financial actions     |
| Animation      | Purposeful transition and feedback                        | Loading, confirmation, navigation change, status transition             | Drawing attention away from financial accuracy                |

## 20. UX Decision Matrix

The UX Decision Matrix defines expected user experience behavior for common business situations. It does not define implementation.

| User Situation        | Expected UX Behavior                                                            | Business Goal                                             | Recovery Expectation                                            |
| --------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| Validation Error      | Show clear field-level and summary feedback where appropriate                   | Help user correct invalid input before submission         | Return user to the affected field or section                    |
| Business Rule Error   | Explain blocked lifecycle or eligibility state in business language             | Prevent invalid financial action                          | Keep user in current record and show valid next direction       |
| Authorization Failure | Hide or block restricted action and explain lack of authority where appropriate | Protect financial access and approval hierarchy           | Return to nearest authorized context                            |
| Loading               | Preserve page context while indicating information is being retrieved           | Prevent confusion between loading and empty data          | Keep user oriented to current task                              |
| Saving                | Indicate in-progress persistence and prevent duplicate financial action         | Avoid duplicate submissions and uncertainty               | Return to workflow when save completes or fails                 |
| Submitting            | Show action is underway and preserve consequence context                        | Communicate that a business action is pending             | Confirm success or provide recovery path                        |
| Empty State           | Explain absence of business activity or records                                 | Prevent users from interpreting absence as system failure | Direct user to eligible next action or search/filter refinement |
| No Search Results     | Preserve criteria and explain no matching authorized records                    | Support efficient search refinement                       | Allow criteria change or reset                                  |
| Read-only Mode        | Present information clearly without editable affordance                         | Protect immutable or restricted records                   | Return to parent context or audit/detail review                 |
| Approval Mode         | Emphasize authority, consequence, source evidence, and decision outcome         | Support safe governed decisions                           | Return to approval worklist or source record                    |
| Confirmation          | Ask for explicit confirmation of high-impact actions                            | Prevent accidental financial consequences                 | Allow cancel or continue                                        |
| Cancellation          | Confirm or communicate cancellation impact where relevant                       | Preserve financial lifecycle integrity                    | Return to source record or worklist                             |
| Conflict Detection    | Explain that record state changed and current action may be stale               | Prevent action against outdated financial state           | Return to current authoritative record detail                   |
| Retry                 | Offer retry only when safe and business-appropriate                             | Restore user progress without duplicate financial action  | Keep source context and show outcome                            |
| Session Expiration    | Protect sensitive context and require re-entry through secure session           | Prevent unauthorized continuation                         | Return to authorized landing after session recovery             |
| Timeout               | Avoid assuming action completion                                                | Prevent duplicate or uncertain financial state            | Return to source record for status review                       |
| Background Refresh    | Update dependent information without disorienting the user                      | Keep financial information consistent                     | Preserve current context and notify only when meaningful        |
| Navigation Recovery   | Restore nearest valid patient/account/document context                          | Help user recover from interruption or blocked path       | Return to PFA, source record, worklist, or dashboard            |

## 21. Design Quality Attribute Matrix

| Quality Attribute          | Design Strategy                                                                             | Expected User Outcome                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Learnability               | Use consistent terminology, predictable patterns, and clear workflow progression            | New billing users understand how to complete common tasks                                               |
| Efficiency                 | Prioritize high-frequency actions, worklists, search, and direct context movement           | Experienced users complete billing tasks with fewer unnecessary steps                                   |
| Accessibility              | Provide keyboard, screen reader, focus, contrast, labels, and error accessibility standards | Users with diverse needs can perform billing workflows safely                                           |
| Consistency                | Apply shared standards across modules and states                                            | Users can transfer learning across PFA, Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment |
| Discoverability            | Make current status and eligible next actions visible                                       | Users understand what can happen next                                                                   |
| Error Prevention           | Use validation, confirmation, disabled states, and consequence clarity                      | Users avoid accidental or invalid financial actions                                                     |
| Recoverability             | Provide clear recovery from errors, conflicts, timeout, and session loss                    | Users can return to safe business context without losing orientation                                    |
| Trust                      | Present financial records, status, audit, and outcomes clearly                              | Users trust that billing information is accurate and governed                                           |
| Readability                | Use clear hierarchy, spacing, alignment, and financial formatting                           | Users can scan financial data without misreading values                                                 |
| Scalability                | Support dense worklists and future billing areas through reusable standards                 | Design remains usable as billing volume and module coverage grows                                       |
| Maintainability            | Use governed patterns and avoid one-off design behavior                                     | Future design changes remain controlled and consistent                                                  |
| Responsiveness             | Preserve key context, actions, and financial values across screen sizes                     | Users can complete essential workflows on supported devices                                             |
| Visual Clarity             | Emphasize hierarchy, grouping, and state without decoration overload                        | Users can distinguish context, status, and action quickly                                               |
| Financial Accuracy         | Standardize amount, total, refund, adjustment, receipt, invoice, and ledger presentation    | Users interpret financial data correctly                                                                |
| Enterprise Professionalism | Use restrained, dependable, operational design patterns                                     | Billing experience feels trustworthy and production-ready                                               |

## 22. Design Governance

| Governance Area          | Rule                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Architecture Alignment   | Design standards must not contradict frozen Billing architecture baselines             |
| Component Consistency    | Similar financial workflows should use consistent visual and behavioral standards      |
| Accessibility Compliance | Accessibility is a baseline requirement, not an optional enhancement                   |
| Financial Safety         | High-risk actions require clear context, consequence, and confirmation                 |
| Content Governance       | Terminology must remain aligned with approved business language                        |
| Change Control           | Design system changes require review before downstream implementation changes          |
| Future Extension         | New Billing areas must reuse approved design standards before introducing new patterns |

## 23. Exclusions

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

## 24. Design Readiness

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
| Component Variant Matrix           | Ready for review |
| Design Token Usage Matrix          | Ready for review |
| UX Decision Matrix                 | Ready for review |
| Design Quality Attribute Matrix    | Ready for review |

## 25. Review Checklist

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
| Defines component variant matrix                           | Yes    |
| Defines design token usage matrix                          | Yes    |
| Defines UX decision matrix                                 | Yes    |
| Defines design quality attribute matrix                    | Yes    |
| Avoids implementation details                              | Yes    |
| Avoids framework references                                | Yes    |
| Avoids HTML/CSS and code                                   | Yes    |

## 26. Glossary

| Term                      | Meaning                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| Design System             | Enterprise standards for consistent visual, behavioral, accessibility, and content design    |
| Visual Language           | Shared principles for hierarchy, grouping, spacing, density, and emphasis                    |
| Design Token              | Architecture-level design decision category used to preserve consistency                     |
| Financial Emphasis        | Design treatment that helps users identify important financial values and states             |
| Interaction Pattern       | Standard behavior for user actions, feedback, recovery, and workflow progression             |
| Empty State               | Business condition where expected information is not available                               |
| Review Mode               | State where the user verifies information before a decision or action                        |
| Approval Mode             | State where authorized users approve, reject, or complete governed financial actions         |
| Responsive Design         | Design behavior that preserves usability across viewport sizes and devices                   |
| Component Variant Matrix  | Governance mapping of supported component behavior variants and restrictions                 |
| Design Token Usage Matrix | Governance mapping of token intent, context, and misuse boundaries                           |
| UX Decision Matrix        | Governance mapping of expected behavior for common user situations                           |
| Design Quality Attribute  | Enterprise design property such as learnability, trust, accessibility, or financial accuracy |

## 27. References

| Reference                                      | Purpose                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Billing Frontend Business Architecture v1.1    | Frozen business scope, workflow, persona, constraints, and assumptions         |
| Billing Frontend Information Architecture v1.1 | Frozen information hierarchy, ownership, search, context, and refresh baseline |
| Billing UI Navigation Flow v1.1                | Frozen navigation flow, context preservation, and recovery baseline            |
| Billing Component Architecture v1.1            | Frozen component hierarchy, responsibility, ownership, and boundary baseline   |
| Billing Frontend Technical Architecture v1.1   | Frozen logical technical architecture baseline                                 |
| Billing Backend Architecture                   | Frozen backend billing capability and authority baseline                       |

## 28. Design System Freeze Record

| Attribute                | Value                                 |
| ------------------------ | ------------------------------------- |
| Document Name            | BILLING_DESIGN_SYSTEM_v1.1.md         |
| Version                  | v1.1                                  |
| Status                   | DESIGN SYSTEM FROZEN                  |
| Review Authority         | Architecture Review Board (ARB)       |
| Freeze Date              | 2026-07-24                            |
| Approval Result          | APPROVED                              |
| Next Downstream Document | BILLING_IMPLEMENTATION_BLUEPRINT_v1.0 |

## 29. Design Baseline Statement

This document is the official frozen Design System baseline for the Billing Frontend. It defines enterprise visual, behavioral, accessibility, content, responsive, financial presentation, interaction, and governance standards without defining code, HTML, CSS, framework-specific implementation, API contracts, backend changes, database design, or pixel-perfect UI layouts.

All downstream Billing Frontend implementation, UX review, UI QA, and accessibility audit activities must conform to this frozen Design System baseline and must not contradict any frozen Billing architecture baseline.
