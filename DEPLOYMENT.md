# Deployment Guide

## Scope

This guide covers the RC1 deployment prerequisites for the Hospital Management System frontend and the Medical CRM backend.

## Runtime Requirements

- Node.js 22 or higher
- npm 10 or higher
- PostgreSQL for backend persistence
- Redis for backend cache and background infrastructure
- HTTPS termination at the hosting layer

## Frontend Environment

Set the frontend API base URL with:

```env
VITE_API_URL=https://your-backend-domain.example/hms/api
```

The value must point to the deployed backend API prefix. Do not embed credentials or tokens in frontend environment files.

## Backend Environment

Create `backend/.env` from `backend/.env.example` and replace every placeholder secret before deployment.

Required categories:

- Server: `NODE_ENV`, `PORT`, `API_PREFIX`
- Database: `DATABASE_URL`
- Redis: `REDIS_URL`
- Authentication: `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, token TTL settings
- Security: `CORS_ORIGINS`, rate limit settings, `INTERNAL_ACCESS_TOKEN`
- Logging: `LOG_LEVEL`

Production secrets must come from the deployment platform secret manager. Do not commit `.env` files.

## Backend Deployment

From `backend/`:

```bash
npm install
npm run prisma:generate
npm run prisma:deploy
npm run build
npm run start
```

Run `npm run prisma:seed` only for approved development or controlled bootstrap environments. Production demo credentials must not be created.

## Frontend Deployment

From the repository root:

```bash
npm install
npm run build
```

Deploy the generated `dist/` directory to the selected static hosting platform.

## Health Checks

Validate after deployment:

- `GET /hms/api/health`
- `GET /hms/api/ready`
- `GET /hms/api/docs`
- Frontend loads over HTTPS
- Login works with IAM-created credentials
- Selected hospital context is attached to protected API calls

## Production Checklist

- Environment variables configured without placeholder secrets
- Database migrations applied
- Redis reachable
- CORS restricted to approved frontend origins
- HTTPS enabled
- Swagger access reviewed for the target environment
- Logs and error monitoring connected
- Backup and restore process verified
- Supported modules smoke-tested

