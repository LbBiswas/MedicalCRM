# PFA Backend Controlled Implementation Execution Plan

## 1. Executive Summary

This document defines the official Controlled Backend Implementation Execution Plan for the Patient Financial Account (PFA) Stabilization initiative.

Governance baseline:

- Planning Governance is complete and frozen.
- Backend Contract Governance is complete and frozen.
- Backend Implementation Governance is complete and closed.
- Controlled Backend Implementation Readiness is approved.

This execution plan establishes the controlled implementation blueprint for phases, milestones, module execution sequence, file impact sequence, validation checkpoints, rollback checkpoints, QA checkpoints, DevOps checkpoints, governance checkpoints, and completion criteria.

This document does not authorize backend implementation, source modification, route generation, API generation, controller generation, service generation, repository generation, DTO creation, Prisma changes, schema changes, database changes, migrations, frontend implementation, or Sprint 6 Planning.

Execution planning conclusion:

**Controlled Implementation Execution Plan Approved**

Recommended next governance activity:

**PFA_BACKEND_CONTROLLED_IMPLEMENTATION_PLAN_REVIEW_v1.0**

## 2. Execution Strategy

The controlled backend implementation must proceed in sequenced, reviewable phases. Each phase must satisfy its validation gates, rollback gates, and governance checkpoints before the next phase begins.

Execution principles:

- Follow the frozen PFA implementation baseline exactly.
- Preserve the frozen provisioning model and backend contract.
- Keep registration/PFA integration internal by default.
- Preserve existing backend architecture and ownership boundaries.
- Stop implementation and escalate if an API, DTO, permission, schema, Prisma, database, or architecture gap is discovered.
- Validate each phase independently before advancing.
- Do not introduce Sprint 6 scope or unrelated Billing functionality.

## 3. Implementation Phases

| Phase                                      | Objective                                                                                              | Prerequisites                             | Dependencies                                                              | Expected Deliverables                                                                       | Validation Gates                                                                            | Rollback Gates                                            | Exit Criteria                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------- |
| Phase 1: Backend Foundation                | Establish PFA provisioning, validation, duplicate prevention, and internal service behavior            | Frozen contract and execution plan review | Existing PFA module, patient model, validators, repository conventions    | Provisioning behavior, validation rules, duplicate-safe service checks, baseline unit tests | Create/reuse tests, duplicate tests, validation tests                                       | Existing PFA behavior remains recoverable                 | Foundation behavior is testable and no public API expansion exists          |
| Phase 2: Registration Integration          | Integrate patient registration with PFA provisioning                                                   | Phase 1 complete                          | Patient registration flow, transaction handling, PFA provisioning service | Registration create/reuse integration, rollback behavior, correlation propagation           | Registration create/reuse/failure integration tests                                         | Failed provisioning leaves no partial financial readiness | Registration provisions or reuses ACTIVE PFA and failure paths are explicit |
| Phase 3: Governance Controls               | Add lifecycle, RBAC, audit, logging, observability, and error handling controls                        | Phase 2 complete                          | RBAC, audit, logging, error middleware, lifecycle model                   | Lifecycle enforcement, permission checks, audit events, structured logs, standard errors    | RBAC tests, lifecycle tests, audit tests, error contract tests                              | Controls can be isolated without contract drift           | Governance controls match frozen contract                                   |
| Phase 4: QA, DevOps, and Release Readiness | Complete validation evidence, regression checks, monitoring readiness, rollback readiness, and handoff | Phases 1-3 complete                       | QA data, CI commands, monitoring/logging support, release checklist       | Test evidence, regression report, rollout/rollback checklist, observability confirmation    | Unit, integration, regression, lifecycle, RBAC, duplicate, tenant isolation, rollback tests | Release rollback plan is verified                         | Implementation evidence is ready for implementation review                  |

## 4. Module Execution Plan

