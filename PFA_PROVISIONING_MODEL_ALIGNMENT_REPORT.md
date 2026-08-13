# PFA Provisioning Model Alignment Report

## 1. Executive Summary

This read-only governance alignment review resolves the remaining open questions from the approved PFA Provisioning Architecture Review.

Prior governance established:

- Sprint 5 is closed.
- PFA Foundation is ready with gaps.
- The hybrid PFA provisioning model is approved with open questions.

This alignment review confirms the enterprise provisioning model:

**Every patient registered within a hospital must receive exactly one hospital-scoped Patient Financial Account as part of governed patient registration.**

The PFA should be created synchronously inside the registration workflow, with duplicate prevention, audit capture, hospital scoping, and an initial status of `ACTIVE`.

Manual provisioning remains approved only as an exception/remediation workflow for legacy patients, migrated patients, imported data, emergency corrections, failed provisioning recovery, and governed administrative data correction.

Final alignment decision:

**Provisioning Model Fully Aligned**

Next recommended governance activity:

**PFA Provisioning Model Freeze**

This report does not authorize implementation, stabilization, source changes, database changes, API changes, or Sprint 6 Planning.

## 2. Governance Alignment Review

| Governance Input                     | Alignment Finding                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| BPFA Business Architecture           | Requires PFA as the single patient financial source of truth                                    |
| Financial Business Rules             | Requires PFA ledger authority, auditability, and financial event traceability                   |
| Billing Information Architecture     | Places PFA before charge sheet, invoice, payment, receipt, refund, and adjustment workflows     |
| Billing Domain Model                 | Defines PFA aggregate lifecycle ownership as Billing and Finance                                |
| Sprint Planning and Freeze Documents | Downstream sprints depend on active PFA availability                                            |
| PFA Readiness Audit                  | Identifies backend-only PFA provisioning and missing frontend/registration provisioning as gaps |
| PFA Provisioning Architecture Review | Approves hybrid model but leaves execution questions unresolved                                 |

The reviewed documents do not conflict on the centrality of the PFA. The only unresolved area was the provisioning trigger and operational failure model. This alignment resolves that gap.

## 3. Architecture Conflict Resolution

| Area                                           | Potential Conflict                                                                                               | Aligned Interpretation                                                                                                                                                 |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PFA lifecycle ownership                        | Domain model assigns lifecycle ownership to Billing and Finance, while registration is recommended to create PFA | Patient Registration may trigger initial creation, but Billing and Finance govern financial lifecycle, holds, closure, reconciliation, and ledger-impacting operations |
| Automatic creation vs auditability             | Automatic creation might appear less governed than manual creation                                               | Automatic creation is governed when it records actor/system, hospital, patient, PFA number, result, correlation ID, and source workflow                                |
| Registration continuity vs financial integrity | Allowing registration to succeed without PFA creates downstream billing blockers                                 | Registration completion must include successful PFA provisioning or reuse of an existing eligible PFA                                                                  |
| Manual provisioning                            | Explicit backend create exists, but routine manual workflow creates operational burden                           | Manual provisioning is retained only as governed exception/remediation                                                                                                 |
| Existing patients without PFAs                 | Current data can lack active PFAs                                                                                | Legacy backfill must be handled as a governed data-readiness activity before downstream QA                                                                             |

No architecture redesign is required. The alignment strengthens the existing PFA-first architecture.

## 4. Open Question Resolution

### Question 1: Automatic Provisioning Timing

Approved option:

**Option A - Registration transaction creates PFA synchronously.**

| Evaluation Area          | Decision                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| Business impact          | Ensures every registered patient is immediately financially ready                                         |
| User experience          | Prevents later charge, invoice, payment, and receipt blockers                                             |
| Failure handling         | Registration should not complete as financially ready unless PFA creation or existing-PFA lookup succeeds |
| Auditability             | Synchronous transaction provides clear registration-to-PFA traceability                                   |
| Data consistency         | Best preserves one patient, one hospital-scoped PFA rule                                                  |
| Hospital workflow impact | Supports OPD, walk-in, emergency, admission, and billing workflows without manual remediation             |

Rejected option:

