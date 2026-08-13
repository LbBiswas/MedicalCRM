# SPRINT8_3D_2_PATIENT_FINANCIAL_WORKSPACE_SOURCE_NAVIGATION_EXPANSION_DISCOVERY_AND_SCOPE_LOCK_REPORT

## 1. Executive Summary

Sprint8_3D_2 discovery confirms that the current Patient Financial Workspace source-navigation architecture is generic in design but implemented safely for Radiology only.

Radiology is already integrated through the generic `sourceNavigation` contract introduced in Sprint8_3D_1. Laboratory and Appointment/Consultation both have actual financial charge producers and stable source references, but neither is ready for safe workspace drill-down because current detail routes and backend validators still depend on internal UUID identifiers. Expanding source navigation to those modules now would either expose UUIDs in the UI or require ungoverned route/API remediation.

Pharmacy, Procedure, Room, Nursing, Doctor/IPD, Emergency, Manual, and Other are not ready as source-navigation candidates because the current implementation does not show complete department charge-source producers or safe module-specific drill-down contracts.

Final decision: 🔴 3D.2 IMPLEMENTATION NOT AUTHORIZED — GOVERNANCE/ARCHITECTURAL GAP

## 2. Objective

Determine which financial source modules can safely participate in the generic Patient Financial Workspace source-navigation architecture without implementation, redesign, UUID exposure, PHI leakage, route drift, RBAC drift, or hospital-isolation risk.

## 3. Scope

Reviewed source-navigation readiness for implemented billing source modules and charge-origin modules:

- Radiology
- Laboratory
- Appointment / Consultation
- Manual billing-origin charges
- Pharmacy
- Procedure
- Room
- Nursing
- Doctor / IPD / Emergency / Other, where represented by billing source enums or adapters

## 4. Explicit Non-Scope

No implementation was performed. This report does not authorize:

- Backend changes
- Frontend changes
- Prisma changes
- Database changes
- API changes
- DTO changes
- Validator changes
- RBAC changes
- Route changes
- Test changes
- Seed or fixture changes
- Source-navigation expansion implementation

## 5. Governance Baseline Reviewed

Reviewed the current Sprint8_3D governance baseline and repository implementation evidence:

- `SPRINT8_3D_0_RADIOLOGY_WORKSPACE_INTEGRATION_DESIGN.md`
- `SPRINT8_3D_0A_RADIOLOGY_WORKSPACE_INTEGRATION_OPEN_DECISION_CLOSURE.md`
- `SPRINT8_3D_1_RADIOLOGY_WORKSPACE_SOURCE_METADATA_IMPLEMENTATION_REPORT.md`
- `SPRINT8_3D_1A_RADIOLOGY_WORKSPACE_SOURCE_METADATA_BROWSER_QA_CERTIFICATION_REPORT.md`
- Billing charge intake and aggregation implementation
- Billing source-navigation resolver
- Laboratory charge automation
- Appointment consultation charge automation
- Radiology route and resolver implementation
- Frontend route constants and route registration
- Backend validators, routes, repositories, and RBAC constants

## 6. Current 3D.1 Architecture

The current architecture follows the approved generic flow:

Patient Financial Workspace -> Financial Charge -> Generic sourceNavigation contract -> Module-specific source resolver -> Permission-aware drill-down

The implemented backend resolver is `backend/src/modules/billing/source-navigation.resolver.ts`.

Current behavior:

- Radiology receives module-specific resolution.
- Non-Radiology modules fall back to a generic base response.
- The base response preserves source metadata but does not provide safe drill-down fields.
- Radiology resolution parses structured `sourceReference`, performs hospital-scoped lookup, returns business identifiers, route, display name, service identifier, line number, and required permission.

The architecture remains generic and should be preserved. The current limitation is module readiness, not the generic contract itself.

## 7. Charge Source Inventory

