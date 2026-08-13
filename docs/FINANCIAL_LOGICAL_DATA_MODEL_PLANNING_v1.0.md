# Financial Logical Data Model Planning

## Document Metadata

| Attribute             | Value                                                     |
| --------------------- | --------------------------------------------------------- |
| Project               | Hospital Management System                                |
| Domain                | Billing & Patient Financial Account                       |
| Document              | Financial Logical Data Model Planning                     |
| Version               | v1.0                                                      |
| Date                  | 2026-07-24                                                |
| Status                | DRAFT ARCHITECTURE                                        |
| Source Baseline 1     | BPFA Business Architecture v1.2 - ARCHITECTURE FROZEN     |
| Source Baseline 2     | Financial Business Rules FBR-1 v1.2 - ARCHITECTURE FROZEN |
| Source Baseline 3     | Financial Domain Model DM-1 v1.1 - ARCHITECTURE FROZEN    |
| Implementation Status | NOT APPROVED                                              |

## 1. Executive Summary

The Financial Logical Data Model Planning document defines how the future Financial Logical Data Model will be created for the Billing & Patient Financial Account domain.

The LDM will translate the frozen Financial Domain Model into a logical representation of business information. It will define business objects, logical attributes, relationships, identifiers, ownership, constraints, and traceability without selecting any database, storage engine, framework, API style, or implementation pattern.

Within the enterprise architecture chain, the LDM sits after the frozen domain model and before the future physical data model.

```text
BPFA Business Architecture v1.2
|
v
Financial Business Rules FBR-1 v1.2
|
v
Financial Domain Model DM-1 v1.1
|
v
Financial Logical Data Model
|
v
Future Physical Data Model
```

The LDM must preserve domain meaning. It must not reinterpret business rules, change aggregate ownership, introduce new business behavior, or move financial responsibility away from the approved Billing & Patient Financial Account architecture.

## 2. Architecture Objectives

| Objective                                      | Description                                                                                                                         |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Logical representation of business information | Define financial business information in a technology-independent way                                                               |
| Preservation of business meaning               | Ensure data concepts reflect BPFA, FBR, and DM-1 terminology and ownership                                                          |
| Enterprise scalability                         | Support future Billing, Insurance, Corporate Billing, Finance, Pharmacy, IPD, Radiology, Emergency, and payment integration modules |
| Traceability to frozen architecture            | Ensure every logical object traces back to BPFA, FBR, and DM-1                                                                      |
| Technology independence                        | Avoid database, storage, framework, infrastructure, and implementation decisions                                                    |
| Future implementation support                  | Provide a stable logical baseline for future physical data modeling and implementation design                                       |
| Financial integrity                            | Preserve ledger, invoice, payment, receipt, correction, governance, and audit integrity                                             |
| Healthcare financial compliance                | Preserve tenant scope, patient financial accountability, auditability, immutability, and least-privilege access assumptions         |

## 3. Scope

The future LDM will cover logical business information required by the Billing & Patient Financial Account domain.

The planning scope includes the following logical business object candidates:

| Logical Business Object Candidate | Planning Purpose                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------- |
| Patient Financial Account         | Represent the patient-level financial source of truth                              |
| Patient Financial Ledger          | Represent financial history and balance-related meaning                            |
| Financial Transaction             | Represent auditable financial movements                                            |
| Charge Sheet                      | Represent department-originated grouping of billable charges                       |
| Charge                            | Represent individual billable patient financial events                             |
| Billing Service Catalog           | Represent billable service authority and governance                                |
| Pricing Rule                      | Represent business pricing policy at logical level                                 |
| Tax                               | Represent tax meaning where applicable                                             |
| Discount Rule                     | Represent discount eligibility and authorization meaning                           |
| Invoice                           | Represent Billing-owned formal demand for payment                                  |
| Invoice Line                      | Represent the logical composition of an invoice                                    |
| Payment                           | Represent money received or attempted against invoice or approved advance scenario |
| Payment Allocation                | Represent allocation of payment value to invoice responsibility                    |
| Receipt                           | Represent proof of successful payment                                              |
| Refund                            | Represent approved return of money                                                 |
| Adjustment                        | Represent auditable financial correction                                           |
| Reversal                          | Represent auditable offset of previous financial effect                            |
| Write-Off                         | Represent approved financial governance outcome                                    |
| Bad Debt                          | Represent financial classification of unrecoverable balance                        |
| Financial Hold                    | Represent pause or restriction without direct ledger mutation                      |
| Collection Case                   | Represent outstanding balance follow-up                                            |
| Financial Period                  | Represent period governance and locking                                            |
| Billing Configuration             | Represent hospital-level financial configuration meaning                           |
| Currency                          | Represent monetary denomination and currency semantics                             |
| Approval Decision                 | Represent governance authorization outcome                                         |
| Audit Evidence                    | Represent traceability required for financial actions                              |

