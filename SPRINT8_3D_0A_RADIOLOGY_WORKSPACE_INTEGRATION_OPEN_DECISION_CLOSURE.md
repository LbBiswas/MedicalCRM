# SPRINT8_3D_0A_RADIOLOGY_WORKSPACE_INTEGRATION_OPEN_DECISION_CLOSURE

## 1. Executive Summary

This governance-only decision closure reviewed the open questions from `SPRINT8_3D_0_RADIOLOGY_WORKSPACE_INTEGRATION_DESIGN.md`.

The certified Radiology financial chain remains valid and is not re-certified here. The open decisions are closed sufficiently to allow controlled Sprint8_3D implementation for read-only Radiology charge representation in the Patient Financial Workspace, with strict boundaries around PHI, source navigation, cancellation/reversal, business identifiers, and hospital scoping.

Final governance decision: 🟡 GOVERNANCE CLOSED WITH NON-BLOCKING OBSERVATIONS – READY FOR CONTROLLED 8.3D IMPLEMENTATION

## 2. Source Design Reviewed

Primary source:

- `SPRINT8_3D_0_RADIOLOGY_WORKSPACE_INTEGRATION_DESIGN.md`

Additional repository evidence reviewed:

- Patient Financial Workspace implementation.
- Pending Charge API implementation.
- `PatientCharge` and `ChargeSheet` models.
- Radiology order/result routes, permissions, lifecycle constants, and service behavior.
- Existing Billing ChargeSheet lifecycle behavior.
- Existing RBAC constants and frontend Radiology permission constants.
- Existing Radiology patient history route.

No source code, database, Prisma schema, API, DTO, route, seed, RBAC, or production data changes were made.

## 3. Current Certified Baseline

Already-certified chain:

```text
Billing Service: BILL-RAD-CERT-2026-02
  -> Billing Service Version: v1
  -> Price: 3500
  -> Radiology Service: RSV2026000005
  -> Radiology Order: RAD2026000023
  -> Radiology Order Item priceSnapshot: 3500
  -> RESULT_APPROVED
  -> PatientCharge: CHG2026000014
  -> ChargeSheet: CS2026000012
```

This sprint does not re-certify the chain. It only closes the workspace integration governance questions.

## 4. Open Decision Register

| Decision | Original Question                                                             | Closure Status                                 |
| -------- | ----------------------------------------------------------------------------- | ---------------------------------------------- |
| 1        | May billing users open full Radiology clinical result content from workspace? | Closed with protected-source navigation        |
| 2        | Should Pending Charge API expose structured source metadata?                  | Closed with generic source-navigation contract |
| 3        | What happens if Radiology is cancelled/corrected after charge creation?       | Closed as financial lifecycle boundary         |
| 4        | Should ChargeSheet number be exposed in Pending Charge read model?            | Closed as conditional display                  |
| 5        | Should clinical status be exposed beside financial status?                    | Closed as source-detail-only by default        |

## 5. Decision 1 — Clinical Result / PHI Access

Decision: OPTION B

Billing users may navigate to the Radiology source record only when they also hold the required Radiology permission. Full clinical result content remains protected by Radiology permissions and must not be exposed merely because a user can view financial charges.

Evidence:

| Evidence                            | Finding                                              |
| ----------------------------------- | ---------------------------------------------------- |
| Pending Charge endpoint             | Requires `billing.pfa.read`                          |
| Radiology order detail endpoint     | Requires `radiology.orders.read`                     |
| Patient Radiology History endpoint  | Requires `radiology.results.read`                    |
| Result create/update/approve routes | Use separate Radiology result permissions            |
| Radiology routes                    | Include audit middleware for clinical source actions |

Permission boundary:

- `billing.pfa.read` permits financial workspace charge visibility.
- `radiology.orders.read` permits Radiology source order viewing.
- `radiology.results.read` permits clinical result/history viewing.
- Financial access does not imply clinical PHI access.

Audit requirement:

- Any future navigation from workspace into Radiology order/result detail must use the Radiology route audit controls.
- If result text, findings, impression, recommendation, or clinical observations are viewed, that access must be auditable as clinical PHI access.

Future implementation constraint:

- Workspace charge cards may show non-clinical source context.
- Full result content must remain in Radiology-owned screens and behind Radiology permissions.

## 6. Decision 2 — Structured Source Metadata

Decision: OPTION C

Use a separate generic source-navigation object on the Pending Charge read model. Do not create Radiology-only DTO fields.

Rationale:

The existing financial architecture is generic. `BillingSourceModule` already includes `APPOINTMENT`, `LABORATORY`, `PHARMACY`, `IPD`, `PROCEDURE`, `RADIOLOGY`, `EMERGENCY`, `MANUAL`, and `OTHER`. Charge Intake and PatientCharge already carry generic `sourceModule` and `sourceReference`. Radiology should not receive a special-only contract when the same workspace will later represent other department-sourced charges.

Metadata ownership:

- Financial ownership remains with Billing read models.
- Clinical source ownership remains with each source module.
- The generic source-navigation object should be assembled by the financial read model from persisted source module/reference data and source-specific resolvers where governed.

API ownership:

- Pending Charge API owns the financial charge read model.
- Source modules own their own detailed clinical APIs.

Frontend contract:

The future Pending Charge DTO may expose a generic object similar in concept to:

```text
sourceNavigation:
  sourceModule
  sourceReference
  sourceBusinessIdentifier
  sourceLineNumber
  sourceServiceIdentifier
  sourceDisplayName
  targetRoute
  requiredPermission
```

The exact DTO/API shape must be implemented only in the governed implementation sprint.

Source reference policy:

- `sourceReference` remains a reconciliation key.
- It may be present for audit/troubleshooting if approved, but should not be the primary user-facing label.
- Frontend must not parse `sourceReference` as the only integration contract.

User-visible structured fields:

- `sourceBusinessIdentifier`, `sourceServiceIdentifier`, and `sourceDisplayName` may be user-visible.
- Raw UUIDs must not be user-visible.
- `sourceReference` should be secondary or hidden unless a governed support/audit view requires it.

Department consistency:

- All department modules should follow the same generic source-navigation contract when they become workspace-integrated.

## 7. Decision 3 — Cancellation / Reversal

Decision: OPTION C

Clinical cancellation has no automatic financial effect after a financial charge is created. Billing separately governs correction through the financial lifecycle.

Evidence:

| Evidence                       | Finding                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| Radiology lifecycle constants  | `RESULT_APPROVED` has no onward transitions                                                |
| Radiology cancellable statuses | Only `DRAFT`, `ORDERED`, `SCHEDULED`, `IN_PROGRESS`, and `REPEAT_REQUIRED` are cancellable |
| Radiology cancel service       | Updates Radiology order/items only; no PatientCharge/ChargeSheet mutation                  |
| ChargeSheet soft delete        | Only draft/submitted charge sheets can be deleted and invoice activity blocks deletion     |
| Invoice/payment/refund modules | Separate financial lifecycles exist outside Radiology                                      |

Scenario decisions:

| Scenario                                      | Decision                                                                                              |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Cancel before `RESULT_APPROVED`               | No financial charge exists because charge adapter triggers only on result approval                    |
| Cancel after `RESULT_APPROVED` before invoice | Not currently supported as Radiology cancellation; correction belongs to Billing financial governance |
| Cancel after invoice                          | Requires Billing-owned invoice/adjustment/void/credit governance, not Radiology workspace behavior    |
| Cancel after payment/receipt                  | Requires Billing-owned refund/ledger governance, not Radiology workspace behavior                     |

Required principle:

The Patient Financial Workspace must not perform financial reversal. If a reversal or adjustment is required, it belongs to a governed Billing correction lifecycle.

## 8. Decision 4 — ChargeSheet Number

Decision: OPTION C

Expose ChargeSheet business number in the Pending Charge read model only when the charge is posted/grouped into a ChargeSheet and the ChargeSheet number is available.

Rationale:

The certified Radiology chain produces `CS...`, and the existing ChargeSheet detail page already treats `chargeSheetNumber` as a business identifier. Workspace users benefit from seeing the grouping document, but UUIDs must remain hidden.

Rule:

- Display `CS...` only.
- Never display ChargeSheet UUID.
- If not available, show no ChargeSheet link rather than a technical identifier.

## 9. Decision 5 — Clinical vs Financial Status

Decision: OPTION C

Show financial status as the primary workspace status. Show clinical status only in source detail or source context when explicitly exposed by the source-navigation contract.

Rationale:

Displaying `RESULT_APPROVED` beside `NOT_INVOICED` can be useful, but it can also mislead users if not clearly separated. The workspace is financial-first. Clinical status should not be shown as an equal financial state on the charge card unless the UI labels it clearly as source status.

Required UI language:

- Financial: `NOT_INVOICED`, `PARTIALLY_INVOICED`, `FULLY_INVOICED`, posting status.
- Source: `RESULT_APPROVED`, `CANCELLED`, `REPEAT_REQUIRED`, etc.

Never equate `RESULT_APPROVED` with paid, posted, or invoiced.

## 10. Workspace Ownership Confirmation

The Patient Financial Workspace:

- Reads financial records.
- Presents patient-centric financial context.
- Presents charge visibility.
- May provide permission-aware navigation to source records.

It does not:

- Create Radiology orders.
- Approve Radiology results.
- Modify Radiology services.
- Modify Radiology price.
- Mutate Radiology clinical records.
- Reverse financial records.
- Generate clinical source facts.

## 11. Price Ownership Confirmation

Confirmed price chain:

```text
BillingServiceVersion
  -> Radiology Billing Mapping
  -> RadiologyOrderItem.priceSnapshot
  -> PatientCharge / ChargeSheet
  -> Patient Financial Workspace display
```

Workspace must not:

- Calculate current catalog price.
- Replace historical PatientCharge amount with current price.
- Override Radiology order item snapshots.
- Trust client-side price values.

## 12. Identifier Policy

Approved UI identifiers:

| Entity                    | UI Identifier   |
| ------------------------- | --------------- |
| Patient                   | `PAT...`        |
| Patient Financial Account | `PFA...`        |
| Radiology Service         | `RSV...`        |
| Radiology Order           | `RAD...`        |
| PatientCharge             | `CHG...`        |
| ChargeSheet               | `CS...`         |
| Billing Service           | `serviceCode`   |
| Billing Version           | `versionNumber` |

Forbidden in UI:

- UUID.
- GUID.
- Internal database primary keys.
- Internal foreign keys.

This applies to URLs, breadcrumbs, tables, search inputs, dialogs, error messages, and route labels.

## 13. Hospital Scoping

Future workspace source drill-down must enforce hospital scope twice:

1. Financial record retrieval through Billing/PFA/Pending Charge APIs.
2. Radiology source retrieval through Radiology APIs.

No cross-hospital fallback or global source lookup is allowed.

## 14. PHI Minimization

Financial workspace must minimize clinical PHI duplication.

Allowed without Radiology result permission:

- Source module.
- Source order number.
- Source service number.
- Service display name.
- Date.
- Financial amount.
- Financial status.

Not allowed without Radiology result permission:

- Result text.
- Findings.
- Impression.
- Clinical observations.
- Recommendation.
- Attachments/reports containing clinical content.

## 15. Source Reference Policy

Current source reference:

```text
RAD...:ITEM:<line>:RADIOLOGY
```

Decision:

- Treat `sourceReference` as reconciliation/audit data.
- Prefer structured source metadata for UI display and navigation.
- Do not make frontend parsing of `sourceReference` the integration contract.
- User-facing labels should use business identifiers such as `RAD...`, `RSV...`, `CHG...`, and `CS...`.

## 16. Decision Matrix

