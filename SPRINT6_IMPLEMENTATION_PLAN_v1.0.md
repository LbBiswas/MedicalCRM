# Sprint 6 Implementation Plan v1.0

## 1. Executive Summary

Sprint 6 objective:

Implement the governed Revenue Cycle Foundation for:

- Payment
- Allocation
- Receipt
- Refund
- Ledger

Sprint 6 governance has completed and the following baselines are frozen:

- `SPRINT6_BUSINESS_ANALYSIS.md`
- `SPRINT6_ARCHITECTURE_FREEZE_v1.0.md`
- `SPRINT6_DATABASE_FREEZE_v1.0.md`
- `SPRINT6_BACKEND_CONTRACT_FREEZE_v1.0.md`
- `SPRINT6_PRISMA_DESIGN_FREEZE_v1.0.md`
- `SPRINT6_MIGRATION_FREEZE_v1.0.md`

Migration Governance status:

🟢 MIGRATION FROZEN

Implementation is governance-authorized, but this document is an execution roadmap only. It does not generate Prisma schema, SQL, migration files, repository code, services, controllers, DTOs, validators, APIs, Swagger, tests, or implementation code.

Implementation philosophy:

- build incrementally
- preserve DDD aggregate ownership
- preserve financial invariants
- preserve hospital isolation
- keep repositories persistence-only
- keep commands transaction-owned
- verify each phase before moving forward
- avoid deferred scope

## 2. Sprint Scope

Sprint 6 implementation includes only:

- Payment
- Allocation
- Receipt
- Refund
- Ledger

Deferred modules remain excluded:

- Insurance Billing
- Payment Gateway
- Online Payments
- Installments
- Credit Notes
- Debit Notes
- Financial Adjustments
- Write-offs
- Reporting
- Analytics
- External Reconciliation
- Cashier Closing

No deferred module may be introduced during Sprint 6 implementation without formal governance approval.

## 3. Implementation Strategy

### DDD-First Implementation

Implementation must preserve bounded ownership for Payment, Allocation, Receipt, Refund, and Ledger. Each module must own its own lifecycle and business rules.

### Aggregate-First Development

Implementation should begin from aggregate boundaries and persistence representation, then proceed upward through repositories, services, validators, controllers, documentation, and tests.

### Repository Isolation

Repositories must remain persistence-only. They must not contain business rules, financial decisions, lifecycle decisions, authorization logic, or orchestration.

### Transaction Ownership

Every financial command must have one transaction owner:

- Create Payment -> Payment Service
- Allocate Payment -> Allocation Service
- Generate Receipt -> Receipt Service
- Reprint Receipt -> Receipt Service
- Process Refund -> Refund Service
- Record Ledger Event -> source-owning financial command service with Ledger collaboration

### Financial Invariants

Implementation must preserve:

- money never disappears
- money never duplicates
- ledger entries are immutable
- original receipts are immutable
- refunds are compensating events
- duplicate retries never duplicate financial effects
- hospital isolation is mandatory
- financial lineage is always traceable

### Hospital Isolation

All write and read paths must preserve hospital scope. Cross-hospital financial relationships are prohibited.

### Incremental Implementation

Each phase must be completed, reviewed, and accepted before moving to the next phase.

### Testability

Each layer must be testable independently and through integration workflows.

### Traceability

Every material financial event must preserve actor, hospital, PFA, source command, source event, and request/correlation context where supported.

## 4. Implementation Phases

### Phase 1: Prisma Schema Design

Objectives:

- translate frozen Prisma Design into concrete schema design
- preserve aggregate ownership
- preserve naming and UUID conventions
- preserve precision-safe money governance
- preserve immutability and relationship rules

Dependencies:

- Prisma Design Freeze
- Migration Freeze

Deliverables:

- reviewed Prisma schema design proposal
- aggregate mapping verification
- relationship governance verification

Acceptance Criteria:

- schema design preserves DDD ownership
- no destructive cascade for immutable financial history
- financial values are precision-safe
- hospital isolation is represented
- no deferred scope introduced

### Phase 2: Migration Design

Objectives:

- design migration artifacts under frozen migration sequencing
- preserve zero data loss and rollback readiness
- prepare preflight and postflight validation approach

Dependencies:

- Phase 1 accepted

Deliverables:

- migration design proposal
- migration dependency checklist
- rollback readiness checklist
- validation checklist

Acceptance Criteria:

- migration design follows identity -> aggregates -> relationships -> constraints -> indexes -> validation
- preflight/postflight validation is defined
- rollback evidence requirements are satisfied
- Sprint 5 compatibility is preserved

### Phase 3: Repository Layer

Objectives:

- implement persistence-only repositories for Sprint 6 aggregates
- support transaction-aware access
- avoid business logic in repositories

Dependencies:

- Phase 2 accepted

Deliverables:

- Payment repository
- Allocation repository
- Receipt repository
- Refund repository
- Ledger repository
- repository tests

Acceptance Criteria:

- repositories are persistence-only
- hospital-scoped queries are supported
- duplicate lookup patterns are supported
- transaction compatibility is verified
- no business decisions are implemented in repositories