| Source Module              | Current Evidence                                                                 | Charge Source Exists |     Source Reference Exists | Current Readiness          |
| -------------------------- | -------------------------------------------------------------------------------- | -------------------: | --------------------------: | -------------------------- |
| Radiology                  | Radiology source-navigation resolver, radiology charge adapter, radiology routes |                  Yes |                         Yes | Ready / already integrated |
| Laboratory                 | Laboratory charge automation and adapter                                         |                  Yes |                         Yes | Remediation required       |
| Appointment / Consultation | Appointment consultation charge automation                                       |                  Yes |                         Yes | Remediation required       |
| Manual                     | Billing charge sheet manual source                                               |  Billing-origin only |                    Optional | Out of scope               |
| Pharmacy                   | Unsupported adapter only                                                         | No verified producer | No verified source contract | Out of scope               |
| Procedure                  | Unsupported adapter only                                                         | No verified producer | No verified source contract | Out of scope               |
| Room                       | Unsupported adapter only                                                         | No verified producer | No verified source contract | Out of scope               |
| Nursing                    | Unsupported adapter only                                                         | No verified producer | No verified source contract | Out of scope               |
| Doctor                     | Unsupported adapter behavior / no independent source resolver                    | No verified producer | No verified source contract | Out of scope               |
| IPD                        | Billing enum exists, no safe implemented source-navigation chain confirmed       |        Not confirmed |               Not confirmed | Out of scope               |
| Emergency                  | Billing enum exists, no safe implemented source-navigation chain confirmed       |        Not confirmed |               Not confirmed | Out of scope               |
| Other                      | Billing enum exists, no module-specific source                                   |       Not applicable |              Not applicable | Out of scope               |

## 8. Candidate Module Analysis

### Radiology

Radiology is the only module currently safe for source navigation.

Evidence:

- `BillingSourceModule.RADIOLOGY` is handled by `PrismaSourceNavigationResolver`.
- Source reference pattern is `RAD...:ITEM:{lineNumber}:RADIOLOGY`.
- Lookup is hospital-scoped by `hospitalId`, `orderNumber`, and `deletedAt: null`.
- Target route uses the radiology order business identifier.
- Required permission is `radiology.orders.read`.

Readiness: READY, already implemented in 3D.1.

### Laboratory

Laboratory has a real charge source but is not safe for 3D.2 expansion yet.

Evidence:

- Laboratory charge automation creates billing charges when lab order items reach sample-received behavior.
- Source reference format is `{labOrderNumber}:ITEM:{lineNumber}:LAB`.
- Duplicate protection uses `hospitalId`, `sourceModule`, and `sourceReference`.
- Laboratory UI currently navigates order details using `labOrder.id`.
- Backend `labEntityIdParamsSchema` requires UUID.
- Backend detail routes and repository lookup are UUID-based.

Readiness: REMEDIATION REQUIRED.

### Appointment / Consultation

Appointment has a real consultation charge source but is not safe for 3D.2 expansion yet.

Evidence:

- Appointment consultation charge automation creates a billing charge when an appointment is confirmed.
- Source reference format is `{appointmentNumber}:CONSULTATION`.
- Appointment number is a stable business identifier.
- Backend `appointmentIdParamsSchema` requires UUID.
- Detail/update/cancel routes use `:id` as UUID.
- A stable business-identifier detail route was not verified.

Readiness: REMEDIATION REQUIRED.

### Manual Billing Charges

Manual charges originate inside Billing. They do not represent an external clinical/department source that requires drill-down.

Readiness: OUT OF SCOPE.

### Pharmacy, Procedure, Room, Nursing, Doctor, IPD, Emergency, Other

The billing source enum and unsupported adapter placeholders exist, but current implementation evidence does not show complete charge-source producers, stable source references, safe business-ID routes, or source-navigation resolvers.

Readiness: OUT OF SCOPE.

## 9. Business Identifier Analysis

| Module                                | Business Identifier                            |           UI-Safe Today | Notes                                                         |
| ------------------------------------- | ---------------------------------------------- | ----------------------: | ------------------------------------------------------------- |
| Radiology                             | `RAD...` order number, `RSV...` service number |                     Yes | Implemented in source navigation                              |
| Laboratory                            | Lab order number, test/service snapshots       |                 Partial | Business IDs exist, but detail route/backend lookup use UUID  |
| Appointment                           | Appointment number                             |                 Partial | Appointment number exists, but backend detail route uses UUID |
| Manual                                | Charge sheet / charge number                   | Yes for billing display | No external source drill-down                                 |
| Pharmacy / Procedure / Room / Nursing | Not verified                                   |                      No | No implemented source-navigation-ready producer               |

Business identifier policy blocks Laboratory and Appointment from immediate source-navigation expansion because drilling down through UUID route parameters would expose internal identifiers.

## 10. Route Analysis

