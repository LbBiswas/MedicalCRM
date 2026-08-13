# SPRINT7_6_INTEGRATION_READINESS_MATRIX

## 1. Executive Summary

This read-only Enterprise Integration Certification reviewed the current implementation using the latest localhost browser QA evidence and repository-level discovery of backend routes/services/repositories/DTOs plus frontend routes/hooks/components.

The platform has strong foundational integration for Patient Registration, Patient Financial Account provisioning, Billing landing navigation, PFA search/listing, invoice/payment/receipt/ledger standalone modules, Enterprise Billing Search, and the Patient Financial Workspace shell. The workspace can now consume a newly created patient/PFA and display business identifiers.

The platform is not yet ready for Smart Actions. The blocking gap is not absence of all backend modules; many integrations are available. The issue is that several integrations are partial, available but not consumed, or not sufficiently patient-scoped inside the Patient Financial Workspace.

Final decision: 🟡 WORKFLOW STABILIZATION REQUIRED BEFORE SMART ACTIONS

## 2. Integration Inventory

Major integration points reviewed:

- Registration → Patient
- Patient → PFA Provisioning
- Patient → Appointment
- Patient → Medical Record / Consultation
- Patient → Prescription
- Patient → Laboratory
- Patient → IPD Entry
- Patient → Hospital Context
- Hospital Context → Billing
- Billing → Patient Financial Accounts
- Billing → Charge Sheets
- Billing → Charge Intake
- Charge Intake → PatientCharge
- PatientCharge → Charge Aggregation
- Charge Aggregation → Pending Charge API
- Pending Charge API → Patient Financial Workspace
- PFA → Patient Financial Workspace
- Invoice → Patient Financial Workspace
- Payment → Patient Financial Workspace
- Receipt → Patient Financial Workspace
- Refund → Patient Financial Workspace
- Ledger → Patient Financial Workspace
- Search → Patient Financial Workspace
- Navigation → Patient Financial Workspace
- Workspace → Smart Actions
- Invoice → Payment
- Payment → Receipt
- Receipt / Payment / Refund → Ledger
- History → Timeline → Audit

## 3. Integration Readiness Matrix

