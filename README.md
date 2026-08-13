# Hospital Management System

A React and TypeScript frontend integrated with the enterprise Medical CRM backend under `backend/`.

## Current Supported Modules

- Authentication and hospital tenant context
- Patients
- Doctors
- Departments
- Appointments
- Medical Records

Medical Records synchronization is complete for list, search, detail, create, update, lock, and amendment workflows.

## Production Candidate Scope

Unsupported modules are intentionally hidden from primary navigation until their backend implementations are approved and integrated:

- Medicines / Pharmacy
- ICU
- Non-ICU
- Medical Tests / Lab
- Billing
- Bill Entry
- Create Bill

The Dashboard currently retains static display metrics. Dashboard API integration is not part of the current cleanup phase.

## Prerequisites

- Node.js 22 or higher for the backend
- npm 10 or higher
- PostgreSQL database configured for the backend

## Frontend Environment

Create or update `.env.development`:

```env
VITE_API_URL=http://localhost:4000/hms/api
```

## Installation

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
```

## Running Locally

Start the backend from `backend/`:

```bash
npm run dev
```

Start the frontend from the repository root:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Authentication

The application authenticates against the backend endpoint:

```text
POST /hms/api/auth/login
```

Use credentials assigned through the backend IAM system or development seed process. Credentials are not documented in the UI and should not be committed to the repository.

## Validation

Run the full frontend quality gate:

```bash
npm run verify
```

Build the frontend:

```bash
npm run build
```

Run frontend lint:

```bash
npm run lint
```

Run frontend typecheck:

```bash
npm run typecheck
```

Run frontend tests:

```bash
npm test
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Run backend verification from `backend/`:

```bash
npm run verify
```

## Release Candidate Documentation

- `DEPLOYMENT.md` - production deployment prerequisites and commands.
- `RELEASE_NOTES_RC1.md` - RC1 scope, validation notes, and supported modules.
- `KNOWN_LIMITATIONS.md` - accepted RC1 limitations and future work.
- `CHANGELOG.md` - release history.

## Project Structure

```text
src/
  app/
  config/
  components/
    Auth/
    Layout/
    Dashboard/
    Patients/
    Doctors/
    Departments/
    Appointments/
    MedicalRecords/
  context/
  hooks/
  layouts/
  lib/
  providers/
  services/
  test/
  types/
  utils/
tests/
  e2e/
backend/
  src/
  prisma/
  tests/
  docs/
```

## Notes

- Do not expose development credentials in UI copy or documentation.
- Do not enable unsupported modules in navigation until backend support exists.
- Do not change approved backend API contracts or Prisma schema without approval.

## Billing Frontend Sprint 0 Foundation

Sprint 0 adds reusable engineering infrastructure only. It does not add Billing business screens, Billing workflows, Billing routes, or Billing API functions.

Foundation coverage includes:

- Configuration, EditorConfig, Prettier, Husky, and lint-staged
- TypeScript path aliases
- Theme, auth, permission, query, toast, and error-boundary providers
- Axios API client foundation with token injection, refresh handling, timeout, and error mapping
- TanStack Query defaults, retry rules, query keys, and invalidation helpers
- Shared UI primitives and form helpers
- Utility/config/logger foundations
- Vitest, React Testing Library, and Playwright configuration

Sprint 0 decisions are documented in `docs/BILLING_FRONTEND_SPRINT_0_DECISIONS.md`.