This section identifies planning scope only. It does not design these objects.

## 4. Out of Scope

The LDM planning document excludes:

| Excluded Area                | Reason                                       |
| ---------------------------- | -------------------------------------------- |
| Physical Database Design     | Belongs to the future physical data model    |
| Database Optimization        | Requires physical storage decisions          |
| Indexes                      | Physical design concern                      |
| Performance Tuning           | Future physical and implementation concern   |
| Partitioning                 | Physical storage concern                     |
| API Contracts                | Application design concern                   |
| Repositories                 | Implementation concern                       |
| Application Services         | Implementation concern                       |
| User Interface               | Frontend architecture concern                |
| Reporting Design             | Future reporting architecture concern        |
| Storage Technology Selection | Technology decision outside logical modeling |
| Migration Planning           | Implementation delivery concern              |
| Integration Protocols        | Integration architecture concern             |

## 5. Logical Modeling Principles

| Principle                      | Rule                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Business-first modeling        | Model business meaning before technical structure                                                     |
| Technology independence        | Avoid database, storage, framework, API, and implementation decisions                                 |
| Single source of truth         | Preserve Patient Financial Account and Patient Financial Ledger principles                            |
| Clear ownership                | Each logical object must have an accountable business owner                                           |
| Logical normalization          | Reduce duplicate business meaning at the logical level                                                |
| Business identity              | Identify business objects by stable business meaning, not technical storage identifiers               |
| Immutable business identifiers | Financial document identifiers must remain stable once assigned                                       |
| Consistent naming              | Use DM-1 ubiquitous language and avoid unauthorized synonyms                                          |
| Traceability                   | Every logical object must trace to BPFA, FBR, and DM-1                                                |
| Future extensibility           | Allow future modules to contribute charges without redesigning the financial core                     |
| Auditability                   | Financial actions must retain actor, time, reason, and source traceability                            |
| Immutability                   | Historical financial meaning must be preserved through correction workflows, not destructive mutation |
| Hospital scope                 | Logical ownership must preserve hospital and tenant boundaries                                        |
| Patient accountability         | Patient financial data must remain tied to the correct patient financial context                      |

## 6. Data Ownership Strategy

The LDM will establish ownership for each logical business object using the frozen BPFA responsibility model and DM-1 aggregate ownership.

Ownership planning rules:

| Ownership Area            | Planning Rule                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| Patient Financial Account | Owned by the BPFA financial core as the source of patient financial truth                               |
| Charge Sheet              | Owned by the originating clinical or operational department until verification and posting              |
| Charge                    | Owned by source department for creation and verification; financially governed by Billing after posting |
| Billing Service Catalog   | Owned by hospital financial/catalog governance                                                          |
| Invoice                   | Owned by Billing Department                                                                             |
| Payment                   | Owned by Billing or authorized cashier workflow, with Finance oversight where required                  |
| Receipt                   | Owned by successful payment proof governance                                                            |
| Refund                    | Owned by Billing and Finance approval governance                                                        |
| Adjustment and Reversal   | Owned by authorized Billing and Finance correction governance                                           |
| Financial Governance      | Owned by Finance and authorized Billing governance                                                      |
| Collections               | Owned by Billing and Finance follow-up responsibility                                                   |
| Audit Evidence            | Owned by enterprise audit governance and must not be user-editable                                      |

The future LDM must define ownership boundaries without assigning technical ownership to repositories, services, tables, or implementation components.

## 7. Relationship Modeling Strategy

The future LDM will model relationships as logical business relationships.

Relationship planning will include:

| Relationship Aspect        | Planning Rule                                                                                         |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| Ownership                  | Determine which logical object owns lifecycle and responsibility                                      |
| Association                | Represent business associations where objects reference or depend on each other                       |
| Composition                | Use only when one concept cannot exist independently from its parent business concept                 |
| Aggregation                | Use where one concept groups related concepts without fully owning their lifecycle                    |
| Cardinality                | Define expected business counts and optionality in the future LDM                                     |
| Lifecycle dependency       | Identify whether one object's lifecycle depends on another object's lifecycle                         |
| Source traceability        | Ensure charges, invoices, payments, receipts, corrections, and governance actions retain source trace |
| Historical reproducibility | Ensure relationships preserve historical meaning after source business data changes                   |