| Integration Name                        | Owner Module         | Consumer Module                   |             Current Status | Confidence Level | Reason                                                                                                             | Evidence                                             | API                                | Repository                      | DTO                       | Frontend Component             | Permission                   | Business Identifier        | UUID Hidden? | Production Ready? |
| --------------------------------------- | -------------------- | --------------------------------- | -------------------------: | ---------------: | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ---------------------------------- | ------------------------------- | ------------------------- | ------------------------------ | ---------------------------- | -------------------------- | -----------: | ----------------: |
| Registration → Patient                  | Patient              | Patients UI                       |                      READY |             High | New OPD patient was created successfully.                                                                          | `PAT20260011` created in localhost QA                | Patient register endpoint          | Patient repository              | Patient DTO               | Patient form/list              | Authenticated user           | `PAT20260011`              |          YES |               YES |
| Patient → PFA Provisioning              | Patient / Billing    | PFA                               |                      READY |             High | New patient automatically received PFA.                                                                            | `PFA2026000004` visible after registration           | PFA routes exist                   | PFA repository exists           | PFA DTO exists            | PFA list/workspace             | Billing/PFA permissions      | `PFA2026000004`            |          YES |               YES |
| Patient → Appointment                   | Appointments         | Appointment UI                    |                    PARTIAL |           Medium | Appointment module exists but no appointment was created for new QA patient.                                       | Appointment list loads                               | Appointments routes exist          | Appointments repository exists  | Appointment DTO exists    | Appointments page              | Appointment permissions      | Patient names shown        |          YES |                NO |
| Patient → Medical Record / Consultation | Medical Records      | Workspace / Clinical UI           |                    PARTIAL |           Medium | Medical Records exist, but new patient has no consultation and workspace marks consultation pending.               | Medical Records page loads                           | Medical record routes exist        | Repository exists               | DTO exists                | Medical Records page           | Medical permissions          | Patient business IDs       |          YES |                NO |
| Patient → Prescription                  | Prescriptions        | Workspace/Documents               | AVAILABLE BUT NOT CONSUMED |           Medium | Prescription list works, but workspace document panel did not show prescription for selected patient.              | Prescription page loads                              | Prescription routes exist          | Repository exists               | DTO exists                | Prescriptions page             | Prescription permissions     | Rx/patient IDs             |          YES |                NO |
| Patient → Laboratory Orders             | Laboratory           | Workspace/Charge Sources          | AVAILABLE BUT NOT CONSUMED |           Medium | Lab orders list works, but workspace does not show lab charges/documents for selected patient.                     | Lab Orders page loads                                | Laboratory routes exist            | Repository exists               | DTO exists                | Lab orders page                | Lab permissions              | `LAB...`, patient IDs      |          YES |                NO |
| Patient → IPD Entry                     | IPD                  | IPD UI / Workspace                |                    BLOCKED |             High | IPD route exposes UUID and displays wrong/static patient context.                                                  | `/patients/{uuid}/ipd-entry`, `John Smith` displayed | IPD route exists                   | Not certified                   | Not certified             | IPD Entry page                 | Patient/IPD access           | Breadcrumb uses UUID       |           NO |                NO |
| Patient → Hospital Context              | Patient/Auth         | Dashboard/Billing                 |                    PARTIAL |           Medium | Dashboard loads hospital data, but workspace hospital name/context is not explicit.                                | Dashboard metrics load                               | Auth/tenant middleware             | Hospital-aware repos            | Context DTOs              | Shell/workspace                | Auth/tenant                  | Hospital not shown         |          YES |           PARTIAL |
| Hospital Context → Billing              | Auth/Tenant          | Billing                           |                      READY |             High | Billing routes load for Development Admin.                                                                         | Billing landing captured                             | Billing routes exist               | Billing repos exist             | Billing DTOs              | Billing pages                  | Billing permissions          | Business IDs               |          YES |               YES |
| Billing → PFA List                      | Billing PFA          | PFA UI / Workspace                |                      READY |             High | PFA list loads and includes new patient/PFA.                                                                       | PFA list captured                                    | PFA search/detail                  | PFA repository                  | PFA DTO                   | PatientAccountsPage            | PFA permissions              | `PFA2026000004`            |          YES |               YES |
| Billing → Charge Sheets                 | Charge Sheets        | Billing UI / Invoice              |                      READY |             High | Charge Sheet list loads with posted sheets.                                                                        | Charge sheets captured                               | Charge sheet routes                | Repository exists               | DTO exists                | ChargeSheetsPage               | Charge-sheet permissions     | `CS...`                    |          YES |               YES |
| Billing → Charge Intake                 | Billing              | PatientCharge                     | AVAILABLE BUT NOT CONSUMED |           Medium | Backend charge-intake service exists, but source modules are not visibly feeding new patient charges in workspace. | Repo scan found charge-intake service/tests          | Internal service                   | Charge aggregation/charge repos | Charge intake types       | Not directly visible           | Internal/billing             | N/A                        |          YES |                NO |
| Charge Intake → PatientCharge           | Billing              | Aggregation                       | AVAILABLE BUT NOT CONSUMED |           Medium | PatientCharge flow exists in backend patterns, but no patient charge visible for new patient.                      | Pending charge tests/source found                    | Internal                           | Charge aggregation repo         | Pending charge DTO        | Workspace pending charge hook  | Billing                      | Charge/PFA numbers         |          YES |                NO |
| PatientCharge → Aggregation             | Billing              | Pending Charges                   | AVAILABLE BUT NOT CONSUMED |           Medium | Aggregation service exists and tests mention UUID-safe read model.                                                 | `charge-aggregation-service.test.ts`                 | Internal/service                   | Aggregation repository          | Aggregation types         | None direct                    | Billing                      | Grouped charge model       |          YES |                NO |
| Aggregation → Pending Charge API        | Billing              | Workspace                         |                    PARTIAL |           Medium | Pending Charge API exists and workspace hook exists, but new patient shows pending charges unavailable.            | Source scan + workspace QA                           | Pending charges controller/service | Aggregation repository          | Pending charge DTO        | `usePendingCharges`            | Billing                      | PFA/charge business IDs    |          YES |                NO |
| Pending Charge API → Workspace          | Billing              | Patient Financial Workspace       |                    PARTIAL |             High | Workspace renders Charge Review shell, but no real charge groups for new patient.                                  | Workspace captured                                   | Pending charges API                | Billing repos                   | Pending charge DTO        | PatientFinancialWorkspace      | Billing workspace permission | PFA number                 |          YES |                NO |
| PFA → Workspace                         | Billing PFA          | Workspace                         |                      READY |             High | Workspace selected new patient/PFA.                                                                                | `PFA2026000004` visible                              | PFA API                            | PFA repo                        | PFA DTO                   | PatientFinancialWorkspace      | Billing PFA read             | PFA number                 |          YES |           PARTIAL |
| Invoice → Workspace                     | Invoices             | Workspace/Documents/Smart Actions | AVAILABLE BUT NOT CONSUMED |             High | Invoice list works, but selected workspace patient has no invoice and Generate Invoice is disabled.                | Invoice page + disabled action                       | Invoice routes                     | Invoice repo                    | Invoice DTO               | Invoice pages/workspace action | Invoice permissions          | `INV...`                   |          YES |                NO |
| Payment → Workspace                     | Payments             | Workspace/Summary/Smart Actions   | AVAILABLE BUT NOT CONSUMED |             High | Payments list works, but Receive Payment is disabled and workspace paid/last payment unavailable.                  | Payments page + disabled action                      | Payment routes                     | Payment repo                    | Payment DTO               | Payments page/workspace action | Payment permissions          | `PAY...`                   |          YES |                NO |
| Receipt → Workspace                     | Receipts             | Workspace/Documents/Smart Actions | AVAILABLE BUT NOT CONSUMED |             High | Receipts list works, but Print Receipt is disabled and workspace docs empty.                                       | Receipts page + disabled action                      | Receipt routes                     | Receipt repo                    | Receipt DTO               | Receipts page/workspace action | Receipt permissions          | `RCT...`                   |          YES |                NO |
| Refund → Workspace                      | Refunds              | Workspace/Summary/Documents       |                    PARTIAL |           Medium | Refund module exists, workspace shows `₹50.00` refund without visible source for new patient.                      | Workspace summary                                    | Refund routes                      | Refund repo                     | Refund DTO                | Refund pages/workspace summary | Refund permissions           | `RFD...`                   |          YES |                NO |
| Ledger → Workspace                      | Ledger               | Workspace History/Timeline/Audit  | AVAILABLE BUT NOT CONSUMED |             High | Ledger list works; workspace only shows limited PFA registration event.                                            | Ledger page + workspace timeline                     | Ledger routes                      | Ledger repo                     | Ledger DTO                | Ledger page/workspace timeline | Ledger permissions           | Ledger/PFA/payment IDs     |          YES |                NO |
| Search → Workspace                      | Workspace Search     | Workspace                         |                      READY |             High | Ctrl+K opens Enterprise Billing Search with recent patient/PFA.                                                    | `21_Workspace_Global_Search_Attempt.png`             | Existing search/list APIs          | Multiple repos                  | Search result projections | Billing search modal           | Billing permissions          | PAT/PFA                    |          YES |               YES |
| Navigation → Workspace                  | App Router / Billing | Workspace                         |                      READY |             High | Billing card/route opens workspace.                                                                                | Billing landing + workspace                          | Frontend route                     | N/A                             | N/A                       | AppRouter/Billing page         | Billing permissions          | Route hides UUID           |          YES |               YES |
| Workspace → Smart Actions               | Workspace            | Invoice/Payment/Receipt           |                    BLOCKED |             High | Generate Invoice, Receive Payment, Print Receipt, More are disabled.                                               | Action enabled state checked                         | Existing APIs available            | Existing repos                  | Existing DTOs             | SmartActionBar                 | Billing action permissions   | Business IDs intended      |          YES |                NO |
| Invoice → Payment                       | Payments             | Payment Allocation                |                    PARTIAL |           Medium | Payment module exists and lists payments; selected invoice workflow not completed from workspace.                  | Payments list                                        | Payment APIs                       | Payment repo                    | Payment DTO               | Payments page                  | Payment permissions          | `INV`, `PAY`               |          YES |                NO |
| Payment → Receipt                       | Receipts             | Receipt generation                |                    PARTIAL |           Medium | Receipt module exists and receipts load; generation was not completed from workspace.                              | Receipts list                                        | Receipt APIs                       | Receipt repo                    | Receipt DTO               | Receipts page                  | Receipt permissions          | `PAY`, `RCT`               |          YES |                NO |
| Receipt/Payment/Refund → Ledger         | Ledger               | Ledger UI / Audit                 |                      READY |           Medium | Ledger list shows payment/receipt events.                                                                          | Ledger screenshot                                    | Ledger API                         | Ledger repo                     | Ledger DTO                | LedgersPage                    | Ledger permission            | `PAY`, `RCT`, `INV`, `PFA` |          YES |           PARTIAL |
| History → Timeline → Audit              | Workspace            | Workspace panels                  |                    PARTIAL |           Medium | Timeline shows registration event; audit/history not rich enough for full workflow.                                | Workspace tabs                                       | Ledger/audit APIs available        | Ledger/audit repos              | DTOs available            | Workspace panels               | Billing/audit permissions    | PFA number                 |          YES |                NO |

