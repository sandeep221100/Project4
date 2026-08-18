---
kind: build_system
name: pnpm Workspace Monorepo with esbuild/Vite Build Pipelines
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - pnpm-workspace.yaml
    - tsconfig.base.json
    - artifacts/api-server/build.mjs
    - artifacts/api-server/package.json
    - artifacts/job-application-master-profile/package.json
    - artifacts/mockup-sandbox/package.json
    - scripts/package.json
    - scripts/post-merge.sh
    - .replitignore
---

## Build System Overview

CareerCanvas is a **pnpm workspace monorepo** that builds multiple artifacts: an Express API server, a React resume-builder SPA, a component preview sandbox, shared TypeScript libraries, and utility scripts. There is no Makefile, Dockerfile, or CI pipeline in the repository; build orchestration lives entirely in `package.json` scripts and per-artifact tooling.

## Top-level Orchestration

- **Workspace root** (`package.json`) defines:
  - `preinstall`: rejects non-pnpm installers (deletes `package-lock.json` / `yarn.lock`, exits if not using pnpm), enforcing pnpm as the sole package manager.
  - `build`: runs workspace-wide typecheck then invokes each artifact's `build` script via `pnpm -r --if-present run build`.
  - `typecheck`: runs `tsc --build` for `lib/*` packages, then runs per-package `typecheck` for `artifacts/**` and `scripts`.
- **`pnpm-workspace.yaml`** declares packages under `artifacts/*`, `lib/*`, `lib/integrations/*`, and `scripts`. It centralizes dependency versions via a `catalog:` section (e.g. `react 19.1.0`, `vite ^7.3.2`, `zod ^3.25.76`) so every package references them by `catalog:` instead of hardcoding versions. It also enforces supply-chain safety via `minimumReleaseAge: 1440` (packages must be ≥1 day old) with allowlisted exclusions for `@replit/*` and `stripe-replit-sync`. Native addon installs are restricted to `onlyBuiltDependencies` (`@swc/core`, `esbuild`, `msw`, `unrs-resolver`) and platform-specific binaries are stripped via `overrides` (e.g. removing all `esbuild>@esbuild/<platform>` except linux-x64).

## Artifact Builds

### API Server (`artifacts/api-server`)
- Built with a custom **esbuild** script (`build.mjs`): single entry `src/index.ts`, bundles to ESM (`format: "esm"`, outExtension `.mjs`), outputs to `dist/`, emits linked source maps, and uses `esbuild-plugin-pino` to handle Pino transports.
- A long `external:` list prevents bundling native modules and large runtime dependencies (sharp, better-sqlite3, bcrypt, aws-sdk/*, @google-cloud/*, playwright, etc.), keeping the bundle small and relying on the runtime to provide them.
- A JS banner injects `globalThis.require`, `__filename`, `__dirname` so CommonJS-only dependencies (like Express) continue to work inside the ESM bundle.
- Scripts: `dev` runs `build && start`; `start` launches `node --enable-source-maps ./dist/index.mjs`.

### Resume Builder SPA (`artifacts/job-application-master-profile`)
- Built with **Vite** (`vite.config.ts`); scripts expose `dev`, `build`, `serve`, and `typecheck`.
- Uses Replit Vite plugins (`@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`, `@replit/vite-plugin-runtime-error-modal`) and Tailwind v4 via `@tailwindcss/vite`.

### Mockup Sandbox (`artifacts/mockup-sandbox`)
- Also Vite-based with a custom `mockupPreviewPlugin.ts` that auto-discovers components under `src/components/ui` and serves them at `/preview/:ComponentName` for canvas previews.

### Shared Libraries (`lib/*`)
- Pure TypeScript packages consumed via `workspace:*` protocol from other artifacts. Type-checked via `tsc --build` against `tsconfig.base.json`.

### Scripts Package (`scripts`)
- Small Node/TS package providing workspace utilities, executed via `tsx`.

## TypeScript Configuration

- `tsconfig.base.json` sets shared compiler options: `target/lib es2022`, `module: esnext`, `moduleResolution: bundler`, strict mode flags (`noImplicitAny`, `strictNullChecks`, `useUnknownInCatchVariables`, `alwaysStrict`, `skipLibCheck`), and `customConditions: ["workspace"]` to resolve `workspace:*` imports.
- Each artifact has its own `tsconfig.json` extending the base.

## Git Hooks & Post-Merge

- `scripts/post-merge.sh` is a git hook that runs `pnpm install --frozen-lockfile` then `pnpm --filter db push`, ensuring dependencies are reinstalled and the database schema is pushed after merges.

## Deployment Notes

- `.replitignore` excludes `.local` (the pnpm store) from deployed images to speed up publishing, indicating deployment targets Replit's containerized environment rather than a standalone Docker image.
- No CI/CD pipelines, release versioning strategy, or cross-compilation configuration were found in the repository.