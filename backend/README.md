# Medical CRM Backend

Sprint 0 backend foundation for the Medical CRM / Hospital Management System.

## Scope

This backend currently contains foundation infrastructure only:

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

No business modules are implemented in Sprint 0.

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

4. Run locally:

```bash
npm run dev
```

## API

- Health: `GET /hms/api/health`
- Readiness: `GET /hms/api/ready`
- Swagger: `GET /hms/api/docs`

## Docker

```bash
docker compose up --build
```

## Quality Gates

```bash
npm run build
npm run lint
npm test
```