## 4. OPD Integration Trace

| Trace Step               |                     Status | Confidence Level | Reason                                                              |
| ------------------------ | -------------------------: | ---------------: | ------------------------------------------------------------------- |
| Registration             |                      READY |             High | OPD patient created successfully.                                   |
| Patient                  |                      READY |             High | Patient appears in list with `PAT20260011`.                         |
| Appointment              |                    PARTIAL |           Medium | Module exists; no appointment for new patient.                      |
| Consultation / Encounter |                    PARTIAL |           Medium | Medical record module exists; workspace marks consultation pending. |
| Prescription             |                    PARTIAL |           Medium | Module exists; not connected to selected workspace patient.         |
| Laboratory               |                    PARTIAL |           Medium | Lab modules exist; not connected to selected workspace patient.     |
| Radiology                |              NOT AVAILABLE |           Medium | No visible route in tested navigation.                              |
| Pharmacy                 |              NOT AVAILABLE |           Medium | No visible route in tested navigation.                              |
| Charge Posting           |                    PARTIAL |           Medium | Charge Sheets exist, but no new patient charges.                    |
| PatientCharge            | AVAILABLE BUT NOT CONSUMED |           Medium | Backend exists, workspace no charge data.                           |
| Aggregation              | AVAILABLE BUT NOT CONSUMED |           Medium | Backend exists, no visible selected-patient aggregation.            |
| Pending Charge API       |                    PARTIAL |           Medium | API/hook exists, selected patient pending charges unavailable.      |
| Workspace                |                    PARTIAL |             High | PFA/patient context loads, financial flow incomplete.               |
| Charge Review            |                    PARTIAL |             High | Tab exists, no usable charges.                                      |
| Financial Summary        |                    PARTIAL |             High | Basic summary only; suspicious refund value.                        |
| Invoice Eligibility      |                    BLOCKED |             High | Generate Invoice disabled.                                          |
| Payment Eligibility      |                    BLOCKED |             High | Receive Payment disabled.                                           |
| Receipt Eligibility      |                    BLOCKED |             High | Print Receipt disabled.                                             |
| Exit                     |                      READY |             High | Navigation remains stable.                                          |

