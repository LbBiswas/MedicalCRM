# SPRINT8_0A_3_ENTERPRISE_BILLING_CATALOG_DESIGN

## 1. Executive Summary

This document defines the Enterprise Hospital Billing Catalog design for the HMS financial platform.

The catalog is the authoritative source for all billable hospital services. Every future charge-producing workflow must resolve billable services through:

Billing Catalog

↓

Billing Service Version

↓

Billing Configuration

↓

Charge Intake

↓

Billing Core

↓

PatientCharge

No financial workflow may hardcode service identity, price, doctor fee, department fee, or charge behavior.

This is a product design artifact only. No code, APIs, Prisma, DTOs, migrations, frontend, backend implementation, pricing, or master data creation was performed.

## 2. Current State Assessment

Current verified state:

| Area                    | Current State                                               | Gap                                                  |
| ----------------------- | ----------------------------------------------------------- | ---------------------------------------------------- |
| Billing Service         | Exists in schema and runtime                                | Production catalog is not populated                  |
| Billing Service Version | Exists with version, price, unit, approval, effective dates | No consultation service version exists               |
| Billing Configuration   | Exists and resolver foundation is complete                  | No consultation mapping row exists                   |
| Pricing Model           | Service version stores price                                | No governed consultation price exists                |
| Approval Model          | Catalog and version enums exist                             | Enterprise approval responsibilities need governance |
| Current Active Catalog  | `QA Charge Sheet Validation Service` only                   | Must not be reused for consultation billing          |

Current billing categories available in implementation are suitable as a starting point but do not represent a complete enterprise hospital catalog taxonomy.

## 3. Enterprise Billing Domain Matrix

| Domain            | Purpose                                      | Owner Module            | Future Integration                            | Dependencies                          |
| ----------------- | -------------------------------------------- | ----------------------- | --------------------------------------------- | ------------------------------------- |
| Consultation      | Professional clinical consultation charges   | Appointments / Clinical | OPD/IPD visits, fast registration, telehealth | Doctor, department, visit type        |
| Laboratory        | Diagnostic lab test charges                  | Laboratory              | Lab orders and result workflow                | Lab test catalog, specimen workflow   |
| Radiology         | Imaging service charges                      | Radiology               | Imaging orders and reporting                  | Modality, radiology catalog           |
| Pharmacy          | Medicine dispensing charges                  | Pharmacy                | Prescription dispensing, inventory            | Drug catalog, stock, batch            |
| Procedure         | Clinical procedure charges                   | Clinical / Procedure    | Minor and major procedure workflows           | Procedure catalog, care team          |
| Operation Theatre | OT facility and surgical support charges     | OT                      | Surgical scheduling and utilization           | OT booking, anesthesia, consumables   |
| Room & Bed        | Accommodation and bed charges                | Admission / Ward        | IPD stay and discharge billing                | Bed allocation, ward, stay duration   |
| Nursing           | Nursing care charges                         | Nursing                 | IPD care plans, special nursing               | Care plan, ward, acuity               |
| Consumables       | Supplies and disposable material charges     | Inventory / Clinical    | Procedure, ward, pharmacy workflows           | Item catalog, inventory               |
| Packages          | Bundled service packages                     | Billing / Package       | Corporate, insurance, fixed packages          | Package definition, included services |
| Administrative    | Registration and document/admin fees         | Front Office            | Registration, certificates, records           | Patient/admin workflows               |
| Emergency         | Emergency visit and surcharge charges        | Emergency               | ER workflow, triage, urgent care              | Visit severity, time of service       |
| Vaccination       | Vaccine administration charges               | Immunization            | Vaccine schedule and inventory                | Vaccine catalog, batch                |
| Rehabilitation    | Therapy and rehabilitation service charges   | Rehab                   | Physiotherapy/OT sessions                     | Therapy plan, sessions                |
| Dialysis          | Dialysis session and consumable charges      | Dialysis                | Dialysis scheduling and procedure             | Dialysis order, consumables           |
| Other             | Controlled catch-all for governed exceptions | Billing Governance      | Temporary governed exceptions only            | Explicit approval                     |

## 4. Billing Service Classification Matrix

