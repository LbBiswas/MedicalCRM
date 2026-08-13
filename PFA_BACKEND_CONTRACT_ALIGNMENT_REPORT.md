# PFA Backend Contract Alignment Report

## 1. Executive Summary

This read-only Backend Contract Alignment verifies that the PFA Stabilization backend contract is fully aligned with:

- Frozen Provisioning Model
- Frozen Planning Baseline
- Planning Freeze
- Backend Contract Review findings

Backend Contract Review completed with contract notes. This alignment resolves those notes at governance level and prepares the contract for freeze.

Alignment conclusion:

**Backend Contract Fully Aligned**

No implementation, API generation, endpoint generation, DTO creation, controller creation, service creation, database change, Prisma change, migration, backend source change, or frontend source change is authorized by this report.

Next recommended governance activity:

**PFA_BACKEND_CONTRACT_FREEZE_v1.0**

## 2. Backend Contract Alignment Matrix

| Contract Element                               | Alignment Decision                                                                                                       | Status        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------- |
| Registration integration                       | Registration invokes PFA provisioning through an internal backend service contract, not a new public endpoint by default | Fully aligned |
| Internal service vs public endpoint boundaries | Registration integration is internal; manual remediation may use governed PFA endpoint contracts only after freeze       | Fully aligned |
| Create-or-reuse behavior                       | Create ACTIVE PFA if none exists; reuse eligible ACTIVE PFA if present                                                   | Fully aligned |
| Duplicate-safe provisioning                    | Must enforce one non-deleted PFA per patient per hospital and handle duplicate races safely                              | Fully aligned |
| Transaction boundaries                         | Registration financial completion requires successful PFA create/reuse inside governed transactional boundary            | Fully aligned |
| Rollback expectations                          | Failed provisioning prevents financial completion; inconsistent partial financial readiness is prohibited                | Fully aligned |
| Audit persistence                              | Provisioned, reused, failed, and manual remediation events require audit persistence                                     | Fully aligned |
| Correlation IDs                                | Required across registration, provisioning, logging, errors, and audit                                                   | Fully aligned |
| Validation rules                               | Patient, hospital, tenant, duplicate, status, and actor validations are mandatory                                        | Fully aligned |
| Business rules                                 | Frozen provisioning model and one-PFA-per-patient-per-hospital rule are mandatory                                        | Fully aligned |
| Lifecycle handling                             | ACTIVE, ON_HOLD, CLOSED, ARCHIVED behaviors must match frozen lifecycle                                                  | Fully aligned |
| RBAC                                           | Manual remediation and lifecycle actions require backend permission enforcement                                          | Fully aligned |
| Tenant isolation                               | Backend-enforced tenant isolation is mandatory                                                                           | Fully aligned |
| Hospital scoping                               | Backend-enforced hospital scoping is mandatory                                                                           | Fully aligned |
| Logging                                        | Structured logging required for success, reuse, failure, remediation, and diagnostics                                    | Fully aligned |
| Error contracts                                | Standard envelope and explicit business errors required                                                                  | Fully aligned |
| Exception workflows                            | Manual provisioning remains exception-only                                                                               | Fully aligned |

No contract element is partially aligned or misaligned.

## 3. API Contract Alignment

This alignment does not generate endpoints.

| API Contract Area                   | Aligned Rule                                                                                                                                                                          | Status        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Endpoint responsibilities           | Public API scope remains limited to governed PFA operations; registration/PFA coupling uses internal service contract unless later freeze explicitly approves otherwise               | Fully aligned |
| Internal service boundaries         | Registration integrates with PFA provisioning through backend service boundary                                                                                                        | Fully aligned |
| Request validation expectations     | Validate patient, hospital, tenant, actor, status, duplicate rule, and remediation reason where applicable                                                                            | Fully aligned |
| Standard response envelope          | Use existing HMS response envelope conventions for any public API response                                                                                                            | Fully aligned |
| HTTP status strategy                | 200/201 for successful create/reuse where applicable; 400 validation; 401 unauthorized; 403 forbidden; 404 missing patient/PFA; 409 conflict/duplicate/lifecycle; 500 unexpected only | Fully aligned |
| Business error contract             | Missing patient, duplicate conflict, inactive PFA, cross-hospital access, unauthorized remediation, and provisioning failure must have explicit business errors                       | Fully aligned |
| Idempotency strategy                | Duplicate-safe create/reuse is mandatory; repeated registration provisioning must reuse eligible existing ACTIVE PFA rather than create a duplicate                                   | Fully aligned |
| Optimistic concurrency expectations | Required for lifecycle/status and manual remediation updates where mutable PFA state is changed                                                                                       | Fully aligned |

