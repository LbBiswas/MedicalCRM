# ENTERPRISE_CLINICAL_MASTER_STANDARD_v1.0

## Enterprise Clinical Master Data Architecture Standard

Design and governance document. No implementation authority is granted by this standard.

---

## 1. Executive Summary

This standard defines the enterprise source of truth for Clinical Master ownership, operational consumption, lifecycle completion, financial eligibility, and integration with the Enterprise Financial Platform.

The key governance decision is:

Clinical departments own clinical masters and clinical workflow. Billing owns financial mapping, pricing governance, taxes, discounts, invoices, payments, receipts, refunds, settlement, and ledger.

Clinical modules must never create invoices directly. Clinical completion must occur before financial eligibility. Charge Intake is the only approved financial entry point from clinical workflows into Billing.

Final decision: 🟢 ENTERPRISE CLINICAL MASTER STANDARD APPROVED

---

## 2. Enterprise Clinical Master Vision

The HMS must maintain one clear enterprise pattern for all clinical departments:

```mermaid
flowchart TD
  A["Clinical Master"] --> B["Operational Workflow"]
  B --> C["Clinical Completion"]
  C --> D["Department Charge Event"]
  D --> E["Charge Intake"]
  E --> F["Patient Charge"]
  F --> G["Pending Charges"]
  G --> H["Patient Financial Workspace"]
  H --> I["Invoice"]
  I --> J["Payment"]
  J --> K["Receipt"]
  K --> L["Ledger"]
```

Clinical masters define what can be ordered, performed, dispensed, administered, or delivered. They do not define final patient pricing, taxes, discounts, invoice lifecycle, settlement, or ledger posting.

---

## 3. Architecture Principles

| Principle                  | Standard                                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Single Source of Truth     | Each clinical master has one owning department. Duplicate clinical masters are prohibited.                                       |
| Department Ownership       | Departments own clinical definition, clinical validation, operational workflow, and completion.                                  |
| Billing Ownership          | Billing owns financial mapping, pricing governance, taxes, discounts, invoice, payment, receipt, refund, settlement, and ledger. |
| Charge Intake Boundary     | Charge Intake is the only financial entry point from clinical modules.                                                           |
| Clinical Completion First  | Financial eligibility must occur only after the approved clinical completion event.                                              |
| No Direct Invoice Creation | Clinical modules must not create invoices directly.                                                                              |
| Business Identifiers       | UI and user workflows must use business identifiers only. UUIDs remain internal.                                                 |
| Hospital Isolation         | Every master, workflow, and charge event must be hospital-scoped.                                                                |
| Tenant Isolation           | Tenant boundaries must be preserved across clinical and financial workflows.                                                     |
| Auditability               | Master changes, workflow completion, and charge events must be auditable.                                                        |
| Backward Compatibility     | Legacy masters may remain for migration but must not become new enterprise standards.                                            |

---

## 4. Ownership Matrix

| Domain Area            | Owner                  | Owns                                                                                                | Must Not Own                                     |
| ---------------------- | ---------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Clinical Department    | Department             | Clinical master, workflow, clinical validation, clinical completion                                 | Invoice, payment, receipt, refund, ledger        |
| Billing                | Billing                | Financial mapping, pricing, tax, discount, charge intake, invoice, payment, receipt, refund, ledger | Clinical workflow completion                     |
| Patient Administration | Patient / Registration | Patient identity, visit, appointment intake                                                         | Charge pricing, invoice settlement               |
| Enterprise Finance     | Finance Governance     | Billing catalog governance, pricing approval, financial policy                                      | Clinical service delivery                        |
| Platform               | Architecture / IAM     | RBAC, tenant isolation, audit standards                                                             | Business ownership of clinical or financial data |

---

## 5. Clinical Master Matrix

