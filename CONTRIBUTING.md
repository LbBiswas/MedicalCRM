# Contributing Guide

This guide defines contribution expectations for the Medical CRM repository. The approved BDD, ISD, and ESAD remain the source of truth for backend architecture, API contracts, database design, and security requirements.

## Project Setup

1. Clone the repository.
2. Install backend dependencies from `/backend`.
3. Configure environment variables using the approved environment template.
4. Generate Prisma Client.
5. Run tests and verification before opening a pull request.

Common backend commands:

```bash
cd backend
npm install
npm run prisma:generate
npm run verify
```

## Coding Standards

- Follow the approved folder structure.
- Use TypeScript strict mode.
- Use Prisma only for persistence.
- Use Zod validation for every request.
- Keep controllers thin.
- Put business rules in services.
- Put persistence in repositories.
- Do not use raw SQL unless explicitly approved.
- Do not commit secrets.
- Do not introduce new libraries unless required and approved.
- Do not change API contracts or database schema without approval.

## Branch Strategy

- `main`: production release branch.
- `develop`: integration branch.
- `feature/*`: approved feature work.
- `bugfix/*`: non-production defect fixes.
- `hotfix/*`: urgent production fixes.
- `release/*`: release stabilization.

## Commit Convention

Use Conventional Commits:

```text
type(scope): summary
```

Examples:

```text
feat(auth): add refresh token rotation
fix(rbac): enforce hospital-scoped role validation
docs(repo): add release process
security(auth): tighten password reset token handling
```

## Pull Request Workflow

1. Create a branch from the correct base branch.
2. Keep the pull request limited to approved scope.
3. Complete the pull request template.
4. Run `npm run verify` in `/backend`.
5. Request review from the appropriate maintainers.
6. Resolve all review comments.
7. Merge only after CI and required approvals pass.

## Review Workflow

Reviewers should verify:

- Scope matches approved architecture and sprint boundaries.
- API contracts are unchanged unless approved.
- Database schema is unchanged unless approved.
- Protected endpoints preserve authentication, session validation, tenant validation, permission validation, and audit logging.
- Tests are adequate for risk and behavior.
- Swagger is updated when endpoints are added or changed.

## Testing Requirements

Backend changes should include the appropriate test coverage:

- Unit tests
- Integration tests
- Authentication tests
- RBAC tests
- Tenant isolation tests
- Validation tests
- Transaction tests when database consistency is affected

## Verification Process

Every contributor must execute the following command before opening a pull request:

```bash
cd backend
npm run verify
```

Pull requests should not be submitted when verification is failing unless the failure is explicitly documented and approved for investigation.