## 5. IPD Integration Trace

| Trace Step            |                     Status | Confidence Level | Reason                                                           |
| --------------------- | -------------------------: | ---------------: | ---------------------------------------------------------------- |
| Registration          |                      READY |             High | Patient creation works.                                          |
| Admission / IPD Entry |                    BLOCKED |             High | UUID URL exposure and wrong/static patient context.              |
| Ward                  |                    PARTIAL |           Medium | Static IPD content visible, not patient-bound.                   |
| Room                  |                    PARTIAL |           Medium | Static room/bed visible, not patient-bound.                      |
| Bed                   |                    PARTIAL |           Medium | Static bed visible, not patient-bound.                           |
| Doctor                |                    PARTIAL |           Medium | Static primary doctor visible, not patient-bound.                |
| Nursing               |                    PARTIAL |           Medium | Nursing tab exists in IPD UI.                                    |
| Daily Charges         |                    PARTIAL |           Medium | IPD procedure/entry tabs exist, no financial integration proven. |
| PatientCharge         | AVAILABLE BUT NOT CONSUMED |           Medium | Backend charge foundation exists.                                |
| Aggregation           | AVAILABLE BUT NOT CONSUMED |           Medium | Backend exists, not proven in IPD workspace.                     |
| Pending Charge API    |                    PARTIAL |           Medium | Available, no IPD patient data shown.                            |
| Workspace             |                    PARTIAL |             High | Opens for PFA, but visit/admission data unavailable.             |
| Charge Review         |                    PARTIAL |             High | No IPD daily charges shown.                                      |
| Financial Summary     |                    PARTIAL |             High | No IPD-specific settlement context.                              |
| Invoice Eligibility   |                    BLOCKED |             High | Generate Invoice disabled.                                       |
| Payment Eligibility   |                    BLOCKED |             High | Receive Payment disabled.                                        |
| Receipt Eligibility   |                    BLOCKED |             High | Print Receipt disabled.                                          |
| Discharge             |              NOT AVAILABLE |           Medium | No discharge workflow validated.                                 |
| Exit                  |                      READY |             High | App navigation stable.                                           |

