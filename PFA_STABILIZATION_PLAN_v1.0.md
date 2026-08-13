# PFA Stabilization Plan v1.0

## 1. Executive Summary

This document defines the official enterprise stabilization plan for the Patient Financial Account (PFA) domain.

Architecture and provisioning governance are already complete and frozen. This plan converts the frozen provisioning model into a governed stabilization initiative.

Frozen baseline:

- Patient Registration is the primary provisioning trigger.
- PFA provisioning must be synchronous.
- Registration may become financially complete only after successful PFA creation or governed reuse.
- Billing owns the PFA financial lifecycle.
- Finance owns PFA financial governance.
- Clinical departments never provision PFA.
- Exactly one non-deleted PFA is permitted per patient per hospital.
- Manual provisioning is exception-only.
- No downstream Billing module may bypass PFA.

This planning activity does not authorize implementation, source code modification, API creation, database changes, Prisma changes, migrations, frontend changes, backend changes, or Sprint 6 Planning.

Final decision:

**Stabilization Plan Approved**

Next authorized governance activity:

**PFA_STABILIZATION_PLAN_REVIEW_v1.0**

## 2. Stabilization Objectives

| Objective                             | Description                                                                            | Measurable Outcome                                                                                                |
| ------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Stabilize PFA provisioning            | Ensure registered patients receive or reuse a hospital-scoped PFA                      | Registration cannot complete financially without PFA                                                              |
| Eliminate missing-active-PFA blockers | Prevent normal Billing workflows from failing due to absent PFA                        | Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment workflows have active PFA prerequisites satisfied |
| Preserve duplicate prevention         | Maintain exactly one non-deleted PFA per patient per hospital                          | Duplicate provisioning attempts reuse or fail safely                                                              |
| Strengthen auditability               | Capture provisioning, reuse, failure, and manual remediation events                    | Required audit fields are present                                                                                 |
| Enable exception remediation          | Provide governed handling for legacy, migration, import, and failed provisioning cases | Authorized users can remediate without routine manual provisioning                                                |
| Prepare QA baseline                   | Ensure positive and negative PFA scenarios can be tested                               | QA dataset and validation scenarios are defined                                                                   |
| Preserve architecture                 | Implement only the frozen model                                                        | No architecture drift or new business feature                                                                     |

## 3. Scope

In scope:

- Backend registration/PFA integration planning.
- Synchronous PFA create-or-reuse behavior.
- Duplicate-safe provisioning.
- Transaction boundary planning.
- Audit event and correlation ID planning.
- Failure handling planning.
- Exception/remediation workflow planning.
- PFA lifecycle/status handling planning.
- Permission and RBAC planning for exception workflows.
- Hospital and tenant scoping validation.
- Frontend visibility and remediation planning.
- PFA detail and navigation enhancement planning.
- Database impact review.
- Legacy patient backfill planning.
- QA positive, negative, regression, RBAC, migration, lifecycle, duplicate, and multi-hospital validation planning.
- Documentation, operations, release, monitoring, and support readiness planning.

## 4. Out of Scope

Out of scope:

- Refund implementation.
- Financial Adjustments implementation.
- Sprint 6 features.
- Payment Gateway.
- Reporting enhancements.
- Analytics.
- New billing business features.
- New invoicing features.
- Payment workflow redesign.
- Receipt workflow redesign.
- Insurance billing implementation.
- Corporate billing implementation.
- Database schema modification during planning.
- Prisma modification during planning.
- API generation during planning.
- Frontend/backend source changes during planning.
- Coding task creation.
- Implementation authorization.

## 5. Backend Workstream

### Planning Scope

Backend stabilization planning must define:

- Registration integration.
- Synchronous provisioning flow.
- PFA create or reuse behavior.
- Duplicate-safe provisioning.
- Transaction boundaries.
- Audit events.
- Correlation IDs.
- Failure handling.
- Exception workflows.
- Lifecycle handling.
- Permission integration.
- Hospital scoping.
- Tenant validation.
- Logging.
- Error contracts.
- Validation strategy.

### Deliverables

| Deliverable                     | Description                                                    |
| ------------------------------- | -------------------------------------------------------------- |
| Backend contract planning       | Defines exact backend behavior required by the frozen model    |
| Registration integration design | Defines when and how registration invokes provisioning         |
| Provisioning service plan       | Defines create/reuse/failure/remediation behavior              |
| Transaction boundary plan       | Defines atomicity and rollback behavior                        |
| Audit event plan                | Defines event names and required fields                        |
| Error contract plan             | Defines operator-safe errors for provisioning failures         |
| RBAC plan                       | Defines permission usage for remediation and lifecycle actions |

### Dependencies

