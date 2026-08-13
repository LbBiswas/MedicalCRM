# PFA Provisioning Model Freeze v1.0

## 1. Executive Summary

This document records the official Enterprise Governance Freeze for the Patient Financial Account (PFA) Provisioning Model.

The following governance activities are complete:

- Sprint 5 Closure
- PFA Readiness Audit
- PFA Provisioning Architecture Review
- PFA Provisioning Model Alignment

The approved provisioning model is now frozen as the immutable enterprise architecture baseline for all future PFA stabilization work.

Frozen decision:

**Patient Registration must synchronously provision or reuse the patient hospital-scoped PFA before registration is considered financially complete.**

No implementation, sprint planning, stabilization tasks, source code changes, API changes, DTO changes, database changes, Prisma changes, route changes, permission changes, or UI changes are authorized by this freeze.

## 2. Governance Baseline

| Governance Artifact                  | Result                                          | Baseline Impact                                                                                     |
| ------------------------------------ | ----------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Sprint 5 Closure                     | Completed                                       | Confirms Sprint 5 is closed with accepted findings                                                  |
| PFA Readiness Audit                  | PFA Foundation Ready With Gaps                  | Confirms PFA provisioning is a readiness gap                                                        |
| PFA Provisioning Architecture Review | Provisioning Model Approved With Open Questions | Approves hybrid provisioning direction                                                              |
| PFA Provisioning Model Alignment     | Provisioning Model Fully Aligned                | Resolves timing, audit, failure, lifecycle, manual workflow, backfill, QA, and dependency questions |

No unresolved governance, architecture, ownership, lifecycle, or audit conflict remains for the provisioning model.

## 3. Frozen Provisioning Model

The frozen provisioning model is:

**Synchronous Hybrid Provisioning**

Frozen primary path:

```text
Patient Registration
  ↓
Synchronous PFA Provisioning
  ↓
Registration completes only after successful PFA creation or governed reuse
```

Frozen rules:

| Rule                                           | Frozen Baseline                                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Primary trigger                                | Patient Registration                                                                         |
| Provisioning timing                            | Synchronous                                                                                  |
| Completion rule                                | Registration is not financially complete until PFA exists or eligible existing PFA is reused |
| Initial status                                 | ACTIVE                                                                                       |
| Duplicate behavior                             | Duplicate-safe create/reuse is mandatory                                                     |
| Alternative primary triggers                   | Not approved                                                                                 |
| Async retry as primary model                   | Not approved                                                                                 |
| First billable event creation as primary model | Not approved                                                                                 |
| Routine manual provisioning as primary model   | Not approved                                                                                 |

## 4. Frozen Ownership Model

| Owner                  | Frozen Responsibility                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| Registration           | Initial PFA provisioning trigger only                                                          |
| Billing                | Financial lifecycle owner and operational PFA workflow owner                                   |
| Finance                | Financial governance, reconciliation, holds, closure oversight, and controls                   |
| Hospital Administrator | Governed migration/import/administrative correction support only                               |
| Clinical Departments   | Never provision PFA and never mutate PFA ledger state                                          |
| System                 | May execute governed synchronous provisioning under registration workflow and hospital context |

Ownership boundaries are frozen. Future stabilization must not assign routine PFA provisioning to clinical departments or bypass Billing/Finance lifecycle governance.

## 5. Frozen Lifecycle

Frozen lifecycle states:

| State    | Frozen Business Meaning                                                | Owner                                                  |
| -------- | ---------------------------------------------------------------------- | ------------------------------------------------------ |
| ACTIVE   | PFA is available for financial workflows                               | Registration creates; Billing/Finance govern afterward |
| ON_HOLD  | PFA remains retained but selected financial activity may be restricted | Billing/Finance                                        |
| CLOSED   | PFA is closed to new financial activity but history remains retained   | Billing/Finance                                        |
| ARCHIVED | PFA is retained for historical, compliance, and reporting use          | Billing/Finance/Admin governance                       |