| Module        | Current Route Evidence                                                                                     | Route Safe for Source Navigation |
| ------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------: |
| Radiology     | `/radiology/orders/:id` accepts business identifier and resolver returns `/radiology/orders/{orderNumber}` |                              Yes |
| Laboratory    | `/laboratory/orders/:id`; UI passes `labOrder.id`; backend validates UUID                                  |                               No |
| Appointment   | Backend routes use `/appointments/:id`, `/appointments/:id/cancel`; validator requires UUID                |                               No |
| Manual        | Billing workspace route only                                                                               |                   Not applicable |
| Other modules | No complete source drill-down route verified                                                               |                               No |

Route remediation is required before Laboratory or Appointment can be added to `sourceNavigation`.

## 11. RBAC Analysis

| Module        | Permission Evidence                                                              | RBAC Readiness                       |
| ------------- | -------------------------------------------------------------------------------- | ------------------------------------ |
| Radiology     | `radiology.orders.read`; patient history/result permissions separately available | Ready                                |
| Laboratory    | `lab_orders.read`, `lab_results.read`                                            | Needs PHI boundary decision          |
| Appointment   | `appointments.read`                                                              | Needs clinical/PHI boundary decision |
| Manual        | Billing permissions only                                                         | Not source-navigation scope          |
| Other modules | Not verified as complete                                                         | Not ready                            |

RBAC must remain module-specific. The workspace must not infer permissions through frontend conditionals.

## 12. PHI Classification

| Module        | PHI Risk                                                                         | Required Guardrail                                                            |
| ------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Radiology     | Moderate; order details may contain clinical context, results are more sensitive | Keep order route separate from result/history permission                      |
| Laboratory    | High; result pages may expose values, interpretation, abnormal flags             | Drill-down target must be order summary unless `lab_results.read` is required |
| Appointment   | Moderate to high; chief complaint and notes may expose clinical data             | Drill-down must respect appointment clinical visibility rules                 |
| Manual        | Financial data only                                                              | Use Billing permissions                                                       |
| Other modules | Unknown                                                                          | Not ready without PHI classification                                          |

## 13. Hospital Isolation Analysis

Radiology source navigation is hospital-scoped in the resolver.

Laboratory and Appointment repositories show hospital-scoped query patterns, but source-navigation readiness requires business-identifier lookups scoped by hospital. Those lookups were not verified as implemented for detail routing.

Hospital isolation is therefore:

- Ready for Radiology
- Conceptually achievable for Laboratory and Appointment
- Not implementation-ready for expansion until business-ID lookup contracts exist

## 14. Generic Contract Compatibility

The generic `sourceNavigation` read model is compatible with all future source modules if each module can provide:

- `sourceModule`
- `sourceReference`
- `sourceBusinessIdentifier`
- `sourceLineNumber`, where applicable
- `sourceServiceIdentifier`, where applicable
- `sourceDisplayName`
- `targetRoute`
- `requiredPermission`
- Hospital-scoped lookup
- No UUID exposure
- PHI-safe route target

Radiology satisfies the contract today. Laboratory and Appointment can satisfy it after route and lookup remediation. Other modules cannot yet be certified.

## 15. SourceReference Dependency Analysis

| Module        | Source Reference                         |    Parseable | Dependency Risk                    |
| ------------- | ---------------------------------------- | -----------: | ---------------------------------- |
| Radiology     | `RAD...:ITEM:{lineNumber}:RADIOLOGY`     |          Yes | Low                                |
| Laboratory    | `{labOrderNumber}:ITEM:{lineNumber}:LAB` |          Yes | Medium, route contract missing     |
| Appointment   | `{appointmentNumber}:CONSULTATION`       |          Yes | Medium, route contract missing     |
| Manual        | Optional/free-form                       | Not reliably | Not a source drill-down dependency |
| Other modules | Not verified                             |           No | High                               |

## 16. Regression Risk Analysis

| Risk                                                 | Impact                              | Current Status          |
| ---------------------------------------------------- | ----------------------------------- | ----------------------- |
| Adding Laboratory source navigation with UUID route  | Business identifier violation       | Blocking                |
| Adding Appointment source navigation with UUID route | Business identifier violation       | Blocking                |
| Linking directly to Lab results                      | PHI exposure risk                   | Blocking until governed |
| Frontend per-module conditionals                     | Architecture drift                  | Must be avoided         |
| Adding unsupported modules                           | Broken drill-down / false readiness | Blocking                |
| Changing Radiology baseline                          | Regression risk                     | Not required            |

## 17. Ready Candidates

Only Radiology is ready.