- Frozen PFA Provisioning Model.
- Current patient registration backend.
- Current PFA backend module.
- Current RBAC and tenant middleware.
- Current audit/logging infrastructure.
- Database uniqueness and hospital scoping.

### Acceptance Criteria

- Backend planning maps every frozen provisioning rule to a backend behavior.
- No new architecture decision is required.
- No new business feature is introduced.
- Transaction and failure semantics are defined.
- Audit event fields are fully mapped.
- Manual remediation is exception-only.
- Tenant/hospital scoping is preserved.

### Out-of-Scope Items

- Backend implementation.
- API creation.
- DTO modification.
- Prisma/schema modification.
- Migration creation.
- Permission creation without contract review.

## 6. Frontend Workstream

### Planning Scope

Frontend stabilization planning must define:

- Registration workflow integration.
- PFA visibility.
- PFA detail enhancements.
- Manual remediation workflow.
- Status display.
- Error handling UX.
- Navigation improvements.
- Role-based visibility.
- Exception workflows.

### Deliverables

| Deliverable                 | Description                                                               |
| --------------------------- | ------------------------------------------------------------------------- |
| Registration UX plan        | Defines visible behavior when PFA provisioning succeeds, reuses, or fails |
| PFA visibility plan         | Defines patient panel and billing views that show PFA status/number       |
| PFA detail enhancement plan | Defines ledger/status/related-record visibility boundaries                |
| Manual remediation UX plan  | Defines exception-only remediation flow                                   |
| Error UX plan               | Defines user-friendly messages for provisioning failures                  |
| Navigation plan             | Defines patient-to-PFA and PFA-to-billing-record navigation               |
| RBAC visibility plan        | Defines role-based action visibility                                      |

### Dependencies

- Frozen backend contract after review.
- Existing patient registration UI.
- Existing billing PFA list/detail UI.
- Existing shared components.
- Existing permission guard patterns.

### Acceptance Criteria

- Frontend planning preserves registration as the primary provisioning path.
- Manual provisioning is not presented as routine workflow.
- PFA status and identity are visible to authorized users.
- Missing-PFA errors are handled with actionable remediation guidance.
- Navigation supports downstream billing readiness.
- No out-of-scope billing feature is introduced.

### Out-of-Scope Items

- UI implementation.
- New business workflows unrelated to PFA stabilization.
- Refund/adjustment feature implementation.
- New payment/receipt capabilities.

## 7. Database Workstream

### Planning Scope

Database planning must review:

- schema impact,
- migration impact,
- index readiness,
- uniqueness constraints,
- hospital scoping constraints,
- backward compatibility,
- rollback considerations,
- data volume and performance concerns.

### Deliverables

| Deliverable                   | Description                                                    |
| ----------------------------- | -------------------------------------------------------------- |
| Schema impact review          | Confirms whether existing schema supports frozen model         |
| Constraint review             | Confirms one non-deleted PFA per patient per hospital behavior |
| Index review                  | Confirms lookup performance for registration provisioning      |
| Backward compatibility review | Confirms existing records remain safe                          |
| Rollback planning             | Defines rollback approach for future implementation            |

### Acceptance Criteria

- No schema change is assumed without review.
- Existing PFA constraints are evaluated against frozen model.
- Backfill and registration lookup performance are considered.
- Rollback impact is documented.

## 8. Migration Workstream

### Planning Scope

Migration planning must define:

- legacy patient backfill,
- data validation,
- duplicate detection,
- recovery strategy,
- rollback strategy,
- migration sequencing.

### Deliverables

| Deliverable                  | Description                                                     |
| ---------------------------- | --------------------------------------------------------------- |
| Legacy patient backfill plan | Defines how patients without PFAs are identified and remediated |
| Duplicate detection plan     | Defines detection and handling of duplicate PFA risks           |
| Data validation plan         | Defines pre/post backfill validation                            |
| Recovery plan                | Defines failed-row and partial-run handling                     |
| Rollback plan                | Defines how to respond to unsafe migration outcome              |
| Migration sequencing plan    | Defines ordering relative to backend/frontend rollout           |

### Acceptance Criteria

- Legacy patients without PFAs are accounted for.
- Duplicate attempts are detected and prevented.
- Backfill does not merge financial ledgers automatically.
- Migration can be validated before downstream QA.

## 9. QA Workstream

### Planning Scope

QA planning must cover:

- positive scenarios,
- negative scenarios,
- regression suite,
- RBAC validation,
- provisioning validation,
- duplicate prevention,
- lifecycle validation,
- multi-hospital validation,
- migration validation,
- performance validation.

### Mandatory Positive Scenarios

| Scenario                           | Expected Outcome                    |
| ---------------------------------- | ----------------------------------- |
| New patient registration           | ACTIVE PFA is created synchronously |
| Existing patient with eligible PFA | Existing PFA is reused              |
| Charge Sheet after registration    | No missing-active-PFA blocker       |
| Payment after payable invoice      | Active PFA context is available     |
| Receipt after completed payment    | PFA chain remains valid             |

