# ADR-017: OPD Registration and Consultation Charge Automation

## Status

PROPOSED

## Context

The current OPD workflow requires the billing team to manually create the doctor's consultation charge after appointment creation.

This introduces:

- Duplicate manual work
- Risk of missed consultation charges
- Billing inconsistency
- Delayed visibility in the Patient Financial Workspace
- Poor front-desk experience

Patient registration currently contains fields that belong to later clinical or visit workflows. This increases registration time and mixes domain ownership.

The Enterprise Hospital Platform architecture requires:

- Patient Registration owns patient identity.
- Appointment owns visit information.
- Billing owns financial records.
- Charge Intake owns financial charge creation.
- Patient Financial Workspace consumes financial data.

## Problem Statement

Current workflow:

```mermaid
flowchart TD
    A["Patient Registration"] --> B["Appointment"]
    B --> C["Doctor Selected"]
    C --> D["Billing manually creates Consultation Charge"]
    D --> E["Patient Financial Workspace"]
```

This manual billing step is unnecessary for standard OPD consultations.

## Decision

The OPD workflow will be redesigned around fast registration, appointment-owned visit context, and automated consultation charge creation.

### Decision 1: Fast Registration

Patient Registration becomes a Fast Registration screen.

Registration owns only patient identity.

Mandatory fields:

- Patient Name
- Mobile Number
- Gender
- Date of Birth or Age

Optional fields:

- Email
- Address
- Photo
- Emergency Contact

No visit information shall be collected during patient registration.

### Decision 2: Appointment Owns Visit Information

Appointment owns all visit-specific information, including:

- Department
- Doctor
- Visit Type
- Appointment Date
- Appointment Time
- Chief Complaint
- Priority
- Referral Source

### Decision 3: Automatic Consultation Charge Creation

When an OPD appointment becomes eligible according to the appointment lifecycle, the system shall:

- Resolve the doctor's mapped consultation service.
- Resolve the active approved consultation price.
- Create a Charge Intake request.
- Create PatientCharge through the existing Billing Core.
- Preserve immutable pricing snapshots.
- Publish through Charge Aggregation.
- Expose through Pending Charge API.
- Display automatically in Patient Financial Workspace.

No manual consultation charge creation is required.

### Decision 4: Billing Does Not Own Consultation Charge Creation

Billing only consumes financial records.

Charge ownership remains:

```mermaid
flowchart TD
    A["Appointment"] --> B["Charge Intake"]
    B --> C["PatientCharge"]
    C --> D["Billing"]
```

### Decision 5: Workspace Visibility

Patient Financial Workspace shall immediately reflect the consultation charge after successful charge creation.

The Charge Review tab shall display:

- Consultation Service
- Doctor
- Department
- Quantity
- Unit Price
- Net Amount
- Financial Status

No manual refresh should be required beyond existing data refresh mechanisms.

### Decision 6: Emergency Contact Remains Optional

Emergency Contact remains optional because many OPD patients either arrive alone or do not have emergency details available at registration.

Emergency Contact may be completed later without blocking registration.

## Domain Ownership

| Domain                      | Owns                                                               |
| --------------------------- | ------------------------------------------------------------------ |
| Patient Registration        | Patient identity and demographics                                  |
| Appointment                 | Visit, doctor, department, and visit reason                        |
| Hospital Context            | Current clinical context                                           |
| Charge Intake               | Financial charge creation                                          |
| Billing Core                | PatientCharge, invoice, payment, receipt, and refund               |
| Patient Financial Workspace | Hospital Context, Pending Charge API, and Billing Core consumption |

## Business Rules

1. One standard consultation charge per eligible OPD appointment unless configured otherwise.
2. Consultation pricing must come from approved pricing configuration.
3. Manual consultation charge creation is prohibited for standard OPD workflow.
4. Charge creation must be hospital-scoped.
5. Charge creation must preserve immutable financial snapshots.
6. Business identifiers only. UUIDs must not be exposed to users.

## Out of Scope

This ADR does not introduce:

- Invoice generation
- Payment collection
- Receipt generation
- Refund workflow
- Insurance workflow
- Corporate billing
- Package billing
- Procedure billing
- IPD daily billing

## Expected OPD Workflow

```mermaid
flowchart TD
    A["Fast Registration"] --> B["Appointment"]
    B --> C["Doctor Selected"]
    C --> D["Appointment Eligible"]
    D --> E["Automatic Consultation Charge"]
    E --> F["Charge Intake"]
    F --> G["PatientCharge"]
    G --> H["Charge Aggregation"]
    H --> I["Pending Charge API"]
    I --> J["Patient Financial Workspace"]
    J --> K["Generate Invoice"]
    K --> L["Receive Payment"]
    L --> M["Print Receipt"]
```

## Benefits

- Faster patient registration
- Cleaner domain ownership
- Zero manual consultation billing
- Automatic financial visibility
- Better Patient Financial Workspace accuracy
- Reduced billing errors
- Enterprise workflow consistency

## Implementation Impact

| Area                        | Impact                                                       |
| --------------------------- | ------------------------------------------------------------ |
| Backend                     | MEDIUM                                                       |
| Frontend                    | LOW                                                          |
| Billing Core                | NO REDESIGN                                                  |
| Charge Intake               | REUSE                                                        |
| Pending Charge API          | REUSE                                                        |
| Patient Financial Workspace | REUSE                                                        |
| Database                    | NO SCHEMA CHANGE EXPECTED unless pricing mappings require it |

## Success Criteria

The ADR is considered implemented when:

- Fast Registration captures only patient identity.
- Appointment captures visit information.
- Consultation charge is automatically created through Charge Intake.
- Consultation charge appears in Patient Financial Workspace.
- Billing staff no longer manually create standard consultation charges.
- Existing Billing Core architecture remains unchanged.

## Final Recommendation

Approve ADR-017 for governed implementation planning.

This ADR aligns with the enterprise financial architecture because it preserves domain ownership, reuses Charge Intake and Billing Core, avoids manual billing duplication, and makes Patient Financial Workspace the consumer of financial truth rather than the creator of clinical charges.
