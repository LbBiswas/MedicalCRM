# SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_FINAL_REPORT

## 1. Executive Summary

Sprint8_3C_6A Radiology Billing Mapping Management Certification Re-run was started after the RBAC search permission remediation.

The remediated RBAC gate passed:

- Catalog Manager can search approved-active Billing Service Versions.
- Finance Approver can search approved-active Billing Service Versions.
- Limited User is denied search.
- Anonymous access is denied.

Certification was stopped before creating new certification business data because a P1 financial integrity blocker was identified in the current Radiology order implementation.

The current Radiology order persistence inserts `price_snapshot = 0` for Radiology order items. This contradicts the certification invariant requiring the Radiology Order to show and preserve the mapped Billing Service Version price, expected as `₹3,500.00` for the new certification workflow.

## 2. Previous Certification Failures

Previous failures:

- No separated Catalog Manager, Finance Approver, and Limited User actors.
- `POST /billing/service-versions/search` returned `403 Forbidden` for required certification actors.

Current re-run result:

- Actor separation exists.
- Search RBAC gate is remediated.
- Certification is now blocked by a separate Radiology order financial snapshot issue.

## 3. RBAC Remediation Verification

The RBAC remediation was verified through live local backend API calls against:

- `http://localhost:4000/hms/api`
- Hospital context: `HOSP1`

Result:

| Actor            | `POST /billing/service-versions/search` | Expected | Result |
| ---------------- | --------------------------------------: | -------: | ------ |
| Catalog Manager  |                                   `200` |    `200` | Pass   |
| Finance Approver |                                   `200` |    `200` | Pass   |
| Limited User     |                                   `403` |    `403` | Pass   |
| Anonymous        |                                   `401` |    `401` | Pass   |

## 4. Governance References

Reviewed/used:

- `AGENTS.md`
- `ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0.md`
- `SPRINT8_3C_0_RADIOLOGY_SERVICE_BILLING_MAPPING_DESIGN.md`
- `SPRINT8_3C_0A_RADIOLOGY_BILLING_MAPPING_GOVERNANCE_DECISION.md`
- `SPRINT8_3C_0B_RADIOLOGY_BILLING_MAPPING_OPEN_DECISION_CLOSURE.md`
- `SPRINT8_3C_6A_RBAC_SEARCH_PERMISSION_REMEDIATION_REPORT.md`
- Current backend Radiology, Billing Catalog, Billing Service Version, and Radiology Billing Mapping implementation

## 5. Environment Readiness

Environment status:

- Backend reachable: Yes
- Database reachable: Yes
- Authentication working: Yes
- HOSP1 available: Yes
- Catalog Manager login: Yes
- Finance Approver login: Yes
- Limited User login: Yes
- In-app browser bridge: Not inspectable in this run

Browser limitation:

- The in-app browser automation connection returned no usable page-state/documentation output.
- No screenshots were fabricated.
- API and database/code evidence were used until the P1 stop condition was reached.

## 6. Test Actors

Certification actors:

| Actor            | Email                          | Role                          |
| ---------------- | ------------------------------ | ----------------------------- |
| Catalog Manager  | `catalog.manager@example.com`  | `CERT_CATALOG_MANAGER`        |
| Finance Approver | `finance.approver@example.com` | `CERT_FINANCE_APPROVER`       |
| Limited User     | `billing.viewer@example.com`   | `CERT_LIMITED_BILLING_VIEWER` |

SUPER_ADMIN was not used for maker/checker certification.

## 7. RBAC Matrix

Live API RBAC checks:

| Check                           | Result                                |
| ------------------------------- | ------------------------------------- |
| Catalog Manager search          | `200 Billing service versions loaded` |
| Finance Approver search         | `200 Billing service versions loaded` |
| Limited User search             | `403 Permission denied`               |
| Anonymous search                | `401 Authentication required`         |
| Catalog Manager approve         | `403 Permission denied`               |
| Catalog Manager reject          | `403 Permission denied`               |
| Finance Approver create service | `403 Permission denied`               |
| Finance Approver create version | `403 Permission denied`               |
| Finance Approver submit         | `403 Permission denied`               |
| Limited User create service     | `403 Permission denied`               |
| Limited User approve            | `403 Permission denied`               |

RBAC gate result: Passed.

