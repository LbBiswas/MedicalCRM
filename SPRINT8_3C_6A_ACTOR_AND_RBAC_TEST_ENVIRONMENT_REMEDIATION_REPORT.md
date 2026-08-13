# SPRINT8_3C_6A_ACTOR_AND_RBAC_TEST_ENVIRONMENT_REMEDIATION_REPORT

## 1. Executive Summary

Sprint 8.3C.6A Actor and RBAC Test Environment Remediation provisioned the missing certification actor set required to re-run Radiology Billing Mapping Management Certification.

Three distinct, active, hospital-scoped users now exist:

- Catalog Manager: `catalog.manager@example.com`
- Finance Approver: `finance.approver@example.com`
- Limited User: `billing.viewer@example.com`

The remediation used the existing Prisma/IAM/RBAC model and did not weaken authorization, bypass authentication, alter approval logic, or modify Billing/Radiology financial business data.

Final Decision: 🟡 ACTOR + RBAC REMEDIATION COMPLETE WITH MINOR OBSERVATIONS – RE-CERTIFICATION AUTHORIZED

## 2. Original P1 Blocker

The prior certification failed because only one live certification-capable user existed:

- `admin@example.com`
- Role: `SUPER_ADMIN`

This prevented maker/checker certification.

Original blocker:

- P1 – MAKER/CHECKER CERTIFICATION BLOCKED

## 3. Governance References

Reviewed and followed:

- `AGENTS.md`
- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_3C_6B_ENTERPRISE_BILLING_SERVICE_VERSION_MANAGEMENT_GAP_ANALYSIS_REPORT.md`
- `SPRINT8_3C_7_ENTERPRISE_BILLING_CATALOG_MANAGEMENT_FOUNDATION_REPORT.md`
- `SPRINT8_3C_8_BILLING_SERVICE_VERSION_APPROVAL_AND_ACTIVATION_WORKFLOW_REPORT.md`
- `SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_REPORT.md`
- Current Prisma schema
- Current Auth/RBAC middleware
- Current seed conventions

## 4. Current IAM Architecture

The existing IAM model is:

- `User`
- `Hospital`
- `UserHospital`
- `Role`
- `Permission`
- `RolePermission`
- `UserHospitalRole`
- `RefreshToken`

Authentication uses:

- JWT access token
- Refresh token session persistence
- bcrypt password hashing through the existing `passwordService`
- active user and active hospital membership checks

## 5. Current RBAC Architecture

RBAC is enforced server-side through:

- `authMiddleware`
- `tenantMiddleware`
- `requirePermission`

Permissions are loaded from hospital-scoped role membership. Frontend permissions are display helpers only and are not the security boundary.

## 6. Actor Design

Dedicated certification roles were created because no existing Catalog Manager or Finance Approver role existed.

Role codes:

- `CERT_CATALOG_MANAGER`
- `CERT_FINANCE_APPROVER`
- `CERT_LIMITED_BILLING_VIEWER`

All roles are scoped to certification and use least privilege.

## 7. Catalog Manager

User:

- Username: `catalog.manager`
- Email: `catalog.manager@example.com`
- Display Name: `Certification Catalog Manager`
- Hospital: `HOSP1 / City General Hospital`
- Role: `CERT_CATALOG_MANAGER`

Permissions:

- `auth.me`
- `auth.logout`
- `billing.service.read`
- `billing.service.create`
- `billing.service.update`
- `billing.service-version.read`
- `billing.service-version.create`
- `billing.service-version.update`
- `billing.service-version.submit`

Explicitly not granted:

- `billing.service-version.approve`
- `billing.service-version.reject`
- `billing.service-version.activate`
- `billing.service-version.deactivate`

## 8. Finance Approver

User:

- Username: `finance.approver`
- Email: `finance.approver@example.com`
- Display Name: `Certification Finance Approver`
- Hospital: `HOSP1 / City General Hospital`
- Role: `CERT_FINANCE_APPROVER`

Permissions:

- `auth.me`
- `auth.logout`
- `billing.service.read`
- `billing.service-version.read`
- `billing.service-version.approve`
- `billing.service-version.reject`
- `billing.service-version.activate`
- `billing.service-version.deactivate`

Explicitly not granted:

- `billing.service.create`
- `billing.service.update`
- `billing.service-version.create`
- `billing.service-version.update`
- `billing.service-version.submit`

## 9. Limited/Unauthorized User

User:

- Username: `billing.viewer`
- Email: `billing.viewer@example.com`
- Display Name: `Certification Limited User`
- Hospital: `HOSP1 / City General Hospital`
- Role: `CERT_LIMITED_BILLING_VIEWER`

Permissions:

- `auth.me`
- `auth.logout`
- `billing.service.read`
- `billing.service-version.read`

Explicitly not granted:

- create
- update
- submit
- approve
- reject
- activate
- deactivate

## 10. Hospital Scope

All three certification users are active and scoped to:

- Hospital Code: `HOSP1`
- Hospital Name: `City General Hospital`

## 11. Permission Matrix

| Actor            | Create Service | Create Version | Submit | Approve | Reject | Activate | Deactivate |
| ---------------- | -------------: | -------------: | -----: | ------: | -----: | -------: | ---------: |
| Catalog Manager  |          ALLOW |          ALLOW |  ALLOW |    DENY |   DENY |     DENY |       DENY |
| Finance Approver |           DENY |           DENY |   DENY |   ALLOW |  ALLOW |    ALLOW |      ALLOW |
| Limited User     |           DENY |           DENY |   DENY |    DENY |   DENY |     DENY |       DENY |

Read access:

- Catalog Manager: ALLOW
- Finance Approver: ALLOW
- Limited User: ALLOW

## 12. Seed/Provisioning Changes

Created:

- `backend/prisma/seed-certification-actors.ts`

Modified:

- `backend/package.json`

Added script:

- `npm run prisma:seed:cert-actors`

The script is idempotent and:

- upserts required certification roles
- upserts required certification permissions if missing
- assigns exact role-permission sets
- upserts the three certification users
- creates/updates active HOSP1 memberships
- assigns exactly one certification role per certification user
- revokes prior sessions for those certification users
- does not create Billing Services
- does not create Billing Service Versions
- does not modify Radiology Services
- does not modify Radiology mapping
- does not modify charge, invoice, payment, receipt, refund, or ledger data

Controlled development/test credential:

- `CertPass123!`

This follows the repository's existing development seed credential convention and is not production credential material.

## 13. Authentication Verification

Real API login verification passed for all users:

| Actor            | Login Result | Role Returned                 |
| ---------------- | -----------: | ----------------------------- |
| Catalog Manager  |          200 | `CERT_CATALOG_MANAGER`        |
| Finance Approver |          200 | `CERT_FINANCE_APPROVER`       |
| Limited User     |          200 | `CERT_LIMITED_BILLING_VIEWER` |

## 14. Maker-Checker Verification

Maker/checker separation is now possible because:

- Catalog Manager and Finance Approver are distinct active users.
- Catalog Manager can submit but cannot approve.
- Finance Approver can approve/reject but cannot create/submit.

Actual lifecycle certification should be performed in the next re-run sprint.

## 15. Creator Self-Approval Test

Non-mutating backend authorization probe:

- Catalog Manager calling approval endpoint received `403 Permission denied`.

This confirms the Catalog Manager role cannot approve through RBAC.

The full domain self-approval rule with a real submitted version remains part of the next Sprint 8.3C.6A re-certification because this remediation sprint avoided creating Billing Service business data.

## 16. Finance Approval Test

Non-mutating backend authorization probe:

- Finance Approver calling approval endpoint against a nonexistent certification service/version received `404 Billing service version not found`.

This confirms the Finance Approver passed RBAC and reached domain lookup.

## 17. Unauthorized Tests

Backend probes confirmed Limited User denial:

- Create Service: `403 Permission denied`
- Create Version: `403 Permission denied`
- Submit: `403 Permission denied`
- Approve: `403 Permission denied`
- Reject: `403 Permission denied`
- Activate: `403 Permission denied`
- Deactivate: `403 Permission denied`

## 18. Direct URL Authorization

Backend direct endpoint authorization was verified by direct API calls with each actor token.

Result:

- Hidden UI controls are not the only control.
- Backend RBAC enforces protected actions.

## 19. Session Isolation

The seed revokes active sessions for the three certification users on each run. API login checks were performed separately per actor and returned actor-specific roles.

Browser session switching could not be observed due the browser bridge limitation noted below.

## 20. Idempotency

`npm run prisma:seed:cert-actors` was executed more than once successfully.

No duplicate certification users, roles, permissions, or memberships were created.

## 21. Database Evidence

Seed output confirmed:

- `billing.viewer@example.com` active in `HOSP1`
- `catalog.manager@example.com` active in `HOSP1`
- `finance.approver@example.com` active in `HOSP1`

Each user has exactly one certification role assignment through the HOSP1 membership.

## 22. Browser Evidence

In-app browser tooling was attempted, but the bridge did not return inspectable tab/documentation state during this run.

Result:

- Browser screenshots were not captured.
- API authentication confirms credentials work through the real backend login flow.
- Browser evidence should be captured during the 8.3C.6A re-certification re-run when the browser bridge is responsive.

## 23. Screenshots

No screenshots were captured because the in-app browser bridge did not provide inspectable state.

This is a tooling observation, not an IAM/RBAC provisioning failure.

## 24. Backend Tests

Commands executed:

- `npm run prisma:seed:cert-actors` – passed
- `npm run prisma:seed:cert-actors` repeated – passed
- API login probe for all actors – passed
- API RBAC matrix probe – passed
- `npm run typecheck` – passed
- `npm run lint -- --quiet prisma/seed-certification-actors.ts` – passed
- `npm run build` – passed

## 25. Frontend Tests

No frontend source was modified.

Frontend browser visibility checks remain pending for the 8.3C.6A re-certification re-run because the in-app browser bridge did not provide inspectable state in this remediation run.

## 26. Existing Fixture Protection

The dedicated actor seed script does not call the existing Radiology billing certification fixture seed.

Protected fixture not modified by this remediation:

- `RSV2026000001`
- `RAD-QA-FIXTURE v1`
- ₹2,500 INR fixture mapping

## 27. No Business Data Changes

No Billing/Radiology financial business records were created or modified by this remediation sprint.

Not modified:

- Billing Service production records
- Billing Service Version production records
- Radiology orders
- PatientCharge
- ChargeSheet
- Invoice
- Payment
- Receipt
- Refund
- Ledger
- Radiology mapping

## 28. Known Limitations

- Browser screenshots were not captured due in-app browser tooling limitations.
- Full lifecycle self-approval with a real submitted Billing Service Version was intentionally left for the 8.3C.6A re-certification sprint to avoid business data changes in this remediation sprint.
- Version-level lifecycle metadata observations from Sprint 8.3C.8 remain unchanged.

## 29. Certification Readiness

The mandatory Test Actor gate that blocked Sprint 8.3C.6A has been remediated:

- Catalog Manager exists.
- Finance Approver exists.
- Limited User exists.
- All are separate active users.
- All are HOSP1-scoped.
- Backend RBAC enforces the intended separation.
- SUPER_ADMIN remains intact.
- Existing financial fixtures remain untouched.

SPRINT8_3C_6A may now be re-run because the mandatory Test Actor gate has been satisfied.

## 30. Final Decision

🟡 ACTOR + RBAC REMEDIATION COMPLETE WITH MINOR OBSERVATIONS – RE-CERTIFICATION AUTHORIZED

## 31. Next Authorized Governance Step

`SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_v1.0`
