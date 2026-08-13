# Enterprise Security Architecture Document

Medical CRM / Hospital Management System Backend

Document status: Review Required  
Depends on: `ENTERPRISE_BACKEND_DESIGN_DOCUMENT.md`, `IMPLEMENTATION_SPECIFICATION_DOCUMENT.md`  
Security framework reference: uploaded `vibe-coding-security-prompts.pdf` and attached security architecture prompt  
Implementation status: Not Started

## 1. Document Positioning

This Enterprise Security Architecture Document extends the BDD and ISD. It does not replace their functional design, database schema, API contracts, or implementation roadmap. The BDD defines what the backend must do. The ISD defines how the backend should be built. This ESAD defines the mandatory security controls that must be built into every implementation milestone.

Security is not a post-development checklist. For this Medical CRM, security controls must be treated as part of the acceptance criteria for every module.

## 2. Source Alignment and Conflict Decisions

### 2.1 Inputs Used

- BDD: multi-hospital architecture, database model, APIs, RBAC, workflows, deployment model.
- ISD: backend folder structure, middleware, migrations, module specs, testing, rollout plan.
- Security Review Framework:
  - Secret leak prevention.
  - Personal data flow audit.
  - Pre-deploy production audit.
  - Deep security audit for auth, payments, input handling.
  - Attacker-perspective review.

### 2.2 Conflict Register

| Topic                  | BDD/ISD Position                                                                      | Security Concern                             | Security Decision                                                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token storage          | Frontend currently stores `authToken` in `localStorage`; ISD preserves compatibility. | `localStorage` tokens are exposed to XSS.    | Mandatory for MVP compatibility: support bearer access token. Recommended production path: short-lived access token in memory and refresh token in HttpOnly, Secure, SameSite cookie. |
| Demo admin credentials | ISD allows demo admin in development seed.                                            | Known credentials are dangerous if deployed. | Mandatory: demo credentials only when `NODE_ENV=development`; production seed must fail if default admin password is present.                                                         |
| API docs route         | ISD exposes `/hms/api/docs`.                                                          | Public docs may reveal attack surface.       | Mandatory: docs require admin auth in staging/production, or are disabled publicly.                                                                                                   |
| Health endpoints       | ISD exposes `/health` and `/ready`.                                                   | Readiness can leak internals.                | Mandatory: `/health` returns generic status; `/ready` is internal/admin-only or network-restricted.                                                                                   |
| Compatibility routes   | BDD/ISD support legacy `/hms/api` paths.                                              | Duplicate routes increase attack surface.    | Mandatory: same middleware stack and permission checks for compatibility and v1 routes; deprecate compatibility routes after frontend migration.                                      |
| Error details          | ISD defines field-level validation errors.                                            | Server internals can leak through errors.    | Mandatory: validation errors may identify fields; server errors never expose stack, SQL, file path, env, or secrets.                                                                  |

## 3. Security Goals

Mandatory goals:

- Protect PHI, PII, credentials, financial records, and hospital operational data.
- Prevent unauthorized cross-hospital access.
- Prevent IDOR across patients, doctors, appointments, invoices, files, and reports.
- Ensure all protected routes use authentication, authorization, validation, and tenant scoping.
- Make audit trails immutable and complete enough for compliance review.
- Keep secrets out of source code, logs, responses, client bundles, and git history.
- Ensure server-side business rules cannot be bypassed by frontend manipulation.

Recommended goals:

- Move refresh token storage to HttpOnly cookies.
- Add MFA for privileged users before production.
- Add object storage malware scanning before production.
- Add centralized SIEM integration for security events.

Future goals:

- OIDC/Keycloak integration.
- ABAC and break-glass workflows.
- Field-level encryption for selected PHI.
- Data loss prevention controls on exports.

## 4. Security Principles

### 4.1 Secure by Design

Every route, table, service, queue, and file operation must include security controls from initial implementation. Security requirements are part of the definition of done.

### 4.2 Least Privilege

Users, database accounts, Redis clients, workers, and API routes receive only the permissions needed for their job. Hospital role membership is scoped per hospital.

### 4.3 Defense in Depth

