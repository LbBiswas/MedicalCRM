# PFA Backend Implementation Plan

## 1. Executive Summary

This document defines the official backend implementation execution plan for the Patient Financial Account (PFA) Stabilization initiative.

Governance baseline:

- Planning Governance is complete and frozen.
- Backend Contract Governance is complete and frozen.
- Backend Implementation Readiness Review is complete.
- Backend implementation is not authorized by this document.

The plan converts the frozen backend contract into an executable backend implementation sequence covering registration integration, synchronous PFA provisioning, lifecycle management, validation, duplicate prevention, transactions, audit, logging, observability, RBAC, error handling, database/backfill planning, QA, DevOps, and governance controls.

Final decision:

**Implementation Plan Approved**

Next recommended governance activity:

**PFA_BACKEND_IMPLEMENTATION_PLAN_REVIEW_v1.0**

## 2. Implementation Objectives

| Objective                                  | Description                                                                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Implement frozen PFA provisioning contract | Ensure patient registration provisions or reuses a hospital-scoped ACTIVE PFA                                            |
| Preserve synchronous completion rule       | Registration cannot become financially complete without PFA create/reuse success                                         |
| Enforce duplicate safety                   | Maintain exactly one non-deleted PFA per patient per hospital                                                            |
| Preserve tenant and hospital isolation     | Ensure every operation is scoped to the authenticated hospital and tenant context                                        |
| Strengthen auditability                    | Persist provisioning, reuse, failure, and manual remediation audit events                                                |
| Add operational traceability               | Propagate correlation IDs through registration, provisioning, logs, errors, and audit                                    |
| Support exception workflows                | Allow governed manual remediation only for approved exception cases                                                      |
| Enable backend QA                          | Provide deterministic behavior for positive, negative, RBAC, lifecycle, duplicate, migration, and multi-hospital testing |

## 3. Work Breakdown Structure

| Workstream                   | Objective                                                                | Dependencies                                    | Implementation Order | Validation Checkpoint                          | Rollback Consideration                                            |
| ---------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------- | -------------------: | ---------------------------------------------- | ----------------------------------------------------------------- |
| Registration integration     | Invoke PFA provisioning during patient registration                      | Patient registration flow, PFA service contract |                    2 | Registration create/reuse scenarios pass       | Disable integration behind governed release gate if required      |
| PFA provisioning service     | Create or reuse eligible ACTIVE PFA                                      | Existing PFA backend foundation                 |                    1 | Unit and integration coverage for create/reuse | Preserve existing PFA create behavior until integration validated |
| Lifecycle management         | Enforce ACTIVE, ON_HOLD, CLOSED, ARCHIVED rules                          | Frozen lifecycle contract                       |                    3 | Lifecycle tests pass                           | Revert lifecycle enforcement only through change control          |
| Validation layer             | Validate patient, hospital, tenant, actor, duplicate, remediation reason | Existing validators and middleware              |                    1 | Validation and negative tests pass             | Validation changes must be isolated                               |
| Duplicate prevention         | Prevent duplicate non-deleted PFA per patient/hospital                   | Database constraints and service checks         |                    1 | Duplicate attempt tests pass                   | Rely on existing constraints and rollback transaction             |
| Transaction handling         | Ensure registration financial completion is atomic                       | Registration + provisioning service             |                    2 | Rollback and failure tests pass                | Failed transaction leaves no partial PFA-ready state              |
| Audit integration            | Persist required audit events                                            | Audit infrastructure                            |                    2 | Audit event tests pass                         | Audit failures classified and handled per contract                |
| Logging                      | Add structured operational logs                                          | Logging infrastructure                          |                    3 | Logs include correlation and outcome           | Logging changes are non-functional and reversible                 |
| Observability                | Expose success/failure diagnostics                                       | Logging, monitoring, audit                      |                    4 | Monitoring checks available                    | Observability can be disabled without behavior drift              |
| RBAC enforcement             | Enforce remediation/lifecycle permissions                                | RBAC constants/middleware                       |                    3 | Unauthorized scenarios fail safely             | Permission changes require governance                             |
| Error handling               | Return explicit business errors and standard envelope                    | Error middleware/response conventions           |                    3 | Error contract tests pass                      | Preserve existing unexpected-error handling                       |
| Internal service integration | Keep registration/PFA integration internal by default                    | Backend service boundaries                      |                    2 | No unauthorized public endpoint added          | Revert service boundary changes if integration fails              |

