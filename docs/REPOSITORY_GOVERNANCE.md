# Repository Governance

This document defines repository governance for the Medical CRM backend and frontend repository. It extends the approved BDD, ISD, and ESAD by documenting GitHub operating practices only. It does not change API contracts, database schema, security architecture, or implementation architecture.

## Branch Strategy

### main

- Protected production branch.
- Contains only release-approved code.
- Direct pushes are not allowed.
- Every merge must pass required CI and review gates.

### develop

- Protected integration branch for approved sprint work.
- Feature, bugfix, and documentation branches merge into `develop` first.
- Sprint acceptance should happen from `develop` before release promotion.

### feature/*

- Used for approved feature sprint implementation.
- Branch names should describe the approved scope, for example `feature/sprint-3-patient-foundation`.
- Must not include out-of-scope modules or unapproved architecture changes.

### bugfix/*

- Used for non-production defect fixes.
- Merges into `develop` after review and CI.

### hotfix/*

- Used for urgent production fixes.
- Created from `main`.
- Merges back into both `main` and `develop` after release.

### release/*

- Used to stabilize a planned release.
- Created from `develop`.
- Only release stabilization, documentation, and approved fixes are allowed.
- Merges into `main` when release approval is complete.

## Branch Protection Rules

Branch protection must be configured in GitHub repository settings. These rules cannot be fully enforced through repository files alone.

Recommended protection for `main`:

- Require pull requests before merging.
- Require at least two approvals.
- Require review from CODEOWNERS.
- Require status checks to pass.
- Require the backend CI workflow.
- Require conversation resolution before merge.
- Require signed commits if organization policy supports it.
- Prevent force pushes.
- Prevent branch deletion.
- Restrict who can push to matching branches.

Recommended protection for `develop`:

- Require pull requests before merging.
- Require at least one approval.
- Require status checks to pass.
- Require the backend CI workflow.
- Require conversation resolution before merge.
- Prevent force pushes.
- Prevent branch deletion.

## Merge Strategy

- Use squash merge for `feature/*` and `bugfix/*` into `develop`.
- Use merge commits for `release/*` into `main` when preserving release history is required.
- Use merge commits or cherry-picks for `hotfix/*` depending on the release manager decision.
- Do not merge failing CI.
- Do not merge changes that alter approved API contracts, database schema, or security architecture without explicit approval.

## Review Strategy

- Every pull request requires architectural and security review proportional to risk.
- Backend changes must confirm repository, service, controller, middleware, validation, Swagger, and test boundaries.
- Security-sensitive changes require review against ESAD requirements.
- Database changes require approval before implementation.
- API contract changes require approval before implementation.
- Review comments must be resolved before merge.

## Required CI

The required CI workflow should execute:

1. Dependency installation
2. Prisma generation
3. Type checking
4. Linting
5. Tests
6. Build

The existing backend CI workflow should be configured as a required status check in GitHub branch protection settings.

## Release Process

1. Confirm all sprint acceptance criteria are complete.
2. Confirm `npm run verify` passes in `/backend`.
3. Create a `release/*` branch from `develop`.
4. Run release validation and security review.
5. Merge the release branch into `main`.
6. Create a version tag.
7. Create or update release notes.
8. Merge `main` back into `develop`.

## Tagging Convention

Production release tags should follow Semantic Versioning:

- `vMAJOR.MINOR.PATCH`
- Example: `v1.0.0`

Pre-release tags may use:

- `vMAJOR.MINOR.PATCH-alpha.N`
- `vMAJOR.MINOR.PATCH-beta.N`
- `vMAJOR.MINOR.PATCH-rc.N`

## Sprint Tagging Convention

Sprint approval tags should identify the sprint and approval state:

- `sprint-0-approved`
- `sprint-1-approved`
- `sprint-2-approved`
- `sprint-2.1-approved`

Sprint tags are milestone markers. They do not replace production release tags.
