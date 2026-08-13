# SPRINT_5_BACKEND_API_QA_REPORT.md

## 1. Executive Summary

Sprint 5 Backend API QA was performed against the frozen Sprint 5 backend contract.

Reference baseline:

- `SPRINT_5_BACKEND_CONTRACT_FREEZE_REPORT.md`

Environment verification:

| Check             | Result                                                                       |
| ----------------- | ---------------------------------------------------------------------------- |
| Backend health    | PASS: `GET /hms/api/health` returned `200`                                   |
| Backend readiness | PASS: `GET /hms/api/ready` returned `200`; database and Redis reported ready |
| Authentication    | PASS: seed admin login succeeded with `admin` / `AdminPass123` and `HOSP1`   |
| Tenant context    | PASS: `X-Hospital-Id: HOSP1` accepted                                        |

QA execution approach:

- Live API checks were executed for health, readiness, authentication, search endpoints, validation errors, unauthorized access, missing tenant context, invalid UUID handling, and not-found behavior.
- Mutation success paths that would create or change database records were not executed because this QA activity explicitly prohibits database modification.
- Payment and Receipt mutation business behavior was verified through focused existing backend tests.

Focused backend test evidence:

| Test Command                                                                                                                                                                                     | Result |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| `npm test -- --runTestsByPath tests/unit/payments-validation.test.ts tests/unit/payments-service.test.ts tests/unit/receipts-validation.test.ts tests/unit/receipts-service.test.ts --runInBand` | PASS   |

Focused test summary:

| Test Suites | Tests | Result |
| ----------- | ----- | ------ |
| 4           | 19    | PASS   |

## 2. Payment API QA

| Endpoint                                  | Verification                                            | Result                                                                                           |
| ----------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `POST /billing/payments/search`           | Live authenticated request with `{}`                    | PASS: `200`, success envelope, paginated data keys present                                       |
| `GET /billing/payments/{id}`              | Live request with valid UUID not present in database    | PASS: `404 Not Found`                                                                            |
| `GET /billing/payments/{id}`              | Live request with invalid UUID                          | PASS: `400 Bad Request`                                                                          |
| `POST /billing/payments`                  | Live validation request with invalid body               | PASS: `400 Bad Request`                                                                          |
| `POST /billing/payments`                  | Success path                                            | NOT EXECUTED LIVE: prohibited by no database modification rule; covered by focused service tests |
| `POST /billing/payments/{id}/allocations` | Live validation request missing expected version fields | PASS: `400 Bad Request`                                                                          |
| `POST /billing/payments/{id}/allocations` | Success path                                            | NOT EXECUTED LIVE: prohibited by no database modification rule; covered by focused service tests |

Payment business-rule verification from focused tests:

| Rule                                      | Result                                                          |
| ----------------------------------------- | --------------------------------------------------------------- |
| Active PFA required                       | PASS                                                            |
| Invoice belongs to PFA                    | PASS by service contract review and test-backed allocation path |
| Invoice payable                           | PASS by service contract review and tests                       |
| Positive amount validation                | PASS                                                            |
| Outstanding balance validation            | PASS                                                            |
| Completed payment required for allocation | PASS by service contract review                                 |
| Available payment amount validation       | PASS                                                            |
| Payment and invoice version validation    | PASS                                                            |
| Duplicate allocation prevention           | PASS                                                            |

## 3. Receipt API QA

| Endpoint                              | Verification                                         | Result                                                                                           |
| ------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `POST /billing/receipts/search`       | Live authenticated request with `{}`                 | PASS: `200`, success envelope, paginated data keys present                                       |
| `GET /billing/receipts/{id}`          | Live request with valid UUID not present in database | PASS: `404 Not Found`                                                                            |
| `GET /billing/receipts/{id}`          | Live request with invalid UUID                       | PASS: `400 Bad Request`                                                                          |
| `POST /billing/receipts`              | Live validation request with invalid body            | PASS: `400 Bad Request`                                                                          |
| `POST /billing/receipts`              | Success path                                         | NOT EXECUTED LIVE: prohibited by no database modification rule; covered by focused service tests |
| `POST /billing/receipts/{id}/reprint` | Live validation request with empty reason            | PASS: `400 Bad Request`                                                                          |
| `POST /billing/receipts/{id}/reprint` | Success path                                         | NOT EXECUTED LIVE: prohibited by no database modification rule; covered by focused service tests |

Receipt business-rule verification from focused tests:

| Rule                                               | Result                                |
| -------------------------------------------------- | ------------------------------------- |
| Completed payment required                         | PASS                                  |
| Duplicate issued receipt prevention                | PASS                                  |
| Active PFA required                                | PASS                                  |
| Immutable original receipt behavior for reprint    | PASS                                  |
| Reprint creates a new copy                         | PASS                                  |
| Receipt reprint reason validated but not persisted | PASS: matches frozen accepted finding |

## 4. Validation QA

| Validation                                   | Live/API Evidence                                       | Result      |
| -------------------------------------------- | ------------------------------------------------------- | ----------- |
| Payment search page validation               | `POST /billing/payments/search` with `page: -1`         | PASS: `400` |
| Payment detail UUID validation               | `GET /billing/payments/not-a-uuid`                      | PASS: `400` |
| Create payment body validation               | `POST /billing/payments` with invalid body              | PASS: `400` |
| Allocate payment expected version validation | Allocation request missing version fields               | PASS: `400` |
| Receipt search size validation               | `POST /billing/receipts/search` with `size: 101`        | PASS: `400` |
| Receipt detail UUID validation               | `GET /billing/receipts/not-a-uuid`                      | PASS: `400` |
| Generate receipt body validation             | `POST /billing/receipts` with empty body                | PASS: `400` |
| Receipt reprint reason validation            | `POST /billing/receipts/{id}/reprint` with empty reason | PASS: `400` |
| Strict rejection of generated/audit fields   | Focused backend validation tests                        | PASS        |
| Search defaults                              | Focused backend validation tests                        | PASS        |

