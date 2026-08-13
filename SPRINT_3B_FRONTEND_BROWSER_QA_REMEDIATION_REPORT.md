# SPRINT_3B_FRONTEND_BROWSER_QA_REMEDIATION_REPORT

## 1. Executive Summary

Sprint 3B Frontend Browser QA remediation was completed.

The Browser QA failure was investigated across frontend network behavior, axios configuration, environment configuration, Vite proxy configuration, API client endpoint construction, backend route registration, authentication behavior, and runtime process state.

Root cause was confirmed as a stale backend runtime process on port `4000`. The current source and compiled backend artifacts already contained the approved route:

`POST /hms/api/billing/service-versions/search`

The stale runtime returned `404 Route not found` for authenticated browser requests. Restarting the backend against the current compiled backend code resolved the runtime issue. No frontend code, backend source code, API contract, DTO, database schema, pricing, tax, discount, billing lifecycle, or architecture changes were required.

Final Decision:

🟢 Runtime Issue Resolved

Authorized next governance activity:

`SPRINT_3B_FRONTEND_BROWSER_QA_RERUN_v1.0`

Final Freeze is not authorized.

## 2. Runtime Investigation

| Area                            | Evidence                                                                           | Result     |
| ------------------------------- | ---------------------------------------------------------------------------------- | ---------- |
| Frontend reachable              | `http://localhost:5173` returned HTTP 200.                                         | Passed     |
| Backend health                  | `http://localhost:4000/hms/api/health` returned healthy status.                    | Passed     |
| Browser authentication          | Admin login succeeded in the in-app browser.                                       | Passed     |
| Billing UI                      | Create Charge Sheet page loaded and displayed Billing Service Search action.       | Passed     |
| Initial Browser QA failure      | Dialog displayed `Route not found: POST /hms/api/billing/service-versions/search`. | Reproduced |
| Backend route source            | `backend/src/modules/billing/service-versions.routes.ts` registers the route.      | Verified   |
| Backend route compiled artifact | `backend/dist/src/modules/billing/service-versions.routes.js` contains the route.  | Verified   |
| Runtime after restart           | Authenticated endpoint returned HTTP 200.                                          | Resolved   |

## 3. Network Analysis

Browser-visible failed request:

- Method: `POST`
- Path displayed by backend response: `/hms/api/billing/service-versions/search`
- Browser-visible response: `Route not found: POST /hms/api/billing/service-versions/search`
- User state: authenticated admin session
- Hospital context: present in frontend requests

Direct endpoint comparison:

| Request Type                                    | Result                   | Interpretation                                      |
| ----------------------------------------------- | ------------------------ | --------------------------------------------------- |
| Unauthenticated direct POST                     | `401` before remediation | Endpoint path reached protected middleware.         |
| Authenticated direct POST before remediation    | `404`                    | Stale runtime did not expose final route handler.   |
| Authenticated direct POST after backend restart | `200`                    | Current backend runtime exposes the approved route. |

Post-remediation successful response:

- HTTP status: `200`
- Message: `Billing service versions loaded`
- Result included approved active service version:
  - `QA Charge Sheet Validation Service`
  - `QA-CHARGE-001`
  - `APPROVED`
  - `ACTIVE`

## 4. Axios Analysis

Reviewed:

- `src/services/axiosInstance.ts`
- `src/services/config.ts`
- `src/config/api.ts`
- `src/config/env.ts`

Findings:

- `axiosInstance` uses `API_BASE_URL`.
- `API_BASE_URL` resolves through `apiConfig.baseUrl`.
- `apiConfig.baseUrl` resolves from `VITE_API_URL`.
- Development value is `http://localhost:4000/hms/api`.
- Request interceptor adds `Authorization` from `authToken`.
- Request interceptor adds `X-Hospital-Id` from the current hospital context.

Conclusion:

Axios configuration is correct. No duplicate `/hms/api` prefix or malformed URL was found.

## 5. Environment Analysis

Reviewed:

- `.env.development`
- `backend/.env`
- frontend env loader
- backend env configuration

Confirmed values:

- Frontend `VITE_API_URL=http://localhost:4000/hms/api`
- Backend `PORT=4000`
- Backend `API_PREFIX=/hms/api`
- Backend `NODE_ENV=development`

Conclusion:

Environment configuration is aligned. No frontend/backend base URL mismatch was found.

## 6. Proxy Analysis

Reviewed:

- `vite.config.ts`

Findings:

- No Vite proxy rewrite is configured.
- Frontend uses direct CORS requests to `http://localhost:4000/hms/api`.
- Backend CORS allowed `http://localhost:5173`.

Conclusion:

Vite proxy was not involved in the failure.

## 7. Backend Route Analysis

Reviewed:

- `backend/src/modules/billing/service-versions.routes.ts`
- `backend/src/modules/billing/index.ts`
- `backend/src/routes/index.ts`
- `backend/src/app.ts`
- compiled `backend/dist` artifacts