Contract boundary decision:

- No new public API is approved during alignment.
- Backend Contract Freeze may freeze exact API/service contracts.
- Implementation remains prohibited until later governance.

## 4. Data Contract Alignment

| Data Contract Item               | Aligned Rule                                                                                                                                       | Status        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Eligible existing PFA definition | A non-deleted hospital-scoped PFA for the same patient with status ACTIVE                                                                          | Fully aligned |
| ACTIVE reuse rules               | ACTIVE eligible PFA must be reused during registration provisioning                                                                                | Fully aligned |
| ON_HOLD behavior                 | ON_HOLD PFA is not eligible for automatic registration reuse for new financial readiness without governed lifecycle action                         | Fully aligned |
| CLOSED behavior                  | CLOSED PFA is not eligible for automatic reuse; requires governed remediation/lifecycle decision                                                   | Fully aligned |
| ARCHIVED behavior                | ARCHIVED PFA is historical and not eligible for automatic financial workflow reuse                                                                 | Fully aligned |
| Soft-delete handling             | Soft-deleted PFA is excluded from eligible reuse; duplicate checks must still prevent unsafe financial history conflict according to backend rules | Fully aligned |
| Duplicate-safe rules             | Exactly one non-deleted PFA per patient per hospital                                                                                               | Fully aligned |
| Downstream dependency protection | Charge Sheet, Invoice, Payment, Receipt, Refund, Adjustment, Collections, Insurance, Corporate Billing, and Reporting may not bypass PFA           | Fully aligned |

## 5. Security Alignment

| Security Area                  | Aligned Rule                                                              | Status        |
| ------------------------------ | ------------------------------------------------------------------------- | ------------- |
| RBAC mapping                   | Backend enforces permissions for manual remediation and lifecycle actions | Fully aligned |
| Manual remediation permissions | Billing/Finance/governed administrative roles only                        | Fully aligned |
| Lifecycle permissions          | Billing/Finance ownership required for lifecycle actions                  | Fully aligned |
| Tenant isolation               | Mandatory server-side enforcement                                         | Fully aligned |
| Hospital isolation             | Mandatory hospital-scoped queries and mutations                           | Fully aligned |
| Clinical department exclusion  | Clinical departments cannot provision or remediate PFA                    | Fully aligned |
| Audit integrity                | Audit events are mandatory and must not be bypassed                       | Fully aligned |

Permission alignment decision:

Exact permission names are to be frozen in Backend Contract Freeze. No permission creation or implementation is authorized here.

## 6. Observability Alignment

| Observability Area       | Aligned Rule                                                                                           | Status        |
| ------------------------ | ------------------------------------------------------------------------------------------------------ | ------------- |
| Structured logging       | Required for provisioning create, reuse, failure, remediation, and lifecycle operations                | Fully aligned |
| Audit events             | Required for provisioned, reused, failed, and manual remediation outcomes                              | Fully aligned |
| Correlation IDs          | Required in audit, logs, diagnostics, and error response metadata where supported                      | Fully aligned |
| Monitoring expectations  | Provisioning success/failure counts and remediation actions must be observable                         | Fully aligned |
| Failure diagnostics      | Must distinguish duplicate, tenant, hospital, patient, lifecycle, validation, and persistence failures | Fully aligned |
| Operational traceability | Support teams must be able to trace registration to PFA outcome                                        | Fully aligned |

## 7. QA Alignment

