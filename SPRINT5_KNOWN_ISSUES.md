# Sprint 5 Known Issues

## High

| ID         | Issue                                                                                                                 | Category           | Evidence                                                                                                                         | Release Impact                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| S5-DOC-001 | OpenAPI route entries exist, but reusable request/response component schemas for Sprint 5 billing DTOs are incomplete | Documentation Debt | `backend/src/docs/openapi.ts` documents routes, examples, and status codes but does not define full DTO schemas under components | Does not block RC1; should be corrected before external API publication |

## Medium

| ID         | Issue                                                                                                      | Category                       | Evidence                                                                                                                     | Release Impact                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| S5-LEG-001 | Frontend typecheck fails on unrelated legacy modules                                                       | Legacy Debt                    | Batch 8 `npm run typecheck` failed on AppRouter, Bills, Medicine, shared prop type, and Laboratory DTO issues                | Non-blocking for Sprint 5 RC because lint/build/focused billing tests pass  |
| S5-PFA-001 | PFA database uniqueness is stronger than active/non-deleted duplicate wording                              | Sprint-Owned / Governance Debt | Prisma schema has `@@unique([hospitalId, patientId])`; governance wording references ACTIVE non-deleted duplicate prevention | Non-blocking for RC1; clarify invariant before future PFA lifecycle changes |
| S5-PFA-002 | PFA service-level validation helper discards field-level details if used outside route middleware          | Sprint-Owned Debt              | Audit report found `validatePatientFinancialAccountRequest` throws generic business error                                    | Non-blocking; route middleware still validates public requests              |
| S5-PAT-001 | Patient duplicate checks and patient ID generation remain legacy-adjacent outside registration transaction | Legacy-Adjacent Debt           | Audit report finding M4                                                                                                      | Non-blocking; add concurrency regression coverage in future hardening       |

## Low

| ID         | Issue                                                                                    | Category           | Evidence                                                       | Release Impact                                                    |
| ---------- | ---------------------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------- |
| S5-PFA-003 | PFA duplicate/reuse repository methods currently share the same underlying active lookup | Sprint-Owned Debt  | Audit report finding L1                                        | Non-blocking readability debt                                     |
| S5-PFA-004 | PFA public create path does not fully reuse the internal provisioning helper             | Sprint-Owned Debt  | Audit report finding L2                                        | Non-blocking; avoid refactor unless governance authorizes         |
| S5-UX-001  | Raw identifiers may appear where richer DTO context is unavailable                       | UX Debt            | Prior Sprint 5 closure carried raw identifier display debt     | Non-blocking contract-compliant UX limitation                     |
| S5-UX-002  | Some optimistic-locking workflows require manual expected-version input                  | UX / Contract Debt | Prior Sprint 5 closure carried manual version entry limitation | Non-blocking; improve in future UX sprint if contract supports it |

## Deferred Modules

The following are intentionally not part of the Sprint 5 RC scope:

- Payments
- Payment Allocation
- Receipts
- Refunds
- Financial Ledger
- Outstanding Settlement
- Invoice Payment Lifecycle
- Reports
- PDF / Print / Export
- Payment Gateway
- Dashboard widgets

## Environment Notes

The governed QA data limitations from prior Sprint 5 reports remain relevant for future mutation QA:

- Active PFA
- Payable invoice
- Completed payment
- Issued receipt
- Limited-permission QA users

These are environment/data preparation items, not implementation defects.

## Known Issues Decision

No verified known issue blocks Sprint 5 RC1.