Radiology is already implemented and certified as the 3D.1 baseline, so it is not a new expansion candidate for 3D.2.

No additional module is currently ready for immediate 3D.2 implementation.

## 18. Remediation Candidates

Laboratory and Appointment / Consultation are valid remediation candidates.

Required remediation for Laboratory:

- Business-identifier order detail route support
- Backend lookup by lab order number with hospital scoping
- Frontend navigation using lab order number, not UUID
- PHI-safe target route decision for order detail versus result detail
- Source-navigation resolver design after route remediation

Required remediation for Appointment:

- Business-identifier appointment detail route support
- Backend lookup by appointment number with hospital scoping
- Frontend navigation using appointment number, not UUID
- Clinical/PHI-safe target route decision
- Source-navigation resolver design after route remediation

## 19. Out-of-Scope Candidates

Out-of-scope for 3D.2:

- Manual billing charges
- Pharmacy
- Procedure
- Room
- Nursing
- Doctor
- IPD
- Emergency
- Other

These modules do not currently have enough verified source-charge producer, business-ID route, RBAC, PHI, and hospital-isolation evidence for safe participation in generic source navigation.

## 20. Recommended 3D.2 Scope

Recommended 3D.2 implementation scope: none.

Recommended controlled next activity:

`SPRINT8_3D_2A_LABORATORY_AND_APPOINTMENT_BUSINESS_IDENTIFIER_NAVIGATION_REMEDIATION_v1.0`

This next activity should remediate only the prerequisites blocking source-navigation expansion:

- Laboratory business-identifier detail lookup and route readiness
- Appointment business-identifier detail lookup and route readiness
- PHI-safe drill-down target decisions
- Permission mapping confirmation
- Hospital-scoped lookup confirmation

After remediation, a new source-navigation expansion implementation can be governed.

## 21. Architecture Decision

The generic source-navigation architecture is preserved.

Decision:

- Do not add frontend module-specific conditional navigation.
- Do not expose UUIDs in workspace source links.
- Do not force Laboratory or Appointment into source navigation before business-ID detail contracts exist.
- Do not expand to unsupported modules.
- Keep Radiology as the certified 3D.1 reference implementation.

## 22. Implementation Dependencies

Source-navigation expansion depends on:

- Stable business identifiers per source module
- Business-ID detail route support
- Hospital-scoped backend lookup by business identifier
- Module-specific RBAC mapping
- PHI-safe target route selection
- Source reference parser per source module
- Generic resolver registration without frontend conditional branching

## 23. Risks

| Risk                                                       | Severity | Mitigation                                              |
| ---------------------------------------------------------- | -------- | ------------------------------------------------------- |
| UUID exposure through Laboratory or Appointment drill-down | P0       | Do not authorize expansion before business-ID routes    |
| PHI exposure through result or clinical detail pages       | P0       | Define permissioned target routes before implementation |
| Frontend conditional spaghetti                             | P1       | Keep resolver-driven generic contract                   |
| Unsupported modules included prematurely                   | P1       | Keep out of scope until charge producers exist          |
| Hospital isolation regression                              | P1       | Require hospital-scoped business-ID lookups             |

## 24. P0/P1 Blockers

P0 blockers:

- Laboratory detail route and backend validator currently require UUID.
- Appointment detail route and backend validator currently require UUID.
- Laboratory PHI boundary for order versus result drill-down is not frozen.
- Appointment clinical data boundary is not frozen.

P1 blockers:

- No verified source-navigation-ready producers for Pharmacy, Procedure, Room, Nursing, Doctor, IPD, Emergency, or Other.
- Source-navigation expansion would require new resolver logic that must be governed after prerequisite remediation.

## 25. Final Decision

🔴 3D.2 IMPLEMENTATION NOT AUTHORIZED — GOVERNANCE/ARCHITECTURAL GAP

Reason:

Radiology is already implemented and certified. No additional module currently satisfies all readiness requirements for safe generic source-navigation expansion without UUID exposure, route remediation, or PHI boundary clarification.

## 26. Exact Authorized Next Step

Authorize only:

`SPRINT8_3D_2A_LABORATORY_AND_APPOINTMENT_BUSINESS_IDENTIFIER_NAVIGATION_REMEDIATION_v1.0`

This next step should address the blocking business-identifier routing, backend lookup, permission, PHI, and hospital-isolation prerequisites. It must not implement broad source-navigation expansion until those prerequisites are certified.
