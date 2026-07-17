# Medical CRM Backend

Sprint 2 backend foundation for the Medical CRM / Hospital Management System.

## Scope

This backend contains the approved Sprint 0 foundation, Sprint 1 IAM foundation, and Sprint 2 organization/doctor foundation:

- Express and TypeScript
- Environment validation
- Prisma configuration
- Redis and BullMQ configuration
- Pino logging
- Security middleware
- Request and correlation IDs
- Central error handling
- Health and readiness APIs
- Swagger documentation
- Jest and Supertest
- Docker and Docker Compose
- JWT access tokens
- Rotating refresh tokens
- Password hashing with bcrypt
- Hospital-scoped RBAC
- User, hospital, role, permission, membership, and session persistence
- Database-backed authentication, session, tenant, permission, and audit middleware
- Common masters and taxes
- Departments and specializations
- Staff profiles
- Doctor profiles, degrees, specializations, availability, and leave

Patients, appointments, billing, pharmacy, laboratory, IPD, dashboard, reports, notifications, file management, prescriptions, and medical records are not implemented in Sprint 2.

## Setup

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Install dependencies:

```bash
npm install
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Apply migrations:

```bash
npm run prisma:migrate
```

5. Seed IAM records:

```bash
npm run prisma:seed
```

Development seed creates:

- Hospital: `HOSP1`
- User: `admin`
- Password: `AdminPass123`

Production seed does not create demo credentials.

6. Run locally:

```bash
npm run dev
```

## API

- Health: `GET /hms/api/health`
- Readiness: `GET /hms/api/ready`
- Swagger: `GET /hms/api/docs`
- Login: `POST /hms/api/auth/login`
- Profile: `GET /hms/api/auth/me`
- Refresh token: `POST /hms/api/auth/refresh`
- Logout: `POST /hms/api/auth/logout`
- Change password: `POST /hms/api/auth/change-password`
- Forgot password request: `POST /hms/api/auth/forgot-password`
- Privileged password reset: `POST /hms/api/auth/reset-password`
- Users: `GET|POST /hms/api/users`
- User detail: `GET|PATCH|DELETE /hms/api/users/:id`
- User activation: `PATCH /hms/api/users/:id/activate`
- User deactivation: `PATCH /hms/api/users/:id/deactivate`
- User hospital roles: `PUT /hms/api/users/:id/hospital-roles`
- User hospitals: `GET /hms/api/user-hospitals/:username/hospitals`
- Hospitals: `GET /hms/api/hospitals`
- Hospital create: `POST /hms/api/hospital`
- Hospital detail/update: `GET|PATCH /hms/api/hospitals/:id`
- Hospital deactivation: `PATCH /hms/api/hospitals/:id/deactivate`
- Roles: `GET /hms/api/roles`
- Permissions: `GET /hms/api/permissions`
- Masters: `GET|POST /hms/api/commons/fetch-by-types/:type`
- Master update: `PATCH /hms/api/commons/:id`
- Active taxes: `GET /hms/api/tax/active`
- Tax create/update: `POST /hms/api/tax`, `PATCH /hms/api/tax/:id`
- Departments: `POST /hms/api/department/search`, `GET /hms/api/department/:id`, `POST /hms/api/department`, `PUT /hms/api/department/:id`, `DELETE /hms/api/department/:id`
- Departments by hospital: `GET /hms/api/department/by-hospital/:hospitalId`
- Specializations: `POST /hms/api/specialization/search`, `POST /hms/api/specialization/register`, `PUT /hms/api/specialization/:id`
- Staff profiles: `GET|POST /hms/api/staff`, `PATCH /hms/api/staff/:id`
- Doctors: `POST /hms/api/doctor/search`, `GET /hms/api/doctor/:id`, `POST /hms/api/doctor/register`, `PUT /hms/api/doctor/update/:id`, `DELETE /hms/api/doctor/:id`
- Doctor stats: `GET /hms/api/doctor/stats/:hospitalId`

## Docker

```bash
docker compose up --build
```

## Development Commands

- `npm run dev` - start the TypeScript development server with watch mode.
- `npm run build` - compile TypeScript into `dist`.
- `npm run typecheck` - run TypeScript checks without emitting build output.
- `npm run lint` - run ESLint across the backend.
- `npm run test` - run the Jest test suite.
- `npm run verify` - run typecheck, lint, tests, and build in order.
- `npm run prisma:generate` - generate Prisma Client.
- `npm run prisma:migrate` - create/apply development migrations.
- `npm run prisma:deploy` - apply existing migrations in deployment environments.
- `npm run prisma:seed` - seed approved development/reference data.
- `npm run prisma:studio` - open Prisma Studio for local database inspection.

## Quality Gates

```bash
npm run build
npm run lint
npm run format:check
npm test
```