### Phase 4: Service Layer

Objectives:

- implement command-owned business orchestration
- preserve transaction ownership
- enforce financial invariants
- coordinate ledger and settlement behavior through approved boundaries

Dependencies:

- Phase 3 accepted

Deliverables:

- Payment service
- Allocation service
- Receipt service
- Refund service
- Ledger service
- service-level tests

Acceptance Criteria:

- each command has exactly one transaction owner
- financial invariants are enforced
- source-module ownership is preserved
- ledger writes remain internal-only
- refund approval governance is preserved

### Phase 5: Validation Layer

Objectives:

- implement validation categories defined by the frozen backend contract
- protect financial integrity, hospital isolation, lifecycle, ownership, references, duplicate protection, retry safety, and concurrency

Dependencies:

- Phase 4 accepted

Deliverables:

- validation implementation
- validation tests
- business rule validation evidence

Acceptance Criteria:

- validation prevents duplicate financial effects
- validation prevents cross-hospital operations
- validation protects immutable records
- validation protects lifecycle transitions
- validation errors are contract-aligned

### Phase 6: Controller Layer

Objectives:

- expose approved backend contract behavior
- preserve request handling boundaries
- avoid business logic in controllers

Dependencies:

- Phase 5 accepted

Deliverables:

- controller implementation
- route integration
- request/response contract wiring
- controller tests

Acceptance Criteria:

- controllers contain no business decisions
- all operations require authenticated and hospital-scoped context
- response philosophy is preserved
- no unauthorized endpoint or scope expansion

### Phase 7: Swagger Documentation

Objectives:

- document approved Sprint 6 backend contracts
- reflect implemented request/response behavior
- document validation and error categories

Dependencies:

- Phase 6 accepted

Deliverables:

- Swagger/OpenAPI documentation updates
- documentation review checklist

Acceptance Criteria:

- documentation matches implemented contract
- no undocumented Sprint 6 public operation
- ledger write behavior remains internal-only
- deferred modules are not documented as active Sprint 6 features

### Phase 8: Testing

Objectives:

- validate unit, integration, contract, regression, concurrency, and financial integrity behavior

Dependencies:

- Phase 7 accepted

Deliverables:

- unit tests
- integration tests
- API contract tests
- financial invariant tests
- hospital isolation tests
- regression tests

Acceptance Criteria:

- payment creation tested
- allocation tested
- receipt generation/reprint tested
- refund tested
- ledger event posting tested
- duplicate retry safety tested
- hospital isolation tested
- immutable receipt and ledger behavior tested
- Sprint 5 regression tested

### Phase 9: QA & Release Readiness

Objectives:

- verify production readiness
- validate migration, backend behavior, auditability, security, and release controls

Dependencies:

- Phase 8 accepted

Deliverables:

- QA report
- release readiness checklist
- known issues register
- rollback readiness evidence
- final governance recommendation

Acceptance Criteria:

- QA passed or accepted findings documented
- release checklist complete
- no critical or major financial defect remains
- no hospital isolation defect remains
- no unauthorized deferred scope exists

## 5. Module Dependency Graph

Conceptual dependency order:

Payment

↓

Allocation

↓

Receipt

↓

Refund

↓

Ledger

Dependency clarification:

- Payment depends on PFA and hospital context.
- Allocation depends on completed Payment and payable Invoice context.
- Receipt depends on completed Payment and governed proof-of-payment context.
- Refund depends on original Payment and may require Allocation/Invoice context for traceability.
- Ledger depends on source financial events from Payment, Allocation, Receipt where governed, Refund, and Invoice lifecycle updates.
- Ledger does not own source decisions.
- Settlement remains a balance interpreter and collaborator, not a persistence or lifecycle owner.

## 6. Deliverables Register

### Database

- Prisma schema design proposal
- migration design proposal
- migration validation checklist
- rollback readiness checklist

### Repositories

- Payment repository
- Allocation repository
- Receipt repository
- Refund repository
- Ledger repository

### Services

- Payment service
- Allocation service
- Receipt service
- Refund service
- Ledger service
- settlement collaboration integration where approved

### Controllers

- Payment controller surface
- Allocation controller surface
- Receipt controller surface
- Refund controller surface
- Ledger read controller surface where approved

### DTOs

- request and response contracts for approved Sprint 6 operations
- no deferred module DTOs

### Validators

- business validation
- financial validation
- ownership validation
- hospital validation
- lifecycle validation
- reference validation
- duplicate protection
- retry/concurrency validation

### Swagger

- approved Sprint 6 public contract documentation
- error documentation
- authentication/authorization documentation

### Testing

- unit tests
- repository tests
- service tests
- controller tests
- integration tests
- contract tests
- regression tests
- concurrency tests
- QA evidence

### Documentation

- implementation report
- QA report
- release readiness report
- known issues register

## 7. Risk Register

