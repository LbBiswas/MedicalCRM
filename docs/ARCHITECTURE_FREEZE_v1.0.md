# Architecture Freeze v1.0

This document freezes the approved backend architecture for the Medical CRM project after Sprint 3B. It records the current approved implementation architecture and governs future sprint changes. It does not modify backend source code, Prisma schema, migrations, API contracts, tests, or business logic.

## Project Status

Completed sprints:

- Sprint 0: Infrastructure
- Sprint 1: Identity and Access Management
- Sprint 2: Masters, Organization, and Doctors
- Sprint 2.1: Engineering Improvements
- Sprint 2.2: Repository Hardening
- Sprint 3A: Patient Registration Foundation
- Sprint 3B: Appointment Scheduling Foundation

The backend is approved for continued sprint development. It is not yet approved for production PHI deployment.

## Approved Architecture

The backend uses a modular Express, TypeScript, Prisma, PostgreSQL architecture with strict separation between presentation, business logic, persistence, validation, security, and documentation.

Approved dependency direction:

```text
Controller
↓
Service
↓
Repository
↓
Prisma
↓
PostgreSQL
```

Controllers must not contain business logic. Services own business rules and workflow orchestration. Repositories own Prisma persistence. DTO mappers own response shaping.

## Frozen Architecture

### Repository Pattern

All database access must go through module repositories. Services may call repositories, but controllers must not call Prisma or repositories directly unless an approved ADR changes this rule.

### Module Layout

The approved current module layout is file-based inside each module directory:

```text
backend/src/modules/<module>/
  <module>.controller.ts
  <module>.mapper.ts
  <module>.policy.ts
  <module>.repository.ts
  <module>.routes.ts
  <module>.service.ts
  <module>.validators.ts
```

Modules may omit files that are not needed for the approved scope. This current implementation layout is frozen as approved. Future work must not replace it with the older idealized AGENTS.md nested module template unless an ADR approves the change.

### Middleware Pipeline

Protected endpoints must preserve the approved middleware order:

```text
Authentication
↓
Session Validation
↓
Hospital Membership
↓
Tenant Validation
↓
RBAC
↓
Permission Validation
↓
Validation
↓
Audit
↓
Controller
```

Current implementation uses:

- `authMiddleware`
- `tenantMiddleware`
- `requirePermission`
- `validateRequest`
- `auditMiddleware`
- Controller handler

Session validation is part of `authMiddleware`. Hospital membership and tenant validation are part of `tenantMiddleware`.

## Frozen Standards

The following standards are frozen:

- Repository Pattern
- SOLID principles
- Clean Architecture
- Prisma only for persistence
- No raw SQL unless explicitly approved
- TypeScript strict mode
- Zod validation for request body, params, query, and headers where applicable
- DTO mapping before API responses
- Audit logging for protected workflows
- Swagger/OpenAPI documentation for endpoints
- Repository ownership of persistence
- Services own business rules
- Controllers remain thin

## Frozen Folder Structure

Approved current backend structure:

```text
backend/
  src/
    config/
    database/
    docs/
    jobs/
    middleware/
    modules/
    routes/
    shared/
    app.ts
    server.ts
  tests/
    integration/
    unit/
    setup-env.ts
  prisma/
    migrations/
    schema.prisma
    seed.ts
  scripts/
  docker/
  package.json
  tsconfig.json
  Dockerfile
  docker-compose.yml
```

Approved repository governance files live at the repository root under `.github/`, `docs/`, `SECURITY.md`, and `CONTRIBUTING.md`.

## Approved Naming Standards

Module naming:

- Folder names use plural domain names where established, such as `patients`, `appointments`, `doctors`, and `departments`.
- Existing approved singular API URL patterns must not be changed without approval.

File naming:

- Repositories: `<module>.repository.ts`
- Services: `<module>.service.ts`
- Controllers: `<module>.controller.ts`
- Validators: `<module>.validators.ts`
- Mappers: `<module>.mapper.ts`
- Policies: `<module>.policy.ts`
- Routes: `<module>.routes.ts`

Test naming:

- Unit tests live under `backend/tests/unit/`.
- Integration and security tests live under `backend/tests/integration/`.
- Sprint-specific test files may include the sprint name when useful.

## Approved Security Standards

The following security standards are frozen:

- JWT access tokens
- Refresh tokens stored hashed
- Refresh token rotation
- Server-side session validation
- Hospital-scoped membership validation
- Tenant isolation through `hospital_id`
- RBAC through roles and permissions
- Permission validation per protected endpoint
- Zod request validation
- Audit logging for protected workflows
- DTO filtering before response
- PHI minimization in appointment summaries
- Soft delete for approved mutable master and patient-facing operational records
- No secrets in source control
- No raw SQL unless explicitly approved

## Architecture Decisions

Approved decisions through Sprint 3B:

- Sprint 0 established Express, TypeScript, Prisma, PostgreSQL, Redis/BullMQ scaffolding, Docker, logging, error handling, Swagger, and testing foundation.
- Sprint 1 implemented hospital-scoped IAM with `user_hospitals` and `user_hospital_roles`.
- Sprint 2 implemented masters, taxes, departments, specializations, staff profiles, doctor profiles, doctor degrees, doctor specializations, doctor availability, and doctor leave.
- Sprint 2.1 added backend engineering quality scripts, Node engine requirements, CI, repository hygiene, and development command documentation.
- Sprint 2.2 added repository governance, Dependabot, pull request and issue templates, CODEOWNERS, SECURITY, CONTRIBUTING, labels, release process, and commit convention documentation.
- Sprint 3A implemented patient registration and patient documents.
- `patient_documents.file_id` remains nullable until File Management. It has no foreign key to a future `files` table.
- Sprint 3B implemented appointments only. Encounters remain deferred.
- Appointment scheduling uses simple same-start-time slot conflict detection.
- Appointment duration overlap, buffers, breaks, holidays, and reminder engine are deferred.
- Current patient and appointment numbering strategy is accepted until platform hardening.
- Patient search optimization is deferred.
- OpenAPI is development-suitable but not yet contract-complete.

## Architecture Freeze Rules

Future sprints must not do any of the following without an approved Architecture Decision Record:

- Change the approved architecture.
- Bypass repositories for persistence.
- Use raw SQL.
- Move business logic into controllers.
- Duplicate middleware responsibilities.
- Change middleware ordering.
- Change module boundaries.
- Change approved API contracts.
- Change approved database schema outside an approved sprint.
- Add new libraries without approval.
- Weaken authentication, session validation, tenant validation, RBAC, validation, or audit logging.

Any conflict with BDD, ISD, ESAD, AGENTS.md, or this freeze document must stop implementation until approved.
