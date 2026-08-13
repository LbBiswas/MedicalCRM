# PFA Provisioning Architecture Review Report

## 1. Executive Summary

This read-only architecture review determines the enterprise-approved provisioning model for Patient Financial Accounts (PFA) after Sprint 5 closure and the PFA Readiness Audit finding:

**PFA Foundation Ready With Gaps**

The approved Billing & Patient Financial Account architecture establishes the PFA as the patient-level financial source of truth and ledger anchor for charge sheets, invoices, payments, receipts, refunds, adjustments, collections, insurance billing, corporate billing, and reporting.

The reviewed architecture and implementation evidence confirms that:

- A PFA must exist before downstream financial workflows can safely proceed.
- The backend already supports explicit PFA creation and enforces one PFA per patient per hospital.
- The current frontend is read-only and cannot provision PFAs.
- Patient registration does not currently auto-create PFAs.
- QA failures with `"Active patient financial account is required"` represent a real provisioning readiness gap, not only missing test data.

Architecture decision:

**Hybrid provisioning is the approved model.**

The enterprise model should be:

1. Automatically create an ACTIVE Patient Financial Account during governed patient registration within a hospital context.
2. Preserve explicit Billing or Finance-authorized manual provisioning only as an exception/remediation workflow for legacy patients, imported patients, emergency records, migration gaps, or operational correction.
3. Enforce duplicate prevention so each patient has exactly one non-deleted PFA per hospital.
4. Retain all inactive, closed, archived, or deleted patient financial history according to immutable financial record rules.

This decision aligns best with the frozen architecture because the PFA is the financial context that must precede billable events, while Billing and Finance remain the lifecycle governors of ledger-affecting financial activity.

## 2. Existing Architecture Review

| Source                                      | Architecture Evidence                                                                   | Provisioning Implication                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| BPFA Business Architecture v1.2             | PFA is the single source of truth for patient financial history                         | PFA must exist before financial history can be accumulated               |
| BPFA Business Architecture v1.2             | All verified patient charges are posted to the PFA before final invoice generation      | Delayed or absent PFA blocks charge posting and invoicing                |
| Financial Business Rules FBR-1 v1.2         | PFA is the official patient financial ledger                                            | PFA creation must be auditable and governed                              |
| Financial Business Rules FBR-1 v1.2         | Advance payment handling requires a Patient Financial Account exists                    | PFA must exist even before final invoice settlement in advance scenarios |
| Financial Domain Model DM-1 v1.1            | Patient Financial Account aggregate lifecycle ownership is Billing and Finance          | Billing/Finance govern account lifecycle and financial activity          |
| Billing Frontend Business Architecture v1.1 | A patient financial context is opened through the PFA                                   | Frontend workflows depend on visible PFA context                         |
| PFA Readiness Audit                         | Backend create exists; frontend create and patient-registration auto-create are missing | Provisioning model must be formally selected before stabilization        |

Architecture documents consistently define the PFA as mandatory financial context, but they do not fully define the creation trigger. This review resolves that gap.

## 3. Business Ownership Review

PFA provisioning has two distinct ownership concerns:

| Ownership Area                 | Recommended Owner                                                                                       | Rationale                                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Initial provisioning trigger   | Patient Registration workflow, system-governed                                                          | Patient identity is created at registration, and every patient needs a hospital-scoped financial context before billable activity |
| Financial lifecycle governance | Billing and Finance                                                                                     | Frozen architecture assigns PFA ledger and financial controls to Billing and Finance                                              |
| Exception provisioning         | Billing or Finance-authorized users                                                                     | Legacy, migrated, emergency, or failed provisioning cases require controlled remediation                                          |
| Approval                       | Not required for normal auto-create; required only for exceptional corrections if governance defines it | Normal PFA creation is a technical prerequisite, not a discretionary financial transaction                                        |
| Audit                          | Required                                                                                                | Creation must record patient, hospital, actor/system, timestamp, status, and duplicate-prevention outcome                         |

