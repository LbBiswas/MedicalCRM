# Billing Frontend Sprint 0 Decisions

## Document Information

| Attribute | Value                             |
| --------- | --------------------------------- |
| Project   | Hospital Management System        |
| Module    | Billing Frontend                  |
| Sprint    | Sprint 0 - Engineering Foundation |
| Date      | 2026-07-25                        |
| Status    | SPRINT 0 FROZEN                   |

## Scope Decision

Sprint 0 extends the existing React + Vite + TypeScript HMS frontend. It does not migrate the application, replace routing, introduce Billing pages, or implement Billing business workflows.

## Decisions

| ID        | Decision                                                                                       | Rationale                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| BF-S0-001 | Preserve React + Vite and npm                                                                  | The existing HMS frontend is already production-integrated on this stack                           |
| BF-S0-002 | Reuse existing app providers, auth context, route guards, Axios, TanStack Query, and shared UI | Avoids duplication and preserves backward compatibility                                            |
| BF-S0-003 | Add missing foundation providers around the existing provider tree                             | Theme, permission, query, toast, and error boundaries become reusable infrastructure               |
| BF-S0-004 | Add path aliases without rewriting existing imports                                            | Enables future scalable organization while avoiding noisy refactors                                |
| BF-S0-005 | Add generic shared UI primitives only                                                          | Drawer, Tooltip, Popover, SearchBox, and form helpers are reusable and not Billing-specific        |
| BF-S0-006 | Add generic utility/config/logger foundations                                                  | Provides reusable date, number, currency, string, validation, storage, config, and logging helpers |
| BF-S0-007 | Add Vitest, Testing Library, Playwright, Prettier, Husky, and lint-staged                      | Establishes enterprise quality gates for future Billing implementation                             |

## Explicit Non-Scope

- No Billing Dashboard
- No Patient Financial Account UI
- No Charge Sheet UI
- No Invoice UI
- No Payment UI
- No Receipt UI
- No Refund UI
- No Financial Adjustment UI
- No Billing business API functions
- No Billing routes
- No backend changes

## Validation Expectations

Sprint 0 foundation is considered valid when TypeScript, lint, tests, and production build pass.
