# PFA Backend Contract Review Report

## 1. Executive Summary

This read-only Backend Contract Review evaluates the proposed backend contract required to implement the frozen Patient Financial Account (PFA) Stabilization Plan.

Reviewed baseline:

- PFA Provisioning Model Freeze v1.0
- PFA Stabilization Plan v1.0
- PFA Stabilization Plan Freeze Report

The proposed backend contract is sufficiently defined for alignment governance. It covers registration integration, synchronous create-or-reuse provisioning, duplicate-safe behavior, transaction expectations, audit events, correlation IDs, lifecycle handling, RBAC, tenant and hospital scoping, observability, exception workflows, QA support, and implementation gating.

Review decision:

**Ready With Contract Notes**

The contract is ready to proceed to Backend Contract Alignment, with non-blocking contract notes that must be resolved or explicitly accepted before Backend Contract Freeze.

No implementation, API generation, controller generation, service generation, database change, Prisma change, migration, frontend change, or backend source modification is authorized by this review.

## 2. Backend Contract Review

| Contract Area                | Review Result             | Notes                                                                  |
| ---------------------------- | ------------------------- | ---------------------------------------------------------------------- |
| Registration integration     | Defined                   | Registration is the primary provisioning trigger                       |
| PFA create-or-reuse contract | Defined                   | Must create ACTIVE PFA or reuse eligible existing PFA                  |
| Provisioning workflow        | Defined                   | Synchronous create/reuse/failure flow is required                      |
| Transaction boundaries       | Defined at planning level | Requires alignment detail before freeze                                |
| Audit contract               | Defined                   | Required events and fields are frozen                                  |
| Correlation ID propagation   | Defined                   | Must trace registration to provisioning result                         |
| Validation rules             | Defined                   | Patient, hospital, duplicate, lifecycle, and actor validation required |
| Business rule enforcement    | Defined                   | One non-deleted PFA per patient per hospital                           |
| Lifecycle handling           | Defined                   | ACTIVE, ON_HOLD, CLOSED, ARCHIVED behavior required                    |
| RBAC integration             | Defined                   | Manual remediation and lifecycle actions require authorization         |
| Tenant validation            | Defined                   | Tenant isolation required                                              |
| Hospital scoping             | Defined                   | Hospital-scoped PFA required                                           |
| Error contract               | Defined at planning level | Requires alignment detail for exact codes/messages                     |
| Logging expectations         | Defined                   | Structured logs and operational diagnostics required                   |
| Exception workflows          | Defined                   | Manual provisioning is exception-only                                  |

Every planned backend behavior has a contract direction. Exact API surface, DTO mappings, error codes, and transaction mechanics require Backend Contract Alignment before freeze.

## 3. API Contract Review

This review does not generate endpoints.

The planned API layer must clearly define:

| API Contract Element       | Review Result                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| Endpoint responsibility    | Present at planning level                                                                     |
| Request validation         | Present at planning level                                                                     |
| Response structure         | Requires alignment detail                                                                     |
| HTTP status usage          | Requires alignment detail                                                                     |
| Business error handling    | Present at planning level; exact contract pending alignment                                   |
| Authorization expectations | Present                                                                                       |
| Idempotency expectations   | Required for duplicate-safe provisioning; exact mechanism pending alignment                   |
| Optimistic concurrency     | Required where lifecycle/manual remediation uses mutable state; exact usage pending alignment |

API contract notes:

- Registration integration may be implemented through an internal service contract rather than a new public endpoint.
- Manual remediation may reuse an existing PFA create/status contract or require explicit contract formalization.
- No API may bypass frozen duplicate prevention, audit, tenant isolation, or hospital scoping rules.
- No endpoint may introduce new Billing business features outside PFA stabilization.

## 4. Transaction Review

| Transaction Expectation                | Review Result |
| -------------------------------------- | ------------- |
| Atomic provisioning                    | Required      |
| Rollback behavior                      | Required      |
| Duplicate-safe execution               | Required      |
| Consistency guarantees                 | Required      |
| Failure propagation                    | Required      |
| Registration financial completion gate | Required      |

Transaction boundaries are sufficiently identified for review, but alignment must define:

- whether patient registration and PFA provisioning share one database transaction,
- how existing eligible PFA reuse is handled,
- how duplicate race conditions are resolved,
- what failure state is returned to registration,
- how audit failure evidence is recorded without creating inconsistent financial readiness.

## 5. Security Review

| Security Area                    | Review Result                          |
| -------------------------------- | -------------------------------------- |
| RBAC                             | Required and contractually represented |
| Tenant isolation                 | Required                               |
| Hospital isolation               | Required                               |
| Audit integrity                  | Required                               |
| Correlation IDs                  | Required                               |
| Exception authorization          | Required                               |
| Manual remediation authorization | Required                               |
| Clinical department exclusion    | Required                               |

No missing security domain is identified.

