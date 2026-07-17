---
name: Feature request
about: Propose a new approved feature or enhancement
title: "[Feature]: "
labels: feature
assignees: ""
---

## Summary

Describe the requested feature or enhancement.

## Business Purpose

Explain the user role, workflow, or operational need this supports.

## Proposed Scope

List the modules, screens, APIs, permissions, validations, and documentation expected.

## Out of Scope

List anything that should not be included.

## Architecture Impact

State whether this may affect approved architecture, folder structure, middleware order, API contracts, database schema, or deployment design.

## Security Impact

State whether this affects authentication, authorization, tenant isolation, audit logging, file handling, secrets, or protected medical data.

## Testing Expectations

List expected unit, integration, RBAC, tenant isolation, validation, transaction, or regression tests.

## Acceptance Criteria

- [ ] Scope is approved before implementation.
- [ ] Architecture impact is reviewed.
- [ ] Security impact is reviewed.
- [ ] API and database changes are approved when applicable.
- [ ] `npm run verify` passes in `/backend`.
