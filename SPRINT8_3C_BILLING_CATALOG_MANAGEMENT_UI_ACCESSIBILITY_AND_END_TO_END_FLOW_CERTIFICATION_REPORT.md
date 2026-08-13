# SPRINT8_3C_BILLING_CATALOG_MANAGEMENT_UI_ACCESSIBILITY_AND_END_TO_END_FLOW_CERTIFICATION_REPORT.md

## 1. Executive Summary

The current codebase contains an implemented Billing Catalog Management UI and backend lifecycle for Billing Services and Billing Service Versions. A normal authorized user can reach Billing Services through the Billing module navigation, create a Billing Service, open service detail by business identifier, create a draft Billing Service Version, enter a governed price, submit it, and a separate approver can approve it subject to backend maker-checker enforcement.

Radiology billing configuration is implemented as a consumer of approved Billing Service Versions. Radiology mapping saves the selected approved Billing Service Version internally, and Radiology charge automation resolves that governed version when a radiology result item reaches approved status.

Certification is not green because the required live in-app browser E2E journey could not be completed in this run: browser tooling was initialized but did not return inspectable tab/action output. Automated and code evidence supports implementation existence and contract behavior, but live operational browser proof for separate certification actors, price entry, approval, radiology mapping, order snapshot, and PatientCharge creation was not captured.

Final decision: 🟡 IMPLEMENTATION EXISTS BUT OPERATIONAL/CERTIFICATION OBSERVATIONS REMAIN — CONTROLLED REMEDIATION OR RE-CERTIFICATION REQUIRED

## 2. Certification Objective

Certify whether an authorized real user can enter the HMS application through normal UI and complete the governed Billing Catalog lifecycle:

Catalog Manager creates a service and version, enters price, submits version, Finance Approver approves, the version becomes eligible, Radiology maps the version, Radiology Order snapshots the governed price, and Radiology result approval creates exactly one governed PatientCharge.

## 3. Exact User Question Being Certified

Can a normal authorized user set a Billing Service price from an accessible upstream Billing UI, then prove that the exact approved amount flows into Radiology mapping, RadiologyOrderItem.priceSnapshot, and PatientCharge without duplicate charges?

Certification answer: code-supported and test-supported, but not browser-certified in this run.

## 4. Historical Sprint Baseline

Historical reports reviewed as baseline evidence include:

- `SPRINT8_3C_6B_ENTERPRISE_BILLING_SERVICE_VERSION_MANAGEMENT_GAP_ANALYSIS_REPORT.md`
- `SPRINT8_3C_7_ENTERPRISE_BILLING_CATALOG_MANAGEMENT_FOUNDATION_REPORT.md`
- `SPRINT8_3C_8_BILLING_SERVICE_VERSION_APPROVAL_AND_ACTIVATION_WORKFLOW_REPORT.md`
- `SPRINT8_3C_6_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_UI_AND_LIFECYCLE_REPORT.md`
- `SPRINT8_3C_6A_RBAC_SEARCH_PERMISSION_REMEDIATION_REPORT.md`
- `SPRINT8_3C_6A_RADIOLOGY_ORDER_SERVICE_CHARGE_SNAPSHOT_REMEDIATION_REPORT.md`
- `SPRINT8_3C_6A_RADIOLOGY_BILLING_MAPPING_MANAGEMENT_CERTIFICATION_RE_RUN_FINAL_REPORT_v2.md`

Historical reports were treated as context only. Current code was treated as source of truth.

## 5. Actual Codebase vs Historical Report Comparison

The current implementation matches the major historical claim that Billing Catalog Management exists and is accessible through Billing navigation.

Confirmed current code:

- Billing Services UI exists at `/billing/services`.
- Billing Service detail exists at `/billing/services/:serviceCode`.
- Version lifecycle backend routes exist for create, submit, approve, reject, activate, and deactivate.
- Radiology billing mapping UI consumes approved Billing Service Versions.
- Radiology charge automation uses the mapped service version and protects duplicate source references.