Asynchronous provisioning with retry is rejected as the primary model because it can create a window where the patient exists but billing workflows fail with `"Active patient financial account is required"`.

### Question 2: Audit Event Model

Approved audit event:

**PATIENT_FINANCIAL_ACCOUNT_PROVISIONED**

Required audit fields:

| Field           | Requirement                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| Actor           | Authenticated user completing registration, or system actor for governed system-triggered create          |
| System/User     | Must classify whether provisioning was user-triggered through registration or system-triggered            |
| Timestamp       | Required                                                                                                  |
| Hospital        | Required hospital context                                                                                 |
| Patient         | Required patient identifier                                                                               |
| PFA Number      | Required generated PFA number                                                                             |
| Result          | Success, duplicate-reused, failed, or remediation-created                                                 |
| Correlation ID  | Required to trace registration request and PFA provisioning                                               |
| Source Workflow | Registration, emergency registration, migration, import, manual remediation, or administrative correction |

Audit must also preserve failure evidence when provisioning fails.

### Question 3: Provisioning Failure Handling

Approved model:

**Patient Registration must fail or remain incomplete if required PFA provisioning fails.**

Rationale:

| Area                   | Alignment                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| Patient safety         | Patient identity workflows must be reliable, but financial readiness cannot be falsely represented |
| Financial integrity    | A registered patient without PFA breaks downstream financial controls                              |
| Operational continuity | Failure should be clear immediately, not discovered during billing                                 |
| Supportability         | Immediate failure with correlation ID is easier to remediate                                       |
| Governance             | Prevents hidden active-PFA blockers from entering production data                                  |

Operational alerting may be created, but it is secondary. It does not replace registration/PFA consistency.

### Question 4: Manual Provisioning Workflow

Approved manual provisioning actors:

| Actor                                         | Permission Model                                                      |
| --------------------------------------------- | --------------------------------------------------------------------- |
| Billing supervisor or authorized Billing user | May create/remediate PFA for operational billing gaps                 |
| Finance-authorized user                       | May create/remediate PFA for reconciliation or governance cases       |
| Hospital administrator                        | May support migration/import correction where permitted by governance |
| Clinical departments                          | Not permitted                                                         |

Approved manual provisioning scenarios:

- Legacy patient without PFA.
- Migration or import gap.
- Emergency record correction.
- Failed automatic provisioning recovery.
- Data reconciliation.
- Governed administrative correction.

Manual provisioning requires:

- patient and hospital context,
- duplicate check,
- reason,
- actor,
- audit event,
- correlation ID,
- source workflow,
- result capture.

Routine manual creation for newly registered patients is not approved.

### Question 5: Lifecycle Alignment

Approved lifecycle states:

| State    | Business Meaning                                                                                         | Owner                                                        |
| -------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| ACTIVE   | PFA is available for financial workflows                                                                 | System on registration; Billing/Finance governance afterward |
| ON_HOLD  | PFA remains visible but selected financial operations may be restricted                                  | Billing/Finance                                              |
| CLOSED   | PFA is no longer available for new financial activity but history remains retained                       | Billing/Finance                                              |
| ARCHIVED | PFA is retained for historical review and reporting                                                      | Billing/Finance/Admin governance                             |
| DELETED  | Not a business state for financial history; only soft-delete/technical tombstone where already supported | Governance-controlled only                                   |

Approved transitions:

| From                        | To          | Owner                            | Rule                                                                  |
| --------------------------- | ----------- | -------------------------------- | --------------------------------------------------------------------- |
| Provisioning                | ACTIVE      | Registration workflow            | Standard successful patient registration                              |
| ACTIVE                      | ON_HOLD     | Billing/Finance                  | Requires reason and audit                                             |
| ON_HOLD                     | ACTIVE      | Billing/Finance                  | Requires reason and audit                                             |
| ACTIVE                      | CLOSED      | Billing/Finance                  | Requires no unsafe open financial dependency or governed closure rule |
| ON_HOLD                     | CLOSED      | Billing/Finance                  | Requires governance reason                                            |
| CLOSED                      | ARCHIVED    | Billing/Finance/Admin governance | Retention/archive process only                                        |
| Any financial-history state | Hard delete | Not approved                     | Financial history must be retained                                    |

### Question 6: Legacy Backfill

