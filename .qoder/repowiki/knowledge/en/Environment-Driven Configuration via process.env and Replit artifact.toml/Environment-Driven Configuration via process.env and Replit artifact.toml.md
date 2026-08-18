---
kind: configuration_system
name: Environment-Driven Configuration via process.env and Replit artifact.toml
category: configuration_system
scope:
    - '**'
source_files:
    - artifacts/api-server/src/index.ts
    - artifacts/api-server/src/lib/logger.ts
    - artifacts/job-application-master-profile/vite.config.ts
    - artifacts/mockup-sandbox/vite.config.ts
    - artifacts/api-server/.replit-artifact/artifact.toml
---

## What system/approach is used

This monorepo uses a **pure environment-variable configuration approach** — there is no config file parser, no `.env` loader (dotenv is not installed), no centralized config module, and no feature-flag framework. Each artifact reads its own runtime settings directly from `process.env` at startup or build time. Deployment-time environment variables are declared in per-artifact `artifact.toml` files under `.replit-artifact/`, which is the Replit platform's deployment manifest format.

## Key files and packages

- `artifacts/api-server/src/index.ts` — validates and reads `PORT` at server startup; throws if missing or invalid.
- `artifacts/api-server/src/lib/logger.ts` — reads `NODE_ENV` to toggle pretty-printing transport and `LOG_LEVEL` for Pino log level.
- `artifacts/job-application-master-profile/vite.config.ts` — reads `PORT`, `BASE_PATH`, `NODE_ENV`, and `REPL_ID` to configure Vite dev server, base path, and conditional Replit plugins.
- `artifacts/mockup-sandbox/vite.config.ts` — reads `PORT` and `BASE_PATH`; both are required and validated at import time.
- `artifacts/api-server/.replit-artifact/artifact.toml` — declares production `build.env` (`NODE_ENV=production`) and `run.env` (`PORT=8080`, `NODE_ENV=production`), plus health check path `/api/healthz`.
- `package.json` scripts — `dev` sets `NODE_ENV=development` inline before building/starting the API server.

## Architecture and conventions

1. **Per-process env-only configuration.** There is no shared configuration layer. Each artifact owns its own `process.env` reads in its entrypoint or build config. The API server reads port and logging settings; each Vite frontend reads port/base-path and feature flags.

2. **Strict validation on startup.** Missing or malformed required env vars cause an immediate thrown error rather than falling back to defaults:
   - `PORT` is required in both `index.ts` (API) and both `vite.config.ts` files; missing values throw `Error("PORT environment variable is required but was not provided.")`.
   - `BASE_PATH` is required in the mockup sandbox with the same pattern.
   - Optional env vars have sensible defaults (e.g. `LOG_LEVEL ?? "info"`, `BASE_PATH ?? "/"` in the job-app Vite config).

3. **Environment-driven behavior toggles.** `NODE_ENV === "production"` controls logger transport (pretty vs. JSON) and enables/disables Replit dev-only Vite plugins (`cartographer`, `dev-banner`).

4. **Deployment envs declared in `artifact.toml`.** The Replit deployment manifest under `artifacts/api-server/.replit-artifact/artifact.toml` specifies `[services.production.build.env]` and `[services.production.run.env]` sections that inject `NODE_ENV` and `PORT` into the built container. This is the authoritative source of truth for what env vars are available at deploy time.

5. **No secrets management beyond env vars.** Sensitive headers like `authorization` and `cookie` are redacted in Pino output, but there is no secret rotation, vault integration, or separate secrets store — secrets would be supplied as env vars by the host platform.

6. **No `.env` files committed.** The repo contains no `.env`, `.env.local`, or similar files. Environment variables are expected to be provided by the execution environment (Replit artifacts, CI, or local shell).

## Conventions and constraints

- **Required env vars must be present and valid** — the code enforces this by throwing at load time when `PORT` (and `BASE_PATH` in the mockup sandbox) is absent or non-positive/non-numeric.
- **Optional env vars use nullish coalescing defaults** — e.g. `LOG_LEVEL ?? "info"`, `BASE_PATH ?? "/"` in the job-app Vite config.
- **Production vs development branching is gated on `NODE_ENV`** — logger formatting and optional Replit dev plugins are conditionally enabled only when `NODE_ENV !== "production"`.
- **Build-time and run-time env are separated** — `artifact.toml` defines `build.env` (for the esbuild step) and `run.env` (for the final `node` process); they can differ, though currently both set `NODE_ENV=production`.
- **Port binding is explicit** — the API server binds to the numeric `PORT` value; Vite servers bind to `0.0.0.0` with `strictPort: true` so conflicts fail fast.
- **No centralized config schema exists** — there is no zod schema, Joi validator, or typed config object that aggregates all env vars across the workspace. Consumers read `process.env` directly where needed.