| QA Scenario              | Expected Contract Outcome                                                                     | Status        |
| ------------------------ | --------------------------------------------------------------------------------------------- | ------------- |
| Duplicate attempt        | Reuse eligible ACTIVE PFA or return governed conflict without duplicate creation              | Fully aligned |
| Provisioning failure     | Registration cannot become financially complete; failure is audited and traceable             | Fully aligned |
| Unauthorized remediation | 403 forbidden and no state change                                                             | Fully aligned |
| Cross-hospital access    | 403/404 according to existing tenant/hospital isolation convention; no cross-hospital leakage | Fully aligned |
| Missing patient          | 404 not found or validation/business error according to frozen response contract              | Fully aligned |
| ON_HOLD                  | Not eligible for automatic financial readiness reuse; lifecycle/business error expected       | Fully aligned |
| CLOSED                   | Not eligible for automatic reuse; lifecycle/business error expected                           | Fully aligned |
| ARCHIVED                 | Historical only; not eligible for automatic financial workflow reuse                          | Fully aligned |

QA alignment supports positive, negative, RBAC, migration, lifecycle, multi-hospital, duplicate-prevention, and regression testing.

## 8. Contract Note Validation

| Review Finding                   | Alignment Resolution                                                                                                        | Status                      |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| API surface boundaries           | Registration/PFA coupling uses internal service boundary by default; public API scope awaits freeze                         | Resolved by alignment       |
| Response envelope                | Existing HMS envelope conventions must be used for public API responses                                                     | Resolved by alignment       |
| HTTP status usage                | Status strategy aligned: 200/201, 400, 401, 403, 404, 409, 500 unexpected only                                              | Resolved by alignment       |
| Business error codes             | Required for missing patient, duplicate, inactive lifecycle, cross-hospital, unauthorized remediation, provisioning failure | Resolved by alignment       |
| Idempotency mechanism            | Duplicate-safe create/reuse is mandatory; eligible ACTIVE PFA reused                                                        | Resolved by alignment       |
| Eligible existing PFA definition | Non-deleted same-patient same-hospital ACTIVE PFA                                                                           | Resolved by alignment       |
| Permission mapping               | Exact permission names to be frozen in Backend Contract Freeze; actor classes aligned                                       | Accepted as governance note |
| Audit persistence behavior       | Provisioned/reused/failed/remediation events require persistence and correlation ID                                         | Resolved by alignment       |

No contract finding requires reopening.

## 9. Governance Compliance Review

| Governance Baseline             | Compliance Result             |
| ------------------------------- | ----------------------------- |
| Frozen Provisioning Model       | Compliant                     |
| Frozen Planning Baseline        | Compliant                     |
| Planning Freeze                 | Compliant                     |
| Backend Contract Review         | Findings resolved or accepted |
| No new business feature         | Compliant                     |
| No API scope expansion          | Compliant                     |
| No architecture redesign        | Compliant                     |
| No implementation authorization | Preserved                     |
| No frontend authorization       | Preserved                     |

Backend Contract Alignment is governance compliant.

## 10. Outstanding Alignment Findings

| Finding ID       | Finding                                                                             |       Severity | Blocks Alignment |
| ---------------- | ----------------------------------------------------------------------------------- | -------------: | ---------------- |
| PFA-BE-ALIGN-001 | Exact permission names must be frozen in Backend Contract Freeze                    | Administrative | No               |
| PFA-BE-ALIGN-002 | Exact public endpoint inventory must be frozen during Backend Contract Freeze       | Administrative | No               |
| PFA-BE-ALIGN-003 | Existing response envelope convention must be referenced in Backend Contract Freeze | Administrative | No               |

No blocking alignment findings remain.

## 11. Alignment Recommendation

Approve backend contract alignment.

Recommend only:

**PFA_BACKEND_CONTRACT_FREEZE_v1.0**

Do not authorize backend implementation.

Do not authorize frontend implementation.

Do not generate APIs.

Backend Contract Alignment is the only outcome.

## 12. Final Decision

🟢 Backend Contract Fully Aligned