## 5. Permission QA

| Permission Area           | Evidence                                                                                 | Result |
| ------------------------- | ---------------------------------------------------------------------------------------- | ------ |
| Authentication required   | Live requests without bearer token returned `401`                                        | PASS   |
| Tenant context required   | Live requests with bearer token but no hospital context returned `400`                   | PASS   |
| Payment search permission | Authenticated SUPER_ADMIN request succeeded                                              | PASS   |
| Receipt search permission | Authenticated SUPER_ADMIN request succeeded                                              | PASS   |
| Frozen permission names   | Contract freeze verified singular permission names only                                  | PASS   |
| Non-Sprint permissions    | `billing.payment.update` and `billing.payment.delete` remain excluded by frozen contract | PASS   |

403 permission-denied behavior was not executed with a non-privileged user because the available QA session used SUPER_ADMIN. The backend permission middleware contract was reviewed during contract freeze and remains a QA data limitation, not a backend defect.

## 6. Audit QA

| Audit Area       | Evidence                                                                       | Result |
| ---------------- | ------------------------------------------------------------------------------ | ------ |
| Payment Search   | Frozen route audit event `billing.payment.search.request`                      | PASS   |
| Payment Detail   | Frozen route audit event `billing.payment.detail.request`                      | PASS   |
| Create Payment   | Focused service behavior preserves created/completed audit fields              | PASS   |
| Allocate Payment | Focused service behavior preserves allocation creator and payment updater      | PASS   |
| Receipt Search   | Frozen route audit event `billing.receipt.search.request`                      | PASS   |
| Receipt Detail   | Frozen route audit event `billing.receipt.detail.request`                      | PASS   |
| Generate Receipt | Focused service behavior preserves issuer and issued timestamp                 | PASS   |
| Receipt Reprint  | Focused service behavior creates a new reissued copy with issuer and timestamp | PASS   |

Live mutation audit persistence was not executed because database modification is prohibited by this QA activity.

## 7. Transaction QA

| Transaction Area           | Evidence                                                                              | Result |
| -------------------------- | ------------------------------------------------------------------------------------- | ------ |
| Create Payment             | Focused service tests and frozen service transaction boundary                         | PASS   |
| Allocate Payment           | Focused service tests verify payment availability and invoice balance update together | PASS   |
| Generate Receipt           | Focused service tests and frozen service transaction boundary                         | PASS   |
| Receipt Reprint            | Focused service tests verify new copy behavior                                        | PASS   |
| Search count/list behavior | Live search returned valid paginated response                                         | PASS   |

## 8. Response Contract QA

| Response Contract             | Evidence                                                                                | Result                  |
| ----------------------------- | --------------------------------------------------------------------------------------- | ----------------------- |
| Success envelope              | Live payment and receipt search returned `success: true`, `message`, `data`             | PASS                    |
| Paginated data                | Live search response contained `content`, `page`, `size`, `totalElements`, `totalPages` | PASS                    |
| Unauthorized error            | Live unauthenticated search requests returned `401`                                     | PASS                    |
| Missing tenant error          | Live authenticated requests without tenant context returned `400`                       | PASS                    |
| Validation error              | Live invalid request tests returned `400`                                               | PASS                    |
| Not found error               | Live unknown UUID detail requests returned `404`                                        | PASS                    |
| Conflict/business-rule errors | Covered by focused service tests; not executed live due no database modification rule   | PASS WITH QA LIMITATION |

## 9. Defects

| ID   | Finding                                                      | Severity | Blocks Sprint 5 Backend API QA |
| ---- | ------------------------------------------------------------ | -------- | ------------------------------ |
| None | No backend API defect was identified during this QA activity | N/A      | No                             |

No remediation is authorized or required by this report.

## 10. Risks

| Risk                                                                                                   | Severity | Impact                                                                                                                         | Recommendation                                                                                      |
| ------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Mutation success paths were not executed live because this QA activity prohibits database modification | Medium   | End-to-end create/allocate/generate/reprint behavior still requires governed disposable QA data in a later authorized activity | Use disposable governed QA data if a future mutation QA activity explicitly permits database writes |
| 403 permission-denied behavior was not executed with a limited-permission user                         | Low      | SUPER_ADMIN path validates access but not negative RBAC role behavior live                                                     | Prepare a limited-permission QA user for future security QA                                         |
| Receipt reprint reason remains non-persistent by frozen contract                                       | Low      | Frontend must not display reason history unless future schema/contract changes approve it                                      | Carry accepted finding into frontend planning                                                       |

## 11. Recommendations

1. Approve Backend API QA with the documented read-only QA limitations.
2. Do not authorize remediation because no backend defect was found.
3. Carry the accepted receipt reprint reason behavior into Sprint 5 frontend planning.
4. Prepare governed disposable QA data before any future activity that explicitly permits mutation success-path API execution.
5. Proceed to Sprint 5 Frontend Planning using the frozen backend contract.

Final Decision:

🟢 Backend API QA Passed

The only authorized next governance activity is:

SPRINT_5_FRONTEND_PLANNING_v1.0