## 8. Billing Service Creation

Not executed.

Reason:

- Certification stopped before creating new business data because a P1 financial integrity blocker was identified in the Radiology order charge snapshot path.

## 9. Billing Version Creation

Not executed.

Reason:

- Certification stop rule triggered before business data creation.

## 10. Price Entry

Not executed.

Required certification price:

- `₹3,500.00`

P1 blocker:

- Current Radiology order persistence does not preserve the mapped service price in order item `priceSnapshot`.

## 11. Draft Safety

Not executed.

RBAC and implementation review confirmed the Billing Service Version search endpoint defaults to:

- `approvalStatus = APPROVED`
- `status = ACTIVE`

Full draft safety workflow remains uncertified due to P1 stop.

## 12. Submission

Not executed due to P1 stop.

## 13. Maker-Checker

RBAC maker-checker boundary was verified:

- Catalog Manager cannot approve.
- Catalog Manager cannot reject.
- Finance Approver cannot create service.
- Finance Approver cannot create version.
- Finance Approver cannot submit.

Full business lifecycle maker-checker workflow was not executed because certification stopped before new business data creation.

## 14. Approval

Not executed due to P1 stop.

## 15. Activation

Not executed due to P1 stop.

Activation model observed:

- Eligibility depends on approved Billing Service Version, active parent Billing Service, effective period, and hospital scope.
- No separate version-level ACTIVE enum was required by the current implementation.

## 16. Approved-Active Search

RBAC access to approved-active search was verified.

Full new-service eligibility proof was not executed due to P1 stop.

## 17. Immutability

Not executed due to P1 stop.

## 18. Overlap Prevention

Not executed due to P1 stop.

## 19. Radiology Service

Not executed.

Design decision for the stopped run:

- A new Radiology Service would have been used for primary certification to avoid modifying `RSV2026000001` and to preserve `RAD-QA-FIXTURE` regression evidence.

## 20. Billing Mapping

Not executed due to P1 stop.

## 21. Mapping Persistence

Not executed due to P1 stop.

## 22. Service Charge

P1 blocker identified.

Evidence:

- `backend/src/modules/radiology/radiology.repository.ts`
- Radiology order item insert sets `price_snapshot` to `0`.

Relevant implementation line:

- `backend/src/modules/radiology/radiology.repository.ts:133`

Impact:

- The Radiology Order cannot be certified as displaying/preserving `₹3,500.00` as the Service Charge.
- This violates the required invariant: Billing Service Version price must flow to Radiology Order service charge before result approval.

## 23. Radiology Order

Certification failed before Radiology Order creation.

Reason:

- Current order item snapshot implementation would persist `priceSnapshot = 0`.

This is a financial integrity blocker because the required certification chain demands:

`Billing Service Version ₹3,500 → Mapping ₹3,500 → Resolver ₹3,500 → Radiology Order ₹3,500`

The Radiology Order step cannot currently be certified.

## 24. Result Lifecycle

Not executed due to P1 stop.

## 25. Financial Trigger

Not executed due to P1 stop.

Implementation review confirmed the adapter is intended to trigger on approved results, but full financial trigger certification could not continue because the preceding order charge snapshot invariant failed.

## 26. PatientCharge

Not executed due to P1 stop.

## 27. ChargeSheet

Not executed due to P1 stop.

## 28. Duplicate Protection

Not executed due to P1 stop.

## 29. Deactivation

Not executed due to P1 stop.

## 30. Existing RAD-QA Fixture Regression

Not mutated.

Protection decision:

- The primary certification path was stopped before changing Radiology Billing Mapping data.
- `RSV2026000001` was not remapped.
- `RAD-QA-FIXTURE v1` was not modified.

## 31. Limited User Regression

Limited User regression passed for tested protected actions:

- Search denied.
- Create service denied.
- Approve denied.

Lifecycle access remains denied by RBAC.

## 32. Hospital Isolation

HOSP1 tenant context was required by middleware and verified for API calls.

Cross-hospital certification was not testable in this run because the certification stopped at the P1 financial blocker and no second-hospital workflow was executed.

Status:

- Not certified.

## 33. Audit

Audit route middleware exists for the relevant routes.

Audit event verification for the new business workflow was not executed because no new certification business data was created after the P1 stop condition.