Clinical departments must not own PFA provisioning. Departments create charge sheets only and cannot directly mutate patient financial ledger state.

## 4. Provisioning Model Comparison

| Model | Description                                     | Business Correctness | Workflow Alignment |    Auditability | Financial Integrity |        Risk | Governance Impact                                      | Recommendation                              |
| ----- | ----------------------------------------------- | -------------------: | -----------------: | --------------: | ------------------: | ----------: | ------------------------------------------------------ | ------------------------------------------- |
| A     | Automatic during Patient Registration           |                 High |               High | High if audited |                High |         Low | Requires patient-registration integration governance   | Approve as primary path                     |
| B     | Automatic during first billable financial event |               Medium |             Medium |          Medium |              Medium |        High | Risk of failures at charge/payment time                | Reject as primary                           |
| C     | Explicit Billing Department creation            |               Medium |         Low-Medium |            High |                High |      Medium | Adds operator burden and repeated blockers             | Approve only as exception workflow          |
| D     | Finance Department provisioning                 |               Medium |                Low |            High |                High | Medium-High | Finance bottleneck for routine registration            | Reject as primary; allow Finance governance |
| E     | Administrative provisioning                     |           Low-Medium |                Low |          Medium |              Medium |        High | Misplaces financial context ownership                  | Reject as primary                           |
| F     | Hybrid model                                    |                 High |               High |            High |                High |  Low-Medium | Requires clear rules but best fits enterprise workflow | Approve                                     |

The hybrid model is the only model that satisfies operational simplicity while preserving Billing and Finance governance.

## 5. Patient Lifecycle Review

| Lifecycle Question | Architecture Decision                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Patient registered | A hospital-scoped PFA should be created automatically as part of governed registration completion                            |
| PFA created?       | Yes, exactly one active PFA per patient per hospital unless patient status or migration rules require another governed state |
| When?              | At patient registration completion, before any billable event can be created                                                 |
| Who triggers it?   | System-triggered registration workflow under authenticated hospital context                                                  |
| Initial status     | ACTIVE                                                                                                                       |
| Activation         | Normal registration creates ACTIVE PFA; exception-created PFAs may also start ACTIVE if patient is financially eligible      |
| Suspension         | Billing/Finance-governed status action, not patient registration                                                             |
| Closure            | Billing/Finance-governed lifecycle action; must preserve financial history                                                   |
| Archive            | Governed archival may hide inactive accounts but must not remove financial evidence                                          |
| Deletion policy    | No hard delete for financial history; soft delete/closure only where backend rules allow and audit remains intact            |

The existing documentation confirms the PFA ledger and no-hard-delete principles, but it does not explicitly document automatic registration-time provisioning. This report recommends formalizing that model in the next governance activity.

## 6. Multi-Hospital Review

| Scenario                               | Recommended Provisioning Behavior                                                                                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Same patient in one hospital           | Exactly one non-deleted PFA for that patient and hospital                                                                           |
| Same patient across multiple hospitals | One PFA per patient per hospital context                                                                                            |
| Transferred patient                    | Receiving hospital should provision or locate its own hospital-scoped PFA; prior hospital history remains in prior hospital context |
| Merged patients                        | PFA merge must be a governed future process; do not silently merge financial ledgers                                                |
| Archived patients                      | Preserve PFA and financial history; do not hard delete                                                                              |
| Readmitted patients                    | Reuse existing hospital-scoped PFA if present and eligible                                                                          |
| Emergency registration                 | Create PFA during emergency patient registration or as soon as identity stub is created                                             |
| Walk-in patients                       | Create PFA during walk-in registration before charge sheet/payment workflows                                                        |

The existing database uniqueness rule of patient plus hospital supports this model.

## 7. Downstream Dependency Analysis

