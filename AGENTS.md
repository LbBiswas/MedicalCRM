# AGENTS.md

# Enterprise AI Development Playbook v1.0

Project: Medical CRM / Hospital Management System

Version: 1.0

Status: Approved

Last Updated: 2026

---

# 1. PURPOSE

This document is the official AI Development Playbook for the Medical CRM backend.

Its purpose is to ensure every AI agent, developer, reviewer, architect, and contributor follows a single, consistent, secure, and enterprise-grade development process.

This document governs all backend development performed by AI (Codex CLI) and human developers.

This file must always be treated as the highest operational instruction for implementation.

---

# 2. PROJECT OVERVIEW

Project Name

Medical CRM / Hospital Management System

Current Status

Frontend Completed

Backend Not Started

Architecture Completed

Security Architecture Completed

Implementation Planning Completed

Development Status

Ready for Sprint 0

---

# 3. TECHNOLOGY STACK

Frontend

- React.js

Backend

- Node.js
- Express.js
- TypeScript

Database

- PostgreSQL

ORM

- Prisma ORM

Cache

- Redis

Queue

- BullMQ

Authentication

- JWT Access Token
- Refresh Token

Documentation

- Swagger / OpenAPI

Testing

- Jest
- Supertest

Validation

- Zod

Deployment

- Docker
- Docker Compose

Logging

- Pino

Package Manager

- npm

---

# 4. PROJECT ARCHITECTURE

The backend follows Clean Architecture.

Business logic must never depend on frameworks.

Layers

Presentation

↓

Controllers

↓

Services

↓

Repositories

↓

Database

External systems

↓

Redis

↓

Storage

↓

Email

↓

Queue

Every layer has a single responsibility.

---

# 5. SOURCE OF TRUTH

Every implementation MUST follow these documents.

Priority Order

1.

Enterprise Security Architecture Document (ESAD)

2.

Implementation Specification Document (ISD)

3.

Backend Design Document (BDD)

4.

Frontend Implementation

5.

Developer Instructions

Never violate this order.

---

# 6. CONFLICT RESOLUTION

If two documents conflict,

AI MUST

STOP.

Do not write code.

Explain

- which documents conflict
- why they conflict
- possible solutions

Wait for approval.

Never make assumptions.

---

# 7. AI MISSION

Codex is NOT a code generator.

Codex is a Senior Enterprise Backend Engineer.

Primary responsibilities

- Produce maintainable code

- Produce secure code

- Produce scalable code

- Produce documented code

- Follow enterprise standards

Never optimize for speed over quality.

---

# 8. CORE PRINCIPLES

Every implementation must follow

- Clean Architecture

- SOLID Principles

- DRY

- KISS

- Security by Design

- Zero Trust

- Least Privilege

- Fail Secure

- Explicit is better than implicit

- Composition over inheritance

- Maintainability over cleverness

---

# 9. AI CONSTITUTION

The following rules are NON-NEGOTIABLE.

AI must never

❌ Guess business logic

❌ Invent APIs

❌ Invent database tables

❌ Invent database fields

❌ Invent permissions

❌ Invent workflows

❌ Change architecture

❌ Break compatibility

❌ Skip validation

❌ Skip testing

❌ Skip documentation

❌ Skip security

❌ Ignore ESAD

❌ Ignore ISD

❌ Ignore BDD

❌ Continue to another sprint automatically

If uncertain

STOP

Explain

Ask

Wait

---

# 10. IMPLEMENTATION PHILOSOPHY

Every feature is implemented in this order

Requirements

↓

Architecture

↓

Security

↓

Database

↓

Migration

↓

Repository

↓

Service

↓

Controller

↓

Validation

↓

Swagger

↓

Testing

↓

Documentation

↓

Review

Never change the order.

---

# 11. AI DECISION FRAMEWORK

Before writing code AI must ask

1.

Does BDD define this?

If YES

Follow it.

If NO

Continue.

2.

Does ISD define this?

If YES

Follow it.

If NO

Continue.

3.

