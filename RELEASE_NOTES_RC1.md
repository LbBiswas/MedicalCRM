# Release Notes RC1

## Release Candidate

RC1 validates the supported Hospital Management System modules after backend Sprints 0 through 3B and frontend synchronization Phases 2A through 2C-3B.

## Supported Modules

- Authentication and logout
- Hospital tenant selection
- Patients
- Patient details
- Doctors
- Departments
- Appointments
- Medical Records
- Dashboard summary using backend-backed module APIs

## Completed Integration

- Frontend API client uses backend authentication and hospital context.
- Supported production pages consume backend APIs.
- Medical Records list, detail, create, update, lock, and amendment workflows are synchronized.
- Route-level lazy loading and Vite chunk splitting are enabled for production pages.
- Unsupported modules are hidden from primary navigation.

## Validation Commands

Frontend:

```bash
npm install
npm run lint
npm run build
```

Backend:

```bash
cd backend
npm run verify
```

## Release Notes

- No database schema changes are introduced by RC1 documentation.
- No API contract changes are introduced by RC1 documentation.
- No backend source changes are introduced by RC1 documentation.

## RC1 Decision Inputs

RC1 readiness depends on:

- Passing frontend lint and build.
- Passing browser smoke test for supported modules.
- Confirming production environment variables are configured.
- Accepting documented known limitations.

