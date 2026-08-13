# SPRINT_4_BACKEND_IMPLEMENTATION_PLANNING_REPORT

## 1. Executive Summary

Sprint 4 Backend Implementation Planning is complete.

The Sprint 4 backend objective is **Billing Invoice Management Foundation**. The current backend already contains the Invoice module and the frozen contract endpoints required for Sprint 4. Therefore, implementation should be treated as a controlled backend validation, hardening, and evidence sprint rather than a broad new backend build.

Final Decision:

🟡 Backend Implementation Planning Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_BACKEND_IMPLEMENTATION_v1.0`

Frontend implementation is not authorized.

## 2. Sprint Objective

Implement and certify the backend support required for Billing Invoice Management Foundation using the frozen backend contract.

Frozen backend capabilities:

- Invoice search
- Invoice detail
- Invoice generation from posted Charge Sheet
- Invoice cancellation
- RBAC enforcement
- Audit logging
- Hospital scoping
- Optimistic locking
- Invoice DTO and validation contract

Implementation goal:

Ensure the existing Invoice backend contract is production-ready for Sprint 4 frontend consumption without changing APIs, DTOs, permissions, Prisma schema, or database structure.

## 3. Work Breakdown Structure

| Work Package                             | Scope                                                                                                              | Expected Activity                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| WP1 Invoice Module Baseline Verification | Confirm frozen module files and route registration                                                                 | Reuse existing source; verify no missing contract artifacts.                                    |
| WP2 Invoice Search                       | Validate search endpoint, filters, sorting, pagination, response wrapper                                           | Reuse existing implementation; add/confirm tests if needed.                                     |
| WP3 Invoice Detail                       | Validate detail endpoint, hospital scoping, not-found behavior, DTO mapping                                        | Reuse existing implementation; add/confirm tests if needed.                                     |
| WP4 Invoice Generation                   | Validate posted Charge Sheet eligibility, active PFA, duplicate prevention, transaction, invoice number generation | Reuse existing implementation; harden only if tests expose defects.                             |
| WP5 Invoice Cancellation                 | Validate reason, expectedVersion, lifecycle eligibility, financial activity block, version increment               | Reuse existing implementation; harden only if tests expose defects.                             |
| WP6 RBAC Integration                     | Verify exact backend permissions                                                                                   | Reuse `billing.invoice.search/read/create/cancel`; do not introduce new permissions.            |
| WP7 Audit Verification                   | Verify audit events on frozen routes                                                                               | Reuse existing audit middleware.                                                                |
| WP8 Error Handling                       | Verify shared errors and response shape                                                                            | Reuse existing exception handling.                                                              |
| WP9 OpenAPI Verification                 | Verify docs match frozen contract                                                                                  | Correct only if implementation authorization permits documentation maintenance; no API changes. |
| WP10 Testing                             | Unit, integration, API contract, regression                                                                        | Produce evidence for implementation review.                                                     |

Out of scope for backend implementation:

- New invoice endpoints
- `void` frontend enablement
- Payment, receipt, refund, reporting, PDF/export
- Database or Prisma schema changes
- DTO redesign
- Permission redesign

## 4. Implementation Sequence

Recommended execution order:

1. Confirm clean backend baseline and no pending schema/migration requirement.
2. Run existing invoice validation and service tests.
3. Verify route registration and middleware order for invoice endpoints.
4. Add or confirm API contract tests for:
   - `POST /billing/invoices/search`
   - `GET /billing/invoices/:id`
   - `POST /billing/invoices/from-charge-sheet`
   - `PATCH /billing/invoices/:id/cancel`
5. Validate invoice generation with governed test data:
   - active PFA
   - posted Charge Sheet
   - invoiceable posted charges
6. Validate duplicate prevention:
   - active invoice already exists for Charge Sheet
   - invoice line already exists for charge
7. Validate cancellation:
   - DRAFT/PENDING allowed
   - non-DRAFT/PENDING blocked
   - financial activity blocks cancellation
   - version conflict returns conflict
8. Verify `PATCH /billing/invoices/:id/void` remains unsupported and out of Sprint 4 frontend scope.
9. Run backend quality gates:
   - typecheck
   - lint
   - tests
   - build
10. Produce implementation report and proceed to backend implementation review.

Dependency order:

- Search/detail can be verified first.
- Generation requires posted Charge Sheet and active PFA data.
- Cancellation requires existing invoice data and version handling.
- API QA requires backend startup and governed QA database.

## 5. Component Impact Analysis

| Component                          | Classification                                                 | Planned Treatment                                                                                |
| ---------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `invoices.controller.ts`           | Reuse only                                                     | Existing thin controller maps service result through `sendSuccess`.                              |
| `invoices.service.ts`              | Minor update only if defect found                              | Existing business rules support frozen scope; avoid changes unless tests expose contract defect. |
| `invoices.repository.ts`           | Minor update only if defect found                              | Existing persistence supports search/detail/create/status update/number generation.              |
| `invoices.repository.interface.ts` | Reuse only                                                     | Interface already covers frozen contract behavior.                                               |
| `invoices.dto.ts`                  | Reuse only                                                     | DTOs are frozen; no field changes authorized.                                                    |
| `invoices.validators.ts`           | Reuse only                                                     | Validation schemas are frozen; no contract changes authorized.                                   |
| `invoices.routes.ts`               | Reuse only                                                     | Frozen routes exist; `void` remains excluded from frontend scope.                                |
| `invoices.mapper.ts`               | Reuse only                                                     | Mapper defines frozen response fields.                                                           |
| `invoices.types.ts`                | Reuse only                                                     | Search filters and context types support existing contract.                                      |
| `invoices.constants.ts`            | Reuse only                                                     | `INV` prefix remains frozen.                                                                     |
| `rbac.constants.ts`                | Reuse only                                                     | Existing `billing.invoice.*` permissions are frozen.                                             |
| `openapi.ts`                       | Minor update only if docs mismatch is confirmed and authorized | Documentation may be verified, but no API behavior change.                                       |
| Prisma schema                      | No change                                                      | Schema is compatible and frozen.                                                                 |
| Migrations                         | No change                                                      | No migration is approved.                                                                        |

Implementation posture:

Do not rewrite the Invoice module. Reuse existing implementation and make only minimal defect fixes if Sprint 4 backend implementation authorization explicitly permits them.

## 6. Testing Plan

### Unit Tests

| Test Area            | Coverage                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Search service       | Hospital scoping, filters, sorting, pagination input mapping                                                                         |
| Detail service       | Found/not found, hospital scoping                                                                                                    |
| Generation service   | Posted Charge Sheet eligibility, active PFA, empty charges, invalid charge states, duplicate active invoice, duplicate invoice lines |
| Cancellation service | Required reason, expectedVersion, lifecycle status, financial activity, version conflict                                             |
| Void service         | Unsupported workflow returns business-rule error                                                                                     |
| Validation schemas   | UUIDs, date format, page/size, sort fields, reason length, expectedVersion                                                           |
| Mapper               | Decimal to number conversion, timestamps, patient and line mapping                                                                   |

### Integration Tests

| Endpoint                                   | Required Cases                                                                                                                                     |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /billing/invoices/search`            | Auth required, RBAC required, valid search, filters, sorting, pagination, empty result                                                             |
| `GET /billing/invoices/:id`                | Auth required, RBAC required, valid detail, invalid UUID, not found, cross-hospital isolation                                                      |
| `POST /billing/invoices/from-charge-sheet` | Auth required, RBAC required, valid posted Charge Sheet, non-posted Charge Sheet, inactive/missing PFA, duplicate invoice, non-invoiceable charges |
| `PATCH /billing/invoices/:id/cancel`       | Auth required, RBAC required, valid cancel, missing reason, version conflict, blocked status, financial activity block                             |
| `PATCH /billing/invoices/:id/void`         | Confirm unsupported and not part of frontend scope                                                                                                 |