| Execution Order | Module Area              | Execution Intent                                                                                    | Validation Checkpoint                   |
| --------------: | ------------------------ | --------------------------------------------------------------------------------------------------- | --------------------------------------- |
|               1 | Validation               | Implement/verify patient, hospital, tenant, actor, duplicate, lifecycle, and remediation validation | Negative validation tests pass          |
|               2 | Repository               | Implement/verify duplicate-safe lookup, create/reuse, and transaction-aware persistence behavior    | Repository unit/integration checks pass |
|               3 | Service                  | Implement/verify PFA provisioning orchestration and lifecycle rules                                 | Provisioning create/reuse tests pass    |
|               4 | Transaction layer        | Ensure registration and PFA provisioning complete atomically                                        | Rollback and failure-path tests pass    |
|               5 | Registration integration | Connect patient registration to internal PFA provisioning                                           | Registration integration tests pass     |
|               6 | Audit                    | Persist provisioned, reused, failed, and remediation audit events                                   | Audit event tests pass                  |
|               7 | Logging                  | Add structured logs with correlation ID and outcome                                                 | Log validation checkpoint passes        |
|               8 | Observability            | Confirm operational diagnostics for provisioning outcomes                                           | Monitoring readiness checkpoint passes  |
|               9 | RBAC                     | Enforce lifecycle/remediation permissions                                                           | Unauthorized access tests pass          |
|              10 | Error handling           | Return explicit business errors through existing response conventions                               | Error contract tests pass               |
|              11 | Testing                  | Complete full Sprint-owned backend test evidence                                                    | Required backend tests pass             |
|              12 | Swagger updates          | Update documentation only where governed public API behavior is confirmed                           | Documentation matches frozen behavior   |

No code is generated by this plan.

## 5. File Impact Plan

| File Area    | Execution Sequence | Scope Boundary                                                                              |
| ------------ | -----------------: | ------------------------------------------------------------------------------------------- |
| Routes       |                 10 | Review existing boundaries; no new public route unless separately approved                  |
| Controllers  |                  9 | Touch only existing governed controller behavior if required                                |
| Services     |                  3 | Implement/verify provisioning orchestration and registration integration behavior           |
| Repositories |                  2 | Implement/verify create/reuse and duplicate-safe data access                                |
| Validators   |                  1 | Implement/verify validation before service integration                                      |
| RBAC         |                  8 | Verify exact permissions before enforcement changes                                         |
| Audit        |                  6 | Add/verify required audit events                                                            |
| Logging      |                  7 | Add/verify structured correlation-aware logging                                             |
| Tests        |                 11 | Add/verify Sprint-owned unit, integration, lifecycle, RBAC, duplicate, and regression tests |
| Swagger      |                 12 | Documentation update only if it matches governed public API behavior                        |

File impact must remain inside the frozen implementation baseline.

## 6. Validation Checkpoints

| Checkpoint            | Required Evidence                                                                |
| --------------------- | -------------------------------------------------------------------------------- |
| Create ACTIVE PFA     | New eligible patient registration provisions hospital-scoped ACTIVE PFA          |
| Reuse ACTIVE PFA      | Existing eligible ACTIVE PFA is reused without duplication                       |
| Duplicate prevention  | Duplicate non-deleted patient/hospital PFA is prevented                          |
| Registration rollback | Failed provisioning prevents partial financial readiness                         |
| Lifecycle rules       | ACTIVE, ON_HOLD, CLOSED, and ARCHIVED behavior matches frozen model              |
| RBAC                  | Unauthorized lifecycle/remediation access is blocked                             |
| Tenant isolation      | Cross-tenant access is denied                                                    |
| Hospital isolation    | Cross-hospital leakage is prevented                                              |
| Audit                 | Provisioned, reused, failed, and remediation events are persisted                |
| Logging               | Correlation ID and outcome are present in structured logs                        |
| Observability         | Provisioning success/failure/reuse/remediation/duplicate outcomes are observable |
| Error contract        | Known failures return explicit business errors and standard envelope             |
| Regression            | Downstream Billing assumptions remain intact                                     |

Validation checkpoints are mandatory before implementation completion review.

## 7. Rollback Checkpoints

| Rollback Area            | Checkpoint                      | Required Action                                                          |
| ------------------------ | ------------------------------- | ------------------------------------------------------------------------ |
| Foundation behavior      | Before registration integration | Confirm existing PFA behavior can be restored if foundation changes fail |
| Registration integration | Before enabling complete flow   | Confirm failed provisioning leaves no partial financial readiness        |
| Transaction behavior     | During integration validation   | Confirm transaction rollback behavior with create/reuse failures         |
| Legacy backfill          | Before operational execution    | Confirm halt, retry, and failed-row recovery approach                    |
| RBAC/lifecycle controls  | Before release readiness        | Confirm control failures can be isolated without contract drift          |
| Release readiness        | Before deployment               | Confirm deployment rollback path and support runbook                     |