Hard delete is prohibited for financial history.

Frozen transitions:

| From                        | To          | Frozen Owner                     | Requirement                                                 |
| --------------------------- | ----------- | -------------------------------- | ----------------------------------------------------------- |
| Provisioning                | ACTIVE      | Registration/System              | Successful registration-time provisioning or eligible reuse |
| ACTIVE                      | ON_HOLD     | Billing/Finance                  | Reason and audit required                                   |
| ON_HOLD                     | ACTIVE      | Billing/Finance                  | Reason and audit required                                   |
| ACTIVE                      | CLOSED      | Billing/Finance                  | Governed closure rule and audit required                    |
| ON_HOLD                     | CLOSED      | Billing/Finance                  | Governed closure rule and audit required                    |
| CLOSED                      | ARCHIVED    | Billing/Finance/Admin governance | Retention/archive governance required                       |
| Any financial-history state | Hard delete | Not approved                     | Financial evidence must remain retained                     |

## 6. Frozen Audit Model

Frozen audit events:

| Audit Event                                  | Trigger                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| PATIENT_FINANCIAL_ACCOUNT_PROVISIONED        | New PFA created through registration or approved remediation               |
| PATIENT_FINANCIAL_ACCOUNT_PROVISION_REUSED   | Existing eligible PFA reused during registration                           |
| PATIENT_FINANCIAL_ACCOUNT_PROVISION_FAILED   | PFA provisioning fails and registration cannot become financially complete |
| PATIENT_FINANCIAL_ACCOUNT_MANUAL_REMEDIATION | Authorized manual provisioning or correction occurs                        |

Frozen minimum audit fields:

- actor,
- actor type,
- timestamp,
- hospital,
- patient,
- PFA ID,
- PFA number,
- result,
- correlation ID,
- source workflow,
- reason when manual or remediation-based,
- failure evidence when provisioning fails.

Correlation ID is mandatory for tracing patient registration to PFA provisioning outcome.

## 7. Frozen Duplicate Prevention Rules

Frozen duplicate prevention rule:

**Exactly one non-deleted PFA per patient per hospital.**

| Rule                        | Frozen Baseline             |
| --------------------------- | --------------------------- |
| Patient scope               | One patient                 |
| Hospital scope              | One hospital                |
| Active duplicate            | Prohibited                  |
| Non-deleted duplicate       | Prohibited                  |
| Existing eligible PFA       | Reuse rather than duplicate |
| Duplicate-safe provisioning | Mandatory                   |
| Cross-hospital PFA sharing  | Prohibited                  |

Duplicate prevention is mandatory for automatic and manual provisioning paths.

## 8. Frozen Exception Workflow

Manual PFA provisioning is frozen as an exception workflow only.

Allowed scenarios:

- legacy patients,
- migration gaps,
- import correction,
- emergency correction,
- failed provisioning recovery,
- governed remediation,
- administrative correction.

Routine manual provisioning is prohibited.

Frozen exception requirements:

| Requirement               | Frozen Baseline                                   |
| ------------------------- | ------------------------------------------------- |
| Authorized actor          | Billing, Finance, or governed administrative role |
| Clinical department actor | Not permitted                                     |
| Reason                    | Required                                          |
| Duplicate check           | Required                                          |
| Audit event               | Required                                          |
| Correlation ID            | Required                                          |
| Hospital context          | Required                                          |
| Patient context           | Required                                          |

## 9. Frozen Multi-Hospital Rules

| Scenario                           | Frozen Rule                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| Same patient in one hospital       | One non-deleted PFA                                                                 |
| Same patient in multiple hospitals | One PFA per patient per hospital                                                    |
| Patient transfer                   | Receiving hospital provisions or reuses only its own hospital-scoped PFA            |
| Readmission                        | Reuse existing eligible hospital-scoped PFA                                         |
| Merged patients                    | Financial ledgers never merge automatically                                         |
| Walk-in registration               | PFA provisioning is part of registration                                            |
| Emergency registration             | PFA provisioning is part of emergency registration or emergency correction workflow |
| Corporate patient                  | PFA remains mandatory; corporate responsibility cannot bypass PFA                   |
| Insurance patient                  | PFA remains mandatory; payer responsibility cannot bypass PFA                       |

