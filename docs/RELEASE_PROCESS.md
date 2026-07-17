# Release Process

This document defines the repository release process. It does not alter the approved BDD, ISD, ESAD, API contracts, database schema, or backend architecture.

## Semantic Versioning

Production releases should follow Semantic Versioning:

```text
vMAJOR.MINOR.PATCH
```

- `MAJOR`: incompatible API, database, deployment, or operational changes approved through architecture review.
- `MINOR`: backward-compatible approved functionality.
- `PATCH`: backward-compatible fixes, security patches, and maintenance updates.

## Sprint Tags

Sprint approval tags mark accepted sprint milestones:

```text
sprint-N-approved
sprint-N.M-approved
```

Examples:

```text
sprint-0-approved
sprint-1-approved
sprint-2-approved
sprint-2.1-approved
```

Sprint tags do not replace production release tags.

## Release Branches

Release branches should use:

```text
release/vMAJOR.MINOR.PATCH
```

Release branches are created from `develop` after the approved sprint scope is complete. Only stabilization fixes, documentation updates, release configuration, and approved risk reductions should be merged into release branches.

## Hotfix Flow

1. Create `hotfix/<short-description>` from `main`.
2. Implement the minimum approved production fix.
3. Run required verification.
4. Open a pull request into `main`.
5. Obtain required review and CI approval.
6. Merge into `main`.
7. Tag the patch release.
8. Merge or cherry-pick the hotfix back into `develop`.

## Rollback Strategy

Rollback planning must be completed before production deployment.

Recommended rollback options:

- Revert the release commit when no database migration impact exists.
- Redeploy the previous known-good artifact.
- Use a forward fix when rollback would increase data or security risk.
- Follow the approved database rollback plan when migrations are involved.

Database rollback must be reviewed carefully because medical CRM data integrity and tenant isolation cannot be compromised.

## Production Checklist

- [ ] Approved scope is complete.
- [ ] `npm run verify` passes in `/backend`.
- [ ] Required CI passes.
- [ ] Security review is complete.
- [ ] Database migrations are reviewed and approved when applicable.
- [ ] API changes are reviewed and approved when applicable.
- [ ] Swagger documentation is current when applicable.
- [ ] Secrets are configured through approved secret management.
- [ ] Observability and audit logging are verified.
- [ ] Rollback plan is documented.
- [ ] Release tag is created after approval.