| Department                | Clinical Master                         | Ordered / Operational Entity      | Lifecycle Trigger                               | Financial Trigger                        | Owner                  |
| ------------------------- | --------------------------------------- | --------------------------------- | ----------------------------------------------- | ---------------------------------------- | ---------------------- |
| Patient                   | Patient Master                          | Patient Registration              | Registration Completed                          | PFA Provisioning Eligibility             | Patient Administration |
| Appointment               | Visit / Appointment Type Master         | Appointment / Visit               | Appointment Confirmed or Consultation Completed | Consultation Charge Event                | Appointment / OPD      |
| Laboratory                | Laboratory Test Master                  | Lab Order                         | Result Verified or Approved                     | Department Charge Event to Charge Intake | Laboratory             |
| Radiology                 | Radiology Service Master                | Radiology Order                   | Result Approved                                 | Department Charge Event to Charge Intake | Radiology              |
| Pharmacy                  | Medicine Master                         | Dispense / Sale                   | Medicine Dispensed                              | Department Charge Event to Charge Intake | Pharmacy               |
| Procedure                 | Procedure Master                        | Procedure Order                   | Procedure Completed                             | Department Charge Event to Charge Intake | Clinical Department    |
| Operation Theatre         | OT Procedure Master                     | OT Case                           | Surgery Completed                               | Department Charge Event to Charge Intake | OT                     |
| Nursing                   | Nursing Service Master                  | Nursing Service Entry             | Service Completed                               | Department Charge Event to Charge Intake | Nursing                |
| Emergency                 | Emergency Service Master                | Emergency Encounter               | Emergency Service Completed                     | Department Charge Event to Charge Intake | Emergency              |
| IPD                       | IPD Service / Bed / Daily Charge Master | Admission / Bed Stay / IPD Charge | Daily Charge Posted or Service Completed        | Department Charge Event to Charge Intake | IPD                    |
| Dialysis                  | Dialysis Service Master                 | Dialysis Session                  | Session Completed                               | Department Charge Event to Charge Intake | Dialysis               |
| Physiotherapy             | Therapy Service Master                  | Therapy Session                   | Session Completed                               | Department Charge Event to Charge Intake | Physiotherapy          |
| Blood Bank                | Blood Component Master                  | Blood Issue                       | Component Issued                                | Department Charge Event to Charge Intake | Blood Bank             |
| Vaccination               | Vaccine Master                          | Vaccination Event                 | Vaccine Administered                            | Department Charge Event to Charge Intake | Vaccination            |
| Corporate Health Packages | Package Definition Master               | Package Enrollment / Visit        | Package Service Completed                       | Package Charge Event to Charge Intake    | Corporate Health       |

---

## 6. Workflow Matrix

| Department                | Business Purpose                                             | Workflow                                                       | Approval Authority              |
| ------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------- |
| Patient                   | Establish patient identity and financial account eligibility | Register patient, validate demographics, create/reuse PFA      | Registration Admin              |
| Appointment               | Manage OPD visit scheduling and consultation entry           | Schedule, confirm, consult, complete                           | OPD / Front Desk / Doctor       |
| Laboratory                | Perform diagnostic lab testing                               | Order, collect sample, receive sample, process, verify result  | Lab Lead / Pathologist          |
| Radiology                 | Perform imaging services                                     | Order, schedule, perform imaging, enter result, approve result | Radiologist                     |
| Pharmacy                  | Dispense medicines and consumables                           | Prescribe, pick, dispense, return where allowed                | Pharmacist                      |
| Procedure                 | Deliver clinical procedures                                  | Order, perform, complete, document                             | Responsible Clinical Department |
| OT                        | Manage surgical procedures                                   | Schedule OT, perform surgery, close OT case                    | Surgeon / OT Lead               |
| Nursing                   | Record billable nursing services                             | Record service, complete service, approve where required       | Nursing Lead                    |
| Emergency                 | Deliver urgent emergency care                                | Triage, treat, complete emergency service                      | Emergency Physician             |
| IPD                       | Manage inpatient stay services                               | Admit, allocate bed, post daily/services, discharge            | IPD Admin / Ward                |
| Dialysis                  | Deliver dialysis sessions                                    | Schedule, perform, close session                               | Dialysis Unit                   |
| Physiotherapy             | Deliver therapy sessions                                     | Schedule, perform, complete session                            | Physiotherapy Lead              |
| Blood Bank                | Issue blood components                                       | Request, cross-match, issue component                          | Blood Bank Officer              |
| Vaccination               | Administer vaccines                                          | Schedule/administer/record vaccination                         | Vaccination Nurse               |
| Corporate Health Packages | Deliver package services                                     | Enroll, consume package services, complete package             | Corporate Health Admin          |

---

## 7. Lifecycle Matrix

| Workflow                   | Draft / Requested | In Progress                  | Clinical Completion                | Financial Eligibility                                          |
| -------------------------- | ----------------- | ---------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| Appointment / Consultation | Scheduled         | Consultation In Progress     | Consultation Completed             | After consultation completion or governed confirmed-visit rule |
| Lab Order                  | Ordered           | Sample Received / Processing | Result Verified / Approved         | After approved lab result                                      |
| Radiology Order            | Ordered           | Imaging / Result Entry       | Result Approved                    | After approved radiology result                                |
| Pharmacy Dispense          | Requested         | Picking / Dispensing         | Dispensed                          | After dispense confirmation                                    |
| Procedure Order            | Ordered           | Performing                   | Completed                          | After procedure completion                                     |
| OT Case                    | Scheduled         | Surgery In Progress          | Surgery Completed                  | After OT case closure                                          |
| Nursing Entry              | Requested         | In Progress                  | Service Completed                  | After service completion                                       |
| IPD Daily Charge           | Active Admission  | Occupied / Service Delivered | Daily Cutoff or Service Completion | After daily charge posting or service completion               |