The planning document does not define actual relationships, cardinalities, or logical attributes.

## 8. Business Identifier Strategy

The future LDM will define business identifier principles for financial objects. Identifiers must be stable, auditable, unique within the approved business scope, and meaningful enough for operational and audit use.

Identifier planning includes:

| Identifier Candidate         | Planning Principle                                                    |
| ---------------------------- | --------------------------------------------------------------------- |
| PFA Number                   | Identifies patient financial account within approved business scope   |
| Charge Sheet Number          | Identifies department-originated financial source document            |
| Charge Number                | Identifies individual billable patient financial event where required |
| Invoice Number               | Identifies formal Billing-owned payment demand                        |
| Receipt Number               | Identifies proof of successful payment                                |
| Payment Number               | Identifies payment attempt or completed payment event                 |
| Refund Number                | Identifies approved money-return event                                |
| Adjustment Number            | Identifies auditable financial correction                             |
| Reversal Number              | Identifies auditable offset of previous financial effect              |
| Financial Transaction Number | Identifies ledger-impacting financial movement                        |
| Collection Case Number       | Identifies outstanding follow-up workflow                             |
| Financial Period Identifier  | Identifies financial governance period                                |

No identifier formats, generation mechanisms, storage choices, or implementation rules are defined in this planning document.

## 9. Business Constraint Strategy

The future LDM will represent logical constraints that protect business meaning and financial integrity.

Constraint planning includes:

| Constraint Type       | Planning Purpose                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| Uniqueness            | Prevent duplicate business identity where business rules require uniqueness                          |
| Mandatory information | Identify information required for business validity                                                  |
| Business validity     | Preserve rules around charge, invoice, payment, receipt, refund, correction, and governance behavior |
| Lifecycle consistency | Ensure logical object states do not contradict approved lifecycles                                   |
| Auditability          | Require traceability for financially meaningful actions                                              |
| Hospital scope        | Ensure logical objects remain within the correct hospital context                                    |
| Patient scope         | Ensure patient financial information remains tied to the correct patient                             |
| Source traceability   | Ensure financial objects can trace to their business origin                                          |
| Immutability          | Prevent destructive alteration of historical financial meaning                                       |
| Segregation of duties | Preserve clinical, Billing, Finance, and audit responsibility boundaries                             |

## 10. Traceability Strategy

The LDM must preserve traceability across the approved architecture chain.

```text
BPFA Business Architecture v1.2
|
v
Financial Business Rules FBR-1 v1.2
|
v
Financial Domain Model DM-1 v1.1
|
v
Financial Logical Data Model
```

Traceability rules:

| Traceability Level           | Requirement                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| BPFA to LDM                  | Every logical object must support an approved business architecture concept                              |
| FBR to LDM                   | Every logical constraint must trace to an approved business rule family                                  |
| DM-1 to LDM                  | Every logical object must map to a domain concept, aggregate, entity, value object, policy, or invariant |
| LDM to Future Physical Model | Every future physical structure must trace back to a logical object or relationship                      |
| LDM to Future Tests          | Future tests must validate constraints and lifecycle rules represented in the LDM                        |

The future LDM shall include a traceability matrix that maps logical objects to BPFA principles, FBR rule families, and DM-1 domain elements.

## 11. Deliverables

The future Financial Logical Data Model document is expected to produce:

| Deliverable               | Description                                                    |
| ------------------------- | -------------------------------------------------------------- |
| Logical Business Objects  | Business-level information objects derived from DM-1           |
| Logical Attributes        | Business-level attributes needed to describe each object       |
| Logical Relationships     | Business relationships between logical objects                 |
| Cardinality               | Business multiplicity and optionality                          |
| Ownership                 | Business owner and lifecycle owner for each logical object     |
| Business Identifiers      | Logical identifiers and identifier principles                  |
| Constraints               | Logical constraints that protect business rules and invariants |
| Lifecycle Mapping         | Logical data state alignment with approved lifecycles          |
| Audit Mapping             | Logical audit and traceability requirements                    |
| Security Classification   | Logical sensitivity and access-governance classification       |
| Traceability Matrix       | Mapping to BPFA, FBR, and DM-1                                 |
| Open Questions            | Deferred architecture questions that do not block LDM review   |
| Architecture Decision Log | Decisions made during logical modeling                         |
| Readiness Assessment      | Assessment of readiness for Physical Data Model planning       |

## 12. Architecture Governance

The LDM shall follow enterprise architecture governance.

