# SPRINT8_3C_6A_RBAC_SEARCH_PERMISSION_REMEDIATION_REPORT

## 1. Executive Summary

Sprint8_3C_6A remediated the RBAC certification blocker for approved-active Billing Service Version search access.

The existing backend permission `billing.service-version.search` was present and correctly enforced by the service-version search route. The issue was isolated to certification actor role assignment: the Catalog Manager and Finance Approver actors did not have the search permission required to load approved-active Billing Service Versions during Radiology Billing Mapping certification.

The remediation assigned the existing permission to only the approved certification roles and preserved least-privilege denial for the Limited User.

## 2. Previous P1 Blocker

Previous blocker:

- `POST /billing/service-versions/search` returned `403 Forbidden` for certification actors that needed approved-active Billing Service Version lookup.

Required behavior:

- Catalog Manager: allow `billing.service-version.search`.
- Finance Approver: allow `billing.service-version.search`.
- Limited User: deny `billing.service-version.search`.

## 3. Root Cause

Root cause was certification RBAC seed role configuration.

The permission constant and route enforcement already existed. The certification roles used for browser QA did not include the required search permission for the two actors authorized to perform Billing Service Version lookup.

## 4. Governance References

This remediation followed:

- SPRINT8_3C_6A_RBAC_SEARCH_PERMISSION_REMEDIATION_v1.0
- Existing Billing Service Version RBAC contract
- Existing maker-checker certification role model
- Existing Radiology Billing Mapping certification flow

No business logic, endpoint contract, DTO, database schema, Prisma schema, frontend workflow, Radiology behavior, or Billing lifecycle logic was changed.

## 5. Existing Permission Analysis

Existing permission confirmed:

- `billing.service-version.search`

Existing enforcement confirmed:

- `POST /billing/service-versions/search`
- `GET /radiology/services/:id/billing-mapping`

No duplicate permission model was introduced.

## 6. Permission Decision

Decision:

- Use the existing `PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH` constant.
- Add the permission only to certification roles that need approved-active Billing Service Version lookup.
- Preserve denial for Limited User.

## 7. Role Assignment Changes

Updated certification seed role definitions:

- `CERT_CATALOG_MANAGER` now includes `billing.service-version.search`.
- `CERT_FINANCE_APPROVER` now includes `billing.service-version.search`.
- `CERT_LIMITED_BILLING_VIEWER` does not include `billing.service-version.search`.

Seed behavior remains idempotent.

## 8. Catalog Manager

Catalog Manager result:

- `billing.service-version.search`: Allowed
- Billing service create/update: Preserved
- Billing service version create/update/submit: Preserved
- Approve/reject/activate/deactivate: Denied

Maker role boundary remains intact.

## 9. Finance Approver

Finance Approver result:

- `billing.service-version.search`: Allowed
- Billing service version approve/reject/activate/deactivate: Preserved
- Billing service create/update: Denied
- Billing service version create/update/submit: Denied

Checker role boundary remains intact.

## 10. Limited User

Limited User result:

- `billing.service-version.search`: Denied
- Lifecycle permissions: Denied
- Create/update permissions: Denied

Least-privilege behavior remains intact.

## 11. Authentication

Authentication behavior was not modified.

Observed endpoint behavior:

- Anonymous request to `POST /billing/service-versions/search`: `401 Unauthorized`
- Authenticated actor without search permission: `403 Forbidden`
- Authenticated authorized certification actors: `200 OK`

## 12. Endpoint Authorization

Live local API authorization matrix:

| Actor            | Endpoint / Action                                | Result             |
| ---------------- | ------------------------------------------------ | ------------------ |
| Catalog Manager  | Search Billing Service Versions                  | `200 OK`           |
| Finance Approver | Search Billing Service Versions                  | `200 OK`           |
| Limited User     | Search Billing Service Versions                  | `403 Forbidden`    |
| Anonymous        | Search Billing Service Versions                  | `401 Unauthorized` |
| Catalog Manager  | Approve Service Version                          | `403 Forbidden`    |
| Catalog Manager  | Reject Service Version                           | `403 Forbidden`    |
| Finance Approver | Create Billing Service                           | `403 Forbidden`    |
| Finance Approver | Create Service Version                           | `403 Forbidden`    |
| Finance Approver | Submit Service Version                           | `403 Forbidden`    |
| Limited User     | Create/Submit/Approve/Reject/Activate/Deactivate | `403 Forbidden`    |

## 13. Hospital Isolation

Hospital context was preserved through the existing authenticated user hospital membership model.