| Downstream Module    | PFA Dependency                                                                 | Risk If PFA Is Delayed                                        |
| -------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Charge Sheet         | Active PFA is required when posting/financial workflow derives patient account | Charge workflows fail with active-PFA errors                  |
| Invoice              | Invoices require PFA context and posted charges                                | Invoice generation cannot reliably proceed                    |
| Payment              | Payment create requires active PFA                                             | Payment collection fails or requires manual UUID workarounds  |
| Receipt              | Receipt depends on completed payment and active PFA context                    | Receipt generation is blocked downstream                      |
| Refund               | Refund validates payment and PFA context                                       | Refund workflows fail after payment                           |
| Financial Adjustment | Adjustments depend on financial transactions and ledger context                | Correction workflows lack account anchor                      |
| Collections          | Collections require outstanding account context                                | Collection workflows cannot assess patient financial exposure |
| Insurance Billing    | Payer responsibility cannot bypass PFA                                         | Insurance workflows risk fragmented balance ownership         |
| Corporate Billing    | Corporate payer responsibility must remain linked to PFA                       | Corporate billing risks detached financial history            |
| Reporting            | PFA provides consolidated financial history                                    | Reports become incomplete or inconsistent                     |

Delayed PFA creation introduces high operational and architectural risk because multiple frozen downstream workflows already require active PFA availability.

## 8. Governance Review

| Governance Question                                            | Decision                                                                                                 |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Who is allowed to create a PFA?                                | System registration workflow automatically; Billing/Finance-authorized users for exception provisioning  |
| Who approves it?                                               | No approval for normal registration-time provisioning; exceptions may require Billing/Finance governance |
| Should creation be automatic?                                  | Yes, for standard patient registration                                                                   |
| Should creation be auditable?                                  | Yes, mandatory                                                                                           |
| Should duplicate prevention be mandatory?                      | Yes                                                                                                      |
| Should every patient always have exactly one PFA per hospital? | Yes, one active/non-deleted account per patient per hospital, subject to governed closure/archive rules  |
| Should inactive patients retain historical PFAs?               | Yes                                                                                                      |
| Should deleted patients retain financial history?              | Yes, financial history must not be hard deleted                                                          |
| Can Billing create it manually?                                | Yes, but only as exception/remediation, not routine primary workflow                                     |
| Should Finance own provisioning?                               | Finance should govern controls and exceptions, but should not bottleneck routine provisioning            |

## 9. Risks

| Risk Area          | Risk                                                                     | Severity | Mitigation Direction                                               |
| ------------------ | ------------------------------------------------------------------------ | -------: | ------------------------------------------------------------------ |
| Business           | Newly registered patients cannot proceed to billable workflows           |     High | Automatic registration-time PFA provisioning                       |
| Architecture       | PFA source-of-truth principle is undermined by missing provisioning path |     High | Formalize lifecycle decision and stabilize implementation          |
| Governance         | QA blockers may be mislabeled as environment-only                        |     High | Treat missing active PFA as provisioning readiness gap             |
| Audit              | Manual/adhoc PFA creation lacks consistent actor traceability            |   Medium | Require audited create event for automatic and manual provisioning |
| Multi-hospital     | Incorrect account sharing across hospitals                               |     High | Enforce one PFA per patient per hospital                           |
| Operations         | Billing/Finance users are forced to handle routine account setup         |   Medium | Use automatic primary path plus exception workflow                 |
| Future scalability | Refund, adjustment, insurance, and reporting workflows inherit blockers  |     High | Stabilize PFA before Sprint 6 planning                             |

## 10. Architecture Findings

| ID           | Finding                                                                                     | Severity | Classification                |
| ------------ | ------------------------------------------------------------------------------------------- | -------: | ----------------------------- |
| PFA-ARCH-001 | Frozen architecture requires PFA as financial source of truth                               |     High | Confirmed baseline            |
| PFA-ARCH-002 | Existing architecture does not explicitly freeze the PFA provisioning trigger               |     High | Architecture gap              |
| PFA-ARCH-003 | Backend supports explicit create and duplicate prevention                                   |   Medium | Existing capability           |
| PFA-ARCH-004 | Frontend and patient registration do not currently provide operational provisioning         |     High | Readiness gap                 |
| PFA-ARCH-005 | Downstream Billing workflows already assume active PFA availability                         |     High | Dependency risk               |
| PFA-ARCH-006 | Registration-time automatic provisioning best supports hospital workflow and future modules |     High | Recommended decision          |
| PFA-ARCH-007 | Manual Billing/Finance provisioning remains necessary for exception cases                   |   Medium | Required operational fallback |