Rollback checkpoints must be reviewed before phase advancement.

## 8. QA Execution Plan

| QA Area                     | Execution Plan                                                                                  | Acceptance Checkpoint                      |
| --------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Unit execution              | Validate provisioning, validation, duplicate behavior, lifecycle rules, and error mapping       | Sprint-owned unit tests pass               |
| Integration execution       | Validate registration create/reuse/failure and transaction rollback                             | Integration suite passes                   |
| Regression execution        | Validate downstream Charge Sheet, Invoice, Payment, Receipt, Refund, and Adjustment assumptions | Regression evidence is documented          |
| Lifecycle validation        | Validate ACTIVE, ON_HOLD, CLOSED, ARCHIVED transitions and restrictions                         | Lifecycle matrix passes                    |
| Duplicate validation        | Validate repeated and concurrent attempts do not create duplicate non-deleted PFA               | Duplicate matrix passes                    |
| RBAC validation             | Validate authorized and unauthorized remediation/lifecycle access                               | RBAC matrix passes                         |
| Tenant isolation validation | Validate tenant and hospital scoping                                                            | Isolation matrix passes                    |
| Rollback validation         | Validate failure handling and rollback behavior                                                 | Rollback evidence is documented            |
| Acceptance checkpoints      | Confirm all frozen exit criteria are satisfied                                                  | Implementation report evidence is complete |

Governed QA data must be prepared before implementation QA.

## 9. DevOps Execution Plan

| DevOps Area                  | Execution Plan                                                                                                  | Release Gate                        |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Deployment sequence          | Foundation changes first, registration integration second, governance controls third, QA/release readiness last | Phase gates complete                |
| Migration verification gates | Verify whether legacy backfill can proceed without schema changes                                               | No schema drift confirmed           |
| Rollback sequence            | Define rollback for registration integration, backfill, transaction behavior, and release                       | Rollback checklist approved         |
| Monitoring activation        | Track provisioned, reused, failed, remediation, duplicate attempt, latency, and error outcomes                  | Monitoring checkpoint passes        |
| Logging activation           | Confirm correlation ID and structured outcome logs                                                              | Logging checkpoint passes           |
| Release checkpoints          | Contract compliance, tests, audit, observability, rollback, and support readiness                               | Release readiness evidence complete |

DevOps execution must preserve the frozen baseline and change-control requirements.

## 10. Governance Checkpoints

| Checkpoint                | Required Governance Control                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| Implementation start      | Requires approval after execution plan review and downstream authorization                           |
| Phase completion          | Each phase must document validation evidence before next phase                                       |
| Rollback approval         | Rollback must be reviewed when a phase gate fails or backfill/integration risk materializes          |
| Production readiness      | Requires test, regression, audit, observability, rollback, and support evidence                      |
| Implementation completion | Requires implementation report and governance review                                                 |
| Scope exception           | Any out-of-scope need requires change-control approval                                               |
| Contract exception        | Any API, DTO, permission, response, validation, or lifecycle mismatch requires governance escalation |
| Database exception        | Any Prisma, schema, database, or migration gap requires governance escalation                        |

Governance checkpoints are mandatory.

## 11. Risk Execution Plan

| Risk Area      | Risk                                | Mitigation Strategy                                   | Governance Response                                          |
| -------------- | ----------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| Implementation | Duplicate race condition            | Use transaction-safe create/reuse and duplicate tests | Stop and escalate if duplicate safety requires schema change |
| Implementation | Registration transaction complexity | Phase integration after foundation validation         | Require rollback evidence before phase completion            |
| Operational    | Legacy patients without PFA         | Plan backfill, failed-row recovery, and monitoring    | Escalate if schema or data model changes are required        |
| QA             | Governed QA data unavailable        | Prepare QA dataset before QA execution                | Classify as environment blocker if missing                   |
| Security       | Permission mismatch                 | Verify exact permission names before source changes   | Stop and escalate on permission contract mismatch            |
| Security       | Multi-hospital leakage              | Enforce server-side tenant and hospital scoping       | Block release on isolation failure                           |
| DevOps         | Monitoring not ready                | Add observability checkpoint before release readiness | Block release readiness until observable                     |
| Governance     | Scope expansion pressure            | Enforce frozen scope and change control               | Reject unauthorized scope                                    |

No identified risk blocks execution plan review.

## 12. Final Decision

🟢 Controlled Implementation Execution Plan Approved