## 4. Module Implementation Sequence

### Phase 1: Backend Foundation

Included work:

- PFA provisioning service behavior.
- Validation layer.
- Duplicate prevention.
- Internal service contract.
- Baseline unit tests.

Dependencies:

- Frozen backend contract.
- Existing PFA backend module.
- Existing patient registration backend.

Exit criteria:

- Create/reuse behavior defined and testable.
- Duplicate-safe behavior validated.
- No public API scope expansion.

Risks:

- Duplicate race handling.
- Existing data anomalies.

### Phase 2: Registration Integration

Included work:

- Registration invokes PFA provisioning.
- Transaction boundary enforcement.
- Rollback behavior.
- Provisioning failure propagation.
- Correlation ID propagation.

Dependencies:

- Phase 1 completion.
- Existing registration flow.

Exit criteria:

- Registration creates or reuses ACTIVE PFA.
- Failed provisioning prevents financial completion.
- Audit and correlation are captured.

Risks:

- Registration performance impact.
- Transaction complexity.

### Phase 3: Governance Controls

Included work:

- Lifecycle enforcement.
- RBAC enforcement.
- Manual remediation authorization.
- Error contract.
- Audit persistence.
- Structured logging.

Dependencies:

- Phase 2 completion.
- Existing RBAC/audit/logging infrastructure.

Exit criteria:

- Unauthorized remediation blocked.
- Lifecycle behavior matches frozen model.
- Explicit business errors returned.

Risks:

- Permission naming mismatch.
- Audit failure handling.

### Phase 4: Validation, Observability, and Release Readiness

Included work:

- Integration tests.
- Regression tests.
- Migration/backfill validation planning support.
- Observability checks.
- Release rollback checks.
- Documentation handoff.

Dependencies:

- Phases 1-3 completion.
- QA dataset readiness planning.

Exit criteria:

- Required backend tests pass.
- No unauthorized contract drift.
- Release readiness evidence available.

Risks:

- QA data not ready.
- Legacy patients without PFA.

## 5. File Impact Analysis

Expected implementation areas, without code generation:

| Area         | Expected Impact                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Routes       | Review existing route boundaries; no new public route unless later governance explicitly approves |
| Controllers  | May require existing controller behavior review for remediation/status operations                 |
| Services     | PFA provisioning and patient registration service integration expected                            |
| Repositories | May require create/reuse, duplicate, and transaction-aware repository behavior review             |
| Prisma layer | Review only unless later governance authorizes changes                                            |
| Validation   | Patient, hospital, tenant, duplicate, lifecycle, actor, and remediation validations expected      |
| RBAC         | Verify exact permissions and enforcement points before changes                                    |
| Audit        | Add or verify provisioning/reuse/failure/remediation audit event integration                      |
| Logging      | Structured logging and correlation ID support expected                                            |
| Tests        | Unit, integration, regression, RBAC, lifecycle, duplicate, and multi-hospital tests expected      |
| Swagger      | Documentation update only if existing public API behavior is confirmed by governance              |

No code is generated by this plan.

## 6. Database Implementation Plan

Planning areas:

| Area                    | Plan                                                                           |
| ----------------------- | ------------------------------------------------------------------------------ |
| Migration sequencing    | Determine whether legacy backfill can be implemented without schema changes    |
| Legacy patient backfill | Identify patients without non-deleted hospital-scoped PFA and plan remediation |
| Duplicate verification  | Validate unique patient/hospital behavior and duplicate-safe service behavior  |
| Rollback planning       | Ensure failed backfill/provisioning can be traced and safely halted            |
| Transaction integrity   | Registration and PFA create/reuse must not leave partial financial readiness   |

No schema modification is authorized.

No Prisma modification is authorized.

No migration creation is authorized by this plan.

## 7. QA Implementation Plan

