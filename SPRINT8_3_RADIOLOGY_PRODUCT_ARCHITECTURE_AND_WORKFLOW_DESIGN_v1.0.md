# SPRINT8_3_RADIOLOGY_PRODUCT_ARCHITECTURE_AND_WORKFLOW_DESIGN_v1.0

## 1. Enterprise Radiology Product Specification

**Status:** Design Proposal  
**Current HMS State:** Radiology is not implemented as an enterprise backend module. Current evidence shows only:

- `BillingSourceModule.RADIOLOGY` exists in Prisma.
- `RadiologyChargeAdapter` exists as an unsupported placeholder.
- Billing UI has Radiology as a future/pending source.
- Legacy/static UI references Radiology in Bills/MedicalTests components.
- No Radiology controller, service, repository, DTO, validator, lifecycle, test, or Prisma domain model exists.

**Product Objective:**  
Create a full enterprise Radiology module that owns radiology orders, imaging requests, imaging workflow, radiology result lifecycle, department-owned pricing snapshot capture, and financial charge event emission into Billing Charge Intake.

Radiology must be a **clinical department-owned charge source**, not a Billing-owned charge creator.

---

## 2. Workflow Diagram

```mermaid
flowchart TD
  A["Doctor / Clinician Requests Radiology"] --> B["Radiology Order Created"]
  B --> C["Order Validated"]
  C --> D["Patient Scheduled / Queued"]
  D --> E["Imaging Started"]
  E --> F["Imaging Completed"]
  F --> G["Radiologist Review"]
  G --> H["Result Approved"]
  H --> I["Radiology Charge Event Created"]
  I --> J["Financial Charge Intake"]
  J --> K["Patient Financial Workspace"]
  K --> L["Charge Review"]
  L --> M["Invoice"]

  C --> X["Order Cancelled"]
  D --> X
  E --> Y["Technical Failure / Repeat Required"]
```

---

## 3. Status Lifecycle

**Design Proposal:**

| Status          | Meaning                             |               Charge Eligible |
| --------------- | ----------------------------------- | ----------------------------: |
| DRAFT           | Order prepared but not submitted    |                            No |
| ORDERED         | Radiology order submitted           |                            No |
| SCHEDULED       | Patient scheduled/queued            |                            No |
| IN_PROGRESS     | Imaging started                     |                            No |
| COMPLETED       | Imaging completed                   | Possible, but not recommended |
| RESULT_PENDING  | Awaiting radiologist interpretation |                            No |
| RESULT_APPROVED | Final radiology result approved     |                           Yes |
| CANCELLED       | Order cancelled                     |                            No |
| REJECTED        | Order rejected before completion    |                            No |
| REPEAT_REQUIRED | Imaging must be repeated            |             No until approved |

Recommended charge trigger: **RESULT_APPROVED**

---

## 4. Business Entities

**Design Proposal:**

| Entity                      | Purpose                                    |
| --------------------------- | ------------------------------------------ |
| RadiologyTest               | Master radiology test/procedure definition |
| RadiologyOrder              | Patient-level radiology request            |
| RadiologyOrderItem          | Individual ordered imaging item            |
| RadiologyResult             | Result/report for completed imaging        |
| RadiologyTechnicianActivity | Optional future operational tracking       |
| RadiologyPriceSnapshot      | Immutable price snapshot at charge event   |
| RadiologyChargeEvent        | Department charge event sent to Billing    |

---

## 5. Business Identifiers

| Entity                 | Proposed Identifier |
| ---------------------- | ------------------- |
| Radiology Order        | `RAD-YYYY-000001`   |
| Radiology Order Item   | `RADI-YYYY-000001`  |
| Radiology Result       | `RADR-YYYY-000001`  |
| Radiology Charge Event | `RADC-YYYY-000001`  |

UUIDs remain internal only. UI, search, breadcrumbs, reports, and workspace references must use business identifiers.

---

## 6. Database Design

**Design Proposal only. No implementation authorized.**

Recommended future models:

- `RadiologyTest`
- `RadiologyOrder`
- `RadiologyOrderItem`
- `RadiologyResult`
- `RadiologyChargeSnapshot`

Required relationships:

- Patient
- Doctor / ordering clinician
- Department
- Hospital
- Optional Appointment / Encounter
- Optional Patient Financial Account
- Billing Charge Intake via source reference

Pricing must follow the approved enterprise model:

Department-owned approved price  
↓  
Immutable snapshot  
↓  
Radiology charge event  
↓  
Billing intake

---

## 7. API Design

**Design Proposal only.**

Recommended APIs:

| Method  | Route                                       | Purpose                           |
| ------- | ------------------------------------------- | --------------------------------- |
| `POST`  | `/radiology/orders/search`                  | Search radiology orders           |
| `GET`   | `/radiology/orders/:id`                     | Get order detail                  |
| `POST`  | `/radiology/orders`                         | Create order                      |
| `PATCH` | `/radiology/orders/:id/status`              | Update lifecycle status           |
| `POST`  | `/radiology/orders/:id/cancel`              | Cancel order                      |
| `POST`  | `/radiology/order-items/:id/result`         | Create/update result              |
| `POST`  | `/radiology/order-items/:id/approve-result` | Approve result and trigger charge |
| `GET`   | `/radiology/tests`                          | Search active radiology tests     |

No Billing API should create Radiology charges directly.

---

## 8. UI Screen Flow

**Design Proposal:**

```mermaid
flowchart TD
  A["Radiology List"] --> B["Radiology Order Detail"]
  A --> C["Create Radiology Order"]
  B --> D["Update Status"]
  B --> E["Record Result"]
  E --> F["Approve Result"]
  F --> G["Charge Sent to Billing"]
  G --> H["Patient Financial Workspace"]
```