Certification actors remain scoped to `HOSP1`.

No cross-hospital access path was introduced.

## 14. Approved-Active Filtering

Approved-active Billing Service Version search remained governed by the existing search contract and backend filtering behavior.

Live search result confirmed approved-active service versions were returned without granting lifecycle privileges.

## 15. Draft Safety

Draft lifecycle behavior was not changed.

Search permission does not grant draft create, update, submit, approve, reject, activate, or deactivate capability.

## 16. Pending Safety

Pending lifecycle behavior was not changed.

Finance Approver retains checker permissions. Catalog Manager does not receive checker permissions.

## 17. Rejected Safety

Rejected lifecycle behavior was not changed.

The remediation does not alter approval status transitions or rejected-version visibility rules.

## 18. Inactive Safety

Inactive lifecycle behavior was not changed.

The remediation does not alter activation or deactivation rules.

## 19. Maker-Checker Regression

Maker-checker regression was explicitly tested.

Confirmed:

- Catalog Manager can submit but cannot approve or reject.
- Finance Approver can approve and reject but cannot create service, create version, or submit version.
- Limited User has no lifecycle permissions.

## 20. Existing Fixture Regression

Existing fixture regression was preserved.

Live approved-active search returned existing approved-active fixture data, including `RAD-QA-FIXTURE`, without modifying business data.

No fixture creation or mutation was performed by this remediation.

## 21. Seed / Idempotency

The certification actor seed was run twice successfully.

Observed seeded actors:

- `catalog.manager@example.com`
- `finance.approver@example.com`
- `billing.viewer@example.com`

Observed roles:

- `CERT_CATALOG_MANAGER`
- `CERT_FINANCE_APPROVER`
- `CERT_LIMITED_BILLING_VIEWER`

Database verification confirmed:

- `billing.service-version.search` permission count: `1`
- `CERT_CATALOG_MANAGER`: has search permission
- `CERT_FINANCE_APPROVER`: has search permission
- `CERT_LIMITED_BILLING_VIEWER`: does not have search permission

## 22. Backend Tests

Backend validation completed:

- Typecheck: Passed
- Lint: Passed
- Backend build: Passed
- Certification actor RBAC seed test: Passed
- Service Version service tests: Passed
- Radiology Billing Mapping service tests: Passed
- Radiology Charge service tests: Passed

Focused test totals:

- Certification actor RBAC seed: 2 passed
- Related billing/radiology suites: 25 passed

## 23. Frontend Tests

No frontend source changes were required.

Frontend behavior remains dependent on the existing authenticated actor permissions and backend response contracts.

Frontend regression testing was not expanded in this remediation because the defect was isolated to backend certification RBAC seeding.

## 24. Browser QA

Live endpoint certification was performed against the local backend at `http://localhost:4000/hms/api`.

In-app browser screenshot capture was not available through the current automation bridge during this run. This is recorded as a tooling limitation, not a product defect.

## 25. Screenshots

No screenshots were generated.

Reason:

- In-app browser automation did not provide an inspectable browser snapshot during this remediation run.
- Backend API evidence and database verification were available and passed.

## 26. Database Verification

Read-only database verification after idempotent seeding confirmed:

| Item                                               | Result |
| -------------------------------------------------- | ------ |
| Permission `billing.service-version.search` exists | Yes    |
| Permission duplicate count                         | 1      |
| Catalog Manager has search permission              | Yes    |
| Finance Approver has search permission             | Yes    |
| Limited User has search permission                 | No     |

## 27. Security

Security posture after remediation:

- No new RBAC model introduced.
- No permission wildcard introduced.
- No lifecycle permission added to Limited User.
- Maker-checker boundaries preserved.
- Anonymous access remains denied.
- Authenticated unauthorized access remains forbidden.
- Hospital membership scoping remains unchanged.

## 28. Known Limitations

Known limitations:

- Browser screenshot evidence was not captured due to current in-app browser automation limitations.
- This remediation certifies the RBAC search gate only.

This report does not certify:

- Radiology Billing Mapping lifecycle completion
- Billing lifecycle workflow completion
- Charge Adapter financial integration completion
- Full Radiology-to-Billing end-to-end certification

## 29. Final Decision

🟡 RBAC SEARCH REMEDIATION COMPLETE WITH MINOR OBSERVATIONS – RE-CERTIFICATION AUTHORIZED

## 30. Next Authorized Governance Step

Authorize only:

SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_v1.0

SPRINT8_3C_6A may be re-run. The approved-active Billing Service Version search RBAC gate is satisfied.