| QA Type                      | Planned Coverage                                                        |
| ---------------------------- | ----------------------------------------------------------------------- |
| Unit testing                 | Provisioning service, validation, duplicate behavior, lifecycle rules   |
| Integration testing          | Registration with PFA create/reuse/failure                              |
| Regression testing           | Charge Sheet, Invoice, Payment, Receipt, Refund, Adjustment assumptions |
| Lifecycle testing            | ACTIVE, ON_HOLD, CLOSED, ARCHIVED                                       |
| RBAC testing                 | Unauthorized remediation/lifecycle access denied                        |
| Multi-hospital testing       | Same patient scoped separately per hospital                             |
| Duplicate prevention testing | Duplicate attempts do not create second non-deleted PFA                 |
| Migration validation         | Legacy patient backfill and failed-row recovery                         |
| Error contract testing       | Standard envelope and expected HTTP/business errors                     |
| Audit/observability testing  | Audit events, correlation IDs, structured logs                          |

QA must include both positive and negative scenarios from the frozen QA baseline.

## 8. DevOps Implementation Plan

| DevOps Area           | Plan                                                                             |
| --------------------- | -------------------------------------------------------------------------------- |
| Deployment sequencing | Backend foundation before registration integration; QA before release            |
| Rollback strategy     | Rollback gate required for registration integration and backfill                 |
| Monitoring            | Track provisioning success, reuse, failure, remediation, and duplicate attempts  |
| Logging validation    | Confirm structured logs include correlation IDs and outcome                      |
| Release checkpoints   | Contract compliance, test evidence, migration readiness, observability readiness |

Production release must not proceed without rollback and support readiness.

## 9. Implementation Risk Register

| Risk                                         | Severity | Mitigation                                                                 | Validation Checkpoint                  |
| -------------------------------------------- | -------: | -------------------------------------------------------------------------- | -------------------------------------- |
| Duplicate race condition during registration |     High | Use transaction-safe create/reuse and database-backed duplicate prevention | Duplicate concurrent registration test |
| Registration/PFA transaction complexity      |   Medium | Isolate service boundary and rollback behavior                             | Integration rollback test              |
| Legacy patients without PFA                  |     High | Backfill and remediation plan                                              | Migration validation report            |
| Permission mismatch                          |   Medium | Verify exact permissions before implementation                             | RBAC test matrix                       |
| Audit failure on provisioning failure        |   Medium | Define audit persistence behavior and diagnostics                          | Audit failure-path test                |
| Multi-hospital data leakage                  |     High | Enforce server-side tenant/hospital scope                                  | Multi-hospital integration test        |
| Registration performance impact              |   Medium | Review indexes and measure latency                                         | Performance validation                 |
| QA data not ready                            |   Medium | Prepare governed QA baseline                                               | QA readiness checkpoint                |
| Scope expansion                              |     High | Enforce frozen contract and change control                                 | Governance review                      |

## 10. Governance Compliance Review

| Governance Rule                           | Compliance Plan                                          |
| ----------------------------------------- | -------------------------------------------------------- |
| Implementation follows frozen contract    | Every workstream maps to backend contract freeze         |
| Implementation follows planning baseline  | Work breakdown follows frozen stabilization plan         |
| Implementation follows provisioning model | Registration create/reuse remains primary behavior       |
| No scope expansion                        | No Sprint 6 features, no new business features           |
| No architecture redesign                  | Internal service integration preserves architecture      |
| No unauthorized public API expansion      | Endpoint inventory remains governed                      |
| No frontend implementation                | Frontend remains out of this backend plan                |
| No schema change without governance       | Database changes remain prohibited unless later approved |

## 11. Implementation Exit Criteria

Backend implementation may be considered complete only when:

- Registration create/reuse behavior is implemented and tested.
- Duplicate-safe provisioning is validated.
- Transaction and rollback behavior are tested.
- Audit events are persisted and validated.
- Correlation IDs propagate through logs/audit/errors.
- RBAC and tenant/hospital isolation tests pass.
- Lifecycle tests pass for ACTIVE, ON_HOLD, CLOSED, ARCHIVED.
- Error contract tests pass.
- Regression coverage confirms downstream Billing assumptions remain intact.
- No unauthorized endpoint, DTO, schema, permission, or architecture drift exists.
- Implementation report is generated for governance review.

## 12. Planning Recommendation

Approve the backend implementation plan.

Recommend only:

**PFA_BACKEND_IMPLEMENTATION_PLAN_REVIEW_v1.0**

Do not implement backend.

Do not implement frontend.

Do not authorize Sprint 6 Planning.

Implementation Planning is the only outcome.

## 13. Final Decision

🟢 Implementation Plan Approved