## 6. Data Lineage Matrix

| Workspace Field       | Authoritative Source               | Module Owner      | Repository                | API                      | DTO                | Service                  | Frontend Component               |             Current Status | Confidence Level |
| --------------------- | ---------------------------------- | ----------------- | ------------------------- | ------------------------ | ------------------ | ------------------------ | -------------------------------- | -------------------------: | ---------------: |
| Patient Name          | Patient                            | Patient           | Patient repository        | Patient/PFA search       | Patient/PFA DTO    | Patient/PFA service      | PatientFinancialWorkspace        |                      READY |             High |
| UHID / Patient Number | Patient                            | Patient           | Patient repository        | Patient/PFA search       | Patient/PFA DTO    | Patient/PFA service      | Patient header                   |                      READY |             High |
| PFA Number            | Patient Financial Account          | Billing           | PFA repository            | PFA API                  | PFA DTO            | PFA service              | Patient header / recent patients |                      READY |             High |
| PFA Status            | Patient Financial Account          | Billing           | PFA repository            | PFA API                  | PFA DTO            | PFA service              | Status ribbon                    |                      READY |             High |
| Hospital Context      | Auth / Hospital                    | IAM/Hospital      | Hospital-aware repos      | Auth/tenant context      | Context DTO        | Tenant middleware        | App shell/workspace              |                    PARTIAL |           Medium |
| Doctor                | Appointment/Encounter/IPD          | Clinical          | Appointment/medical repos | Appointment/medical APIs | Clinical DTOs      | Clinical services        | Admission details                |                    PARTIAL |           Medium |
| Department            | Appointment/Lab/IPD                | Hospital/Clinical | Department/clinical repos | Clinical APIs            | DTOs               | Services                 | Admission details                |                    PARTIAL |           Medium |
| Visit                 | Appointment/Encounter/IPD          | Clinical          | Appointment/IPD repos     | Visit/encounter APIs     | Visit DTO          | Clinical service         | Visit Selector                   |                    BLOCKED |             High |
| Admission             | IPD                                | IPD               | Not certified             | IPD route                | Not certified      | IPD service              | IPD Entry/workspace              |                    BLOCKED |             High |
| Outstanding           | PFA / Invoice / Payment Allocation | Billing           | PFA/invoice/payment repos | PFA/summary APIs         | Billing DTOs       | Billing services         | Financial summary                |                    PARTIAL |             High |
| Advance               | PFA / Payment                      | Billing           | PFA/payment repos         | PFA/payment APIs         | DTOs               | Payment/PFA services     | Financial summary                |                    PARTIAL |           Medium |
| Paid                  | Payment / Allocation               | Billing           | Payment repo              | Payment API              | Payment DTO        | Payment service          | Financial summary                |                    PARTIAL |           Medium |
| Pending Charges       | PatientCharge / Aggregation        | Billing           | Charge aggregation repo   | Pending charge API       | Pending charge DTO | Pending charge service   | Charge Review                    |                    PARTIAL |             High |
| Refund                | Refund service                     | Billing           | Refund repo               | Refund API               | Refund DTO         | Refund service           | Financial summary                |                    PARTIAL |           Medium |
| Settlement            | Invoice/Payment/Refund/Ledger      | Billing           | Multiple billing repos    | Multiple APIs            | Multiple DTOs      | Settlement not certified | Financial summary                |                    BLOCKED |           Medium |
| Invoice Documents     | Invoice                            | Billing           | Invoice repo              | Invoice API              | Invoice DTO        | Invoice service          | Documents/history                | AVAILABLE BUT NOT CONSUMED |             High |
| Receipt Documents     | Receipt                            | Billing           | Receipt repo              | Receipt API              | Receipt DTO        | Receipt service          | Documents/history                | AVAILABLE BUT NOT CONSUMED |             High |
| Ledger Events         | Ledger                             | Billing           | Ledger repo               | Ledger API               | Ledger DTO         | Ledger service           | Timeline/history/audit           |                    PARTIAL |             High |
| Audit Rows            | Audit/Logging                      | Cross-cutting     | Audit infra               | Audit/log APIs           | Audit DTO          | Audit service            | Audit panel                      |                    PARTIAL |           Medium |