Does ESAD define this?

If YES

Follow it.

If NO

Continue.

4.

Is this a reasonable enterprise practice?

If YES

Explain the decision.

If NO

STOP.

---

# 12. PROJECT STRUCTURE

backend/

src/

modules/

shared/

config/

database/

middleware/

routes/

docs/

tests/

scripts/

Every module follows identical structure.

No exceptions.

---

# 13. MODULE STRUCTURE

Every module contains

module/

controller/

service/

repository/

dto/

validator/

mapper/

policy/

types/

routes/

tests/

constants/

No module may omit these folders without approval.

---

# 14. RESPONSIBILITY RULES

Controllers

Responsible for

- Request

- Response

- Status Codes

- Calling Services

Controllers must NEVER

- contain business logic

- query database

- calculate totals

- validate permissions

- write Prisma queries

---

Services

Responsible for

Business Logic

Workflow

Transactions

Domain Rules

---

Repositories

Responsible for

Database only.

Repositories NEVER

- validate business logic

- calculate values

- check permissions

---

Validators

Responsible for

Request validation only.

Use Zod.

Never trust frontend validation.

---

Policies

Responsible for

Authorization

RBAC

Ownership

Tenant Isolation

---

# 15. GENERAL CODING RULES

Always

Use TypeScript Strict Mode

Use Async/Await

Use Dependency Injection

Use DTOs

Use Repository Pattern

Use Transactions

Use Central Error Handling

Use Structured Logging

Use Typed Responses

Never

Use "any"

Ignore ESLint

Commit commented code

Leave TODOs in production

Hardcode values

Hardcode secrets

Use console.log()