## 11. Recommended Provisioning Model

Recommended model:

**Model F - Hybrid Provisioning**

Approved rule:

Every patient registered within a hospital must receive a hospital-scoped Patient Financial Account automatically during patient registration completion, with initial status ACTIVE, duplicate prevention, tenant scoping, and full audit capture.

Exception rule:

Billing or Finance-authorized users may explicitly create or restore/provision a PFA only for governed exception cases, including legacy patients, imported data, emergency registration correction, failed automatic provisioning, migration gaps, or administrative reconciliation.

Non-negotiable controls:

- No hard deletion of financial history.
- One non-deleted PFA per patient per hospital.
- Creation must be idempotent or duplicate-safe.
- Creation must be auditable.
- Clinical departments must not create or mutate PFA ledger state directly.
- Billing and Finance remain lifecycle governors for status, holds, closure, reconciliation, and ledger-impacting workflows.

## 12. Decision Matrix

| Decision Question                                 | Answer                                                                          | Evidence                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Should every patient have a PFA?                  | Yes, per hospital context                                                       | PFA is the financial source of truth and downstream anchor                       |
| When should the PFA be created?                   | During governed patient registration completion                                 | Prevents active-PFA blockers before charge/payment workflows                     |
| Who owns creation?                                | System registration workflow for standard cases; Billing/Finance for exceptions | Balances operational simplicity with financial governance                        |
| Can Billing create it manually?                   | Yes, as exception/remediation only                                              | Backend explicit create exists and Billing owns operational financial workflows  |
| Should Patient Registration create it?            | Yes, automatically                                                              | Patient identity is the prerequisite for hospital financial context              |
| Should Finance own provisioning?                  | Finance should govern exception controls, not routine creation                  | Finance owns reconciliation and financial controls                               |
| Is automatic provisioning preferable?             | Yes, as the primary path                                                        | Avoids repeated downstream workflow failures and QA blockers                     |
| Which model best aligns with frozen architecture? | Hybrid                                                                          | Preserves PFA source-of-truth, Billing/Finance governance, and hospital workflow |

## 13. Open Questions

| ID         | Open Question                                                                                                             | Required Governance Resolution                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| PFA-OQ-001 | Should automatic provisioning be synchronous with patient registration transaction or asynchronous with guaranteed retry? | Resolve in PFA Provisioning Planning             |
| PFA-OQ-002 | What exact audit event name and actor semantics should automatic PFA creation use?                                        | Resolve in backend contract planning             |
| PFA-OQ-003 | Should failed PFA auto-provisioning fail patient registration or create a recoverable operational alert?                  | Resolve before implementation                    |
| PFA-OQ-004 | What UI path should expose manual exception provisioning?                                                                 | Resolve in frontend stabilization planning       |
| PFA-OQ-005 | What status transitions are approved for registration-created accounts?                                                   | Resolve in lifecycle contract review             |
| PFA-OQ-006 | How should legacy patients without PFAs be backfilled?                                                                    | Resolve in data governance or migration planning |

## 14. Final Recommendation

Approve the hybrid PFA provisioning model before any stabilization work begins.

Next governance activity required before implementation:

**PFA_PROVISIONING_MODEL_ALIGNMENT_v1.0**

The alignment activity should freeze:

- registration-time automatic provisioning rule,
- exception/manual provisioning rule,
- lifecycle states and ownership,
- audit requirements,
- duplicate-prevention behavior,
- multi-hospital behavior,
- QA data expectations,
- and implementation preconditions.

No implementation, sprint planning, or stabilization should begin until the provisioning model is aligned and frozen.

## Final Decision

🟡 Provisioning Model Approved With Open Questions