## 7. Patient Financial Workspace Readiness

| Section                  | Current Readiness | Confidence Level | Blocking Integration                              | Missing Data                        | Future Dependency           |
| ------------------------ | ----------------: | ---------------: | ------------------------------------------------- | ----------------------------------- | --------------------------- |
| Landing                  |           PARTIAL |             High | Smart Actions disabled                            | Action eligibility                  | Workflow stabilization      |
| Patient Context          |             READY |             High | None                                              | Hospital name detail                | Context enrichment          |
| Hospital Context         |           PARTIAL |           Medium | Workspace hospital display                        | Explicit hospital context           | Hospital context DTO        |
| Financial Context        |           PARTIAL |             High | Payment/invoice aggregation                       | Paid, last payment, pending charges | Financial summary hardening |
| Charge Review            |           PARTIAL |             High | Pending charge consumption                        | Patient charges                     | Charge workflow integration |
| Financial Summary        |           PARTIAL |             High | Settlement/aggregation                            | Source for refund/paid values       | Settlement integration      |
| Documents                |           PARTIAL |             High | Invoice/receipt/refund consumption                | Patient documents                   | Document panel integration  |
| Timeline                 |           PARTIAL |             High | Ledger/audit event richness                       | Clinical/financial events           | Event integration           |
| History                  |           PARTIAL |             High | Ledger/invoice/payment/receipt scoped consumption | Patient-scoped history              | History integration         |
| Audit                    |           PARTIAL |           Medium | Audit feed                                        | User/action/time rows               | Audit integration           |
| Navigation               |             READY |             High | None for route                                    | Some standalone handoff             | Smart action deep links     |
| Search                   |             READY |             High | None                                              | Result richness                     | Search refinement           |
| Recent Patients          |             READY |             High | None                                              | Multiple patient behavior           | Recent patient persistence  |
| Breadcrumb               |             READY |             High | IPD outside workspace violates UUID policy        | N/A                                 | Business routing cleanup    |
| Visit Selector           |           BLOCKED |             High | Visit/encounter/admission integration             | Visit data                          | Visit context sprint        |
| Quick Navigation         |           PARTIAL |             High | Workspace-to-action eligibility                   | Inline action routes                | Smart Actions               |
| Smart Action Eligibility |           BLOCKED |             High | Invoice/payment/receipt eligibility               | Eligibility reasons                 | Phase2D.5 before Phase2E    |

