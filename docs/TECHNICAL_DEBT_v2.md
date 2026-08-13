# Technical Debt v2

## Critical

None identified during this hardening review.

## High

None identified during this hardening review.

## Medium

| ID      | Area                         | Description                                                                                                                                           | Recommendation                                                                  |
| ------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| TD2-001 | Real DB integration coverage | Current financial workflow tests are mostly service/security focused; full database-backed workflow coverage remains limited.                         | Add a dedicated test database integration suite for the complete revenue cycle. |
| TD2-002 | Concurrency coverage         | Optimistic locking and number generation are tested, but financial refund-limit race testing should be expanded with real concurrent DB transactions. | Add concurrent refund and allocation tests in a future QA sprint.               |
| TD2-003 | OpenAPI schemas              | Swagger includes examples and response descriptions but not exhaustive component schemas for every billing DTO.                                       | Add reusable OpenAPI components for all billing DTO responses.                  |

## Low

| ID      | Area                       | Description                                                                                              | Recommendation                                                                      |
| ------- | -------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| TD2-004 | Mapper duplication         | Billing mappers repeat ISO date and nullable date helpers.                                               | Introduce shared date mapping helper only if approved as a non-behavioral refactor. |
| TD2-005 | Validation duplication     | Search validators repeat pagination and sort declarations.                                               | Consider shared pagination schema helper in a future engineering cleanup sprint.    |
| TD2-006 | Reprint reason persistence | Receipt reprint reason is validated for request hygiene but cannot be persisted with the current schema. | Raise ACR only if operations require reprint reason retention.                      |

## Overall Status

No blocking technical debt found.