### API Contract Tests

- Verify success wrapper `{ success, message, data }`.
- Verify paginated search shape.
- Verify exact DTO fields.
- Verify exact status codes for success paths.
- Verify validation and business-rule error messages are stable enough for frontend display.

### Regression Tests

- Charge Sheet lifecycle remains unchanged.
- PFA behavior remains unchanged.
- Service search from Sprint 3B remains unchanged.
- Patient Search from Sprint 3A remains unchanged.
- Payment/receipt/refund APIs are not modified by Sprint 4 invoice backend work.

## 7. Risk Assessment

| Risk                                                                                | Severity | Mitigation                                                                                                                 |
| ----------------------------------------------------------------------------------- | -------: | -------------------------------------------------------------------------------------------------------------------------- |
| Existing backend already implemented but may lack full executable contract evidence |   Medium | Add/confirm targeted tests and API QA evidence.                                                                            |
| Charge coverage status expectation mismatch                                         |   Medium | Accept current behavior in implementation report or stop for governance if product requires mutation.                      |
| Permission mismatch with frontend constants                                         |     High | Backend implementation must not change permissions; frontend planning must consume frozen singular names.                  |
| Void endpoint confusion                                                             |   Medium | Keep unsupported behavior documented and excluded.                                                                         |
| QA data unavailable                                                                 |     High | Prepare active PFA, posted Charge Sheet, invoiceable charges, existing invoice, and limited-permission user before API QA. |
| Legacy unrelated failures                                                           |   Medium | Do not fix unrelated modules; classify separately if quality gates reveal legacy debt.                                     |
| Accidental DTO expansion                                                            |     High | Treat frozen DTOs as immutable; no field additions without governance.                                                     |
| Accidental schema change                                                            |     High | No Prisma/schema/migration changes permitted.                                                                              |

## 8. Exit Criteria

Backend implementation may proceed to Backend Implementation Review only when:

- Frozen endpoints are verified by tests or API QA evidence.
- No API route, DTO, permission, or schema change is introduced.
- Invoice search works with pagination, filtering, and sorting.
- Invoice detail returns frozen `InvoiceResponseDto`.
- Invoice generation succeeds from an eligible posted Charge Sheet.
- Invoice generation rejects non-posted Charge Sheet and duplicate invoice conditions.
- Invoice cancellation succeeds only for eligible invoices with correct `expectedVersion` and reason.
- Invoice cancellation rejects financial activity and version conflicts.
- `void` remains unsupported and out of Sprint 4 frontend scope.
- Auth, RBAC, tenant isolation, and audit remain enforced.
- Backend typecheck, lint, test, and build gates pass or unrelated legacy debt is documented.
- Implementation report documents any accepted recommendations and confirms no unauthorized changes.

## 9. Final Recommendation

Sprint 4 Backend Implementation Planning is approved with recommendations.

Final Decision:

🟡 Backend Implementation Planning Approved With Recommendations

Authorized next governance activity:

`SPRINT_4_BACKEND_IMPLEMENTATION_v1.0`

Frontend implementation is not authorized.

Backend implementation must remain limited to the frozen backend contract. No frontend implementation, API changes, DTO changes, permission changes, Prisma schema changes, database changes, or out-of-scope invoice/payment/receipt/refund functionality is authorized by this planning report.