Approved enterprise approach:

**Hybrid legacy backfill.**

| Backfill Channel           | Use                                                        |
| -------------------------- | ---------------------------------------------------------- |
| Batch provisioning         | Primary approach for existing patients missing PFAs        |
| Administrative review list | Used to identify failures, duplicates, and exception cases |
| Billing remediation        | Used for urgent operational blockers                       |
| Migration script           | Allowed only through governed data migration planning      |
| Automatic first login      | Rejected as primary because it delays financial readiness  |

Backfill must be completed or explicitly accepted as a QA/data precondition before Billing downstream validation.

## 5. Approved Provisioning Model

The approved enterprise PFA provisioning model is:

**Synchronous Hybrid Provisioning**

Primary path:

Patient Registration creates or reuses the patient hospital-scoped PFA synchronously before registration is considered financially complete.

Exception path:

Authorized Billing, Finance, or administrative users may manually provision a PFA for governed remediation scenarios only.

Core controls:

- one non-deleted PFA per patient per hospital,
- initial status `ACTIVE`,
- duplicate-safe create/reuse behavior,
- tenant and hospital scoping,
- audit event on create/reuse/failure,
- no clinical department ownership,
- no hard deletion of financial history,
- downstream workflows must not bypass PFA.

## 6. Lifecycle Alignment

| Lifecycle Area       | Aligned Rule                                    |
| -------------------- | ----------------------------------------------- |
| Creation             | Synchronous with registration for new patients  |
| Reuse                | Existing eligible hospital-scoped PFA is reused |
| Activation           | New standard PFA starts `ACTIVE`                |
| Hold                 | Billing/Finance controlled                      |
| Closure              | Billing/Finance controlled, history retained    |
| Archive              | Governance/retention controlled                 |
| Delete               | Hard delete not approved for financial history  |
| Duplicate prevention | Mandatory                                       |
| Historical retention | Mandatory                                       |

Lifecycle ownership remains with Billing and Finance after initial registration-triggered provisioning.

## 7. Audit Alignment

Audit event baseline:

| Event                                          | Trigger                                                                      |
| ---------------------------------------------- | ---------------------------------------------------------------------------- |
| `PATIENT_FINANCIAL_ACCOUNT_PROVISIONED`        | New PFA created during registration or governed manual remediation           |
| `PATIENT_FINANCIAL_ACCOUNT_PROVISION_REUSED`   | Registration finds existing eligible PFA and reuses it                       |
| `PATIENT_FINANCIAL_ACCOUNT_PROVISION_FAILED`   | PFA provisioning fails and registration cannot complete as financially ready |
| `PATIENT_FINANCIAL_ACCOUNT_MANUAL_REMEDIATION` | Authorized user creates/remediates legacy or exception PFA                   |

Minimum audit data:

- actor ID,
- actor type,
- hospital ID,
- patient ID,
- PFA ID,
- PFA number,
- source workflow,
- result,
- reason when manual/remediation,
- timestamp,
- correlation ID.

## 8. Multi-Hospital Alignment

| Scenario               | Aligned Behavior                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ |
| Patient transferred    | Receiving hospital requires its own hospital-scoped PFA                                                      |
| Readmission            | Reuse existing hospital-scoped PFA if eligible                                                               |
| Merged patients        | Requires governed merge/reconciliation process; no automatic ledger merge approved                           |
| Walk-in patient        | PFA provisioned during walk-in registration                                                                  |
| Emergency registration | PFA provisioned synchronously with emergency patient/stub registration                                       |
| Corporate patient      | Patient still receives PFA; corporate payer responsibility may extend future workflows but cannot bypass PFA |
| Insurance patient      | Patient still receives PFA; payer responsibility must remain tied to patient financial ledger                |

The provisioning model remains valid across all reviewed multi-hospital and payer scenarios.

## 9. QA Alignment

Minimum QA dataset before Billing testing:

| QA Data Item                     | Required |
| -------------------------------- | -------- |
| Active Patient                   | Yes      |
| Active Patient Financial Account | Yes      |
| Posted Charge Sheet              | Yes      |
| Payable Invoice                  | Yes      |
| Completed Payment                | Yes      |
| Issued Receipt                   | Yes      |