| Decision                     | Existing Evidence                                                                                 | Decision | Implementation Impact                                                       | Status |
| ---------------------------- | ------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------- | ------ |
| Clinical result / PHI access | Billing and Radiology use separate permissions; patient history requires `radiology.results.read` | OPTION B | Source navigation may be permission-aware; result content remains protected | Closed |
| Structured source metadata   | Generic `BillingSourceModule` and generic `sourceReference` already exist                         | OPTION C | Add generic source-navigation object, not Radiology-only fields             | Closed |
| Cancellation / reversal      | `RESULT_APPROVED` is terminal; Radiology cancel does not touch financial records                  | OPTION C | No workspace reversal; financial correction requires Billing lifecycle      | Closed |
| ChargeSheet number           | ChargeSheet detail uses `CS...`; pending-charge DTO currently omits it                            | OPTION C | Expose `CS...` when available                                               | Closed |
| Clinical vs financial status | Workspace currently exposes financial status; Radiology owns clinical status                      | OPTION C | Financial status primary; source status only in source context              | Closed |

## 17. Implementation Readiness

### GREEN / READY

- Read-only Radiology charge display in Patient Financial Workspace.
- Business identifier display for patient, PFA, charge, source, and ChargeSheet when available.
- Generic source module filtering/search improvements.
- Financial-status-first display.
- Historical PatientCharge/ChargeSheet amount display.

### YELLOW / CONDITIONAL

- Source navigation is allowed only when structured metadata exists and permissions are checked.
- Radiology order navigation is allowed with `radiology.orders.read`.
- Radiology result/history navigation is allowed with `radiology.results.read`.
- ChargeSheet link display is allowed only with `CS...` and a valid business-identifier route/lookup.
- Clinical status may be displayed only as source context, not financial status.

### RED / BLOCKED

- Direct clinical result content inside financial charge cards.
- Automatic financial reversal from workspace.
- Any cancellation/adjustment/credit/refund workflow not already governed.
- Frontend parsing of `sourceReference` as the only navigation contract.
- UUID exposure in URLs, breadcrumbs, tables, dialogs, search, or errors.

## 18. Authorized 8.3D Scope

The next implementation sprint may build only:

- Pending Charge read-model extension for generic structured source metadata.
- ChargeSheet business number exposure where already available.
- Radiology source display using `RAD...` and `RSV...`.
- Permission-aware source navigation action.
- Read-only charge detail panel/drawer.
- Workspace search/filter improvements using business identifiers.
- UI handling for unavailable source metadata.
- Business identifier route usage only.

## 19. Explicitly Blocked Scope

The next implementation sprint must not build:

- Financial reversal implementation.
- Clinical result PHI exposure inside financial workspace cards.
- Radiology order mutation from workspace.
- Radiology result approval from workspace.
- Radiology service mutation from workspace.
- Invoice, payment, receipt, refund, or ledger implementation.
- New pricing ownership logic.
- UUID-based routing or visible technical identifiers.
- Source-reference parsing as the only frontend integration mechanism.

## 20. Remaining Governance Questions

No blocking governance questions remain for controlled read-only 8.3D implementation.

Non-blocking observations to carry forward:

| Observation                                                                  | Future Governance Area                      |
| ---------------------------------------------------------------------------- | ------------------------------------------- |
| Exact DTO field names for generic source-navigation object                   | 8.3D implementation contract                |
| Whether source clinical status appears on summary card or only detail drawer | 8.3D UI review                              |
| Whether support/audit users may see raw `sourceReference`                    | Security/audit UX governance                |
| Formal Billing correction lifecycle for post-financial clinical correction   | Future financial adjustment/reversal sprint |

## 21. Final Governance Decision

🟡 GOVERNANCE CLOSED WITH NON-BLOCKING OBSERVATIONS – READY FOR CONTROLLED 8.3D IMPLEMENTATION

Reason:

The ownership, PHI boundary, source metadata direction, cancellation/reversal boundary, ChargeSheet representation, identifier policy, and hospital scoping are now sufficiently clear for controlled read-only workspace integration. The implementation must remain inside the authorized 8.3D scope and must not introduce financial reversal, clinical PHI duplication, or UUID-based UI behavior.