| Risk                          | Impact                                                          | Mitigation                                                                     | Owner               |
| ----------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------- |
| Financial consistency failure | Money could duplicate, disappear, or balances could drift.      | Enforce financial invariants in validation, services, transactions, and tests. | Backend Lead        |
| Transaction integrity failure | Partial financial state could be persisted.                     | Use command-owned transaction boundaries and rollback tests.                   | Backend Lead        |
| Duplicate payments            | Retried requests could create duplicate financial effects.      | Implement duplicate protection and retry-safe command behavior.                | Payment Owner       |
| Duplicate allocations         | Available payment value could be consumed twice.                | Validate available amount and duplicate allocation before commit.              | Allocation Owner    |
| Hospital isolation failure    | Cross-hospital financial data exposure.                         | Enforce hospital-scoped validation, queries, tests, and QA.                    | Security Lead       |
| Rollback weakness             | Migration or release rollback may be unsafe.                    | Maintain rollback evidence and release governance controls.                    | Release Manager     |
| Concurrency conflicts         | Simultaneous commands may violate balances.                     | Use optimistic concurrency expectations and transaction-scoped validation.     | Backend Lead        |
| Performance degradation       | Financial searches or ledger history may become slow.           | Add governed indexes and performance tests.                                    | Database Lead       |
| API consistency drift         | Controllers or DTOs could diverge from backend contract freeze. | Require API review before QA.                                                  | API Governance Lead |
| Validation gaps               | Invalid financial commands could pass.                          | Add validation tests for each command category.                                | QA Lead             |
| Ledger misuse                 | Ledger could become public write API or decision owner.         | Keep ledger writes internal-only and source-command governed.                  | Architecture Lead   |
| Deferred scope leakage        | Future modules could enter Sprint 6.                            | Enforce deferred scope register at every phase gate.                           | PMO                 |

## 8. Acceptance Gates

### Gate 1: Schema Review Complete

Required before migration design begins.

Exit criteria:

- schema design reviewed
- aggregate ownership preserved
- money precision verified
- cascade restrictions verified
- hospital isolation verified

### Gate 2: Migration Validation Complete

Required before repository implementation begins.

Exit criteria:

- migration design reviewed
- rollback readiness confirmed
- preflight/postflight validation defined
- Sprint 5 compatibility verified

### Gate 3: Repository Review Complete

Required before service implementation begins.

Exit criteria:

- repositories persistence-only
- transaction compatibility verified
- hospital-scoped access verified
- no business logic in repositories

### Gate 4: Service Review Complete

Required before validation/controller work proceeds.

Exit criteria:

- command ownership preserved
- transaction ownership preserved
- financial invariants enforced
- ledger internal-write governance preserved

### Gate 5: API Review Complete

Required before Swagger and broad testing.

Exit criteria:

- controller contracts reviewed
- request/response behavior aligned
- authorization verified
- no unauthorized endpoints

### Gate 6: Swagger Review Complete

Required before QA.

Exit criteria:

- documentation matches implemented contracts
- errors documented
- authorization documented
- deferred modules excluded

### Gate 7: Testing Complete

Required before QA and release readiness.

Exit criteria:

- unit tests pass
- integration tests pass
- contract tests pass
- regression tests pass
- concurrency/duplicate tests pass
- hospital isolation tests pass

### Gate 8: QA Approved

Required before release.

Exit criteria:

- QA passed or findings accepted
- release readiness complete
- rollback evidence complete
- no critical or major open defect

## 9. Implementation Governance Rules

Mandatory rules:

- Frozen governance documents are mandatory.
- No scope expansion is permitted.
- No deferred module implementation is permitted.
- No financial invariant violation is permitted.
- No aggregate ownership violation is permitted.
- No hospital isolation violation is permitted.
- No implementation outside approved scope is permitted.
- Every phase must complete before the next phase begins.
- Every phase requires review before continuation.
- Repositories must remain persistence-only.
- Services must own business decisions.
- Controllers must not own business logic.
- Ledger writes must remain internal-only.
- Receipts and ledger facts must remain immutable.
- Refund approval separation must be preserved where applicable.
- Every material financial event must remain traceable.

## 10. Recommended Execution Order

1. Prisma Schema
2. Migration
3. Repository
4. Services
5. Validators
6. Controllers
7. Swagger
8. Testing
9. QA
10. Release

Execution must stop at each acceptance gate until review approval is recorded.

## 11. Success Criteria

Sprint 6 implementation is successful when:

- governance compliance is certified
- payment scope is complete
- allocation scope is complete
- receipt scope is complete
- refund scope is complete
- ledger scope is complete
- no unauthorized deferred scope exists
- zero financial inconsistencies are identified
- hospital isolation is maintained
- complete API coverage is achieved
- complete test coverage is achieved for Sprint-owned workflows
- Swagger documentation is complete and accurate
- rollback readiness is documented
- QA is approved
- release readiness is certified

## 12. Final Recommendation

🟢 READY TO START IMPLEMENTATION

Sprint 6 implementation planning is complete.

Implementation may begin only through the recommended phase sequence and must remain governed by the frozen Architecture, Database, Backend Contract, Prisma Design, and Migration baselines.

This document does not generate Prisma schema, SQL, migration files, repository code, services, controllers, DTOs, validators, APIs, Swagger, tests, or implementation code.