Observed differences or limitations:

- Currency is not independently persisted on `BillingServiceVersion`; the current implementation displays INR convention.
- Approved-version search returns approved versions under active Billing Services; effective-date enforcement is performed by Radiology mapping validation, not by the generic approved-version search repository.
- Browser E2E evidence was unavailable in this certification run.

## 6. Billing Catalog Architecture Overview

Billing Catalog is split into:

- Frontend pages: `BillingServicesPage` and `BillingServiceDetailPage`.
- Frontend APIs/hooks: `billingCatalogApi`, `useBillingCatalog`, and `useBillingServiceVersions`.
- Backend catalog management routes and service: `catalog-management.routes.ts`, `catalog-management.service.ts`.
- Backend approved-version lookup: `service-versions.routes.ts`, `service-versions.service.ts`.
- Radiology consumer mapping: `RadiologyBillingMappingPanel`, `radiology-billing-mapping.service.ts`.
- Radiology charge automation: `radiology-charge.service.ts`.

The architecture preserves Billing as price/version owner and Radiology as consumer/mapping owner.

## 7. Where Billing Service Data Is Created

Billing Service data is created from:

- UI route: `/billing/services`
- Page: `src/features/billing/pages/BillingServicesPage.tsx`
- Action: `Create Billing Service`
- API: `POST /hms/api/billing/services`
- Backend route: `backend/src/modules/billing/catalog-management.routes.ts`
- Backend service: `BillingCatalogManagementService.createService`
- Persistence: `BillingService`

Fields captured by UI:

- `Service Code`
- `Service Name`
- `Category`

The UI normalizes `serviceCode` and `category` to uppercase before submission.

## 8. Exact Price Entry Location

An authorized user sets the price on:

- Route: `/billing/services/:serviceCode`
- Page: `BillingServiceDetailPage`
- Dialog/action: `Create Version`
- Field label: `Price`
- Frontend field name: `price`
- API: `POST /hms/api/billing/services/:serviceCode/versions`
- Backend DTO field: `price`
- Database model/field: `BillingServiceVersion.price`

Answer:

An authorized user sets ₹X at `/billing/services/:serviceCode` using the `Create Version` dialog `Price` field. The frontend calls `POST /billing/services/:serviceCode/versions` with `price`, and the backend persists it to `BillingServiceVersion.price` as a Prisma Decimal.

## 9. Exact Price Field and Persistence Path

Price path:

UI `Price`
→ frontend create-version form state `price`
→ mutation `useCreateBillingServiceVersion(serviceCode)`
→ API payload `{ price: Number(price), unit, effectiveFrom, effectiveTo }`
→ backend `createBillingServiceVersionSchema.price`
→ `BillingCatalogManagementService.createVersion`
→ `new Prisma.Decimal(input.price)`
→ `BillingServiceVersion.price`
→ mapper/read model
→ approved-version lookup DTO `price`
→ Radiology mapping selected service version
→ Radiology mapping response `amount` / `price`
→ Radiology order item `priceSnapshot`
→ Radiology charge intake item amount.

Validation rules:

- Numeric.
- Non-negative.
- Finite.
- Maximum two decimal places.

## 10. Billing Service List Accessibility

Billing Service list is accessible through normal application UI:

- Billing landing page card: `Billing Services`
- Billing subnavigation item: `Billing Services`
- Route: `/billing/services`
- Required frontend permission: `billing.service.read`

This is not a hidden manual-only route.

## 11. Router Analysis

Registered frontend routes:

- `/billing/services`
- `/billing/services/:serviceCode`

Router protection:

- Parent Billing route is guarded by billing-related permissions.
- `/billing/services` is guarded by `billing.service.read`.
- `/billing/services/:serviceCode` is guarded by `billing.service.read`.

Business identifier compliance:

- Service detail route uses `serviceCode`.
- UUID is not required in the Billing Service browser URL.

## 12. Sidebar/Main Navigation Analysis

Normal navigation exists under Billing:

- Billing landing page includes a `Billing Services` card.
- Billing module navigation includes `Billing Services`.
- Both route to `/billing/services`.

No evidence was found that a normal authorized user must manually type the route.

## 13. Deep-Link Accessibility

Deep links are supported by business identifier:

- `/billing/services/:serviceCode`

The route is permission-protected and uses service code rather than UUID. Deep-link browser refresh and live navigation were not browser-certified in this run.

## 14. Create Billing Service Flow

Flow:

1. Open `/billing/services`.
2. Click `Create Billing Service`.
3. Enter `Service Code`, `Service Name`, `Category`.
4. Submit.
5. UI navigates to `/billing/services/{serviceCode}`.

Required permission:

- `billing.service.create`

Backend API:

- `POST /billing/services`

Backend validation:

- Service code uppercase letters/numbers/hyphens, length 2-50.
- Service name length 2-200.
- Category length 2-100.
- Duplicate service code is rejected per hospital.

## 15. Billing Service Detail Flow

Users open detail from the service list `View` action.

Detail URL:

- `/billing/services/:serviceCode`

Detail page displays:

- Service code
- Service name
- Category
- Version count
- Version table
- Lifecycle actions based on status and permissions

No UUID is exposed in this route.

## 16. Create Billing Service Version Flow

Flow:

1. Open service detail.
2. Click `Create Version`.
3. Enter `Price`.
4. Enter `Unit`.
5. Enter `Effective From`.
6. Optional `Effective To`.
7. Submit.
8. Version is created as `DRAFT`.

Required permission:

- `billing.service-version.create`

Backend API:

- `POST /billing/services/:serviceCode/versions`

## 17. Price Entry Flow

Price is entered only during version creation in the current UI. The current UI does not expose a separate edit-price action after version creation.

Lifecycle implication:

- Price is set at `DRAFT` creation time.
- Submit/approve/activate actions do not edit the price.

## 18. Version Lifecycle

Confirmed lifecycle:

- Create Version: `DRAFT`
- Submit: `DRAFT` → `PENDING`
- Approve: `PENDING` → `APPROVED`
- Reject: `PENDING` → `REJECTED`
- Activate: approved version makes parent Billing Service `ACTIVE`
- Deactivate: deactivates active parent Billing Service context

## 19. Submit Flow

Submit exists in UI and backend:

- UI action: `Submit`
- Visible when row status is `DRAFT` and user has `billing.service-version.submit`.
- API: `POST /billing/services/:serviceCode/versions/:versionNumber/submit`
- Backend transition: `DRAFT` → `PENDING`

## 20. Maker-Checker Approval Flow

Approval exists in UI and backend:

- UI action: `Approve`
- Visible when row status is `PENDING` and user has `billing.service-version.approve`.
- API: `POST /billing/services/:serviceCode/versions/:versionNumber/approve`
- Backend transition: `PENDING` → `APPROVED`

Maker-checker enforcement:

- Backend rejects approval if `existing.createdBy === context.actorUserId`.
- Error: `Billing service version creator cannot approve their own submission`.

Browser evidence for separate actor login was not captured.

## 21. Reject Flow

Reject exists in UI and backend:

- UI action: `Reject`
- Requires reason.
- Visible when row status is `PENDING` and user has `billing.service-version.reject`.
- API: `POST /billing/services/:serviceCode/versions/:versionNumber/reject`
- Backend transition: `PENDING` → `REJECTED`

## 22. Eligibility/Activation Rule

Current actual lifecycle eligibility is two-stage:

1. Generic approved-version search:
   - Forces `approvalStatus = APPROVED`.
   - Forces parent `BillingService.status = ACTIVE`.
   - Filters by hospital context and non-deleted service relation.