The system uses layered controls: JWT validation, RBAC, tenant checks, ownership checks, Zod validation, Prisma parameterization, audit logs, rate limits, security headers, encrypted transport, encrypted storage, and monitoring.

### 4.4 Zero Trust

No request is trusted because it came from the frontend, an internal worker, or a known user. Every request and background job must prove identity, scope, and authorization.

### 4.5 Fail Secure

When user, role, hospital, permission, Redis, or validation context cannot be resolved, the request fails closed.

### 4.6 Secure Defaults

Production starts with debug disabled, strict CORS, Helmet headers, no default credentials, required environment validation, private file storage, and deny-by-default RBAC.

## 5. Security Architecture Overview

```mermaid
flowchart TD
  Browser["React Browser Client"] --> TLS["TLS / HTTPS"]
  TLS --> Edge["Reverse Proxy / WAF / Rate Limit"]
  Edge --> API["Express API"]
  API --> SecMW["Security Middleware"]
  SecMW --> Auth["JWT + Session Validation"]
  Auth --> Tenant["Hospital Tenant Guard"]
  Tenant --> RBAC["RBAC / Ownership Policy"]
  RBAC --> Validate["Zod Validation + Mass Assignment Guard"]
  Validate --> Service["Domain Service"]
  Service --> Prisma["Prisma Repository"]
  Prisma --> PG[("PostgreSQL")]
  Service --> Audit["Immutable Audit Log"]
  Service --> Redis[("Redis / BullMQ")]
  Service --> Files["Private File Storage"]
  API --> Logs["Redacted Structured Logs"]
  Logs --> SIEM["Monitoring / Alerts"]
```

Mandatory request gate:

```mermaid
sequenceDiagram
  participant FE as Frontend
  participant API as API
  participant AUTH as Auth Middleware
  participant TEN as Tenant Guard
  participant RBAC as Permission Policy
  participant VAL as Validation
  participant SVC as Service
  participant DB as Database
  FE->>API: Request with token + hospital context
  API->>AUTH: Verify token and session
  AUTH->>TEN: Resolve hospital and membership
  TEN->>RBAC: Check permission and ownership
  RBAC->>VAL: Validate params/query/body
  VAL->>SVC: Execute business use case
  SVC->>DB: Tenant-scoped transaction
  SVC->>DB: Write audit event
  SVC-->>FE: Filtered DTO response
```

## 6. Threat Model

### 6.1 Asset Inventory

| Asset              | Classification             | Examples                                     |
| ------------------ | -------------------------- | -------------------------------------------- |
| Patient records    | Restricted PHI/PII         | demographics, phone, DOB, address, documents |
| Medical records    | Restricted PHI             | diagnosis, treatment, prescriptions, notes   |
| Lab reports        | Restricted PHI             | result text, imaging, attachments            |
| Invoices/payments  | Confidential financial     | invoices, receipts, payment references       |
| JWT/refresh tokens | Restricted security secret | access tokens, refresh tokens, sessions      |
| Hospital data      | Confidential tenant data   | departments, doctors, beds, reports          |
| Files              | Restricted PHI/PII         | documents, PDFs, images                      |
| Audit logs         | Restricted compliance      | who/what/when/where, before/after            |
| Database           | Critical system            | PostgreSQL records and backups               |
| Redis/queues       | Confidential operational   | jobs, cached permissions, notifications      |
| API                | Critical entry point       | REST endpoints                               |
| Secrets            | Critical security material | JWT secrets, DB URL, provider keys           |

### 6.2 Risk Matrix

| Likelihood \ Impact | Low    | Medium | High     | Critical |
| ------------------- | ------ | ------ | -------- | -------- |
| Low                 | Low    | Low    | Medium   | High     |
| Medium              | Low    | Medium | High     | Critical |
| High                | Medium | High   | Critical | Critical |

### 6.3 Asset Threat Table