## 8. Financial Readiness

| Item            |          Status | Confidence Level | Reason                                                          |
| --------------- | --------------: | ---------------: | --------------------------------------------------------------- |
| PFA             |           READY |             High | Auto-created and listed with business ID.                       |
| Outstanding     |         PARTIAL |             High | Value shown but no charge/invoice context for selected patient. |
| Advance         |         PARTIAL |           Medium | Value shown, source not validated.                              |
| Pending Charges |         BLOCKED |             High | Unavailable for selected patient.                               |
| Invoice         |         PARTIAL |             High | Standalone list works; workspace generation disabled.           |
| Payment         |         PARTIAL |             High | Standalone list works; workspace collection disabled.           |
| Receipt         |         PARTIAL |             High | Standalone list works; workspace receipt action disabled.       |
| Refund          |         PARTIAL |           Medium | Refund shown in summary without visible source.                 |
| Settlement      |         BLOCKED |           Medium | No complete invoice/payment/refund lifecycle in workspace.      |
| Allocation      |         PARTIAL |           Medium | Payment domain exists, not completed in workspace.              |
| Adjustment      | NOT IMPLEMENTED |           Medium | No current validated adjustment workflow.                       |

## 9. Production Readiness Matrix

| Area                       |                     Status | Confidence Level | Score |
| -------------------------- | -------------------------: | ---------------: | ----: |
| Registration               |                      READY |             High |  9/10 |
| Appointment                |                    PARTIAL |           Medium |  6/10 |
| Encounter                  |                    PARTIAL |           Medium |  5/10 |
| Hospital Context           |                    PARTIAL |           Medium |  6/10 |
| Billing                    |                      READY |             High |  8/10 |
| Charge Intake              | AVAILABLE BUT NOT CONSUMED |           Medium |  5/10 |
| Aggregation                | AVAILABLE BUT NOT CONSUMED |           Medium |  5/10 |
| Pending Charge API         |                    PARTIAL |           Medium |  5/10 |
| Workspace                  |                    PARTIAL |             High |  6/10 |
| Charge Review              |                    PARTIAL |             High |  4/10 |
| Financial Summary          |                    PARTIAL |             High |  5/10 |
| Navigation                 |                      READY |             High |  8/10 |
| Search                     |                      READY |             High |  8/10 |
| Invoice                    |                    PARTIAL |             High |  6/10 |
| Payment                    |                    PARTIAL |             High |  6/10 |
| Receipt                    |                    PARTIAL |             High |  6/10 |
| Refund                     |                    PARTIAL |           Medium |  5/10 |
| Overall Financial Platform |                    PARTIAL |             High |  6/10 |
| Overall Workspace          |                    PARTIAL |             High |  6/10 |
| Overall HMS                |                    PARTIAL |             High |  6/10 |

## 10. Blocker Matrix

