---
kind: logging_system
name: Pino-based Structured Logging in the API Server
category: logging_system
scope:
    - '**'
source_files:
    - artifacts/api-server/src/lib/logger.ts
    - artifacts/api-server/src/app.ts
    - artifacts/api-server/package.json
---

## What system/approach is used

The repository uses **Pino** (`pino` v9) as the structured logging framework for the Node.js/Express API server (`artifacts/api-server`). HTTP request/response logging is handled by `pino-http`, which integrates with the shared Pino instance. In development, logs are pretty-printed via the `pino-pretty` transport; in production they are emitted as raw JSON lines suitable for log aggregation systems.

## Key files and packages

- `artifacts/api-server/src/lib/logger.ts` — singleton logger factory that exports a configured `pino` instance.
- `artifacts/api-server/src/app.ts` — mounts `pinoHttp` middleware on the Express app, wiring it to the shared logger and defining custom serializers.
- `artifacts/api-server/package.json` — declares runtime dependencies `pino` and `pino-http`; `pino-pretty` and `thread-stream` are devDependencies.

## Architecture and conventions

1. **Single logger instance**: All application code imports the preconfigured logger from `src/lib/logger.ts`. There is no per-module logger creation — the module is a singleton.
2. **Environment-driven level**: The log level is read from `process.env.LOG_LEVEL`, defaulting to `"info"`. Production detection uses `process.env.NODE_ENV === "production"`.
3. **Production vs. development output**:
   - Development: a `pino-pretty` transport is attached, colorized for terminal readability.
   - Production: no transport is specified, so Pino writes JSON lines to stdout (the standard container-friendly sink).
4. **Sensitive data redaction**: Pino's built-in `redact` option removes `req.headers.authorization`, `req.headers.cookie`, and `res.headers['set-cookie']` from all log records automatically.
5. **HTTP request correlation**: `pinoHttp` is mounted before routes. Its default serializers capture only a minimal set of fields — `req.id`, `method`, URL path (query stripped), and `statusCode` — keeping access logs lean and structured.
6. **Usage pattern in routes**: Route handlers receive the Express `req`/`res` objects; request-level logs are produced automatically by `pinoHttp`. Business-level logs would call methods on the imported `logger` (e.g., `logger.info(...)`), following Pino's standard API.

## Conventions and constraints

- **Log level source of truth**: `LOG_LEVEL` environment variable controls verbosity; if unset, the default is `info`. This is enforced at logger construction time.
- **No secrets in logs**: Authorization headers, cookies, and Set-Cookie response headers are redacted at the Pino configuration layer, not per-call — this is an invariant applied to every log record.
- **Pretty printing is development-only**: The `pino-pretty` transport is gated behind `NODE_ENV !== "production"`; production logs must remain machine-parseable JSON.
- **Structured fields over text messages**: HTTP logs are structured objects (id, method, url, statusCode) rather than free-form strings, enabling queryability in log aggregators.
- **Frontend / other artifacts do not use this logger**: The React SPA (`job-application-master-profile`) and the mockup sandbox do not include Pino or any server-side logging library; logging is scoped to the API server artifact.