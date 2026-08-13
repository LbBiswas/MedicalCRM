# Frontend Architecture

## Overview

Sprint 7 establishes the Hospital Management System frontend foundation using React, TypeScript, Vite, React Router DOM, Material UI, TanStack Query, Axios, React Hook Form, and Zod.

This foundation intentionally contains placeholder shell, routing, providers, shared components, configuration, and utility layers only. Business pages, business forms, business tables, and backend business API integrations are excluded from this phase.

## Folder Structure

- `src/app` contains the active application shell, router composition, provider wiring, and query client.
- `src/assets` is reserved for static assets.
- `src/components/common` contains generic page and card primitives.
- `src/components/feedback` contains loading, error, empty, permission, and confirmation components.
- `src/components/forms`, `src/components/tables`, and `src/components/navigation` are reserved for reusable component families.
- `src/features` contains feature namespace placeholders for dashboard, patients, billing, payments, allocations, receipts, refunds, and ledger.
- `src/layouts` contains layout primitives.
- `src/providers` keeps existing provider compatibility exports.
- `src/routes` contains route guards and error routes.
- `src/services` contains the foundation Axios client.
- `src/theme` contains the Material UI theme.
- `src/config`, `src/constants`, `src/contexts`, `src/types`, and `src/utils` contain shared application infrastructure.

## Providers

The active provider stack is defined in `src/app/FoundationProviders.tsx`.

Provider order:

1. Global Error Boundary
2. Material UI Theme Provider
3. CssBaseline
4. TanStack Query Client Provider
5. Auth Provider placeholder
6. Session Provider placeholder
7. BrowserRouter
8. React Query Devtools in development only

## Routing

The foundation router is defined in `src/app/AppRoutes.tsx`.

Approved placeholder routes:

- `/`
- `/dashboard`
- `/billing`
- `/patients`
- `/payments`
- `/allocations`
- `/receipts`
- `/refunds`
- `/ledger`
- `404`

All feature routes render `Coming Soon` only.

## Theme

The Material UI theme is defined in `src/theme/theme.ts`.

The theme includes foundational palette, typography, spacing, shape, and component override placeholders. No product branding or business-specific styling is introduced in this phase.

## Services

The foundation Axios client is defined in `src/services/httpClient.ts`.

The client centralizes:

- Base URL
- Timeout
- JSON headers
- Request interceptor placeholder
- 401, 403, and 500-class response handling placeholders

No business API methods are implemented.

## Coding Conventions

- Use TypeScript strict mode.
- Prefer absolute imports with configured path aliases.
- Keep business modules isolated under `src/features`.
- Keep reusable visual primitives under `src/components`.
- Keep API clients under `src/services`.
- Do not add business behavior to common components.
- Do not introduce routes, DTOs, or API assumptions before the related governance phase.
