# SPRINT8_0A_ENTERPRISE_BILLING_CONFIGURATION_FOUNDATION_REPORT

## 1. Executive Summary

Sprint 8.0A implemented the Enterprise Billing Configuration Foundation required to unblock consultation charge automation without hardcoding consultation services, doctor fees, department fees, or pricing.

The implementation preserves the existing Enterprise Billing architecture:

- Billing Core remains the owner of financial charge processing.
- Charge Intake remains the single entry point.
- PatientCharge remains the financial source of truth.
- Charge Aggregation and Pending Charge APIs remain unchanged.
- Patient Financial Workspace remains a consumer only.

Final decision: 🟢 Enterprise Billing Configuration Foundation Complete

## 2. Current Configuration Findings

The existing data model already supports governed configuration through `BillingConfiguration.configurationValue`.

Existing model fields support:

- Configuration Key: `configurationCode`
- Hospital: `hospitalId`
- Status: `status`
- Effective From: `effectiveFrom`
- Effective To: `effectiveTo`
- Versioning: `version`
- Extensible mapping payload: `configurationValue`

No Prisma schema change was required.

No database migration was required.

No new public API was introduced.

## 3. Configuration Strategy Implemented

A reusable Enterprise Billing Mapping resolver was added for configuration-driven mapping.

Resolution priority is frozen as:

1. Doctor Mapping
2. Department Mapping
3. Hospital Default Mapping

Only one mapping may win. Duplicate active mappings at the same scope and priority are rejected with a governed business error.

## 4. Supported Configuration Capability

The resolver establishes governed support for consultation configuration types:

- OPD Consultation
- IPD Consultation
- Emergency Consultation
- Follow-up Consultation
- Tele Consultation

Future module capability is represented but not billed in this sprint:

- Laboratory
- Radiology
- Pharmacy
- Procedure
- Room
- Nursing
- Package

## 5. Mapping Model

The JSON configuration payload now supports enterprise mapping entries with:

- configurationKey
- hospitalId
- departmentId
- doctorId
- visitType
- billingServiceId
- serviceVersionId / billingServiceVersionId
- pricingVersionId
- status
- effectiveFrom
- effectiveTo
- priority
- remarks
- businessIdentifier

UUIDs remain internal technical identifiers. Business identifiers are supported for presentation and governance metadata.

## 6. Validation Rules

Implemented and verified:

- Doctor mapping wins before department mapping.
- Department mapping wins before hospital default mapping.
- Only one active mapping wins.
- Inactive mappings are ignored.
- Expired mappings are ignored.
- Wrong-hospital mappings are ignored.
- Duplicate active mappings are rejected.
- Invalid or unapproved service versions are rejected.
- Missing mappings throw a governed configuration exception.
- No silent fallback is permitted.

## 7. Backward Compatibility

Backward compatibility was preserved for legacy configuration payloads:

- `doctorMappings`
- `departmentMappings`
- `defaultServiceVersionId`
- `serviceVersionId`

Appointment consultation charge automation now consumes the generic resolver while retaining existing Charge Intake behavior.

No changes were made to:

- Charge Intake API
- Billing Core API
- Charge Aggregation
- Pending Charge API
- Workspace API consumption
- Appointment public routes
- Appointment DTOs

## 8. Admin Configuration Support

No full Billing Configuration Admin UI was found in the current frontend surface.

Per sprint rules, no new admin module was built.

Required future UI:

- Billing Configuration list
- Create/edit mapping configuration
- Status lifecycle controls
- Effective date controls
- Doctor/department/default mapping editor
- Business identifier display
- Duplicate validation feedback

This is a future governed UI item, not a Sprint 8.0A blocker.

## 9. Files Modified

- `backend/src/modules/billing/billing-configuration-mapping.ts`
- `backend/src/modules/appointments/appointments-consultation-charge.service.ts`
- `backend/src/modules/appointments/appointments.repository.ts`
- `backend/tests/unit/appointments-consultation-charge-service.test.ts`

## 10. Verification Summary

Focused verification completed:

- Consultation automation unit tests passed.
- Backend typecheck passed.
- Backend build passed.
- Backend lint passed after cleanup.

No browser QA was required because this sprint implements backend configuration resolution only and does not introduce a UI surface.

## 11. Known Limitations

- Active production configuration rows still need to be created through governed data/configuration operations.
- A full Billing Configuration Admin UI remains a future governed enhancement.
- Future modules are configuration-capable only; no billing automation was implemented for Laboratory, Radiology, Pharmacy, Procedure, Room, Nursing, or Package.

## 12. Final Decision

🟢 Enterprise Billing Configuration Foundation Complete

Recommended next governed activity:

SPRINT8_0B_ENTERPRISE_BILLING_CONFIGURATION_DATA_SETUP_v1.0