Additional recommended QA prerequisites:

| QA Data Item                     | Reason                                        |
| -------------------------------- | --------------------------------------------- |
| Patient with no PFA              | Validates backfill/remediation behavior       |
| Patient with existing ACTIVE PFA | Validates duplicate-safe reuse                |
| Patient with ON_HOLD PFA         | Validates blocked financial workflow behavior |
| Patient with CLOSED PFA          | Validates inactive account handling           |
| Limited-permission users         | Validates RBAC                                |
| Multi-hospital patient scenario  | Validates hospital isolation                  |

Missing active PFA must not be classified as a random environment issue after this alignment. It is a provisioning readiness failure unless it is part of a deliberate negative test.

## 10. Dependency Validation

| Module               | Dependency Support After Alignment                                           |
| -------------------- | ---------------------------------------------------------------------------- |
| Charge Sheet         | Strengthened because patient registration guarantees active PFA availability |
| Invoice              | Strengthened because posted charge and PFA prerequisites are stable          |
| Payment              | Strengthened because active PFA exists before payment collection             |
| Receipt              | Strengthened through completed payment and active PFA chain                  |
| Refund               | Strengthened because refund paths retain PFA context                         |
| Financial Adjustment | Strengthened because adjustments can rely on ledger anchor                   |
| Collections          | Strengthened through stable outstanding account context                      |
| Insurance Billing    | Strengthened because payer workflows cannot bypass PFA                       |
| Corporate Billing    | Strengthened because corporate responsibility remains tied to PFA            |
| Reporting            | Strengthened because every patient financial journey has a ledger anchor     |

No downstream dependency becomes weaker after alignment.

## 11. Risks

| Risk                                                                  | Severity | Status                                                      |
| --------------------------------------------------------------------- | -------: | ----------------------------------------------------------- |
| Registration/PFA transaction failure could block patient registration |   Medium | Accepted; preferable to hidden financial inconsistency      |
| Legacy patients may require batch backfill                            |     High | Accepted; must be handled before downstream QA              |
| Emergency workflows require reliable fast provisioning                |   Medium | Accepted; must be covered in stabilization planning         |
| Manual remediation can introduce duplicate risk                       |   Medium | Mitigated by duplicate prevention and audit                 |
| Existing frontend has no PFA create/remediation workflow              |     High | Known readiness gap; future stabilization planning required |
| Existing QA data lacks guaranteed active PFA                          |     High | Must be resolved before Billing QA                          |

## 12. Outstanding Items

| Item                                         | Status                                | Required Future Governance              |
| -------------------------------------------- | ------------------------------------- | --------------------------------------- |
| Exact API/transaction implementation details | Not resolved here                     | Backend contract/stabilization planning |
| Exact frontend remediation UX                | Not resolved here                     | Frontend stabilization planning         |
| Legacy patient backfill execution method     | Aligned conceptually, not implemented | Data readiness planning                 |
| Audit event naming in backend constants      | Aligned conceptually, not implemented | Backend contract review                 |
| Failure message wording                      | Not resolved here                     | UX/error contract planning              |
| Batch backfill validation report             | Not created here                      | QA/data governance                      |

These items do not block provisioning model alignment, but they must be addressed before implementation.

## 13. Implementation Preconditions

Before PFA Stabilization Planning may begin, governance must have:

1. Approved this PFA Provisioning Model Alignment Report.
2. Completed PFA Provisioning Model Freeze.
3. Confirmed no architecture conflict remains.
4. Defined stabilization planning boundaries.
5. Confirmed backend contract review is required before any API or behavior change.
6. Confirmed frontend planning is required before any UI workflow is added.
7. Confirmed data readiness planning for legacy patient PFA backfill.
8. Confirmed QA data requirements for downstream Billing workflows.

Implementation remains prohibited by this report.

## 14. Final Governance Recommendation

The enterprise provisioning model is fully aligned.

Recommendation:

Proceed only to:

**PFA Provisioning Model Freeze**

Do not create implementation tasks.

Do not begin stabilization.

Do not begin Sprint 6 Planning.

This alignment review ends with governance alignment only.

## Final Decision

🟢 Provisioning Model Fully Aligned