## 34. UUID Safety

No browser UI certification was completed.

Code/API review indicates backend DTOs continue to include internal UUIDs for API relationships. UI UUID visibility was not certified because browser evidence was unavailable and workflow certification stopped before UI traversal.

Status:

- Not certified.

## 35. Consultation Fee Safety

No UI workflow was executed.

Code review of the Radiology order and mapping path did not identify consultation-fee terminology in the backend Radiology charge adapter path reviewed, but browser validation was not completed.

Status:

- Not certified.

## 36. Manual Price Override

Manual price override certification was not executed.

P1 blocker remains:

- Order-level financial price snapshot is not derived from the mapped Billing Service Version price.

## 37. Currency

Observed implementation:

- Radiology Billing Mapping response uses `currencyCode = INR`.

Full currency propagation certification was not executed due to P1 stop.

## 38. Lifecycle Model

Observed lifecycle model:

- Billing Service Version approval status governs version approval.
- Billing Service parent status governs active/inactive service eligibility.
- Effective dates govern temporal eligibility.

This model is acceptable in principle, but full lifecycle certification did not continue due to the Radiology order price snapshot blocker.

## 39. Browser QA

Browser QA was attempted but could not produce inspectable page state through the in-app browser automation bridge.

No screenshots were fabricated.

Because a P1 backend financial invariant was found before business data creation, browser QA was not used to continue certification.

## 40. Screenshots

Required screenshots were not created.

Reason:

- Browser automation bridge did not provide usable page state.
- Certification stopped at a P1 backend financial integrity blocker.

## 41. API Evidence

API evidence collected:

| Evidence                                | HTTP Status | Result           |
| --------------------------------------- | ----------: | ---------------- |
| Catalog Manager login                   |       `200` | Login successful |
| Finance Approver login                  |       `200` | Login successful |
| Limited User login                      |       `200` | Login successful |
| Catalog Manager service-version search  |       `200` | Loaded           |
| Finance Approver service-version search |       `200` | Loaded           |
| Limited User service-version search     |       `403` | Denied           |
| Anonymous service-version search        |       `401` | Denied           |
| Catalog Manager approve                 |       `403` | Denied           |
| Catalog Manager reject                  |       `403` | Denied           |
| Finance Approver create service         |       `403` | Denied           |
| Finance Approver create version         |       `403` | Denied           |
| Finance Approver submit                 |       `403` | Denied           |

No credentials are included in this report.

## 42. Database Evidence

Database was reachable.

Reference data observed:

- HOSP1 exists.
- Certification users are active and hospital-scoped.
- Active Patient, Doctor, Radiology Service Category, and Radiology Service records exist.

No manual database mutation was performed.

No new certification business data was created after the P1 stop condition.

## 43. Regression Tests

Regression checks run:

- Backend typecheck: Passed
- Backend lint: Passed
- Backend build: Passed
- Focused backend tests: Passed

Focused test suites:

- `radiology-charge-service.test.ts`
- `radiology-billing-mapping-service.test.ts`
- `service-versions-service.test.ts`
- `certification-actor-rbac-seed.test.ts`

Result:

- 4 test suites passed
- 27 tests passed

## 44. Known Limitations

Known limitations:

- Browser screenshots unavailable due to in-app browser automation limitation.
- Full workflow certification was intentionally stopped at first P1 blocker.
- No new Billing Service, Billing Service Version, Radiology Service, Radiology Order, PatientCharge, or ChargeSheet was created during this re-run after the blocker was identified.

## 45. Certification Decision

🔴 CERTIFICATION FAILED – REMEDIATION REQUIRED

Reason:

- P1 financial integrity blocker: Radiology order item `price_snapshot` is hardcoded to `0`, preventing certification that Radiology Order Service Charge reflects the mapped approved-active Billing Service Version price.

## 46. Next Authorized Governance Step

No downstream certification or next financial phase is authorized.

Required next action:

- Governed remediation for Radiology Order Service Charge Snapshot / Billing Mapping price propagation.

The first blocking issue to remediate is:

- `backend/src/modules/radiology/radiology.repository.ts:133` inserts `price_snapshot = 0` for Radiology order items instead of deriving the read-only service charge from the approved-active Billing Service Version mapping.

After remediation, re-run:

- `SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_v1.0`