### Mandatory Negative Scenarios

| Scenario                       | Expected Outcome                                                 |
| ------------------------------ | ---------------------------------------------------------------- |
| Duplicate provisioning attempt | Reuse or safe conflict according to contract                     |
| ON_HOLD PFA                    | Restricted financial workflow behavior                           |
| CLOSED PFA                     | New financial activity blocked where required                    |
| Provisioning failure           | Registration not financially complete and audit failure captured |
| Unauthorized remediation       | Access denied                                                    |
| Multi-hospital patient         | Hospital-scoped PFA isolation preserved                          |

### Acceptance Criteria

- QA baseline includes Active Patient, Active PFA, Posted Charge Sheet, Payable Invoice, Completed Payment, and Issued Receipt.
- Negative scenarios are explicitly represented.
- Regression covers Charge Sheet, Invoice, Payment, Receipt, Refund, Financial Adjustment, Collections, and reporting assumptions.
- Missing active PFA in ordinary billing QA is treated as readiness failure unless intentionally tested.

## 10. Documentation Workstream

### Planning Scope

Documentation planning must cover:

- developer documentation,
- architecture references,
- API documentation,
- operational documentation,
- runbooks,
- support documentation,
- release notes.

### Deliverables

| Deliverable                        | Description                                                 |
| ---------------------------------- | ----------------------------------------------------------- |
| Architecture reference update plan | Links implementation decisions to frozen provisioning model |
| Developer documentation plan       | Describes integration expectations                          |
| API documentation plan             | Documents contract only after contract governance           |
| Operational runbook plan           | Defines support and remediation handling                    |
| Support documentation plan         | Defines known errors and escalation                         |
| Release notes plan                 | Documents stabilization behavior and limitations            |

### Acceptance Criteria

- Documentation references the frozen model.
- Operational support can identify and triage provisioning failures.
- No documentation claims implementation is complete before implementation governance.

## 11. Operations Workstream

### Planning Scope

Operational planning must define:

- support readiness,
- monitoring,
- alerting,
- audit monitoring,
- failure response,
- rollback readiness,
- production support.

### Deliverables

| Deliverable             | Description                                        |
| ----------------------- | -------------------------------------------------- |
| Support readiness plan  | Defines support roles and escalation               |
| Monitoring plan         | Defines provisioning success/failure observability |
| Alerting plan           | Defines operational alert criteria                 |
| Audit monitoring plan   | Defines audit completeness checks                  |
| Failure response plan   | Defines response when provisioning fails           |
| Rollback readiness plan | Defines release rollback gates                     |
| Production support plan | Defines post-release monitoring window             |

### Acceptance Criteria

- Provisioning failures are observable.
- Correlation IDs support support investigation.
- Manual remediation remains governed.
- Production support can distinguish registration, duplicate, tenant, and data issues.

## 12. Release Workstream

### Planning Scope

Release planning must define:

- implementation sequence,
- feature rollout,
- deployment dependencies,
- rollback gates,
- release checkpoints,
- success criteria.

### Deliverables

| Deliverable                | Description                                                                   |
| -------------------------- | ----------------------------------------------------------------------------- |
| Release sequencing plan    | Defines rollout order across backend, migration, frontend, QA, and operations |
| Deployment dependency plan | Defines environment and data prerequisites                                    |
| Rollback gate plan         | Defines rollback conditions                                                   |
| Checkpoint plan            | Defines governance checkpoints before release                                 |
| Success criteria plan      | Defines measurable release outcomes                                           |

### Acceptance Criteria

- Release does not start before backend/frontend contract reviews.
- Migration/backfill readiness is validated before downstream QA.
- Rollback and support paths are defined before production.

## 13. Dependency Matrix

| Workstream             | Depends On                                                           | Provides To                       |
| ---------------------- | -------------------------------------------------------------------- | --------------------------------- |
| Backend Stabilization  | Frozen provisioning model, current PFA backend, registration backend | Frontend, QA, operations, release |
| Frontend Stabilization | Backend contract, existing patient and billing UI                    | QA, documentation, operations     |
| Database Planning      | Existing schema and constraints                                      | Backend, migration, release       |
| Migration Planning     | Database review, frozen duplicate rules                              | QA, release, operations           |
| QA Planning            | Backend/frontend plans, migration plan, QA dataset                   | Release readiness                 |
| Documentation Planning | Backend/frontend/operations plans                                    | Support, release                  |
| Operations Planning    | Audit, monitoring, support needs                                     | Release readiness                 |
| Release Planning       | All workstreams                                                      | Governance checkpoints            |

No circular dependency is identified.