| Service Category  | Charge Type            | Billing Owner        | Clinical Owner      | Financial Owner | Unit                | Frequency           | Recurring  | Insurance  | Corporate | Package          | Tax          | Discount     | Refund      | Cancellation                        |
| ----------------- | ---------------------- | -------------------- | ------------------- | --------------- | ------------------- | ------------------- | ---------- | ---------- | --------- | ---------------- | ------------ | ------------ | ----------- | ----------------------------------- |
| Consultation      | Professional Fee       | Billing              | Doctor/Clinical Ops | Finance         | Visit               | Per visit           | No         | Eligible   | Eligible  | Eligible         | Configurable | Configurable | Conditional | Allowed before service completion   |
| Laboratory        | Investigation          | Billing              | Laboratory          | Finance         | Test/Profile        | Per order/item      | No         | Eligible   | Eligible  | Eligible         | Configurable | Configurable | Conditional | Allowed before sample/result lock   |
| Radiology         | Investigation          | Billing              | Radiology           | Finance         | Study               | Per order/item      | No         | Eligible   | Eligible  | Eligible         | Configurable | Configurable | Conditional | Allowed before report lock          |
| Pharmacy          | Medicine               | Pharmacy Billing     | Pharmacy            | Finance         | Unit/Pack           | Per dispense        | No         | Eligible   | Eligible  | Eligible         | Configurable | Configurable | Conditional | Return/refund policy controlled     |
| Procedure         | Procedure              | Billing              | Clinical            | Finance         | Procedure           | Per procedure       | No         | Eligible   | Eligible  | Eligible         | Configurable | Configurable | Conditional | Allowed before procedure completion |
| Operation Theatre | Facility Fee           | Billing              | OT                  | Finance         | Session/Minute/Hour | Per usage           | Sometimes  | Eligible   | Eligible  | Package eligible | Configurable | Configurable | Conditional | Based on OT state                   |
| Room & Bed        | Room Rent              | Billing              | Ward/IPD            | Finance         | Day/Hour            | Periodic            | Yes        | Eligible   | Eligible  | Package eligible | Configurable | Configurable | Prorated    | Based on admission/discharge        |
| Nursing           | Facility Fee           | Billing              | Nursing             | Finance         | Shift/Day/Service   | Periodic or event   | Sometimes  | Eligible   | Eligible  | Package eligible | Configurable | Configurable | Conditional | Based on care delivery              |
| Consumables       | Consumable             | Inventory Billing    | Clinical/Inventory  | Finance         | Item                | Per use             | No         | Sometimes  | Eligible  | Package eligible | Configurable | Configurable | Conditional | Return/issue reversal policy        |
| Packages          | Package                | Billing              | Multi-module        | Finance         | Package             | Per package         | No         | Eligible   | Eligible  | Yes              | Configurable | Configurable | Conditional | Package rules apply                 |
| Administrative    | Administrative         | Front Office/Billing | Admin               | Finance         | Event/Document      | Per event           | No         | Usually no | Eligible  | Usually no       | Configurable | Limited      | Conditional | Before document/service completion  |
| Emergency         | Emergency              | Emergency/Billing    | Emergency           | Finance         | Visit/Event         | Per visit/event     | No         | Eligible   | Eligible  | Eligible         | Configurable | Configurable | Conditional | Based on ER workflow state          |
| Vaccination       | Medicine/Procedure     | Immunization         | Clinical            | Finance         | Dose                | Per dose            | No         | Eligible   | Eligible  | Package eligible | Configurable | Configurable | Conditional | Before administration               |
| Rehabilitation    | Procedure              | Rehab                | Rehab               | Finance         | Session             | Per session/package | Sometimes  | Eligible   | Eligible  | Package eligible | Configurable | Configurable | Conditional | Before session completion           |
| Dialysis          | Procedure/Facility Fee | Dialysis             | Nephrology/Dialysis | Finance         | Session             | Per session         | Yes        | Eligible   | Eligible  | Package eligible | Configurable | Configurable | Conditional | Based on session state              |
| Other             | Miscellaneous          | Billing Governance   | Requesting module   | Finance         | Configured          | Configured          | Configured | Explicit   | Explicit  | Explicit         | Explicit     | Explicit     | Explicit    | Explicit                            |

