## Summary

Describe the purpose of this pull request.

## Scope

List the approved scope included in this pull request.

## Security Impact

Describe authentication, authorization, tenant isolation, audit logging, validation, secrets, or dependency impact.

## Database Changes

State whether this pull request changes Prisma schema, migrations, seed data, or database behavior.

## API Changes

State whether this pull request changes REST API contracts, request bodies, response bodies, status codes, pagination, filtering, sorting, or error contracts.

## Breaking Changes

State whether this pull request introduces breaking changes.

## Swagger

State whether Swagger documentation was added or updated.

## Testing

List unit tests, integration tests, RBAC tests, tenant isolation tests, validation tests, and transaction tests completed for the approved scope.

## Documentation

List documentation added or updated.

## Checklist

- [ ] Architecture follows the approved BDD, ISD, and ESAD.
- [ ] Security requirements were reviewed.
- [ ] Typecheck passes.
- [ ] Lint passes.
- [ ] Tests pass.
- [ ] Build passes.
- [ ] `npm run verify` passes in `/backend`.
- [ ] No secrets were committed.
- [ ] API contracts were not changed without approval.
- [ ] Database schema was not changed without approval.
- [ ] Swagger is updated when endpoints are added or changed.
- [ ] Audit logging is implemented for protected endpoints when backend behavior changes.