| Asset             | Threat                               |     Risk | Likelihood |   Impact | Mitigation                                                         | Residual Risk                |
| ----------------- | ------------------------------------ | -------: | ---------: | -------: | ------------------------------------------------------------------ | ---------------------------- |
| Patient records   | IDOR via changed patient ID          | Critical |       High | Critical | Tenant guard, ownership checks, permission middleware, audit reads | Low                          |
| Patient records   | Overexposed API fields               |     High |     Medium |     High | DTO allowlists, field-level filtering, no password/internal fields | Low                          |
| Medical records   | Unauthorized edits after lock        | Critical |     Medium | Critical | Record locking, immutable versions, amendment workflow             | Low                          |
| Medical records   | PHI leaked in logs                   |     High |     Medium |     High | Redaction, logging policy, security tests                          | Low                          |
| Lab reports       | File URL guessing                    | Critical |     Medium | Critical | Private storage, signed URLs, permission checks                    | Low                          |
| Invoices/payments | Client-side price manipulation       | Critical |       High | Critical | Server recalculates totals, idempotency, payment verification      | Low                          |
| JWT tokens        | Token theft through XSS/localStorage |     High |     Medium | Critical | Short TTL, CSP, XSS prevention; future HttpOnly refresh cookie     | Medium                       |
| Refresh tokens    | Replay of old refresh token          |     High |     Medium |     High | Rotation, hashed storage, reuse detection, revocation              | Low                          |
| Hospital data     | Cross-tenant query leakage           | Critical |     Medium | Critical | Required `hospital_id` scoping, repository guards, tests           | Low                          |
| Files             | Malware upload                       |     High |     Medium |     High | MIME sniffing, size limit, malware scan, private bucket            | Medium until scanner enabled |
| Audit logs        | Tampering by admin                   | Critical |        Low | Critical | Append-only table, restricted DB grants, hash chaining recommended | Low                          |
| Database          | SQL injection                        | Critical |     Medium | Critical | Prisma parameterization, no raw SQL without review, tests          | Low                          |
| Redis             | Queue poisoning                      |     High |     Medium |     High | Redis auth/TLS, namespaced queues, validated payloads              | Low                          |
| API               | Brute-force login                    |     High |       High |     High | Rate limits, lockout, MFA, alerts                                  | Low                          |
| Secrets           | Hardcoded credentials                | Critical |     Medium | Critical | Secret scanning, env validation, `.env.example`, rotation policy   | Low                          |

## 7. Identity and Access Management

### 7.1 Authentication Architecture

Mandatory:

- Local email/username and password authentication for initial backend.
- Passwords hashed with Argon2id preferred; bcrypt acceptable if Argon2id is not available.
- Access JWT TTL: 10-15 minutes.
- Refresh token: opaque random token, stored hashed, rotated on use.
- Session ID included in access token.
- Server-side session state stored in `refresh_tokens`.
- Logout revokes refresh token/session.

Recommended:

- HttpOnly, Secure, SameSite cookie for refresh token in production.
- Access token held in memory on frontend after frontend refactor.
- MFA for all admin, billing, doctor, pharmacist, and auditor roles.

### 7.2 Authorization Architecture

Mandatory:

- Deny by default.
- Permissions checked server-side.
- Roles are assigned per `user_hospital`.
- `SUPER_ADMIN` is global but still audited.
- Resource ownership is checked after RBAC.
- Patient self-access is restricted to patient-owned data only.

Authorization decision:

```text
allow = authenticated
  AND user_active
  AND session_valid
  AND hospital_access_valid
  AND permission_present
  AND resource_belongs_to_hospital
  AND ownership_or_policy_satisfied
```

### 7.3 RBAC and Future ABAC

RBAC is mandatory for MVP. ABAC support should be designed through policy functions accepting:

- user
- hospital
- role
- permission
- resource owner
- department
- doctor assignment
- encounter relationship
- emergency/break-glass reason
- time/device/IP risk signals

Future ABAC examples:

- Doctor can view patient medical records only if assigned to appointment, encounter, or admission.
- Nurse can update IPD entries only for assigned ward.
- Billing staff can view clinical diagnosis only when necessary for billing and with restricted fields.

### 7.4 Password Policy

Mandatory:

- Minimum 12 characters for privileged users; minimum 10 for others.
- Block common passwords.
- Password hash only; never plaintext.
- Password reset tokens random, single-use, hashed, 15-minute expiry.
- Account lockout after 5 failed attempts in 15 minutes.
- Reset failed count after successful login.
- No password in logs, responses, analytics, or third-party payloads.

Recommended:

- Password history: last 5 passwords.
- Password expiry only for privileged users if required by policy; otherwise prefer MFA and breached-password checks.
- CAPTCHA after repeated failures, not on first login.

### 7.5 Session Management

Mandatory:

- Idle timeout: 30 minutes for privileged roles, 60 minutes for non-privileged.
- Absolute timeout: 12 hours for privileged roles, 24 hours for non-privileged.
- Concurrent sessions tracked by device/session ID.
- Admin can revoke user sessions.
- Password reset revokes existing sessions.
- Refresh token reuse detection revokes the entire session family.

Recommended:

- Device list in user profile.
- Remember-device only for MFA, not for bypassing authentication.
- Impossible travel detection.

## 8. API Security

### 8.1 Mandatory Controls on Every Protected Endpoint

- JWT validation.
- Session validity check.
- Hospital context resolution.
- Permission check.
- Resource tenant check.
- Ownership/policy check where applicable.
- Zod validation for params, query, body.
- DTO allowlist response filtering.
- Audit logging for PHI, financial, admin, file, and permission events.

### 8.2 IDOR Prevention

For every endpoint accepting an ID:

1. Load resource by ID.
2. Verify resource exists.
3. Verify `resource.hospital_id === context.hospital.id`.
4. Verify user permission.
5. Verify ownership/assignment policy.
6. Return 404 or 403 consistently without leaking cross-tenant existence.

### 8.3 Mass Assignment Protection

Mandatory:

- Never pass `req.body` directly to Prisma.
- Use Zod `strict()` objects.
- Map accepted fields explicitly.
- Server controls `id`, `hospital_id`, `created_by`, `updated_by`, `status` transitions, totals, tax snapshots, role assignments, and audit fields.

### 8.4 Pagination Security

Mandatory:

- Maximum page size: 100.
- Default page size: 10 or 20.
- Sort fields allowlisted.
- Search length limited.
- Search queries parameterized.

### 8.5 Rate Limits

Mandatory minimums:

| Endpoint Type  | Limit                             |
| -------------- | --------------------------------- |
| Login          | 5 attempts/minute/IP and username |
| Password reset | 3/hour/account and IP             |
| Refresh token  | 30/minute/session                 |
| File upload    | 20/hour/user, configurable        |
| Search         | 60/minute/user                    |
| Reports export | 5/hour/user                       |
| Payments       | 10/minute/user with idempotency   |

### 8.6 Replay Protection and Idempotency

Mandatory:

- Payment endpoints require `Idempotency-Key`.
- Invoice finalization should be idempotent.
- Refresh token rotation detects reuse.
- Webhooks, when added, require signature verification and timestamp tolerance.

## 9. Database Security

### 9.1 Database Roles

Mandatory roles:

- Migration role: schema changes only, not used by runtime.
- Runtime API role: CRUD only on required tables, no schema changes.
- Read-only reporting role: read/report views only.
- Backup role: backup/export only.

### 9.2 Connection Security

Mandatory:

- TLS for production database connections.
- Database not publicly exposed.
- Strong generated credentials.
- Connection pooling.
- Credentials stored in secret manager/environment only.

### 9.3 Prisma Security

Mandatory:

- Prefer Prisma query API over raw SQL.
- Raw SQL only with parameter binding and security review.
- No user-controlled column/table names.
- Always include tenant filters in repositories.
- Use transactions for multi-step writes.

### 9.4 Immutable and Protected Records

Mandatory:

- Audit logs are append-only.
- Payments and stock transactions are append-only.
- Finalized invoices are immutable except payment/refund/cancel status.
- Locked medical records can only be amended by versioning.
- Prescriptions dispensed or cancelled cannot be silently edited.

## 10. Data Encryption and Classification

### 10.1 Data Classes

| Classification     | Examples                                                        | Controls                                   |
| ------------------ | --------------------------------------------------------------- | ------------------------------------------ |
| Public             | app name, public hospital contact                               | normal integrity controls                  |
| Internal           | department names, non-sensitive settings                        | auth required                              |
| Confidential       | staff data, invoices, reports                                   | RBAC, audit, TLS, encrypted backups        |
| Restricted PHI/PII | patient, medical records, lab reports, prescriptions, documents | strict RBAC, audit, masking, private files |
| Secrets            | JWT secrets, DB URL, provider keys                              | secret manager/env, rotation, never logged |