Security contract notes:

- Backend Contract Alignment must identify exact permissions used for manual remediation and lifecycle actions.
- Tenant and hospital scoping must be enforced server-side even when UI hides actions.
- Clinical department users must not receive PFA provisioning permissions through stabilization scope.

## 6. Data Contract Review

| Data Contract Area               | Review Result                                          |
| -------------------------------- | ------------------------------------------------------ |
| Duplicate prevention             | Required: one non-deleted PFA per patient per hospital |
| Lifecycle transitions            | Required: ACTIVE, ON_HOLD, CLOSED, ARCHIVED            |
| ACTIVE behavior                  | Required for normal financial workflows                |
| ON_HOLD behavior                 | Requires restricted financial workflow handling        |
| CLOSED behavior                  | Requires no new financial activity where prohibited    |
| ARCHIVED behavior                | Requires retained historical visibility                |
| Create-or-reuse rules            | Required                                               |
| Downstream dependency protection | Required                                               |

Data contract notes:

- Alignment must define what qualifies as an "eligible existing PFA" for reuse.
- Alignment must clarify whether CLOSED or ARCHIVED PFAs can ever be reused or require manual governance.
- Alignment must confirm whether soft-deleted PFAs are excluded from duplicate-safe reuse.

## 7. Observability Review

| Observability Area      | Review Result |
| ----------------------- | ------------- |
| Structured logging      | Required      |
| Audit events            | Required      |
| Monitoring hooks        | Required      |
| Correlation IDs         | Required      |
| Operational diagnostics | Required      |
| Failure traceability    | Required      |

Observability contract notes:

- Provisioning success, reuse, failure, and manual remediation must be separately observable.
- Logs must include correlation ID without exposing unnecessary PHI.
- Operational diagnostics must distinguish duplicate, tenant, hospital, registration, validation, and backend persistence failures.

## 8. QA Contract Review

The backend contract supports:

| QA Area                      | Supported |
| ---------------------------- | --------- |
| Positive testing             | Yes       |
| Negative testing             | Yes       |
| RBAC testing                 | Yes       |
| Migration testing            | Yes       |
| Lifecycle testing            | Yes       |
| Multi-hospital testing       | Yes       |
| Regression testing           | Yes       |
| Duplicate prevention testing | Yes       |
| Provisioning failure testing | Yes       |

QA contract notes:

- Backend Contract Alignment must define exact expected responses for duplicate attempt, ON_HOLD, CLOSED, missing patient, cross-hospital access, unauthorized remediation, and provisioning failure.
- QA data must include Active Patient, Active PFA, Posted Charge Sheet, Payable Invoice, Completed Payment, Issued Receipt, Patient without PFA, ON_HOLD PFA, CLOSED PFA, duplicate attempt, and multi-hospital patient.

## 9. Governance Compliance Review

| Governance Baseline                      | Review Result |
| ---------------------------------------- | ------------- |
| Frozen Provisioning Model                | Compliant     |
| Frozen Planning Baseline                 | Compliant     |
| Planning Freeze                          | Compliant     |
| Implementation gating                    | Preserved     |
| No new business features                 | Compliant     |
| No architecture changes                  | Compliant     |
| No backend implementation authorization  | Preserved     |
| No frontend implementation authorization | Preserved     |
| No API generation                        | Preserved     |

The backend contract remains aligned with governance. No reviewed contract element introduces new business features or architecture changes.

## 10. Outstanding Contract Findings

| Finding ID          | Finding                                                                                                 | Severity | Blocks Contract Review |
| ------------------- | ------------------------------------------------------------------------------------------------------- | -------: | ---------------------- |
| PFA-BE-CONTRACT-001 | Exact API surface must be aligned: internal registration service contract vs public endpoint boundaries |   Medium | No                     |
| PFA-BE-CONTRACT-002 | Exact response envelope, HTTP status usage, and business error codes require alignment                  |   Medium | No                     |
| PFA-BE-CONTRACT-003 | Exact idempotency and duplicate race handling mechanism requires alignment                              |   Medium | No                     |
| PFA-BE-CONTRACT-004 | Exact definition of eligible existing PFA for reuse requires alignment                                  |   Medium | No                     |
| PFA-BE-CONTRACT-005 | Exact permissions for manual remediation and lifecycle actions require alignment                        |   Medium | No                     |
| PFA-BE-CONTRACT-006 | Exact audit persistence behavior on provisioning failure requires alignment                             |   Medium | No                     |

All findings are contract alignment notes. None require contract review rejection.

## 11. Review Recommendation

Approve the backend contract review with contract notes.

Recommend only:

**PFA_BACKEND_CONTRACT_ALIGNMENT_v1.0**

Do not authorize backend implementation.

Do not authorize frontend implementation.

Do not generate APIs.

Backend Contract Review is the only outcome.

## 12. Final Decision

🟡 Ready With Contract Notes
