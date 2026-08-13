# Sprint 5 PFA Stabilization Mid-Implementation Enterprise Audit

## 1. Executive Summary

This read-only audit reviewed the Patient Financial Account (PFA) Stabilization implementation completed through Batch 5:

- Batch 1: Validation Layer
- Batch 2: Repository Layer
- Batch 3: Provisioning Service
- Batch 4: Transaction Layer
- Batch 5: Patient Registration Integration

The implementation is directionally strong and follows the approved layered architecture. Validation, repository abstraction, provisioning orchestration, transaction-aware repository execution, and patient registration integration are present and mostly cleanly separated.

The implementation is approved to proceed to Batch 6 with required non-blocking fixes and hardening recommendations. No critical blocker was found that prevents audit/logging implementation from starting.

The most important risks before production are:

- PFA duplicate protection relies on both application lookup and the existing database unique constraint on `(hospitalId, patientId)`. This is concurrency-safe, but stricter than the frozen “ACTIVE non-deleted” wording and may block future replacement PFA creation after soft delete.
- `provisionForPatientInTransaction` intentionally skips re-querying the patient outside the transaction, which fixes registration visibility, but makes caller correctness a mandatory contract.
- PFA validation has a detailed mapper, but `validatePatientFinancialAccountRequest` throws a generic business error and discards field-level details.
- Patient registration duplicate checks and patient ID generation occur outside the registration transaction, leaving legacy concurrency risk around patient creation.
- Batch 6 must add durable audit/logging for PFA provisioned, reused, and failed outcomes; current Batch 1-5 work is audit-ready but not audit-complete.

## 2. Architecture Score (/10)

**8 / 10**

The design preserves the intended flow:

Validation Layer  
Provisioning Service  
Transaction Orchestrator  
Repository  
Prisma

Strengths:

- PFA provisioning logic is centralized in `PatientFinancialAccountsService`.
- Registration does not directly access PFA repositories or Prisma.
- Repository factory and transaction runner provide dependency injection and testability.
- Transaction orchestration is isolated in `patient-financial-accounts.transaction.ts`.

Concerns:

- `PatientFinancialAccountsService.create` retains a separate create path that does not reuse the full `provisionWithRepository` flow.
- Transaction-scoped patient validation is now caller-dependent.
- Patient registration service now depends directly on the billing PFA service, which is acceptable for the frozen integration but increases cross-module coupling.

## 3. Code Quality Score (/10)

**7.5 / 10**

Code quality is solid and readable. The implementation uses focused helpers and clear repository methods.

Concerns:

- `findReusableActiveByPatientId` and `findDuplicateActiveByPatientId` currently call the same `findActiveByPatientId` implementation. This is simple but semantically duplicative.
- `validatePatientFinancialAccountRequest` discards mapped Zod error details.
- `provisionForPatientInTransaction` has no guard to prove the provided transaction client belongs to the transaction that created the patient.
- Registration duplicate checks and last patient ID lookup remain outside the registration transaction.

## 4. Security Score (/10)

**7 / 10**

Security posture is acceptable for Batch 1-5 and can proceed to Batch 6.

Strengths:

- Hospital scoping is consistently applied to PFA repository reads.
- Actor context is required for create/provision/status/delete flows.
- Public PFA routes continue to use auth, tenant middleware, RBAC, and request validation.
- Registration integration does not expose a new public API.

Concerns:

- Tenant context helper exists but is not currently enforced in service calls.
- Registration provisioning passes only `actorUserId` and `hospitalId`; no tenant/correlation metadata is passed into PFA provisioning.
- Audit/logging of PFA provisioning/reuse/failure is not yet implemented, which is expected before Batch 6 but must be completed before production readiness.

## 5. Performance Score (/10)

**8 / 10**

Performance is acceptable for current scope.

Strengths:

- Repository search uses paginated queries and count together.
- PFA provisioning avoids creating a new record when a reusable ACTIVE PFA exists.
- Transaction operations are short and focused.
- No N+1 query pattern was found in the PFA provisioning path.

Concerns:

- Provisioning performs reusable lookup, duplicate lookup, number generation, and create inside the transaction. Since reusable and duplicate lookup currently use the same filter, this creates one avoidable duplicate query when no reusable account exists.
- Registration performs patient duplicate checks, document conflict checks, and last patient ID lookup before the transaction. This keeps transaction duration short but leaves legacy race exposure.

## 6. Test Coverage Score (/10)

**7.5 / 10**