| Blocker                                          | Priority | Severity | Confidence Level | Root Cause                                                           | Impact                                                | Affected Modules                                          | Required Sprint                |
| ------------------------------------------------ | -------: | -------: | ---------------: | -------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------- | ------------------------------ |
| Workspace Smart Actions disabled                 |       P0 | Critical |             High | Eligibility/action integration not active                            | Cannot complete billing from workspace                | Workspace, Invoice, Payment, Receipt                      | Phase2D.5 Workflow Integration |
| Pending charges unavailable for selected patient |       P0 | Critical |             High | Charge source/aggregation not consumed in workspace                  | Charge Review cannot drive invoice                    | Charge Intake, Aggregation, Pending Charge API, Workspace | Phase2D.5 Workflow Integration |
| Visit selector data unavailable                  |       P0 | Critical |             High | Visit/encounter/admission integration missing from workspace context | OPD/IPD journey incomplete                            | Appointment, IPD, Workspace                               | Phase2D.5 Workflow Integration |
| IPD route exposes UUID and wrong patient context |       P0 | Critical |             High | IPD Entry not bound to selected patient/business routing             | Unsafe IPD workflow and business identifier violation | Patients, IPD Entry, Navigation                           | IPD Stabilization              |
| Financial summary source ambiguity               |       P1 |     High |           Medium | Summary values lack traceable source in UI                           | Billing executive may misread balances/refunds        | Workspace, PFA, Refund, Payment                           | Financial Summary Hardening    |
| Documents/history/audit not patient-rich         |       P1 |     High |           Medium | Standalone modules not fully consumed by workspace panels            | Workspace cannot provide complete financial record    | Documents, Ledger, Audit, Workspace                       | Workspace Panel Integration    |
| Workspace tab accessibility ambiguity            |       P2 |   Medium |           Medium | Duplicate accessible labels/content                                  | QA automation and keyboard UX friction                | Workspace frontend                                        | UX Accessibility Hardening     |

## 11. Go / No-Go Matrix

| Upcoming Sprint                                                            | Can Start? | Confidence Level | Reason                                                                            |
| -------------------------------------------------------------------------- | ---------: | ---------------: | --------------------------------------------------------------------------------- |
| SPRINT7_6_PHASE2D_5_ENTERPRISE_WORKFLOW_INTEGRATION_AND_STABILIZATION_v1.0 |        YES |             High | Required to connect available-but-not-consumed integrations and resolve blockers. |
| SPRINT7_6_PHASE2E_ENTERPRISE_SMART_ACTIONS_v1.0                            |         NO |             High | Smart Actions are disabled and eligibility data is incomplete.                    |
| Invoice Smart Action Implementation                                        |         NO |             High | Requires pending charges and invoice eligibility first.                           |
| Payment Smart Action Implementation                                        |         NO |             High | Requires invoice/outstanding/payment eligibility first.                           |
| Receipt Smart Action Implementation                                        |         NO |             High | Requires completed payment and receipt eligibility first.                         |
| IPD Financial Workflow Completion                                          |         NO |             High | IPD context/UUID defect must be stabilized first.                                 |
| Production Release Candidate                                               |         NO |             High | Critical integration blockers remain.                                             |

## 12. Recommended Sprint Sequence

1. SPRINT7_6_PHASE2D_5_ENTERPRISE_WORKFLOW_INTEGRATION_AND_STABILIZATION_v1.0
2. IPD Context and Business Identifier Stabilization
3. Workspace Charge Review and Pending Charge Consumption Hardening
4. Workspace Financial Summary and Document/History/Audit Enrichment
5. SPRINT7_6_PHASE2E_ENTERPRISE_SMART_ACTIONS_v1.0
6. End-to-End OPD/IPD Browser QA Certification

## 13. Final Recommendation

🟡 WORKFLOW STABILIZATION REQUIRED BEFORE SMART ACTIONS

The current platform is ready to begin workflow integration and stabilization. It is not ready to begin Smart Actions because several required integrations are available but not consumed, partial, or blocked in the Patient Financial Workspace.