Financial ledgers never merge automatically.

## 10. Frozen Dependency Model

Frozen dependency chain:

```text
Patient
  ↓
Patient Financial Account
  ↓
Charge Sheet
  ↓
Invoice
  ↓
Payment
  ↓
Receipt
  ↓
Refund
  ↓
Financial Adjustment
  ↓
Collections
  ↓
Insurance Billing
  ↓
Corporate Billing
  ↓
Reporting
```

No downstream module may bypass PFA.

| Module               | Frozen Dependency                              |
| -------------------- | ---------------------------------------------- |
| Charge Sheet         | Must use patient financial context through PFA |
| Invoice              | Must derive from posted PFA-backed charges     |
| Payment              | Must use active PFA context                    |
| Receipt              | Must trace through completed payment and PFA   |
| Refund               | Must trace through payment and PFA             |
| Financial Adjustment | Must preserve PFA ledger context               |
| Collections          | Must use PFA outstanding context               |
| Insurance Billing    | Must not bypass PFA                            |
| Corporate Billing    | Must not bypass PFA                            |
| Reporting            | Must preserve PFA financial source of truth    |

## 11. Frozen QA Baseline

Mandatory QA dataset:

| QA Data             | Required |
| ------------------- | -------- |
| Active Patient      | Yes      |
| Active PFA          | Yes      |
| Posted Charge Sheet | Yes      |
| Payable Invoice     | Yes      |
| Completed Payment   | Yes      |
| Issued Receipt      | Yes      |

Required negative scenarios:

| Scenario                       | Required |
| ------------------------------ | -------- |
| Patient without PFA            | Yes      |
| ON_HOLD PFA                    | Yes      |
| CLOSED PFA                     | Yes      |
| Duplicate provisioning attempt | Yes      |
| Multi-hospital patient         | Yes      |

Missing active PFA in ordinary Billing QA is a provisioning readiness failure unless the test is intentionally validating the negative scenario.

## 12. Governance Constraints

Frozen constraints:

- No future sprint may alter this provisioning model without formal Governance Review.
- All PFA stabilization work must conform to this frozen architecture.
- No implementation may bypass the synchronous registration-time provisioning rule.
- No downstream Billing workflow may bypass PFA.
- No clinical department may provision PFA.
- No hard deletion of PFA financial history is approved.
- No alternate PFA-per-hospital rule is approved.
- No routine manual provisioning model is approved.

## 13. Change Control Policy

Any future change to this frozen model requires formal governance review.

Change requests must identify:

- proposed change,
- affected ownership model,
- affected lifecycle rule,
- affected downstream dependency,
- audit impact,
- QA impact,
- multi-hospital impact,
- financial integrity impact,
- implementation impact.

Emergency production remediation may not permanently alter the frozen model without retroactive governance review.

## 14. Final Freeze Declaration

The Enterprise Governance Board freezes the Patient Financial Account Provisioning Model as the official enterprise architecture baseline.

Frozen baseline:

- Patient Registration is the primary provisioning trigger.
- PFA provisioning is synchronous.
- Registration completes only after successful PFA creation or governed reuse.
- Billing owns financial lifecycle.
- Finance owns financial governance.
- Clinical departments never provision PFA.
- Exactly one non-deleted PFA is permitted per patient per hospital.
- Audit events and minimum audit fields are frozen.
- Manual provisioning is exception-only.
- Multi-hospital rules are frozen.
- Downstream dependency on PFA is mandatory.
- QA baseline is frozen.

Next permitted governance activity:

**PFA Stabilization Planning Readiness Review**

No implementation is authorized.

No sprint planning is authorized.

No stabilization tasks are authorized.

## Final Decision

🟢 PFA Provisioning Model Frozen