Focused unit coverage is good for Batch 1-5.

Covered:

- PFA request validation and lifecycle validation
- Repository create/search/lookup/update/transaction-client compatibility
- Provision new PFA
- Reuse existing ACTIVE PFA
- Duplicate protection
- Transaction rollback on repository and validation failures
- Registration + PFA provisioning integration
- Provisioning failure propagation
- Response contract preservation

Missing enterprise tests:

- Real database integration test for concurrent registration attempts for the same patient/PFA.
- Test for Prisma unique constraint conflict mapping during PFA creation.
- Test for soft-deleted PFA behavior against the actual `@@unique([hospitalId, patientId])` schema.
- Test proving audit is not recorded when transaction fails and is recorded after commit with PFA outcome during Batch 6.
- Multi-hospital isolation test for registration-triggered provisioning.
- Tenant context propagation test.
- Correlation/request ID propagation test.
- Regression test for manual patient registration from the actual API route after PFA provisioning.

## 7. Production Readiness Score (/10)

**7 / 10**

The implementation is not yet production-complete because Batch 6 audit/logging, Batch 7 RBAC, Batch 8 testing, and Batch 9 Swagger remain pending. It is ready to proceed to Batch 6.

## 8. Strengths

- Clean separation between registration ownership and PFA ownership.
- No new public API was introduced by registration integration.
- Registration and PFA provisioning now execute under one transaction runner.
- PFA persistence supports transaction-aware repository construction.
- PFA number generation receives the transaction client when repository is transaction-scoped.
- The recent registration 404 defect was correctly fixed by avoiding a non-transactional patient re-query inside `provisionForPatientInTransaction`.
- Existing PFA public routes retain middleware, RBAC, and request validation.

## 9. Weaknesses

- PFA provisioning has no database-level partial unique rule for ACTIVE non-deleted only; instead, current schema enforces one PFA per patient per hospital forever.
- PFA transaction-scoped provisioning trusts the caller instead of independently validating the patient in the same transaction.
- Field-level validation mapping is not wired into the service-level request validation helper.
- Tenant context validation is available but unused in service flows.
- Registration patient ID generation is still based on last-record lookup outside the transaction.
- Batch 6 audit/logging is required before production certification.

## 10. Technical Debt

| Debt Item                                                                               | Classification          | Severity | Blocks Batch 6                    |
| --------------------------------------------------------------------------------------- | ----------------------- | -------: | --------------------------------- |
| Duplicate/reuse repository methods share the same underlying query                      | Sprint-owned            |      Low | No                                |
| Service-level PFA validation helper discards field details                              | Sprint-owned            |   Medium | No                                |
| Transaction-scoped provisioning relies on caller to supply a just-created/valid patient | Sprint-owned            |   Medium | No                                |
| Tenant context helper not enforced by PFA service                                       | Sprint-owned / Security |   Medium | No                                |
| Legacy patient registration duplicate and patient ID checks happen outside transaction  | Legacy-adjacent         |   Medium | No                                |
| No PFA provisioning audit outcome persistence yet                                       | Planned Batch 6         |     High | No, provided Batch 6 addresses it |

## 11. Critical Findings

No critical findings were identified.

## 12. High Priority Findings

### H1: Schema uniqueness is stronger than frozen duplicate language

Evidence:

- `backend/prisma/schema.prisma` defines `@@unique([hospitalId, patientId])` on `PatientFinancialAccount`.
- Frozen governance describes duplicate-safe provisioning as one ACTIVE non-deleted PFA per patient per hospital.
- Repository duplicate lookup filters `status: ACTIVE` and `deletedAt: null`.

Impact:

The database guarantees no duplicate PFA for a patient/hospital under concurrency, which is good. However, it also prevents a new PFA after a soft-deleted historical PFA for the same patient/hospital. If governance expects replacement after soft delete, implementation will fail at persistence.

Recommendation:

Before production freeze, governance should explicitly confirm whether the intended invariant is “one PFA ever per patient/hospital” or “one ACTIVE non-deleted PFA per patient/hospital.” Do not change schema during Batch 6.

### H2: Batch 6 must implement PFA outcome audit/logging

Evidence:

- Contract freeze requires audit persistence for provisioned, reused, failed, and manual remediation events.
- Current Batch 1-5 registration flow records `patients.create` after commit, but PFA-specific provision/reuse/failure audit is not present yet.

Impact:

Production certification cannot be granted until audit/logging records PFA outcomes and failures with useful diagnostics.

Recommendation:

Batch 6 should implement structured audit/logging without changing API contracts.

## 13. Medium Priority Findings

### M1: Transaction-scoped provisioning skips patient lookup by design

Evidence:

- `provisionForPatientInTransaction` validates hospital and actor context, then calls `provisionWithRepository` directly.
- This fixes uncommitted patient visibility during registration.

Impact:

Correct for registration transaction integration, but unsafe if future callers use it with an arbitrary `patientId` not created or validated inside the same transaction.

Recommendation:

Document `provisionForPatientInTransaction` as an internal-only method requiring a transaction-validated patient. Add a focused test or internal comment in a future implementation batch if governance permits.

### M2: Validation detail mapping is not used by service helper

Evidence:

- `mapPatientFinancialAccountValidationError` returns field-level details.
- `validatePatientFinancialAccountRequest` throws only `BusinessRuleError("Invalid patient financial account request")`.

Impact:

Known validation failures may not return operator/API-friendly field-level detail if this helper is used outside route middleware.

Recommendation:

Wire detail preservation into the existing backend error convention during a governed validation hardening batch if still in scope.

### M3: Tenant context validation exists but is not enforced in PFA service flows

Evidence:

- `assertPatientFinancialAccountTenantContext` exists.
- `PatientFinancialAccountsController.serviceContext` passes only `actorUserId` and `hospitalId`.
- Registration integration also passes only `actorUserId` and `hospitalId`.

Impact:

Hospital scoping is enforced, but tenant-level contract readiness depends on middleware/context guarantees outside this service.

Recommendation:

Batch 6/7 should confirm tenant metadata propagation and include tenant/correlation IDs in audit/logging where available.

### M4: Registration duplicate checks remain outside the transaction

Evidence:

- `PatientsService.register` performs duplicate/document conflict/last patient ID lookups before `transactionRunner`.

Impact:

Concurrent registration attempts can still race until database constraints or transaction-level checks catch them. This is legacy-adjacent and outside the PFA-only batch scope, but it affects registration stability.

Recommendation:

Add concurrency regression tests in Batch 8. Avoid expanding Batch 6 scope.

## 14. Low Priority Findings

### L1: Duplicate and reusable lookup methods duplicate semantics

Evidence:

- `findDuplicateActiveByPatientId` and `findReusableActiveByPatientId` both call `findActiveByPatientId`.

Impact:

Not functionally wrong, but the naming suggests two distinct concepts that currently resolve identically.

Recommendation:

Keep as-is for readability against governance terms, or consolidate only if a later refactor is authorized.

### L2: `create` path does not reuse provisioning helper

Evidence:

- `PatientFinancialAccountsService.create` manually checks existing `findByPatientId`, generates number, and creates.
- `provisionForPatient` uses `provisionWithRepository`.

Impact:

Small duplication and possible behavior drift between public create and internal provisioning.

Recommendation:

Future hardening can align these paths without changing external contract.

## 15. Recommended Improvements

1. Batch 6 should add audit/logging for PFA provisioned, reused, failed, and registration-integrated outcomes.
2. Batch 6 should include correlation/request ID and hospital/tenant context where available.
3. Batch 7 should verify exact RBAC behavior for manual PFA lifecycle/remediation APIs.
4. Batch 8 should add database-backed concurrency and rollback tests.
5. Batch 8 should include multi-hospital and tenant isolation regression tests.
6. Governance should clarify the schema invariant for PFA uniqueness before production freeze.
7. Preserve the current API, DTO, Prisma, and route contracts unless a formal change request is raised.

## 16. Batch 6 Readiness

Batch 6 is ready to begin.

Readiness rationale:

- Validation layer is present.
- Repository layer supports transaction-aware persistence.
- Provisioning service centralizes create-or-reuse orchestration.
- Transaction layer is focused and testable.
- Registration integration is atomic and no longer performs the non-transactional patient lookup that caused the manual 404 defect.
- Remaining high-priority items are either planned for Batch 6 or require governance clarification before production, not before audit/logging implementation.

Batch 6 constraints:

- Do not change APIs, DTOs, Prisma schema, routes, or permissions.
- Implement only audit/logging behavior.
- Preserve transaction boundaries.
- Avoid adding business rules inside audit/logging.

## 17. Final Decision

**🟡 Approved with Required Fixes**

Recommended next activity only:

**SPRINT5_BATCH6_AUDIT_LOGGING_IMPLEMENTATION_v1.0**

No source implementation was performed during this audit.
