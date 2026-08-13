# Sprint 5 Release Checklist

## Backend

| Area                             | Status | Notes                                                             |
| -------------------------------- | ------ | ----------------------------------------------------------------- |
| Patient registration integration | Ready  | Registration provisions/reuses PFA internally                     |
| PFA validation layer             | Ready  | Request, duplicate, lifecycle, hospital, actor validation covered |
| PFA repository layer             | Ready  | Transaction-aware repository support implemented                  |
| PFA provisioning service         | Ready  | Create-or-reuse orchestration implemented                         |
| Transaction safety               | Ready  | Registration and provisioning execute atomically                  |
| Charge Sheets                    | Ready  | Regression tests passed                                           |
| Invoices                         | Ready  | Regression tests passed                                           |
| Backend tests                    | Ready  | Full backend suite passed                                         |

## Frontend

| Area                    | Status      | Notes                                                 |
| ----------------------- | ----------- | ----------------------------------------------------- |
| Billing dashboard       | Ready       | Placeholder replaced with navigation cards            |
| PFA navigation          | Ready       | `/billing/patient-financial-accounts` available       |
| Charge Sheet navigation | Ready       | `/billing/charge-sheets` available                    |
| Invoice navigation      | Ready       | `/billing/invoices` available                         |
| Future module cards     | Ready       | Disabled and labeled                                  |
| Responsive layout       | Ready       | Grid uses responsive breakpoints                      |
| Frontend focused tests  | Ready       | Billing dashboard and billing regression tests passed |
| Frontend typecheck      | Known Issue | Fails on unrelated legacy TypeScript debt             |

## Database

| Area            | Status         | Notes                                                |
| --------------- | -------------- | ---------------------------------------------------- |
| Prisma schema   | Unchanged      | No schema changes in release prep                    |
| Migrations      | None added     | No migration created                                 |
| PFA uniqueness  | Accepted issue | Current schema enforces one PFA per patient/hospital |
| Rollback safety | Ready          | Transaction tests passed                             |

## RBAC

| Permission               | Status                     |
| ------------------------ | -------------------------- |
| `billing.pfa.read`       | Verified                   |
| `billing.pfa.create`     | Verified                   |
| `billing.pfa.update`     | Verified                   |
| `billing.pfa.delete`     | Verified                   |
| Charge Sheet permissions | Existing regression passed |
| Invoice permissions      | Existing regression passed |

## Logging

| Area              | Status | Notes                                    |
| ----------------- | ------ | ---------------------------------------- |
| Structured logger | Ready  | Existing Pino logger reused              |
| Access logging    | Ready  | Existing `pino-http` middleware retained |
| Request ID        | Ready  | Existing request context middleware      |
| Correlation ID    | Ready  | Existing request context middleware      |

## Audit

| Event                      | Status      |
| -------------------------- | ----------- |
| `PFA_CREATED`              | Implemented |
| `PFA_REUSED`               | Implemented |
| `PFA_PROVISION_FAILED`     | Implemented |
| `REGISTRATION_PFA_SUCCESS` | Implemented |
| `REGISTRATION_PFA_FAILED`  | Implemented |

## Swagger / OpenAPI

| Area                   | Status                                | Notes                                                   |
| ---------------------- | ------------------------------------- | ------------------------------------------------------- |
| PFA endpoints          | Documented with route/status examples | Full reusable schemas incomplete                        |
| Charge Sheet endpoints | Documented with route/status examples | Full reusable schemas incomplete                        |
| Invoice endpoints      | Documented with route/status examples | Full reusable schemas incomplete                        |
| Authentication         | Documented                            | Bearer auth present                                     |
| Permissions            | Documented in descriptions            | Dedicated permission schema not present                 |
| Validation errors      | Partially documented                  | Status codes present; response shape schemas incomplete |

## Testing

| Test Gate                       | Result                         |
| ------------------------------- | ------------------------------ |
| Backend full test suite         | PASS                           |
| Backend PFA audit tests         | PASS                           |
| Backend PFA RBAC tests          | PASS                           |
| Backend PFA provisioning tests  | PASS                           |
| Frontend billing dashboard test | PASS                           |
| Frontend billing focused tests  | PASS                           |
| Frontend lint                   | PASS                           |
| Frontend build                  | PASS                           |
| Frontend typecheck              | FAIL due legacy unrelated debt |

## Deployment

| Area                  | Status              | Notes                           |
| --------------------- | ------------------- | ------------------------------- |
| Backend build         | Ready               | Passed during Batch 7           |
| Frontend build        | Ready               | Passed during Batch 8           |
| Environment variables | No new variables    | Existing configuration retained |
| Dependencies          | No new dependencies | No package additions required   |
| Database deploy       | No change           | No new migrations               |

## Rollback

| Area              | Status       | Notes                                                 |
| ----------------- | ------------ | ----------------------------------------------------- |
| Backend rollback  | Ready        | Revert Sprint 5 PFA stabilization changes if needed   |
| Frontend rollback | Ready        | Revert Billing dashboard route/card changes if needed |
| Database rollback | Not required | No schema changes                                     |
| Config rollback   | Not required | No new environment variables                          |

## Release Checklist Decision

**🟡 Ready for RC1 with documented known issues**

Release candidate preparation may proceed with known documentation and legacy frontend typecheck debt carried forward.