---

## 8. Financial Trigger Matrix

| Department                | Financial Trigger                                 | Charge Source                     | Financial Mapping Strategy                               |
| ------------------------- | ------------------------------------------------- | --------------------------------- | -------------------------------------------------------- |
| Appointment               | Consultation completed / governed confirmed visit | Visit / Consultation Charge Event | Map visit type or doctor consultation to billing catalog |
| Laboratory                | Result verified / approved                        | Lab Charge Event                  | Map lab test business identifier to billing catalog      |
| Radiology                 | Result approved                                   | Radiology Charge Event            | Map radiology service number to billing catalog          |
| Pharmacy                  | Dispensed                                         | Pharmacy Charge Event             | Map medicine/item code to billing catalog                |
| Procedure                 | Procedure completed                               | Procedure Charge Event            | Map procedure code to billing catalog                    |
| OT                        | Surgery completed                                 | OT Charge Event                   | Map OT procedure/case components to billing catalog      |
| Nursing                   | Nursing service completed                         | Nursing Charge Event              | Map nursing service code to billing catalog              |
| Emergency                 | Emergency service completed                       | Emergency Charge Event            | Map emergency service code to billing catalog            |
| IPD                       | Daily charge cutoff / service completion          | IPD Charge Event                  | Map bed/service code to billing catalog                  |
| Dialysis                  | Session completed                                 | Dialysis Charge Event             | Map dialysis service code to billing catalog             |
| Physiotherapy             | Session completed                                 | Therapy Charge Event              | Map therapy service code to billing catalog              |
| Blood Bank                | Component issued                                  | Blood Bank Charge Event           | Map component code to billing catalog                    |
| Vaccination               | Vaccine administered                              | Vaccination Charge Event          | Map vaccine code to billing catalog                      |
| Corporate Health Packages | Package service completed                         | Package Charge Event              | Map package/service entitlement to billing catalog       |

---

## 9. Business Identifier Matrix

| Prefix | Purpose                               | Owner                        |
| ------ | ------------------------------------- | ---------------------------- |
| PAT    | Patient number                        | Patient Administration       |
| VIS    | Visit / encounter identifier          | Patient Administration / OPD |
| APT    | Appointment identifier                | Appointment                  |
| LAB    | Laboratory order identifier           | Laboratory                   |
| LBT    | Laboratory test master identifier     | Laboratory                   |
| RAD    | Radiology order identifier            | Radiology                    |
| RSV    | Radiology service master identifier   | Radiology                    |
| PHA    | Pharmacy dispense / sale identifier   | Pharmacy                     |
| MED    | Medicine master identifier            | Pharmacy                     |
| PROC   | Procedure identifier                  | Clinical Department          |
| OT     | Operation theatre case identifier     | OT                           |
| NUR    | Nursing service identifier            | Nursing                      |
| EMR    | Emergency service identifier          | Emergency                    |
| IPD    | Inpatient admission / stay identifier | IPD                          |
| DIA    | Dialysis session identifier           | Dialysis                     |
| PHY    | Physiotherapy session identifier      | Physiotherapy                |
| BLD    | Blood bank issue identifier           | Blood Bank                   |
| VAC    | Vaccination identifier                | Vaccination                  |
| PKG    | Corporate health package identifier   | Corporate Health             |
| PFA    | Patient financial account identifier  | Billing                      |
| CHG    | Patient charge identifier             | Billing                      |
| INV    | Invoice identifier                    | Billing                      |
| PAY    | Payment identifier                    | Billing                      |
| REC    | Receipt identifier                    | Billing                      |
| RFD    | Refund identifier                     | Billing                      |
| LED    | Ledger entry identifier               | Billing                      |

UUIDs may exist internally in database and APIs but must not be used as primary user-facing identifiers.

---

## 10. Integration Matrix

| Source                      | Integration Target          | Integration Rule                                                                 |
| --------------------------- | --------------------------- | -------------------------------------------------------------------------------- |
| Clinical Master             | Operational Workflow        | Workflow must reference department-owned master.                                 |
| Operational Workflow        | Department Charge Event     | Event emitted only after clinical completion.                                    |
| Department Charge Event     | Charge Intake               | Charge Intake validates source, patient/PFA, hospital, mapping, and idempotency. |
| Charge Intake               | Patient Charge              | Patient Charge is the financial source for pending billing.                      |
| Patient Charge              | Patient Financial Workspace | Workspace reviews, groups, approves, or rejects pending charges.                 |
| Patient Financial Workspace | Invoice                     | Invoice generated only from approved financial charges.                          |
| Invoice                     | Payment / Receipt / Ledger  | Billing owns all downstream financial lifecycle.                                 |

---

## 11. Patient Financial Workspace Mapping