Confirmed route registration:

- Router: `billingServiceVersionsRouter`
- Route: `POST /billing/service-versions/search`
- Middleware:
  - `authMiddleware`
  - `tenantMiddleware`
  - `requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH)`
  - request validation
  - audit middleware
- App mount:
  - `app.use(env.API_PREFIX, apiRouter)`
  - `env.API_PREFIX=/hms/api`

Final runtime route:

`POST /hms/api/billing/service-versions/search`

Conclusion:

Backend source and compiled artifacts are correct. The failing behavior came from a stale runtime process, not missing route code.

## 8. Root Cause

Primary root cause:

The backend process running on port `4000` during the failed Browser QA was stale and did not expose the current compiled service-version search route for authenticated requests.

Evidence:

1. Frontend endpoint string was correct: `/billing/service-versions/search`.
2. Frontend base URL was correct: `http://localhost:4000/hms/api`.
3. Vite proxy was not involved.
4. Backend source registered `POST /billing/service-versions/search`.
5. Backend compiled artifacts contained the same route.
6. Authenticated direct endpoint test before remediation returned `404`.
7. Restarting backend against current compiled backend code changed the authenticated endpoint result to `200`.

## 9. Fix Applied

No source-code fix was required.

Runtime remediation applied:

1. Stale backend process on port `4000` was stopped.
2. Backend was restarted against the current compiled backend code.
3. Health endpoint was revalidated.
4. Authenticated service-version search endpoint was revalidated.
5. Browser workflow was revalidated in the in-app browser.

No backend contract, DTO, schema, route definition, frontend API client, pricing logic, tax logic, discount logic, billing lifecycle, or architecture change was made.

## 10. Files Modified

No source files were modified.

Generated governance deliverable:

- `SPRINT_3B_FRONTEND_BROWSER_QA_REMEDIATION_REPORT.md`

## 11. Validation

| Validation Item                         |                            Result | Evidence                                                                                                          |
| --------------------------------------- | --------------------------------: | ----------------------------------------------------------------------------------------------------------------- |
| Backend health after remediation        |                            Passed | `/hms/api/health` returned healthy status.                                                                        |
| Authenticated service-version endpoint  |                            Passed | `POST /hms/api/billing/service-versions/search` returned HTTP 200.                                                |
| Browser search dialog opens             |                            Passed | Dialog rendered on Create Charge Sheet.                                                                           |
| Browser search loads results            |                            Passed | Result row displayed `QA Charge Sheet Validation Service`.                                                        |
| Results returned                        |                            Passed | Result included `QA-CHARGE-001`, `OTHER`, `₹250.00`, `Each`, `v1`, `2026-01-01`.                                  |
| Selection                               |                            Passed | Browser selected the service result.                                                                              |
| Selected service summary                |                            Passed | Summary displayed service name, code, category, version, approval/status badges, price, unit, and effective date. |
| Existing Charge Sheet payload preserved | Passed by implementation evidence | Frontend still stores selected service as `serviceVersionId`; no payload code changed during remediation.         |
| Console errors                          |                            Passed | No browser console errors captured during validation.                                                             |
| Pagination                              | Not Applicable in current dataset | Only one service version was returned, so no multi-page controls were rendered.                                   |

## 12. Regression Review

Confirmed unchanged:

| Area                 |    Status |
| -------------------- | --------: |
| Backend source code  | Unchanged |
| Frontend source code | Unchanged |
| API contracts        | Unchanged |
| DTOs                 | Unchanged |
| Database schema      | Unchanged |
| Pricing              | Unchanged |
| Tax                  | Unchanged |
| Discount             | Unchanged |
| Billing lifecycle    | Unchanged |
| Patient Search       | Unchanged |
| Architecture         | Unchanged |

## 13. Remaining Technical Debt

| Item                                                                                                        | Severity | Blocks Remediation | Notes                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------- | -------- | -----------------: | ------------------------------------------------------------------------------------------------------------------------------------ |
| Backend dev watcher startup can fail in sandbox with esbuild `spawn EPERM`                                  | Medium   |                 No | Use the approved local runtime method or run outside sandbox when browser QA requires live backend restart.                          |
| Backend package `start` points to `dist/server.js`, while compiled output exists under `dist/src/server.js` | Medium   |                 No | This was worked around by running the correct compiled entry. Recommend addressing in a separate backend runtime maintenance sprint. |
| Pagination could not be fully validated with only one approved service version                              | Low      |                 No | Browser QA rerun should include multi-page service-version dataset if pagination certification is required.                          |

## 14. Final Recommendation

The runtime issue is resolved. Sprint 3B Browser QA should be re-run against the restarted backend runtime.

Final Decision:

🟢 Runtime Issue Resolved

Authorized next governance activity:

`SPRINT_3B_FRONTEND_BROWSER_QA_RERUN_v1.0`

Final Freeze remains unauthorized until Browser QA rerun passes.