### 10.2 Field Protection Table

| Field/Data             | Encrypt at Rest     | Field Encryption                | Hash                                | Mask in UI/API                  | Notes      |
| ---------------------- | ------------------- | ------------------------------- | ----------------------------------- | ------------------------------- | ---------- |
| Password               | DB encrypted volume | No                              | Argon2id/bcrypt                     | Never returned                  | Mandatory  |
| Refresh token          | DB encrypted volume | No                              | SHA-256/HMAC hash                   | Never returned except creation  | Mandatory  |
| JWT secret             | Secret manager      | N/A                             | N/A                                 | Never logged                    | Mandatory  |
| Patient name           | DB encrypted volume | Future optional                 | No                                  | No for permitted users          | PHI        |
| Phone/email            | DB encrypted volume | Future optional                 | Optional search hash                | Mask in lists for limited roles | PII        |
| Document number        | DB encrypted volume | Recommended                     | Optional normalized hash for lookup | Mask by default                 | Restricted |
| Diagnosis/treatment    | DB encrypted volume | Recommended for high compliance | No                                  | Role-filtered                   | PHI        |
| Lab result             | DB encrypted volume | Recommended                     | No                                  | Role-filtered                   | PHI        |
| Invoice totals         | DB encrypted volume | No                              | No                                  | Role-filtered                   | Financial  |
| Payment reference      | DB encrypted volume | Recommended                     | No                                  | Mask except billing/admin       | Financial  |
| Audit log before/after | DB encrypted volume | Recommended for sensitive diffs | Hash chain recommended              | Admin/auditor only              | Immutable  |
| Files                  | Storage encryption  | N/A                             | SHA-256 checksum                    | Private signed access           | PHI/PII    |

### 10.3 Key Management

Mandatory:

- TLS 1.2+ in transit.
- AES-256 storage encryption through managed database/object storage.
- Separate JWT access and refresh secrets.
- Secrets not committed to source.
- `.env` in `.gitignore`.
- `.env.example` placeholders only.

Recommended:

- KMS-managed keys.
- Key rotation every 90-180 days for application secrets.
- Emergency secret rotation runbook.

## 11. File Security

Mandatory:

- Private storage only.
- Multipart upload size limit.
- Server-side MIME validation and magic-byte detection.
- Allowlist file types: PDF, PNG, JPG/JPEG, DOCX where needed.
- Store checksum.
- Rename files to generated storage keys.
- Never serve uploaded files from executable/static app directory.
- Download requires auth, tenant, permission, and owner validation.
- Signed URLs expire in 5 minutes.

Recommended:

- Malware scanning before file becomes available.
- Content disarm and reconstruction for documents if compliance requires it.
- Separate storage buckets by environment.

Retention:

- Medical files follow medical record retention policy.
- Deleted files are soft-deleted first; physical deletion after retention/legal window.
- Audit file access events.

## 12. Audit and Logging

### 12.1 Audit Events

Mandatory audit for:

- Login success/failure.
- Logout/session revocation.
- Password reset request and completion.
- Role/permission changes.
- Hospital membership changes.
- Patient detail read/create/update/delete.
- Medical record read/create/update/lock/amend.
- Lab result read/verify.
- File upload/download/delete.
- Invoice create/finalize/cancel.
- Payment/refund.
- Stock transaction.
- Report export.
- Cross-tenant access denied.

### 12.2 Audit Fields

Capture:

- Who: `actor_user_id`
- What: action and resource type/id
- When: timestamp
- Where: hospital, IP, user agent
- Why: reason when required, such as cancellation/refund/break-glass
- Before/after: redacted diffs
- Request/session: request ID, correlation ID, session ID

### 12.3 Log Classification

| Level    | Use                                                                |
| -------- | ------------------------------------------------------------------ |
| INFO     | normal operational events without PHI                              |
| WARNING  | suspicious but non-critical failures                               |
| SECURITY | auth failures, permission denials, token anomalies                 |
| CRITICAL | suspected breach, tenant leak attempt, audit tamper, payment abuse |

### 12.4 Log Redaction

Never log:

- Passwords.
- Tokens.
- JWT secrets.
- DB URLs.
- Full document numbers.
- Full request bodies containing PHI.
- File contents.

## 13. Multi-Tenant Security

Mandatory:

- Every tenant-owned table includes `hospital_id`.
- Every repository function receives hospital context.
- Tenant-owned queries include hospital filter.
- Cross-hospital access returns 403 or generic 404.
- Background jobs include hospital context and validate it.
- Report/export endpoints are hospital-scoped.
- Cache keys include hospital ID.
- File storage keys include environment and hospital partition.

Repository rule:

```text
No tenant-owned repository method may accept only resource id.
It must accept hospital id + resource id, or enforce an equivalent tenant predicate.
```

## 14. OWASP Top 10 Mapping

| OWASP Risk                    | Medical CRM Attack                                 | Mitigation                                      | Testing                    |
| ----------------------------- | -------------------------------------------------- | ----------------------------------------------- | -------------------------- |
| A01 Broken Access Control     | Change patient/invoice/file ID to another hospital | RBAC, tenant guard, ownership checks            | IDOR integration tests     |
| A02 Cryptographic Failures    | PHI exposed in DB backup or token logs             | TLS, encrypted backups, token redaction         | config and log tests       |
| A03 Injection                 | Search filters or raw SQL abused                   | Zod, Prisma parameterization, no unsafe raw SQL | fuzz and injection tests   |
| A04 Insecure Design           | Client controls billing totals                     | Server-side totals, idempotency, state machines | business logic tests       |
| A05 Security Misconfiguration | CORS `*`, debug errors, public docs                | Helmet, env validation, strict CORS             | pre-deploy audit           |
| A06 Vulnerable Components     | Known vulnerable npm package                       | dependency scanning, lockfile review            | npm audit/SCA              |
| A07 Auth Failures             | Brute force, weak reset tokens                     | rate limits, lockout, secure reset, MFA         | auth security tests        |
| A08 Integrity Failures        | Untrusted uploads or job payloads                  | checksum, malware scan, signed jobs             | file and queue tests       |
| A09 Logging Failures          | No audit for PHI access                            | immutable audit logs and alerts                 | audit coverage tests       |
| A10 SSRF                      | Future URL fetch/import features abused            | no arbitrary URL fetch; allowlist if added      | SSRF tests when applicable |

## 15. Secure Coding Standards

### 15.1 Node/Express

Mandatory:

- Use Helmet.
- Disable `x-powered-by`.
- Central error handler.
- No stack traces to clients.
- No debug/test routes in production.
- Request body limits.
- Strict CORS allowlist.

### 15.2 TypeScript

Mandatory:

- Strict mode.
- No `any` for request DTOs in backend modules.
- Exhaustive status transitions.
- Typed permission constants.

### 15.3 Prisma

Mandatory:

- No direct `req.body` persistence.
- No raw SQL unless reviewed.
- Tenant predicates required.
- Transactions for critical operations.

### 15.4 Secrets and Dependencies

Mandatory:

- Secret scanning before commit/release.
- `.env` ignored.
- `.env.example` only placeholders.
- No sensitive `NEXT_PUBLIC_`, `REACT_APP_`, or `VITE_` variables.
- Dependency scanning in CI.
- Remove debug console logs.

## 16. Security Headers and CORS