Recommended sequence:

1. Backend contract and database impact review.
2. Backend stabilization planning.
3. Migration/backfill planning.
4. Frontend stabilization planning.
5. QA planning.
6. Documentation and operations planning.
7. Release planning.

## 14. Implementation Phases

Recommended future implementation phases:

| Phase   | Name                     | Justification                                                                                         |
| ------- | ------------------------ | ----------------------------------------------------------------------------------------------------- |
| Phase 1 | Backend foundation       | Backend must define provisioning behavior before UI and QA can validate it                            |
| Phase 2 | Registration integration | Registration is the primary provisioning trigger and must be stabilized early                         |
| Phase 3 | Frontend workflow        | UI must expose visibility, errors, and remediation after backend contract is stable                   |
| Phase 4 | Migration/backfill       | Legacy patients must be prepared before full downstream QA                                            |
| Phase 5 | QA                       | QA validates positive, negative, regression, RBAC, lifecycle, migration, and multi-hospital scenarios |
| Phase 6 | Release readiness        | Operations, documentation, support, rollback, and monitoring are finalized                            |

These phases are recommendations for planning only. They do not authorize implementation.

## 15. Risk Register

| Risk                                   | Category       | Severity | Mitigation Planning                                                                                                  |
| -------------------------------------- | -------------- | -------: | -------------------------------------------------------------------------------------------------------------------- |
| Registration transaction complexity    | Technical      |   Medium | Define transaction boundaries and rollback behavior during backend planning                                          |
| Duplicate PFA creation                 | Technical/Data |     High | Enforce duplicate-safe create/reuse and QA duplicate scenarios                                                       |
| Legacy patients without PFAs           | Migration      |     High | Plan backfill, validation, and remediation workflows                                                                 |
| Missing QA baseline                    | QA             |     High | Prepare Active Patient, Active PFA, Posted Charge Sheet, Payable Invoice, Completed Payment, and Issued Receipt data |
| Manual remediation misuse              | Operational    |   Medium | Use RBAC, reason capture, audit, and exception-only UX                                                               |
| Multi-hospital leakage                 | Security/Data  |     High | Validate hospital scoping and tenant isolation                                                                       |
| Audit event gaps                       | Governance     |   Medium | Freeze audit field mapping before implementation                                                                     |
| Performance impact on registration     | Performance    |   Medium | Plan indexes, lookup behavior, and load validation                                                                   |
| Release rollback complexity            | Release        |   Medium | Plan rollback gates and support runbooks                                                                             |
| Scope expansion into Sprint 6 features | Governance     |     High | Keep refund, adjustment, reporting, analytics, and new billing features out of scope                                 |

## 16. Success Criteria

| Success Criterion                           | Measurement                                                                                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| No duplicate PFAs                           | Duplicate provisioning attempt does not create second non-deleted PFA for patient/hospital                                  |
| Registration provisions or reuses PFA       | Every financially complete registration has ACTIVE PFA or eligible reuse                                                    |
| Billing missing-active-PFA blocker resolved | Normal Billing workflows no longer fail due to absent active PFA                                                            |
| Audit completeness                          | Provisioned, reused, failed, and manual remediation events include required fields                                          |
| RBAC validation                             | Unauthorized remediation and lifecycle actions are denied                                                                   |
| Multi-hospital validation                   | Same patient can have hospital-scoped PFAs without cross-hospital leakage                                                   |
| Lifecycle validation                        | ACTIVE, ON_HOLD, CLOSED, and ARCHIVED behaviors match frozen model                                                          |
| QA baseline satisfied                       | Required QA dataset and negative scenarios are available                                                                    |
| Migration validation                        | Legacy patient backfill identifies and resolves missing PFAs without duplicate ledgers                                      |
| Regression protection                       | Charge Sheet, Invoice, Payment, Receipt, Refund, Financial Adjustment, Collections, and Reporting assumptions remain intact |

## 17. Exit Criteria

Planning exit criteria:

- Backend workstream plan completed.
- Frontend workstream plan completed.
- Database impact review completed.
- Migration/backfill plan completed.
- QA plan completed.
- Documentation plan completed.
- Operations plan completed.
- Release plan completed.
- Dependency sequence confirmed.
- Risk register accepted.
- Scope exclusions confirmed.
- Governance review completed.

Implementation remains unauthorized until a later governance activity explicitly authorizes it.

## 18. Planning Recommendation

Recommendation:

Approve the PFA Stabilization Plan.

Next authorized governance activity:

**PFA_STABILIZATION_PLAN_REVIEW_v1.0**

Do not begin implementation.

Do not create coding tasks.

Do not generate APIs.

Do not authorize Sprint 6 Planning.

Planning approval is the only outcome.

## Final Decision

🟢 Stabilization Plan Approved