Recommended screens:

1. Radiology Order List
2. Radiology Order Detail
3. Create Radiology Order
4. Result Entry
5. Result Approval
6. Cancel Order Dialog
7. Patient Radiology History

---

## 9. RBAC Matrix

| Permission                     | Purpose                        |
| ------------------------------ | ------------------------------ |
| `radiology.order.search`       | Search radiology orders        |
| `radiology.order.read`         | View radiology order detail    |
| `radiology.order.create`       | Create radiology order         |
| `radiology.order.updateStatus` | Update lifecycle               |
| `radiology.order.cancel`       | Cancel order                   |
| `radiology.result.create`      | Enter radiology result         |
| `radiology.result.approve`     | Approve result                 |
| `radiology.charge.trigger`     | Trigger financial charge event |

Billing permissions must not be reused for Radiology clinical actions.

---

## 10. Financial Trigger Recommendation

Recommended trigger: **Result Approved**

Reason:

- Confirms the radiology service was clinically completed.
- Reduces cancellation billing risk.
- Avoids charging for abandoned, rejected, or failed imaging.
- Aligns with Laboratory's enterprise pattern while respecting Radiology's result approval workflow.
- Supports OPD, IPD, emergency, insurance, and future package billing.

Alternative triggers rejected:

| Trigger           | Reason Rejected                         |
| ----------------- | --------------------------------------- |
| Order Created     | Too early, high cancellation risk       |
| Scheduled         | Service not yet performed               |
| Imaging Started   | Incomplete service risk                 |
| Imaging Completed | Clinical approval still pending         |
| Report Released   | May be later than financial eligibility |

---

## 11. Charge Event Design

**Design Proposal:**

Radiology charge event should include:

- `sourceModule = RADIOLOGY`
- `sourceReferenceId`
- `sourceReferenceNumber`
- `patientId`
- `hospitalId`
- `departmentId`
- `doctorId`
- `radiologyOrderId`
- `radiologyOrderNumber`
- `radiologyOrderItemId`
- `radiologyTestId`
- `serviceCode`
- `serviceName`
- `quantity`
- `unitPrice`
- `currency`
- `priceSnapshot`
- `triggerStatus = RESULT_APPROVED`
- `triggeredAt`
- `triggeredBy`

Duplicate protection must prevent repeated charges for the same approved order item unless explicitly marked as repeat/additional test.

---

## 12. Charge Intake Integration Design

Radiology should integrate through the existing Financial Charge Intake pattern.

```mermaid
flowchart TD
  A["Radiology Result Approved"] --> B["Radiology Charge Adapter"]
  B --> C["Department Charge Event"]
  C --> D["Financial Charge Intake Service"]
  D --> E["PatientCharge"]
  E --> F["Charge Sheet / Workspace"]
```

The future `RadiologyChargeAdapter` should replace the current unsupported placeholder.

It must:

- Validate source module is `RADIOLOGY`.
- Validate approved result state.
- Validate patient, hospital, department, and actor context.
- Build immutable pricing snapshot.
- Prevent duplicate charge intake.
- Submit to Billing Core without Billing owning Radiology logic.

---

## 13. Future Patient Financial Workspace Integration

Radiology should appear in the Patient Financial Workspace as:

| Workspace Area   | Behavior                                          |
| ---------------- | ------------------------------------------------- |
| Pending Charges  | Approved radiology results awaiting review        |
| Charge Review    | Radiology line items with business identifiers    |
| Invoice Preview  | Radiology charges grouped by department/service   |
| Patient Timeline | Radiology order and result milestones             |
| Documents        | Radiology report when document APIs exist         |
| Final Bill       | Radiology charges included after billing approval |

Workspace must never create Radiology charges. It only displays and processes financially eligible charges.

---

## 14. Risks

| Risk                                      | Severity | Mitigation                                             |
| ----------------------------------------- | -------: | ------------------------------------------------------ |
| Radiology module does not currently exist |     High | Build foundation before adapter                        |
| Existing adapter is unsupported stub      |     High | Implement only after lifecycle exists                  |
| Pricing ownership could drift to Billing  |     High | Enforce department-owned approved pricing snapshot     |
| Duplicate charges on repeated approval    |     High | Add idempotency and source-reference guard             |
| Cancellation after charge                 |   Medium | Define reversal/refund behavior in later sprint        |
| IPD/emergency compatibility               |   Medium | Keep patient/encounter/admission references extensible |
| Report document workflow absent           |   Medium | Keep document integration future-ready                 |

---

## 15. Future Sprint Breakdown

Recommended implementation sequence:

1. **Radiology Foundation Sprint**
   - Models, lifecycle, identifiers, repository, service, validators, tests

2. **Radiology UI Foundation Sprint**
   - List, detail, create order, status updates, result screens

3. **Radiology Financial Trigger Sprint**
   - Result approval trigger, duplicate protection, pricing snapshot

4. **Radiology Charge Adapter Sprint**
   - Replace unsupported adapter, integrate with Financial Charge Intake

5. **Radiology Workspace Integration Sprint**
   - Pending charges, charge review, invoice inclusion

6. **Radiology QA / Freeze Sprint**
   - Browser QA, backend QA, financial regression, governance freeze

---

## Final Decision

**🟡 DESIGN APPROVED WITH OBSERVATIONS**

The Radiology design is ready as a product architecture baseline, but implementation must begin with a Radiology foundation sprint. The current HMS does not yet contain an enterprise Radiology module, so financial adapter implementation must not start until the clinical lifecycle and ownership model exist.