The Patient Financial Workspace is a financial processing workspace, not a charge owner.

It may:

- Display pending charges from clinical departments.
- Group charges by department, encounter, date, and status.
- Allow charge review and approval where governed.
- Show invoice, payment, receipt, refund, outstanding, and ledger context.

It must not:

- Create clinical charges directly.
- Override clinical completion.
- Own clinical master data.
- Bypass Charge Intake.
- Create invoices from unapproved or clinically incomplete items.

---

## 12. Future Department Recommendations

| Department    | Recommended Master       | Operational Entity | Financial Trigger                  | Smart Action Opportunities                        |
| ------------- | ------------------------ | ------------------ | ---------------------------------- | ------------------------------------------------- |
| Radiology     | Radiology Service Master | Radiology Order    | Result Approved                    | Prep reminders, contrast alerts, result follow-up |
| Laboratory    | Laboratory Test Master   | Lab Order          | Result Approved                    | Sample alerts, abnormal result follow-up          |
| Pharmacy      | Medicine Master          | Dispense           | Dispensed                          | Stock warning, substitute suggestion              |
| IPD           | Bed / IPD Service Master | Admission / Stay   | Daily Posting / Service Completion | Bed utilization, discharge readiness              |
| OT            | OT Procedure Master      | OT Case            | Surgery Completed                  | OT checklist, consumable capture                  |
| Nursing       | Nursing Service Master   | Nursing Entry      | Service Completed                  | Missed service alerts                             |
| Physiotherapy | Therapy Service Master   | Therapy Session    | Session Completed                  | Care plan compliance                              |
| Dialysis      | Dialysis Service Master  | Dialysis Session   | Session Completed                  | Frequency adherence                               |
| Blood Bank    | Component Master         | Blood Issue        | Component Issued                   | Compatibility warning                             |
| Vaccination   | Vaccine Master           | Vaccination Event  | Administered                       | Due-dose reminder                                 |

---

## 13. Known Architecture Risks

| Risk                                                             | Severity | Governance Response                                                |
| ---------------------------------------------------------------- | -------- | ------------------------------------------------------------------ |
| Legacy master names may conflict with enterprise service masters | Medium   | Maintain migration report and freeze active standard per module.   |
| Departments may attempt to embed pricing in clinical masters     | High     | Enforce Billing-owned pricing governance.                          |
| Clinical modules may create financial records directly           | High     | Enforce Charge Intake as only financial entry point.               |
| UUIDs may leak into UI selectors or URLs                         | Medium   | Enforce business identifier UI policy.                             |
| Charge event timing may vary by department                       | Medium   | Freeze lifecycle trigger during module architecture review.        |
| Package/insurance/corporate workflows may need special mappings  | Medium   | Keep financial mapping in Billing governance, not clinical master. |

---

## 14. Migration Strategy

1. Inventory existing clinical masters and operational entities.
2. Classify each existing master as enterprise-approved, legacy-compatible, or deprecated.
3. Freeze the active enterprise master for each department.
4. Preserve legacy IDs internally where required for backward compatibility.
5. Introduce business identifiers where missing.
6. Ensure UI displays business identifiers and human-readable labels only.
7. Route completed clinical events through Department Charge Event and Charge Intake.
8. Retire direct billing shortcuts after governed migration.

---

## 15. Governance Recommendations

- Every future clinical module must complete Clinical Master Architecture Review before implementation.
- Every financial trigger must be approved before Charge Adapter implementation.
- Every master must define owner, lifecycle, business identifier, approval authority, and financial trigger.
- Every UI must pass UUID exposure review.
- Every Charge Intake integration must pass idempotency, hospital isolation, tenant isolation, and audit review.
- Billing catalog and pricing governance must remain separate from clinical master ownership.

---

## 16. Final Enterprise Clinical Master Standard

The enterprise standard is:

```mermaid
flowchart TD
  A["Department-Owned Clinical Master"] --> B["Department-Owned Operational Workflow"]
  B --> C["Department-Owned Clinical Completion"]
  C --> D["Department Charge Event"]
  D --> E["Billing-Owned Charge Intake"]
  E --> F["Billing-Owned Patient Charge"]
  F --> G["Billing-Owned Pending Charges"]
  G --> H["Patient Financial Workspace"]
  H --> I["Billing-Owned Invoice"]
  I --> J["Billing-Owned Payment / Receipt / Refund"]
  J --> K["Billing-Owned Ledger"]
```

This standard applies to Laboratory, Radiology, Pharmacy, Procedure, OT, Nursing, Emergency, IPD, Dialysis, Physiotherapy, Blood Bank, Vaccination, Corporate Health Packages, and all future clinical departments.

Final decision: 🟢 ENTERPRISE CLINICAL MASTER STANDARD APPROVED