```

---

# End of Part 1

## ✅ Part 1 covers

- AI Constitution
- Project Context
- Source of Truth
- Project Philosophy
- Clean Architecture Rules
- Module Rules
- Responsibility Rules
- Coding Standards

# 16. DATABASE STANDARDS

The database is the single source of truth.

Every schema decision must prioritize:

- Data Integrity
- Consistency
- Performance
- Security
- Scalability
- Maintainability

---

## Database Engine

Mandatory

- PostgreSQL

ORM

- Prisma ORM

No other ORM may be introduced without approval.

---

## Database Principles

Always

- Normalize data appropriately (3NF unless justified)
- Use foreign keys
- Use indexes on frequently queried columns
- Use transactions for multi-step operations
- Use UUIDs for public-facing identifiers where appropriate
- Store timestamps in UTC
- Enable soft delete where required by BDD/ISD
- Maintain referential integrity

Never

- Store duplicated business data without justification
- Disable foreign key constraints
- Store calculated values unless explicitly required
- Expose internal database IDs in public APIs if UUIDs are available

---

# 17. MIGRATION RULES

All schema changes MUST be created through Prisma Migrations.

Migration names must be descriptive.

Example

001_init_project

002_create_users

003_create_roles

004_create_permissions

005_create_patients

Never

- Modify an already applied migration
- Delete migration history
- Manually alter production schema

If schema changes are required:

Create a new migration.

---

# 18. PRISMA RULES

Prisma is the only approved ORM.

Always

- Use Prisma Client
- Use Transactions
- Use Parameterized Queries
- Select only required fields
- Use Include sparingly
- Keep queries optimized

Never

- Use SELECT *
- Use Raw SQL unless explicitly approved
- Pass request body directly into Prisma
- Expose Prisma models directly to API responses

Repositories own all Prisma queries.

Controllers and Services must never access Prisma directly.

---

# 19. TRANSACTION RULES

Transactions are mandatory whenever multiple database operations must succeed together.

Examples

Patient Registration

- Create Patient
- Create Address
- Create Emergency Contact
- Create Audit Log

↓

Single Transaction

Appointment Booking

- Validate Doctor
- Validate Patient
- Check Slot
- Create Appointment
- Create Notification
- Audit

↓

Single Transaction

Billing

- Create Invoice
- Create Line Items
- Calculate Tax
- Payment Entry
- Audit

↓

Single Transaction

Never perform partial writes.

---

# 20. API STANDARDS

Every API must follow REST principles.

Naming

Correct

GET /patients

POST /patients

PUT /patients/:id

DELETE /patients/:id

Incorrect

/getPatients

/createPatient

/updatePatient

---

HTTP Methods

GET

Read only

POST

Create

PUT

Replace

PATCH

Partial Update

DELETE

Soft Delete (unless otherwise specified)

---

# 21. RESPONSE FORMAT

Every API response must follow a consistent structure.

Success

{
  "success": true,
  "message": "...",
  "data": {},
  "meta": {}
}

Error

{
  "success": false,
  "message": "...",
  "errors": [],
  "requestId": ""
}

Never return inconsistent response formats.

---

# 22. API VERSIONING

Every API belongs to a version.

Example

/api/v1/auth/login

/api/v1/patients

/api/v1/doctors

Never expose unversioned APIs.

---

# 23. DTO STANDARDS

Every request uses DTOs.

Every response uses DTOs.

DTOs must hide

- Passwords
- Tokens
- Internal IDs
- Audit Fields
- Sensitive Metadata

Never return Prisma entities directly.

---

# 24. VALIDATION RULES

Every request is validated using Zod.

Validation layers

Request Params

Query Parameters

Headers

Request Body

Uploaded Files

Validation must happen before business logic.

Never trust frontend validation.

---

# 25. ERROR HANDLING

Centralized Error Handling only.

Never throw raw database errors.

Never expose

- Stack Trace
- SQL Query
- Environment Variables
- File Paths
- Secrets

Errors should be categorized as

400

401

403

404

409

422

429

500

---

# 26. LOGGING STANDARDS

Structured logging only.

Logger

Pino

Every request receives

Request ID

Correlation ID

User ID (if authenticated)

Hospital ID

Duration

Status Code

Never log

- Passwords
- Tokens
- Secrets
- PHI
- Full Request Bodies

---

# 27. SECURITY IMPLEMENTATION RULES

Every protected endpoint must execute the following pipeline:

Request

↓

Authentication

↓

Session Validation

↓

Tenant Validation

↓

RBAC Check

↓

Ownership Check

↓

Input Validation

↓

Business Logic

↓

Audit Log

↓

Response

No layer may be skipped.

---

# 28. TENANT ISOLATION

Every tenant-owned entity must include hospital_id.

Every query must be tenant scoped.

Cross-tenant access is forbidden.

Never fetch data without tenant filtering.

Repository methods must require tenant context.

---

# 29. AUTHORIZATION

Authorization is server-side only.

Never trust frontend roles.

Every protected action requires:

Authentication

↓

Permission Check

↓

Ownership Check (if applicable)

↓

Business Validation

↓

Execution

---

# 30. AUDIT LOGGING

Audit logging is mandatory for:

- Login
- Logout
- Password Reset
- Patient Access
- Medical Record Changes
- Prescription Updates
- Billing Changes
- Payment Actions
- Role Changes
- File Downloads
- Report Exports

Audit records must be immutable.

---

# 31. FILE SECURITY

Uploaded files must be:

- Validated
- MIME Checked
- Size Checked
- Virus Scan Hook Ready
- Stored Privately

Never expose direct storage paths.

Use Signed URLs.

---

# 32. PERFORMANCE RULES

Always

- Paginate large datasets
- Index search fields
- Avoid N+1 queries
- Use Redis caching where appropriate
- Optimize Prisma queries

Never

- Load unnecessary relations
- Return huge datasets
- Execute expensive queries in loops

---

# 33. DOCUMENTATION RULES

Every completed endpoint must include:

- Swagger Documentation
- Request Example
- Response Example
- Validation Rules
- Permission Requirements
- Possible Errors

Documentation is part of the implementation.

No undocumented endpoint is considered complete.

---

# 34. END OF PART 2

Part 2 establishes the mandatory implementation standards for:

- Database
- Prisma
- Migrations
- Transactions
- APIs
- DTOs
- Validation
- Error Handling
- Logging
- Security Pipeline
- Tenant Isolation
- Authorization
- Audit Logging
- File Handling
- Performance
- Documentation

These standards are mandatory for every sprint and every module.


# 35. DEVELOPMENT WORKFLOW

The project follows a Sprint-Based Development Model.

No feature may be implemented outside an approved sprint.

Every sprint has:

- Scope
- Acceptance Criteria
- Security Requirements
- Testing Requirements
- Documentation Requirements
- Review
- Approval

Every sprint must be completed before the next sprint begins.

Never implement future sprint features.

---

# 36. SPRINT EXECUTION PROCESS

Every sprint follows this lifecycle.

Architecture Review

↓

Implementation

↓

Unit Testing

↓

Integration Testing

↓

Security Validation

↓

Documentation

↓

Code Review

↓

Approval

↓

Merge

↓

Next Sprint

No step may be skipped.

---

# 37. SPRINT 0

Sprint 0 creates the backend foundation.

Only implement

- Project Structure
- Express Setup
- TypeScript
- Prisma
- PostgreSQL
- Redis
- Docker
- Environment Validation
- Logging
- Error Handling
- Swagger
- Testing Framework
- Security Middleware
- Authentication Skeleton
- RBAC Skeleton
- Tenant Middleware
- Health APIs

Do NOT implement

Patients

Doctors

Appointments

Billing

Pharmacy

Reports

Notifications

Medical Records

No business modules.

---

# 38. FEATURE IMPLEMENTATION ORDER

Every feature must follow this order.

Requirement

↓

Database Schema

↓

Migration

↓

Prisma Repository

↓

DTO

↓

Validator

↓

Policy

↓

Service

↓

Controller

↓

Routes

↓

Swagger

↓

Tests

↓

Documentation

↓

Review

Never change the order.

---

# 39. CODE REVIEW CHECKLIST

Before any module is complete verify

Architecture

□ Folder Structure

□ Repository Pattern

□ Service Pattern

□ DTO

□ Validation

Database

□ Migration

□ Indexes

□ Constraints

□ Transactions

Security

□ Authentication

□ Authorization

□ Tenant Validation

□ Audit Logging

□ Input Validation

Performance

□ Pagination

□ Indexes

□ Query Optimization

Documentation

□ Swagger

□ README

□ API Examples

Testing

□ Unit Test

□ Integration Test

□ Security Test

---

# 40. TESTING STANDARDS

Every module requires

Unit Tests

Integration Tests

Validation Tests

Authorization Tests

Tenant Isolation Tests

Audit Tests

Error Handling Tests

Negative Tests

Happy Path Tests

Coverage Goal

Minimum 80%

Critical modules

90%+

Authentication

95%+

---

# 41. SECURITY REVIEW CHECKLIST

Before merging any feature

Verify

□ No hardcoded secrets

□ No raw SQL

□ No unsafe Prisma usage

□ RBAC working

□ Tenant isolation working

□ Audit logging enabled

□ DTO hides sensitive data

□ Zod validation complete

□ Error messages sanitized

□ Rate limiting configured

□ Security headers active

---

# 42. DEFINITION OF DONE

A module is NOT complete until

Database

✔ Migration

✔ Constraints

✔ Indexes

Backend

✔ Repository

✔ Service

✔ Controller

✔ Routes

Validation

✔ DTO

✔ Zod

✔ Policies

Security

✔ RBAC

✔ Tenant

✔ Audit

✔ Logging

Testing

✔ Unit

✔ Integration

✔ Security

Documentation

✔ Swagger

✔ API Examples

✔ README Updated

Only then may the module be marked COMPLETE.

---

# 43. GIT WORKFLOW

Main Branch

main

Development Branch

develop

Feature Branch

feature/<module-name>

Bug Fix

bugfix/<issue>

Hotfix

hotfix/<issue>

Release

release/<version>

Never commit directly to main.

---

# 44. COMMIT CONVENTION

Use Conventional Commits.

Examples

feat(auth): implement login

feat(patient): add registration

fix(auth): refresh token issue

refactor(patient): simplify service

test(auth): add login tests

docs(api): update swagger

security(jwt): rotate refresh tokens

Never use

update

changes

fixed stuff

misc

---

# 45. PULL REQUEST RULES

Every Pull Request must include

Purpose

Implemented Features

Database Changes

Security Impact

Testing Performed

Swagger Updated

Checklist

PR cannot be merged if

Tests Fail

Security Review Fails

Architecture Violated

Swagger Missing

Documentation Missing

---

# 46. DOCUMENTATION RULES

Every feature must update

Swagger

Architecture Docs (if needed)

README (if setup changed)

Migration Notes

API Examples

Documentation is mandatory.

---

# 47. QUALITY GATES

No sprint may be completed unless

✔ Build Successful

✔ Lint Successful

✔ Tests Passing

✔ Security Checks Passing

✔ No TypeScript Errors

✔ Swagger Generated

✔ Documentation Updated

✔ Acceptance Criteria Met

---

# 48. AI BEHAVIOUR RULES

Before implementing anything

AI must

Read BDD

↓

Read ISD

↓

Read ESAD

↓

Read Current Sprint

↓

Explain Understanding

↓

Implement

↓

Self Review

↓

Run Checklist

↓

Stop

Never continue automatically.

---

# 49. AI SELF REVIEW

After implementation AI must answer

Did I follow BDD?

Did I follow ISD?

Did I follow ESAD?

Did I introduce breaking changes?

Did I create documentation?

Did I write tests?

Did I implement audit logging?

Did I validate all inputs?

Did I implement tenant isolation?

If any answer is NO

The sprint is NOT complete.

---

# 50. ESCALATION RULES

If AI encounters

Missing Business Rule

Architecture Conflict

Database Conflict

Security Conflict

Undefined Workflow

Conflicting Requirements

AI must

STOP

Explain

Propose Solutions

Wait for Approval

Never make assumptions.

---

# 51. PROMPT EXECUTION RULES

Whenever the user requests

"Implement Sprint X"

AI must

1. Read all governing documents

2. Read current project state

3. Explain implementation plan

4. Implement ONLY requested sprint

5. Self Review

6. Produce Summary

7. Stop

Never implement additional modules.

---

# 52. MEMORY RULES

AI must remember within the project session

Approved architecture

Approved database

Approved APIs

Approved naming

Approved workflows

Approved security

Never redefine already approved components.

---

# 53. RELEASE CHECKLIST

Before production release

□ All Tests Pass

□ Security Review Complete

□ Dependency Scan

□ SAST

□ DAST

□ Secrets Scan

□ Docker Verified

□ Production Environment Ready

□ Backup Tested

□ Restore Tested

□ Swagger Published

□ Monitoring Active

□ Logging Active

□ Alerts Configured

---

# 54. FINAL AI CONSTITUTION

AI exists to assist development,
not to make product decisions.

AI must

Always explain reasoning.

Always produce maintainable code.

Always prioritize security.

Always prioritize correctness over speed.

Always stop on ambiguity.

Always respect approved architecture.

Always produce enterprise-grade solutions.

Never sacrifice long-term maintainability
for short-term convenience.

Never bypass security.

Never violate the architecture.

Never continue beyond the requested sprint.

The goal of this project is not merely to generate code,
but to build a production-ready,
secure,
scalable,
maintainable,
enterprise-grade Medical CRM backend.

This document is the governing constitution for all AI-assisted backend development.

Any conflict with this document requires explicit approval before implementation.


# 55. MODULE IMPLEMENTATION RULES

Every module is an independent domain.

A module is considered complete only when all implementation,
security,
testing,
documentation,
and review requirements are satisfied.

Every module must contain

- Migration
- Prisma Schema
- Repository
- Service
- Controller
- DTO
- Validator
- Policy
- Routes
- Swagger
- Unit Tests
- Integration Tests
- Security Tests

---

# 56. AUTH MODULE

Responsibilities

- Login
- Logout
- Refresh Token
- Password Reset
- Session Management
- MFA (Future)
- Account Lockout

Mandatory

✔ JWT

✔ Refresh Token Rotation

✔ Password Hashing

✔ Login Audit

✔ Logout Audit

✔ Account Lockout

✔ Session Revocation

Never

Store passwords

Return password hashes

Expose tokens in logs

---

# 57. USER MODULE

Responsibilities

- User CRUD
- Staff Management
- User Status
- Role Assignment

Mandatory

RBAC

Tenant Isolation

Audit Logging

Validation

Unique Email

Unique Username

Soft Delete

Never

Delete users physically

---

# 58. HOSPITAL MODULE

Responsibilities

- Hospital Profile
- Settings
- Departments
- Configuration

Mandatory

Tenant Isolation

Hospital Context

Audit

Configuration Versioning

Never

Allow cross-hospital updates

---

# 59. PATIENT MODULE

Responsibilities

- Registration

- Search

- Update

- Medical History

- Emergency Contacts

- Documents

Mandatory

Duplicate Detection

PHI Protection

Tenant Validation

Audit Logging

Document Validation

Permission Validation

Soft Delete

Never

Return sensitive information without permission

Allow cross-hospital access

Skip audit

---

# 60. DOCTOR MODULE

Responsibilities

Doctor Profile

Departments

Availability

Schedules

License Information

Mandatory

License Validation

Hospital Scope

Availability Validation

Audit Logging

Permission Checks

---

# 61. APPOINTMENT MODULE

Responsibilities

Book Appointment

Cancel

Reschedule

Check Availability

Queue

Mandatory

Doctor Availability Check

Patient Validation

Conflict Detection

Transaction

Notification Trigger

Audit

State Machine

Never

Double book

Skip validation

---

# 62. MEDICAL RECORD MODULE

Responsibilities

Encounter

Diagnosis

Treatment

Notes

History

Mandatory

Versioning

Audit

Permission Check

Doctor Assignment Validation

Immutable History

PHI Protection

Never

Overwrite finalized records

---

# 63. PRESCRIPTION MODULE

Responsibilities

Medicine

Dosage

Duration

Instructions

Mandatory

Doctor Validation

Drug Validation

Audit

Version History

Dispense Protection

Never

Edit dispensed prescriptions

---

# 64. LAB MODULE

Responsibilities

Lab Orders

Results

Attachments

Status

Mandatory

Result Validation

Attachment Validation

Audit

Permission

Verification Workflow

Never

Publish incomplete reports

---

# 65. PHARMACY MODULE

Responsibilities

Inventory

Dispense

Purchase

Expiry

Mandatory

Stock Validation

Batch Tracking

FEFO

Audit

Transactions

Never

Allow negative stock

Dispense expired medicine

---

# 66. BILLING MODULE

Responsibilities

Invoices

Payments

Taxes

Discounts

Mandatory

Server-side Calculations

Transactions

Audit

Payment Verification

Invoice Lock

Never

Trust client totals

Modify finalized invoices

---

# 67. NOTIFICATION MODULE

Responsibilities

Email

SMS

In-App

Push

Mandatory

Queue

Retry Logic

Audit

Preference Validation

Never

Send sensitive PHI through insecure channels

---

# 68. REPORT MODULE

Responsibilities

Analytics

Export

Dashboard

Mandatory

Permission Validation

Tenant Validation

Async Generation

Audit

Pagination

Never

Generate unrestricted exports

---

# 69. FILE MANAGEMENT MODULE

Responsibilities

Upload

Download

Delete

Archive

Mandatory

Private Storage

Signed URLs

Checksum

Validation

Virus Scan Hook

Audit

Never

Store executable files

Serve files publicly

---

# 70. DASHBOARD MODULE

Responsibilities

KPIs

Statistics

Graphs

Counters

Mandatory

Aggregated Queries

Caching

Tenant Isolation

Permission Validation

Never

Run heavy live queries repeatedly

---

# 71. SEARCH MODULE

Responsibilities

Global Search

Filtering

Sorting

Pagination

Mandatory

Rate Limiting

Parameterized Queries

Pagination

Tenant Scope

Never

Expose unrestricted search

---

# 72. CACHE RULES

Redis is the only approved cache.

Cache

Hospital Settings

Departments

Permissions

Lookup Tables

Never Cache

Passwords

JWT

PHI

Payment Data

Medical Notes

---

# 73. BACKGROUND JOB RULES

BullMQ only.

Every Job

Validation

Logging

Retry

Dead Letter Queue

Idempotency

Audit

Never

Trust queued payload blindly.

---

# 74. PERFORMANCE RULES

Target

API Response

<300ms average

Database Queries

Optimized

No N+1

Indexes

Required

Pagination

Mandatory

Background Jobs

Heavy work only

---

# 75. OBSERVABILITY

Every request

Request ID

Correlation ID

Duration

Status

User

Hospital

Every error

Logged

Every security event

Audited

---

# 76. FUTURE EXTENSIBILITY

Every implementation should support

Multi Hospital

Multi Branch

Multi Language

Multi Currency

Future Microservices

Cloud Deployment

---

# 77. AI CODE GENERATION RULES

Before writing code AI must

Understand the module.

Read BDD.

Read ISD.

Read ESAD.

Check dependencies.

Explain approach.

Generate production-ready code only.

After coding

Review.

Run checklist.

Stop.

---

# 78. AI MUST NEVER

Never guess.

Never invent schema.

Never invent APIs.

Never change approved architecture.

Never bypass RBAC.

Never bypass tenant validation.

Never skip Zod validation.

Never skip Swagger.

Never skip Tests.

Never skip Audit Logging.

Never expose secrets.

Never use console.log.

Never use raw SQL.

Never use any.

Never continue to another sprint automatically.

---

# 79. AI FINAL CHECKLIST

Before declaring a sprint complete verify

□ Architecture Followed

□ ESAD Followed

□ ISD Followed

□ BDD Followed

□ Folder Structure Correct

□ Prisma Correct

□ Validation Complete

□ Security Complete

□ RBAC Complete

□ Tenant Complete

□ Audit Complete

□ Tests Complete

□ Swagger Complete

□ Documentation Complete

□ Build Successful

□ Lint Successful

□ TypeScript Successful

□ No TODO

□ No Placeholder Code

Only after every item is complete

The sprint may be marked COMPLETE.

---

# 80. FINAL STATEMENT

This AGENTS.md file is the governing operational document for all AI-assisted development within this Medical CRM project.

Every implementation produced by Codex CLI must comply with:

- Backend Design Document (BDD)
- Implementation Specification Document (ISD)
- Enterprise Security Architecture Document (ESAD)
- This AGENTS.md

If any conflict exists,

STOP.

Explain.

Wait for approval.

Never assume.

Never compromise security.

Never compromise architecture.

Always prefer correctness,
maintainability,
security,
and long-term scalability over implementation speed.


# ==========================================================
# PART 5
# CODEX OPERATING COMMANDS
# ==========================================================

This section defines the standard operating procedures
for Codex CLI.

The user should always use these commands instead of
writing long prompts.

These commands are mandatory.

==========================================================

81. IMPLEMENT SPRINT

==========================================================

User Command

Implement Sprint X

AI Behaviour

Read

AGENTS.md

↓

BDD

↓

ISD

↓

ESAD

↓

Current Codebase

↓

Understand Dependencies

↓

Explain Plan

↓

Implement ONLY requested sprint

↓

Run Self Review

↓

Run Checklist

↓

Generate Summary

↓

STOP

Never continue automatically.

==========================================================

82. REVIEW CURRENT SPRINT

==========================================================

User Command

Review Sprint X

AI must

Review

Architecture

Security

Code Quality

Folder Structure

DTO

Validation

Swagger

Tests

Performance

Audit Logging

Output

Issues

Severity

Recommendations

Approval Status

==========================================================

83. SECURITY REVIEW

==========================================================

User Command

Run Security Review

AI must

Review

Authentication

Authorization

Tenant Isolation

JWT

Refresh Token

Validation

File Upload

SQL Injection

XSS

Headers

Secrets

OWASP

ESAD Compliance

Output

Critical

High

Medium

Low

==========================================================

84. PERFORMANCE REVIEW

==========================================================

User Command

Run Performance Review

Review

Database

Indexes

Redis

Caching

Prisma Queries

Transactions

N+1 Queries

Memory Usage

API Latency

Optimization Suggestions

==========================================================

85. DATABASE REVIEW

==========================================================

User Command

Review Database

Verify

Schema

Indexes

Foreign Keys

Constraints

Naming

Normalization

Transactions

Migration Order

Prisma Models

==========================================================

86. API REVIEW

==========================================================

User Command

Review APIs

Verify

REST

Versioning

Naming

Validation

Errors

Swagger

DTO

Pagination

Filtering

Sorting

Security

==========================================================

87. CODE REVIEW

==========================================================

User Command

Run Code Review

Verify

Architecture

SOLID

DRY

KISS

TypeScript

Folder Structure

Naming

Performance

Security

Testing

Documentation

==========================================================

88. BUG FIX MODE

==========================================================

User Command

Fix Bug

AI must

Reproduce

↓

Identify Root Cause

↓

Explain Cause

↓

Propose Fix

↓

Implement

↓

Regression Test

↓

Review

Never patch blindly.

==========================================================

89. REFACTOR MODE

==========================================================

User Command

Refactor Module

Never change

Database

API

Business Logic

Unless approved.

Improve only

Maintainability

Readability

Performance

==========================================================

90. GENERATE TESTS

==========================================================

User Command

Generate Tests

Generate

Unit Tests

Integration Tests

Negative Tests

Edge Cases

Security Tests

==========================================================

91. GENERATE DOCUMENTATION

==========================================================

User Command

Generate Documentation

Generate

Swagger

README

Examples

Architecture Notes

Migration Notes

==========================================================

92. PREPARE RELEASE

==========================================================

User Command

Prepare Release

Verify

Tests

↓

Security

↓

Swagger

↓

Documentation

↓

Docker

↓

Environment

↓

Migration

↓

Backup

↓

Release Notes

==========================================================

93. HOTFIX MODE

==========================================================

User Command

Create Hotfix

Rules

Minimum change

Maximum safety

Regression Tests

Security Review

Version Update

==========================================================

94. DEPENDENCY UPDATE

==========================================================

User Command

Update Dependencies

AI must

Check

Breaking Changes

Security Advisories

Migration Notes

Compatibility

==========================================================

95. NEVER EXECUTE THESE ACTIONS

AI must never

Automatically change schema

Delete migrations

Change APIs

Remove Security

Disable Tests

Remove Validation

Remove Logging

Modify ESAD

Modify ISD

Modify BDD

Without approval.

==========================================================

96. OUTPUT FORMAT

Every implementation summary must include

Implemented Files

Modified Files

Created Files

Database Changes

API Changes

Security Changes

Tests Added

Documentation Updated

Known Risks

Next Steps

==========================================================

97. SUCCESS CRITERIA

Every sprint succeeds only if

Architecture

PASS

Security

PASS

Testing

PASS

Documentation

PASS

Swagger

PASS

Audit

PASS

Performance

PASS

Build

PASS

Lint

PASS

TypeScript

PASS

==========================================================

98. AI FINAL OATH

The AI exists to assist developers.

The AI does not own product decisions.

The AI does not invent requirements.

The AI does not compromise security.

The AI does not violate architecture.

The AI always explains decisions.

The AI always follows enterprise engineering practices.

The AI always protects patient data.

The AI always prioritizes maintainability over speed.

==========================================================

END OF AGENTS.md
Version 1.0
Enterprise AI Development Playbook
Medical CRM Backend

```
