# SPRINT9 Release Baseline Manifest v1.0

## Baseline Date

2026-08-20

## Branch

`release/v1.0.0`

## HEAD Commit

- Short: `6dd1f7d`
- Full: `6dd1f7d936f73c0b1ee36fe4f6e19908e72a1a4b`

## Working Tree Status

Dirty working tree.

This manifest records Sprint 9 as a current-working-tree release baseline, not a clean commit-only baseline.

## Sprint 9 Scope Boundary

Included:

- Doctor account provisioning
- Doctor password lifecycle
- Doctor identity resolution
- Doctor-patient authorization
- Doctor-scoped appointment workspace
- Doctor-scoped patient workspace
- Consultation start/resume/read/save/finalize
- Consultation-linked prescription creation
- Doctor-scoped clinical/prescription history
- Doctor Workspace frontend routes, guard, API adapter, hooks, pages, and tests
- Doctor Workspace browser E2E evidence

Excluded:

- Prescription edit/cancel/delete/amend lifecycle
- Advanced medicine lookup
- Doctor Portal billing actions
- Whole-HMS production certification

## Certification Report Reference

`SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_FINAL_CLOSURE_AND_RELEASE_READINESS_CERTIFICATION_REPORT_v1.0.md`

Certification decision:

🟡 `SPRINT9 CERTIFIED WITH DOCUMENTED NON-BLOCKING LIMITATIONS`

## Key Validation References

Backend:

- Backend typecheck: PASS
- Backend build: PASS
- Prisma validate: PASS
- Backend lint: PASS
- Focused Sprint 9 backend tests: PASS, 31/31
- Full backend Jest: PASS, 548 passing, 7 todo

Frontend:

- Focused Doctor Workspace tests: PASS, 18/18
- Frontend production build: PASS
- Full frontend typecheck: FAIL, non-Doctor-Workspace legacy debt
- Root lint: FAIL, warning-only lab/radiology eslint-disable debt
- Full frontend Vitest: FAIL, one non-Doctor-Workspace Billing metadata test

## Browser Evidence References

- `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_PHASE5G_DOCTOR_WORKSPACE_BROWSER_E2E_CERTIFICATION_REPORT_v1.0.md`
- `qa-evidence/sprint9-phase5g-doctor-workspace-browser-e2e/BROWSER_TEXT_EVIDENCE.md`
- Final closure live browser recheck recorded in `SPRINT9_DOCTOR_PORTAL_CLINICAL_WORKSPACE_FINAL_CLOSURE_AND_RELEASE_READINESS_CERTIFICATION_REPORT_v1.0.md`

## Known Limitations

- Dirty working tree must be intentionally frozen.
- Full frontend typecheck remains blocked by legacy non-Doctor-Workspace TypeScript debt.
- Full frontend Vitest has one non-Doctor-Workspace Billing metadata test failure.
- Root lint has warning-only laboratory/radiology eslint-disable debt.
- Positive Doctor Portal Laboratory/Radiology history fixtures were not browser-certified.
- Cross-hospital Doctor Portal browser fixture was not available.

## Final Release Posture

🟡 **CONDITIONAL GO**

## Next Authorized Action

`SPRINT9_RELEASE_CLOSURE_v1.0`
