# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/job-application-master-profile` — the deployed app (React + Vite). `src/Landing.tsx` is the home page (the "CareerCanvas" concept from `artifacts/homepage-draft-updated`); `src/App.tsx` shows it first and switches into the questionnaire/resume builder when the user starts.
- `artifacts/homepage-draft-updated` — the original static design draft. Its CSS was ported into `artifacts/job-application-master-profile/src/styles/landing.css` (scoped under `.landing-page`) and its content into `Landing.tsx`; this folder itself is no longer wired into the running app.
- `artifacts/job-application-master-profile/src/styles/theme.css` — shared design tokens/components (borders, shadows, colors, fonts) for the whole app, rewritten to match the CareerCanvas look (thick borders, hard offset-shadow buttons, Space Grotesk/DM Mono/DM Sans).

## Architecture decisions

- The homepage and the questionnaire app live in one Vite app/router rather than as separate artifacts, so styling and navigation stay in sync and there's a single build/deploy target.
- Returning users with saved progress skip the landing page and go straight back into their in-progress profile (`src/App.tsx`, `showLanding` initial state).

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