2. Radiology mapping validation:
   - Requires same hospital.
   - Requires non-deleted parent service.
   - Requires parent Billing Service `ACTIVE`.
   - Requires version `APPROVED`.
   - Requires `effectiveFrom <= asOf`.
   - Requires no expired `effectiveTo`.
   - Requires finite non-negative price.

Certification observation:

The generic approved-version search repository does not enforce effective-date filtering. Radiology mapping revalidates effective eligibility before saving/using the selected version.

## 23. Approved Version Search Contract

Endpoint:

- `POST /billing/service-versions/search`

Permission:

- `billing.service-version.search`

Frontend consumer:

- `BillingServiceSearchDialog`

Default API behavior:

- Search only approved versions.
- Search only active parent services.
- Supports search, service name/code/category, pagination, and sorting.

## 24. "Select Approved Billing Service Version" UI Analysis

The `Select Approved Billing Service Version` dialog is implemented as a consumer-side lookup component.

It is used in Radiology Billing Configuration to select an already approved and active Billing Service Version.

It is not the price-entry UI. It does not create Billing Services, create versions, submit versions, approve versions, or edit prices.

## 25. Why That UI Is Read-Only for Price

The dialog displays selectable approved service version results. It calls the approved-version search endpoint and returns a selected `BillingServiceVersionLookupDto` to the consuming screen.

Pricing ownership remains upstream in Billing Catalog Management. Radiology users select a governed version; they do not manually enter or override the price.

## 26. Certification Actor Matrix

Live actor authentication was not browser-certified. The matrix below separates code-enforced permission evidence from live observed browser results.

| Capability               | Catalog Manager                                            | Finance Approver                                            | Limited User                                                  |
| ------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| View Billing Services    | RBAC-supported; browser blocked                            | RBAC-supported; browser blocked                             | Expected read-only if permission assigned; browser blocked    |
| Create Billing Service   | Requires `billing.service.create`; browser blocked         | Depends on assigned permission; browser blocked             | Expected denied without create; browser blocked               |
| Create Version           | Requires `billing.service-version.create`; browser blocked | Depends on assigned permission; browser blocked             | Expected denied without create; browser blocked               |
| Set Price                | Requires create-version permission; browser blocked        | Depends on assigned permission; browser blocked             | Expected denied without create; browser blocked               |
| Submit                   | Requires `billing.service-version.submit`; browser blocked | Depends on assigned permission; browser blocked             | Expected denied without submit; browser blocked               |
| Approve                  | Backend maker-checker enforced; browser blocked            | Requires `billing.service-version.approve`; browser blocked | Expected denied without approve; browser blocked              |
| Reject                   | Requires `billing.service-version.reject`; browser blocked | Requires permission; browser blocked                        | Expected denied without reject; browser blocked               |
| Activate/Deactivate      | Requires activate/deactivate permissions; browser blocked  | Requires permission; browser blocked                        | Expected denied without lifecycle permission; browser blocked |
| Search approved versions | Requires `billing.service-version.search`; browser blocked | Requires permission; browser blocked                        | Expected allowed only if assigned; browser blocked            |
| Save Radiology Mapping   | Requires `masters.update`; browser blocked                 | Depends on assignment; browser blocked                      | Expected denied without update; browser blocked               |

## 27. Actual RBAC Evidence

Frontend permission constants:

- `billing.service.read`
- `billing.service.create`
- `billing.service.update`
- `billing.service-version.search`
- `billing.service-version.read`
- `billing.service-version.create`
- `billing.service-version.submit`
- `billing.service-version.approve`
- `billing.service-version.reject`
- `billing.service-version.activate`
- `billing.service-version.deactivate`

Backend route guards:

- Billing service search/read/create/update are guarded by matching billing service permissions.
- Version create/submit/approve/reject/activate/deactivate are guarded by matching version permissions.
- Approved-version search is guarded by `billing.service-version.search`.
- Radiology billing mapping read is guarded by `billing.service-version.search`.
- Radiology billing mapping update/deactivate are guarded by `masters.update`.

