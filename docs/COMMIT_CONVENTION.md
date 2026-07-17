# Commit Convention

This repository uses Conventional Commits to keep history readable and release notes easier to prepare.

## Format

```text
type(scope): summary
```

The scope is optional but recommended when the affected area is clear.

## Types

### feat

Use for an approved new capability.

```text
feat(auth): add refresh token rotation
```

### fix

Use for a defect fix.

```text
fix(tenant): reject requests without hospital membership
```

### docs

Use for documentation-only changes.

```text
docs(repo): add repository governance guide
```

### refactor

Use for code restructuring that does not change behavior.

```text
refactor(users): simplify user profile service flow
```

### test

Use for adding or updating tests.

```text
test(rbac): cover permission denial path
```

### perf

Use for performance improvements.

```text
perf(doctors): add indexed lookup path for availability reads
```

### build

Use for build system or dependency management changes.

```text
build(backend): add verify script
```

### ci

Use for continuous integration changes.

```text
ci(backend): run prisma generate before typecheck
```

### chore

Use for maintenance tasks that do not affect runtime behavior.

```text
chore(repo): add code owners file
```

### security

Use for security hardening or vulnerability remediation.

```text
security(auth): reduce refresh token replay window
```

## Breaking Changes

Breaking changes must be approved before implementation. When approved, document them in the commit body:

```text
feat(api): update patient search contract

BREAKING CHANGE: patient search response shape changed after approved API review.
```

## Guidance

- Keep summaries concise and imperative.
- Keep each commit focused on one logical change.
- Do not hide API, schema, or security changes inside generic commit types.
- Reference the approved sprint, issue, or architectural decision in the pull request when relevant.
