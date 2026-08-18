---
kind: error_handling
name: 'Error Handling: Custom API Errors, React Error Boundary, and Startup Validation'
category: error_handling
scope:
    - '**'
source_files:
    - lib/api-client-react/src/custom-fetch.ts
    - artifacts/job-application-master-profile/src/components/error-boundary.tsx
    - artifacts/api-server/src/index.ts
    - artifacts/api-server/src/app.ts
    - artifacts/job-application-master-profile/src/resumeParser.ts
    - lib/db/drizzle.config.ts
    - lib/db/src/index.ts
---

## Overview

The CareerCanvas monorepo uses a layered error-handling strategy that differs between the Node/Express API server, the React SPA, and the shared `api-client-react` library.

### API Server (artifacts/api-server)

- **Startup validation**: `src/index.ts` throws `new Error(...)` for missing or invalid `PORT` environment variables; on listen errors it logs via Pino (`logger.error({ err }, ...)`) and calls `process.exit(1)`. There is no global Express error-handling middleware — `app.ts` mounts routes without an `app.use((err, req, res, next) => ...)` handler, so unhandled route errors will propagate as uncaught exceptions.
- **Logging**: All structured logging goes through the Pino logger in `lib/logger.ts`; request/response metadata is attached via `pino-http` serializers.

### Shared HTTP client (lib/api-client-react)

This is the most complete error system in the repo and defines the canonical error types used by generated API consumers:

- `ApiError<T>` — thrown when `response.ok` is false. Carries `status`, `statusText`, `headers`, `response`, `method`, `url`, and parsed `data` (from JSON fields like `title`, `detail`, `message`, `error_description`).
- `ResponseParseError` — thrown when parsing a response body as JSON fails; additionally exposes `rawBody` and `cause`.
- `TypeError` — thrown for misuse of `customFetch` (e.g. GET/HEAD with a body, blob responses in runtimes without `blob()`).
- Error messages are built by `buildErrorMessage()`, which prefers RFC 7807-style `title`/`detail` fields, then falls back to `message`/`error_description`/`error`, then plain text.
- The client wraps all network calls in `customFetch()`, centralizing auth token injection, content-type sniffing, BOM stripping, and error throwing.

### React SPA (artifacts/job-application-master-profile)

- **Component-level boundaries**: `src/components/error-boundary.tsx` exports an `ErrorBoundary` class component that catches render-phase errors via `getDerivedStateFromError`, logs them with `console.error` plus `componentStack`, renders a user-facing fallback (`Something went wrong` + `Try again` button), and supports a `resetKey` prop to clear state on navigation changes. In dev mode the raw error message is shown inline.
- **Business logic errors**: `resumeParser.ts` throws plain `Error` for unsupported file formats. Other modules throw plain `Error` / `TypeError` for configuration or input problems.
- No global `window.onerror` / `unhandledrejection` handlers were found.

### Build / Config scripts

- `vite.config.ts` files in both the SPA and mockup-sandbox validate `PORT` at build time and `throw new Error(...)` if invalid.
- `lib/db/drizzle.config.ts` and `lib/db/src/index.ts` throw `Error` when `DATABASE_URL` is not provisioned, failing fast before any database operation.

## Conventions Observed

| Area | Convention | Evidence |
|---|---|---|
| Network errors | Use typed `ApiError` / `ResponseParseError` from `api-client-react`; never swallow `response.ok === false` silently | `customFetch.ts` lines 365–367 |
| Client misconfiguration | Throw `TypeError` for invalid usage of public APIs | `customFetch.ts` lines 316, 335 |
| Environment setup | Fail-fast `throw new Error(...)` for missing env vars at process startup | `api-server/src/index.ts`, `lib/db/*`, vite configs |
| React UI errors | Wrap subtrees with `ErrorBoundary`; do not rely on global catch-all | `error-boundary.tsx` |
| Logging | Structured Pino logging for server-side errors; `console.error` only for client-side boundary catches | `app.ts` pino-http, `error-boundary.tsx` |
| Route-level errors | No centralized Express error middleware was found; route code must handle its own errors or let them bubble | `app.ts` has no error handler |

## Key Files

- `lib/api-client-react/src/custom-fetch.ts` — `ApiError`, `ResponseParseError`, `customFetch`, error message builder
- `artifacts/job-application-master-profile/src/components/error-boundary.tsx` — React error boundary with fallback UI
- `artifacts/api-server/src/index.ts` — startup env validation and listen-error handling
- `artifacts/api-server/src/app.ts` — Express app assembly (no global error middleware)
- `artifacts/job-application-master-profile/src/resumeParser.ts` — example business-layer `throw new Error(...)`
- `lib/db/drizzle.config.ts`, `lib/db/src/index.ts` — DB provisioning failure via `throw new Error(...)`
- `artifacts/mockup-sandbox/vite.config.ts`, `artifacts/job-application-master-profile/vite.config.ts` — build-time env validation