Mandatory headers:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy` deny unused browser capabilities.
- CSP configured for frontend deployment.

CORS:

- No wildcard origins in production.
- Allow only configured frontend origins.
- Allow only required methods and headers.
- Credentials only if cookie refresh strategy is enabled.

Cookies, if used:

- `HttpOnly`
- `Secure`
- `SameSite=Lax` or `Strict`
- narrow path
- short max age aligned with session policy

## 17. Background Job and Redis Security

Mandatory:

- Redis requires authentication in non-local environments.
- Redis uses TLS in production if supported.
- Queue payloads contain IDs, not PHI bodies.
- Workers validate job payload schemas.
- Workers re-check permissions or system policy before sensitive work.
- Dead-letter queue reviewed.
- Queue names are environment-scoped.

Critical worker controls:

- Report exports must verify user still has permission at execution time.
- Notification jobs must not include raw PHI in external SMS/email unless approved.
- File scanning jobs must fail closed.

## 18. Monitoring and Alerting

### 18.1 Alert Severity

| Severity | Examples                                                        | Response          |
| -------- | --------------------------------------------------------------- | ----------------- |
| Low      | single validation spike, non-sensitive 404 burst                | observe           |
| Medium   | repeated failed login, repeated upload rejection                | investigate       |
| High     | privilege changes, multiple cross-tenant denials, token reuse   | immediate review  |
| Critical | suspected PHI leak, audit tamper, admin takeover, payment abuse | incident response |

### 18.2 Mandatory Alerts

- 100 failed logins across system in 10 minutes.
- 5 failed logins for same account in 15 minutes.
- Multiple failed OTP/MFA attempts.
- Admin login from new device/location.
- Role or permission changes.
- Refresh token reuse detected.
- Multiple hospital access denials for same user.
- Large or repeated file uploads.
- Report export above threshold.
- Database errors containing permission/connection failures.
- Payment amount anomalies.
- Impossible travel.

## 19. Backup and Disaster Recovery

Mandatory:

- Encrypted daily database backups.
- Point-in-time recovery where managed DB supports it.
- Backup access restricted and audited.
- Restore tested at least quarterly.
- Files backed up with object storage versioning where possible.

Targets:

- RPO: 15 minutes for production database if PITR available; otherwise 24 hours until upgraded.
- RTO: 4 hours for production API/database restore.

Retention:

- Daily backups: 30 days.
- Monthly backups: 12 months.
- Audit logs: minimum 7 years or local legal requirement.
- Medical records: according to applicable medical retention law; do not purge without legal approval.

## 20. Security Testing Strategy

### 20.1 Mandatory Test Categories

- Unit security tests for validators and policies.
- Integration tests for auth, tenant isolation, permissions, ownership.
- IDOR tests for every resource ID endpoint.
- Input fuzzing for search/filter/body fields.
- File upload negative tests.
- Payment and invoice manipulation tests.
- JWT expiry/malformed/replay tests.
- Rate limit tests.
- Audit coverage tests.

### 20.2 Tooling Gates

Mandatory before production:

- Secret scanning.
- Dependency scanning.
- SAST.
- DAST against staging.
- Container scan if Docker is used.
- API fuzz testing for critical endpoints.
- Manual security review for auth, billing, file, and tenant modules.

Recommended:

- Penetration test before real PHI or payments.
- OWASP ASVS checklist review.

## 21. Security Implementation Checklist by Module

| Module          | Required Controls                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------- |
| Auth            | rate limit, lockout, Argon2id/bcrypt, refresh rotation, token revocation, audit login/reset/logout  |
| Users/RBAC      | permission checks, role change audit, hospital-scoped role assignment, no self-privilege escalation |
| Hospitals       | membership checks, tenant isolation, admin-only writes                                              |
| Patients        | PHI audit, document validation, IDOR prevention, DTO filtering, duplicate checks                    |
| Doctors         | hospital scope, license uniqueness, role-limited updates                                            |
| Appointments    | patient/doctor tenant check, slot conflict, status state machine, reminder audit                    |
| Medical Records | lock/amendment model, doctor assignment policy, PHI audit                                           |
| Prescriptions   | integrity after dispense, pharmacy permission, stock transaction linkage                            |
| Lab             | result verification, file security, patient/doctor tenant checks                                    |
| Pharmacy        | stock ledger append-only, FEFO, no expired dispense, low-stock alerts                               |
| Beds/IPD        | one active bed assignment, admission/discharge transaction, ward/role policy                        |
| Billing         | server totals, finalized invoice lock, payment idempotency, refund approval                         |
| Files           | private storage, MIME/magic validation, signed URLs, malware scan hook                              |
| Notifications   | payload minimization, preference checks, read ownership                                             |
| Reports         | export permission, async job permission re-check, PHI minimization                                  |
| Audit           | append-only, restricted read, immutable retention, redacted diffs                                   |

## 22. Secure SDLC

Mandatory stages:

1. Security architecture review before coding each milestone.
2. Threat model update for new modules.
3. Secure code review with checklist.
4. Secret scan before every commit/merge.
5. Dependency review.
6. SAST on pull request.
7. Integration security tests.
8. DAST on staging before release.
9. Release approval with security checklist.
10. Post-deployment monitoring.

Definition of done extension:

- No module is complete until security tests, tenant tests, permission tests, validation tests, and audit requirements pass.

## 23. Compliance Architecture

### 23.1 HIPAA-Aligned Controls

- Unique user identity.
- Access control.
- Audit controls.
- Transmission security.
- Integrity controls for medical records.
- Minimum necessary access.

### 23.2 DPDP India-Aligned Controls

- Purpose limitation.
- Consent tracking where patient-facing flows are added.
- Data minimization.
- Data principal rights support through export/delete/anonymization workflows.
- Breach detection and notification readiness.

### 23.3 GDPR Principles

- Lawful purpose and minimization.
- Right to access/export.
- Right to rectification.
- Retention limits.
- Privacy by design.

Compliance note: this document provides technical architecture, not legal advice. Final retention, consent, breach notification, and regional medical record rules must be confirmed with legal/compliance stakeholders.

## 24. Security Roadmap

### Sprint 1: Security Foundation

Mandatory:

- Env validation.
- Secret hygiene.
- Helmet/security headers.
- CORS allowlist.
- Request IDs.
- Central error handling.
- Redacted logging.
- Auth middleware skeleton.
- Tenant middleware skeleton.
- Permission middleware skeleton.

### Sprint 2: Auth and Session Security

Mandatory:

- Password hashing.
- Login rate limits.
- Account lockout.
- JWT access tokens.
- Refresh token rotation.
- Logout revocation.
- `/auth/me`.
- Auth audit logs.

### Sprint 3: RBAC and Tenant Isolation

Mandatory:

- Roles/permissions seed.
- User-hospital memberships.
- Permission middleware.
- Cross-hospital test suite.
- Admin role-change audit.

### Sprint 4: Patient/Doctor/Department Security

Mandatory:

- PHI DTO filtering.
- Patient document validation.
- IDOR tests.
- Patient detail read audit.
- Doctor and department tenant checks.

### Sprint 5: Appointment and Medical Record Security

Mandatory:

- Appointment conflict control.
- Status state machine.
- Medical record lock/amendment.
- Clinical read/write audit.

### Sprint 6: File and Lab Security

Mandatory:

- Private file storage.
- MIME/magic validation.
- Signed downloads.
- Lab result verification.
- File access audit.

### Sprint 7: Pharmacy and Billing Security

Mandatory:

- Server-side invoice totals.
- Payment idempotency.
- Finalized invoice lock.
- Stock ledger append-only.
- Refund approval policy.

### Sprint 8: Notifications, Reports, Monitoring

Mandatory:

- Notification payload minimization.
- Report export permission re-check.
- Security alerts.
- Audit log reporting.

### Sprint 9: Pre-Production Security Gate

Mandatory:

- Secret scan.
- Dependency scan.
- SAST.
- DAST.
- API fuzz tests.
- Production config audit.
- Backup restore test.
- Human security review for auth, tenant, billing, files.

## 25. Security Review Framework Mapping

The uploaded framework is adopted as release gates:

| Framework Check             | ESAD Gate                                                                        |
| --------------------------- | -------------------------------------------------------------------------------- |
| Secret Leak Prevention      | Secret scan, env-only secrets, `.env.example`, no token/secret logs              |
| Personal Data Flow Audit    | Data classification, DTO filtering, log redaction, third-party minimization      |
| Pre-Deploy Production Audit | production config checklist, headers, rate limits, CORS, error hardening         |
| Deep Security Audit         | auth, payment, input, file, SQL injection, password reset checks                 |
| Attacker Perspective Review | IDOR, login bypass, privilege escalation, feature abuse, internal exposure tests |

## 26. Approval Checklist

Approve before backend coding:

- Token storage strategy for production.
- MFA requirement timing.
- Secret manager choice.
- File malware scanning requirement and provider.
- Audit retention period.
- Backup RPO/RTO.
- Whether `/hms/api/docs` is disabled or admin-only in production.
- Whether field-level encryption is mandatory in MVP or future.
- Whether patient self-service rights workflows are MVP or later.