| Governance Area            | Rule                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------ |
| Review Process             | LDM draft must be reviewed against BPFA v1.2, FBR-1 v1.2, and DM-1 v1.1              |
| Approval Process           | LDM may proceed only after Enterprise Architecture Review Board approval             |
| Freeze Process             | Approved LDM must be frozen as a governed baseline before physical data modeling     |
| Change Management          | Future changes require Architecture Change Request, review, approval, and versioning |
| Versioning                 | Each approved baseline must carry a unique version and status                        |
| Traceability Control       | No logical object may remain untraceable to frozen architecture                      |
| Architecture Drift Control | LDM must not introduce new financial behavior or reassign business ownership         |
| Implementation Control     | LDM approval does not approve implementation                                         |

## 13. Assumptions

| Assumption ID | Assumption                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| ASM-LDM-001   | BPFA v1.2 remains the immutable business architecture baseline                                                            |
| ASM-LDM-002   | FBR-1 v1.2 remains the immutable financial business rules baseline                                                        |
| ASM-LDM-003   | DM-1 v1.1 remains the immutable financial domain model baseline                                                           |
| ASM-LDM-004   | Logical modeling will not introduce new business workflows                                                                |
| ASM-LDM-005   | Future payer, insurance, corporate billing, payment gateway, and reporting extensions must conform to BPFA, FBR, and DM-1 |
| ASM-LDM-006   | Physical design decisions are intentionally deferred                                                                      |
| ASM-LDM-007   | Logical security and audit expectations must be preserved without defining implementation mechanisms                      |

## 14. Risks

| Risk ID      | Risk                                                                       | Impact                                                                  | Mitigation                                                                 |
| ------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| RISK-LDM-001 | Scope expansion beyond frozen financial architecture                       | Could introduce architecture drift                                      | Keep each logical object traceable to BPFA, FBR, and DM-1                  |
| RISK-LDM-002 | Duplicate business concepts                                                | Could create inconsistent financial meaning                             | Use DM-1 ubiquitous language and ownership rules                           |
| RISK-LDM-003 | Loss of traceability                                                       | Could weaken governance and downstream testing                          | Require traceability matrix in the LDM                                     |
| RISK-LDM-004 | Premature physical design                                                  | Could bias the logical model toward a technology                        | Prohibit physical database and implementation content                      |
| RISK-LDM-005 | Logical inconsistency across charge, invoice, payment, and ledger concepts | Could create financial integrity gaps                                   | Validate LDM against DM-1 invariants and FBR rule families                 |
| RISK-LDM-006 | Under-modeled governance concepts                                          | Could weaken holds, write-off, reconciliation, and period-lock controls | Preserve Financial Governance concepts from DM-1                           |
| RISK-LDM-007 | Over-modeling deferred future integrations                                 | Could expand scope unnecessarily                                        | Keep future modules represented only through approved extensibility points |

## 15. Success Criteria

The Financial Logical Data Model will be considered complete when:

| Success Criterion              | Required Result                                                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Traceability                   | Every logical object and constraint maps to BPFA, FBR, and DM-1                                                                   |
| Technology Independence        | No database, framework, storage, API, or implementation dependency exists                                                         |
| Business Completeness          | All approved financial business concepts are represented logically                                                                |
| Logical Consistency            | Logical objects, identifiers, relationships, ownership, and constraints do not contradict each other                              |
| Domain Alignment               | Aggregate ownership, lifecycles, invariants, policies, and events remain aligned with DM-1                                        |
| Governance Readiness           | LDM is ready for architecture review and freeze                                                                                   |
| Physical Modeling Readiness    | LDM provides sufficient baseline for future Physical Data Model work                                                              |
| Healthcare Financial Integrity | Tenant scope, patient financial accountability, auditability, immutability, and financial responsibility boundaries are preserved |

## 16. Next Approved Activity

The next approved activity is:

Financial Logical Data Model (LDM) v1.0

Status: DRAFT ARCHITECTURE

The future LDM shall be created from this planning baseline and must remain fully aligned with:

```text
BPFA Business Architecture v1.2
|
v
Financial Business Rules FBR-1 v1.2
|
v
Financial Domain Model DM-1 v1.1
|
v
Financial Logical Data Model Planning v1.0
```

## Planning Baseline Statement

FINANCIAL_LOGICAL_DATA_MODEL_PLANNING_v1.0 is the official planning baseline for the Financial Logical Data Model.

Status: DRAFT ARCHITECTURE.

This document does not approve implementation, database design, API design, frontend design, backend design, or infrastructure design.