## 5. Charge Type Matrix

| Charge Type      | Rule                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- |
| Professional Fee | Used for clinician-delivered services such as consultation or specialist review.          |
| Facility Fee     | Used for hospital infrastructure/service usage such as OT, room, bed, or nursing support. |
| Investigation    | Used for diagnostic services including laboratory and radiology.                          |
| Procedure        | Used for clinical procedures performed by care teams.                                     |
| Medicine         | Used for pharmacy items dispensed to a patient.                                           |
| Consumable       | Used for supplies consumed during care delivery.                                          |
| Room Rent        | Used for IPD accommodation and bed occupancy.                                             |
| Package          | Used for bundled services with package-level financial rules.                             |
| Administrative   | Used for front-office or documentation fees.                                              |
| Registration     | Used for patient registration or visit registration charges.                              |
| Emergency        | Used for emergency visit, triage, or emergency surcharge charges.                         |
| Miscellaneous    | Reserved for governed exceptions only; requires explicit billing governance approval.     |

## 6. Billing Service Master Design

| Field                    | Purpose                              | Governance Rule                                             |
| ------------------------ | ------------------------------------ | ----------------------------------------------------------- |
| Business Identifier      | Human-readable service identity      | Required; never expose UUID                                 |
| Service Code             | Stable catalog code                  | Unique within hospital                                      |
| Display Name             | User-facing name                     | Required; clear to hospital staff                           |
| Internal Name            | Internal catalog name                | May differ from display name for governance                 |
| Category                 | Domain classification                | Must map to enterprise billing domain                       |
| Charge Type              | Financial charge classification      | Required                                                    |
| Department               | Department scope                     | Nullable for hospital-wide services                         |
| Unit                     | Default unit                         | Required for charge quantity semantics                      |
| Status                   | Service lifecycle                    | Draft/submitted/reviewed/approved/active/superseded/retired |
| Lifecycle                | State transition history             | Must be auditable                                           |
| Description              | Business description                 | Required for production services                            |
| Clinical Module          | Clinical source module               | Required when clinically originated                         |
| Billing Module           | Billing owner area                   | Required                                                    |
| Default Tax Profile      | Default tax behavior                 | Optional, governed                                          |
| Default Discount Profile | Default discount behavior            | Optional, governed                                          |
| Insurance Eligible       | Insurance participation flag         | Required                                                    |
| Corporate Eligible       | Corporate billing participation flag | Required                                                    |
| Package Eligible         | Package inclusion flag               | Required                                                    |
| Requires Approval        | Approval requirement                 | Required for price-bearing services                         |
| Audit Enabled            | Audit requirement                    | Always enabled for financial services                       |
| Future Ready Notes       | Extension guidance                   | Required for placeholders or future modules                 |

## 7. Billing Service Version Design

| Field             | Purpose                                    | Governance Rule                                 |
| ----------------- | ------------------------------------------ | ----------------------------------------------- |
| Version Number    | Immutable version sequence                 | Unique per service                              |
| Pricing           | Base price                                 | Required only after pricing governance approval |
| Currency          | Currency code                              | Required for production pricing                 |
| Tax Profile       | Version-level tax rule                     | Optional override                               |
| Discount Profile  | Version-level discount rule                | Optional override                               |
| Effective From    | Start date                                 | Required                                        |
| Effective To      | End date                                   | Nullable for current version                    |
| Approval Status   | Version approval state                     | Required                                        |
| Approved By       | Approver                                   | Required before active use                      |
| Approval Date     | Approval timestamp                         | Required before active use                      |
| Remarks           | Governance notes                           | Required for changes                            |
| Lifecycle         | Draft/pending/approved/active/expired      | Required                                        |
| Version History   | Prior versions retained                    | Never overwrite                                 |
| Rollback Strategy | Revert to prior approved version if needed | Must preserve existing charges                  |

Version rules:

- Never overwrite approved versions.
- New price requires a new version.
- Expired versions remain available for historical financial records.
- Charge records must retain the service/version snapshot used at time of charge.

## 8. Pricing Governance Model

Pricing may be resolved by:

1. Hospital Default
2. Department
3. Doctor
4. Insurance
5. Corporate
6. Package
7. Seasonal Pricing
8. Emergency Pricing
9. Night Charges
10. Weekend Charges

Design principles:

- Pricing must be configuration-driven.
- Pricing must be effective-date aware.
- Pricing must be hospital-scoped.
- Pricing overrides must be explicit.
- No silent fallback is allowed.
- Doctor fees must not bypass the Billing Catalog and Billing Configuration hierarchy.
- Future pricing extensions must compose with catalog versioning rather than replacing it.

## 9. Approval Workflow

Billing Service lifecycle:

Draft

↓

Submitted

↓

Reviewed

↓

Approved

↓

Active

↓

Superseded

↓

Retired

Billing Service Version lifecycle:

Draft

↓

Pending Approval

↓

Approved

↓

Active

↓

Expired

Responsibilities:

| Role                    | Responsibility                                           |
| ----------------------- | -------------------------------------------------------- |
| Department Owner        | Requests service creation or change                      |
| Billing Catalog Manager | Maintains catalog completeness and classification        |
| Finance Approver        | Approves pricing, tax, discount, and effective lifecycle |
| Clinical Owner          | Validates clinical meaning of clinical services          |
| Compliance/Audit        | Reviews auditability and policy alignment                |
| System Admin            | Performs authorized configuration operations             |

## 10. Configuration Strategy

Billing Configuration must resolve:

Doctor Mapping

↓

Department Mapping

↓

Hospital Default

↓

Configuration Exception

Rules:

- Only one mapping may win.
- Active, effective, hospital-scoped mappings are eligible.
- Expired/inactive/wrong-hospital mappings are ignored.
- Duplicate winning mappings are rejected.
- Missing mapping must raise a governed configuration exception.
- No hardcoded service or price is allowed.

## 11. Consultation Catalog Design

| Consultation Type      | Purpose                          | Workflow                                 | Billing Trigger                                   | Future Pricing Strategy                          | Insurance          | Corporate            | Refund                                                |
| ---------------------- | -------------------------------- | ---------------------------------------- | ------------------------------------------------- | ------------------------------------------------ | ------------------ | -------------------- | ----------------------------------------------------- |
| OPD Consultation       | Standard outpatient doctor visit | Registration/appointment to consultation | Confirmed visit/appointment per approved workflow | Hospital default with department/doctor override | Eligible           | Eligible             | Conditional before/after consultation based on policy |
| IPD Consultation       | Inpatient specialist review      | IPD clinical order or ward review        | Completed IPD consultation event                  | Department/doctor override, insurance-aware      | Eligible           | Eligible             | Conditional, tied to IPD billing state                |
| Emergency Consultation | Emergency clinician evaluation   | ER triage and care                       | Emergency visit confirmation                      | Emergency pricing/time surcharge capable         | Eligible           | Eligible             | Conditional based on ER state                         |
| Follow-up Consultation | Follow-up visit after prior care | Appointment/follow-up workflow           | Confirmed follow-up visit                         | Reduced/waived based on policy window            | Eligible by policy | Eligible by contract | Conditional based on policy                           |
| Tele Consultation      | Remote clinical consultation     | Telehealth appointment                   | Completed/confirmed tele consult                  | Channel-specific pricing                         | Eligible by payer  | Eligible by contract | Conditional based on completion                       |
| Home Visit             | Doctor visit at patient location | Home-care scheduling                     | Completed home visit                              | Distance/doctor/time capable                     | Usually limited    | Contract-specific    | Conditional                                           |
| VIP Consultation       | Premium consultation workflow    | VIP appointment/registration             | Confirmed VIP consultation                        | VIP pricing override                             | Contract-specific  | Contract-specific    | Conditional                                           |

No prices are assigned in this design.

## 12. Future Module Integration Matrix