## 28. Catalog Manager E2E Journey

Code-supported journey:

Billing → Billing Services → Create Billing Service → Service Detail → Create Version → Price/Unit/Effective Dates → Draft row → Submit.

Automated focused tests validate catalog service/version lifecycle behavior. Browser execution with `catalog.manager@example.com` was not captured.

## 29. Finance Approver E2E Journey

Code-supported journey:

Billing → Billing Services → Service Detail → Pending version → Approve or Reject.

Backend maker-checker prohibits creator self-approval. Browser execution with `finance.approver@example.com` was not captured.

## 30. Limited User Negative Tests

Code evidence shows frontend action visibility and backend route guards depend on explicit permissions. Live limited-user browser negative evidence was not captured.

## 31. Price Persistence Evidence

Automated and code evidence confirms:

- Price is validated by `createBillingServiceVersionSchema.price`.
- Price is persisted as `BillingServiceVersion.price`.
- Mapper exposes price in read models.
- Approved-version search returns `price`.
- Radiology mapping response exposes `price` and `amount`.
- Radiology order item stores `priceSnapshot`.

No live test amount, such as ₹4,321.00, was entered in browser during this certification run.

## 32. Radiology Mapping E2E

Implemented flow:

Radiology Service Detail → Billing Configuration → Search Billing Service → Select Approved Billing Service Version → Save Billing Configuration.

Frontend component:

- `RadiologyBillingMappingPanel`

Backend service:

- `RadiologyBillingMappingService.upsertMapping`

Mapping payload includes:

- `billingServiceVersionId`
- `effectiveFrom`
- `effectiveTo`
- `expectedVersion`
- `status`

## 33. Radiology Service Charge Resolution

Radiology mapping resolution validates:

- Active radiology service.
- Active Billing Service.
- Approved Billing Service Version.
- Effective date validity.
- Finite non-negative price.

Resolved response includes:

- Billing service code/name.
- Version number.
- Amount.
- Currency code `INR`.
- Unit.
- Effective dates.

## 34. Radiology Order priceSnapshot Evidence

Code evidence:

- `RadiologyService.resolveOrderPriceSnapshots` calls billing mapping resolution for each selected radiology service.
- Order item creation requires resolved price snapshot.
- Missing mapping throws `Radiology billing service version mapping is required`.
- Repository persists `priceSnapshot` for radiology order items.

Automated evidence:

- `radiology-repository.test.ts` covers persisted resolved radiology service charge as order item price snapshot.
- `radiology-service.test.ts` covers charge automation after result approval.

## 35. PatientCharge Evidence

Code evidence:

- `RadiologyChargeAutomationService.provisionForApprovedResultItem` triggers only when item status is `RESULT_APPROVED`.
- It creates a charge intake event using `BillingSourceModule.RADIOLOGY`.
- It resolves the mapped Billing Service Version at approval time.
- It submits to `FinancialChargeIntakeService.submitToBillingCore`.

Automated evidence:

- `radiology-charge-service.test.ts` passed and covers charge creation on approved result.

Live PatientCharge creation evidence was not captured in browser.

## 36. Duplicate Protection Evidence

Radiology charge automation checks existing PatientCharge by source reference before creating a new charge.

Source reference format:

- `{orderNumber}:ITEM:{lineNumber}:RADIOLOGY`

Automated evidence:

- `radiology-charge-service.test.ts` passed tests for repeated approvals and simultaneous duplicate-safe approval attempts.

## 37. Historical Price Snapshot Observation

The enterprise principle is preserved in implementation shape:

- Radiology Order Item stores `priceSnapshot`.
- PatientCharge creation uses the mapped service version at result approval and duplicate-safe source reference.

Live immutability testing after price changes was not performed in browser.