| Module     | Integration Path                                    | Catalog Dependency                       |
| ---------- | --------------------------------------------------- | ---------------------------------------- |
| Laboratory | Laboratory → Billing Catalog → Charge Intake        | Lab test/profile service definitions     |
| Radiology  | Radiology → Billing Catalog → Charge Intake         | Imaging study/modality definitions       |
| Pharmacy   | Pharmacy → Billing Catalog → Charge Intake          | Drug/item catalog and unit rules         |
| Procedure  | Procedure → Billing Catalog → Charge Intake         | Procedure service definitions            |
| Room       | Room/Bed → Billing Catalog → Charge Intake          | Bed class, ward, occupancy unit          |
| Nursing    | Nursing → Billing Catalog → Charge Intake           | Nursing service and acuity rules         |
| OT         | Operation Theatre → Billing Catalog → Charge Intake | OT facility, time, and procedure support |
| Packages   | Package → Billing Catalog → Charge Intake           | Included/excluded service composition    |

## 13. Data Governance Model

| Question               | Governance Answer                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| Who creates services?  | Billing Catalog Manager with department request/approval evidence                                        |
| Who edits services?    | Billing Catalog Manager before activation; post-activation via new version or governed lifecycle change  |
| Who approves services? | Finance Approver plus Clinical Owner for clinical services                                               |
| Who retires services?  | Finance Approver with Billing Governance review                                                          |
| Who changes prices?    | Finance Approver through new service version                                                             |
| Audit requirements     | All create/update/approve/activate/retire/version actions audited                                        |
| Version history        | Mandatory, immutable after approval                                                                      |
| Security               | RBAC by catalog management, approval, and read-only roles                                                |
| RBAC expectations      | Separate permissions for catalog read, create, submit, approve, activate, retire, and version management |

## 14. Migration Strategy

Current QA Service

↓

Production Catalog

↓

Configuration

↓

Financial Pipeline

↓

Workspace

Migration rules:

- Do not reuse QA validation service for production consultation.
- Create governed production consultation catalog entries.
- Approve pricing through finance governance before activation.
- Initialize Billing Configuration only after valid service versions exist.
- Preserve historical QA service data without deletion.
- Do not redesign Charge Intake, Billing Core, Pending Charges, or Workspace.

## 15. Risk Analysis

| Risk                                                       | Category       | Impact                         | Mitigation                                                |
| ---------------------------------------------------------- | -------------- | ------------------------------ | --------------------------------------------------------- |
| Incomplete catalog taxonomy                                | Architecture   | Missing future module coverage | Use domain matrix as baseline                             |
| Fake or unapproved pricing                                 | Pricing        | Financial inaccuracy           | Require finance-approved version before activation        |
| Silent fallback configuration                              | Configuration  | Wrong charge creation          | Preserve explicit exception behavior                      |
| Weak approval ownership                                    | Governance     | Unauthorized catalog changes   | Define RBAC and approval roles                            |
| Overlapping active versions                                | Governance     | Incorrect price selection      | Add overlap validation in implementation                  |
| Scaling catalog searches                                   | Future Scaling | Slow service lookup            | Index by hospital, category, status, service code/name    |
| Operational confusion between doctor fee and catalog price | Operational    | Incorrect consultation charge  | Resolve through pricing governance and configuration only |

## 16. Recommended Implementation Roadmap

1. Billing Catalog Implementation Planning
2. Billing Service Master API and validation design
3. Billing Service Version API and validation design
4. Catalog approval workflow implementation
5. Catalog admin UI planning
6. OPD Consultation catalog creation
7. OPD Consultation version approval
8. Billing Configuration initialization
9. Financial Pipeline re-certification

## 17. Architecture Compliance Report

| Requirement                                            | Status    |
| ------------------------------------------------------ | --------- |
| Existing Billing architecture preserved                | Compliant |
| Configuration-first approach preserved                 | Compliant |
| No hardcoded service/pricing                           | Compliant |
| No implementation performed                            | Compliant |
| Future Lab/Pharmacy/Radiology compatibility documented | Compliant |
| Consultation catalog designed without prices           | Compliant |
| Charge Intake remains unchanged                        | Compliant |
| Billing Core remains unchanged                         | Compliant |
| Workspace remains unchanged                            | Compliant |

## 18. Final Recommendation

The Enterprise Billing Catalog design is complete and suitable as the baseline for governed Billing Service implementation.

Final decision:

🟢 ENTERPRISE BILLING CATALOG DESIGN APPROVED – READY FOR BILLING SERVICE IMPLEMENTATION