## 38. Hospital Isolation Review

Backend code enforces hospital context:

- Billing service search and detail repositories filter by `hospitalId`.
- Version lookup uses parent service hospital scope.
- Radiology billing mapping validates Billing Service Version belongs to same hospital.
- Radiology charge automation validates order hospital matches context hospital.

No live cross-hospital browser/API negative test was performed in this run.

## 39. UUID Exposure Review

Billing Catalog UI:

- Service list displays `serviceCode`.
- Service detail URL uses `serviceCode`.
- User-facing version labels use version number.

Radiology Billing Mapping UI:

- Displays radiology service number, billing service code/name, version number, amount, unit, and currency.
- Saves internal `billingServiceVersionId` but does not expose it as the primary user-facing identifier.

No UUID requirement was found in normal Billing Service routing. Full browser visual UUID audit was blocked.

## 40. Browser QA Evidence

Browser QA was attempted using the in-app browser skill runtime. The browser runtime binding returned successfully, but documentation/tab inspection/action calls did not return inspectable browser state or usable output in this session.

Result:

- Browser connected: partially initialized.
- Tabs inspectable: no usable output returned.
- Actions executable: not certified.
- Screenshots captured: no.
- Live actor authentication: not certified.
- Full UI E2E: blocked.

This prevents green certification.

## 41. Automated Test Evidence

Backend focused tests:

- Command: `npm test -- --runTestsByPath tests/unit/billing-catalog-management-service.test.ts tests/unit/billing-catalog-management-validation.test.ts tests/unit/service-versions-service.test.ts tests/unit/service-versions-validation.test.ts tests/unit/radiology-billing-mapping-service.test.ts tests/unit/radiology-charge-service.test.ts`
- Result: Passed.
- Suites: 6 passed.
- Tests: 41 passed.

Frontend focused tests:

- Command: `npm test -- --run src/features/billing/__tests__/billing-catalog-management.test.ts src/features/billing/__tests__/billing-service-versions.test.tsx src/features/radiology/__tests__/radiology-billing-mapping.test.ts`
- Result: Passed.
- Files: 3 passed.
- Tests: 12 passed.

Build/lint:

- Backend typecheck: Passed.
- Backend lint: Passed.
- Backend build: Passed.
- Frontend lint: Passed with 5 warnings.
- Frontend build: Passed.
- Frontend typecheck: Failed due existing unrelated legacy TypeScript issues.

## 42. Frontend Typecheck Status

Frontend typecheck failed with legacy/unrelated diagnostics in areas including:

- `AppRouter.tsx` legacy route prop/type issues.
- Bills legacy components.
- Departments/Specializations readonly assignment issues.
- ICU/MedicalTests/NonICU `React.TargetEvent` usage.
- Medicine list/form API typing issues.
- Shared component prop type inheritance issues.
- Laboratory component/service typing issues.

No production code was changed in this certification sprint, so these are classified as existing technical debt, not new certification implementation defects.

## 43. Existing Technical Debt Separated from Sprint Findings

Existing technical debt:

- Frontend full typecheck debt across legacy modules.
- Frontend lint warnings for unused ESLint disable directives in radiology files.
- Currency is convention-based as INR rather than a persisted BillingServiceVersion field.
- Generic approved-version search does not filter effective dates, though Radiology mapping validates effective eligibility.

Sprint certification findings:

- Browser E2E could not be completed.
- Certification actor matrix could not be live-observed.
- Live exact amount propagation into order snapshot and PatientCharge could not be captured.

## 44. Implementation vs Accessibility Matrix

| Capability              | Backend Exists | Frontend Exists | Route Registered | Normal UI Navigation | Correct RBAC | Browser Verified | End-to-End Verified |
| ----------------------- | -------------- | --------------- | ---------------- | -------------------- | ------------ | ---------------- | ------------------- |
| Billing Service List    | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Create Billing Service  | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Open Service Detail     | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Create Version          | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Set Price               | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Submit Version          | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Approve Version         | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Reject Version          | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Eligible Version Search | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Radiology Mapping       | YES            | YES             | YES              | YES                  | YES          | BLOCKED          | PARTIAL             |
| Price Snapshot          | YES            | NOT APPLICABLE  | NOT APPLICABLE   | NOT APPLICABLE       | YES          | BLOCKED          | PARTIAL             |
| Charge Creation         | YES            | NOT APPLICABLE  | NOT APPLICABLE   | NOT APPLICABLE       | YES          | BLOCKED          | PARTIAL             |

`PARTIAL` means code and focused tests support the behavior, but live browser E2E certification was not captured.

## 45. Findings and Severity

### P0

None found in inspected code.

### P1

None proven in code. However, full operational certification is blocked until browser actor testing is completed.

### P2

1. Browser QA unavailable in this run, preventing green certification.
2. Certification actor permissions were not live-observed.
3. Approved-version search eligibility is less strict than Radiology mapping validation because generic search does not filter effective dates.
4. Currency is displayed as INR convention; no independent `BillingServiceVersion.currency` field exists.

### P3

1. Frontend lint reports five warning-only unused ESLint disable directives in radiology backend source files during root lint.
2. Full frontend typecheck remains affected by legacy unrelated modules.

## 46. P0/P1 Blockers

No P0 or code-proven P1 blocker was found.

Certification blocker for green result:

- Browser E2E and real actor certification were not completed, so full operational flow cannot be declared green.

## 47. P2/P3 Observations

P2 observations:

- Browser QA blocked.
- Actor matrix not live-verified.
- Generic approved-version search may display approved active parent-service versions without effective-date filtering.
- Currency remains convention-based.

P3 observations:

- Warning-only lint cleanup remains.
- Existing frontend typecheck debt remains outside this certification sprint.

## 48. Exact Missing UI/Navigation, if any

No missing Billing Services UI/navigation was found.

Confirmed:

- Billing Services normal UI navigation exists.
- Create Billing Service UI exists.
- Create Version and price entry UI exists.
- Submit, approve, reject, activate, and deactivate UI actions exist.
- Radiology Billing Configuration consumer UI exists.

Missing certification evidence:

- Live browser proof using real actors.

## 49. Recommended Remediation Sprint, if required

Recommended narrowly scoped re-certification:

`SPRINT8_3C_BILLING_CATALOG_MANAGEMENT_BROWSER_E2E_RE_CERTIFICATION_v1.0`

Scope:

- Restore/verify browser tooling.
- Login as Catalog Manager, Finance Approver, and Limited User.
- Create a unique Billing Service and Version with a distinct test amount.
- Submit with maker actor.
- Approve with separate approver.
- Activate if required.
- Verify approved-version search.
- Map to disposable Radiology Service.
- Create Radiology Order.
- Approve result.
- Verify `priceSnapshot` and PatientCharge amount.
- Verify duplicate protection.
- Capture screenshots and API evidence.

Optional controlled remediation:

- Consider filtering `POST /billing/service-versions/search` by effective date if the enterprise decision requires the selection dialog to hide not-yet-effective or expired approved versions before Radiology validation.
- Consider formal currency support if multi-currency catalog management becomes required.

## 50. Final Decision

🟡 IMPLEMENTATION EXISTS BUT OPERATIONAL/CERTIFICATION OBSERVATIONS REMAIN — CONTROLLED REMEDIATION OR RE-CERTIFICATION REQUIRED

Rationale:

The codebase contains the required Billing Catalog UI, price entry, lifecycle actions, RBAC route guards, Radiology mapping, price snapshot support, and duplicate-safe charge automation. Focused automated tests passed. However, the required live browser QA with real actors and exact governed amount propagation was not completed in this certification run, so the full Billing Catalog UI flow cannot be certified green.
