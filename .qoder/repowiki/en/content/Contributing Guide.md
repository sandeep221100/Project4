# Contributing Guide

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [pnpm-workspace.yaml](file://pnpm-workspace.yaml)
- [replit.md](file://replit.md)
- [tsconfig.base.json](file://tsconfig.base.json)
- [artifacts/api-server/package.json](file://artifacts/api-server/package.json)
- [artifacts/job-application-master-profile/package.json](file://artifacts/job-application-master-profile/package.json)
- [lib/db/package.json](file://lib/db/package.json)
- [lib/api-spec/package.json](file://lib/api-spec/package.json)
- [scripts/package.json](file://scripts/package.json)
- [artifacts/api-server/.replit-artifact/artifact.toml](file://artifacts/api-server/.replit-artifact/artifact.toml)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion
10. Appendices

## Introduction
This guide explains how to contribute effectively to the project. It covers development workflow, branch and commit conventions, pull request process, code style, TypeScript best practices, testing expectations, monorepo contribution flow with pnpm, shared library updates, adding features and fixing bugs, documentation updates, environment setup, debugging, quality assurance, code review expectations, and community guidelines.

## Project Structure
The repository is a pnpm monorepo with multiple packages:
- Frontend app: artifacts/job-application-master-profile (React + Vite)
- API server: artifacts/api-server (Express 5, Node)
- Shared libraries: lib/* (db, api-zod, api-client-react, api-spec)
- Scripts: scripts/*

Key workspace configuration and commands are defined at the root and within each package.

```mermaid
graph TB
A["Root Workspace<br/>package.json"] --> B["Frontend App<br/>artifacts/job-application-master-profile"]
A --> C["API Server<br/>artifacts/api-server"]
A --> D["Shared Libraries<br/>lib/*"]
A --> E["Scripts<br/>scripts/*"]
D --> F["@workspace/db"]
D --> G["@workspace/api-zod"]
D --> H["@workspace/api-client-react"]
D --> I["@workspace/api-spec"]
B --> H
C --> F
C --> G
```

**Diagram sources**
- [package.json:5-10](file://package.json#L5-L10)
- [pnpm-workspace.yaml:37-41](file://pnpm-workspace.yaml#L37-L41)
- [artifacts/job-application-master-profile/package.json:1-11](file://artifacts/job-application-master-profile/package.json#L1-L11)
- [artifacts/api-server/package.json:1-11](file://artifacts/api-server/package.json#L1-L11)
- [lib/db/package.json:1-13](file://lib/db/package.json#L1-L13)
- [lib/api-zod/tsconfig.json:1-11](file://lib/api-zod/tsconfig.json#L1-L11)
- [lib/api-client-react/tsconfig.json:1-12](file://lib/api-client-react/tsconfig.json#L1-L12)
- [lib/api-spec/package.json:1-12](file://lib/api-spec/package.json#L1-L12)

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [pnpm-workspace.yaml:37-41](file://pnpm-workspace.yaml#L37-L41)
- [replit.md:5-12](file://replit.md#L5-L12)

## Core Components
- Frontend app (Vite/React): dev/build/serve/typecheck scripts; references shared client library.
- API server (Express): dev/build/start/typecheck; depends on db and api-zod.
- Database library: Drizzle ORM with push scripts for schema changes.
- API spec/codegen: Orval-based code generation from OpenAPI spec.
- Scripts: utility tasks via tsx.

Development commands are available at the workspace root and per-package.

**Section sources**
- [artifacts/job-application-master-profile/package.json:6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)
- [artifacts/api-server/package.json:6-11](file://artifacts/api-server/package.json#L6-L11)
- [lib/db/package.json:10-13](file://lib/db/package.json#L10-L13)
- [lib/api-spec/package.json:5-7](file://lib/api-spec/package.json#L5-L7)
- [scripts/package.json:6-9](file://scripts/package.json#L6-L9)

## Architecture Overview
High-level runtime architecture shows how the frontend and backend interact through generated clients and shared schemas.

```mermaid
graph TB
subgraph "Frontend"
FE["job-application-master-profile"]
end
subgraph "Backend"
BE["api-server"]
DBLib["@workspace/db"]
ZodLib["@workspace/api-zod"]
end
subgraph "Codegen"
Spec["@workspace/api-spec"]
end
FE --> |"Generated client"| BE
BE --> DBLib
BE --> ZodLib
Spec --> |"OpenAPI -> hooks & zod"| FE
Spec --> |"OpenAPI -> zod types"| BE
```

**Diagram sources**
- [artifacts/job-application-master-profile/package.json:52-52](file://artifacts/job-application-master-profile/package.json#L52-L52)
- [artifacts/api-server/package.json:13-14](file://artifacts/api-server/package.json#L13-L14)
- [lib/api-spec/package.json:5-7](file://lib/api-spec/package.json#L5-L7)

## Detailed Component Analysis

### Monorepo Contribution Workflow
- Use pnpm workspaces for dependency management and scripts.
- Run type checks and builds across packages using root scripts or filtered commands.
- Keep dependencies aligned via catalog and overrides in workspace config.

```mermaid
flowchart TD
Start(["Start"]) --> Install["Install deps with pnpm"]
Install --> TypeCheck["Run typecheck across workspace"]
TypeCheck --> BuildAll["Build all packages"]
BuildAll --> DevLoop{"Need to run locally?"}
DevLoop --> |Yes| RunDev["Run dev servers per package"]
DevLoop --> |No| End(["Done"])
RunDev --> Test["Run tests (if present)"]
Test --> PR["Create Pull Request"]
PR --> End
```

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [pnpm-workspace.yaml:43-69](file://pnpm-workspace.yaml#L43-L69)
- [replit.md:5-12](file://replit.md#L5-L12)

### Branch Management and Commit Conventions
- Create feature branches from main for new features or fixes.
- Use descriptive branch names (e.g., feat/add-resume-import, fix/api-health).
- Follow conventional commits (e.g., feat:, fix:, docs:, chore:) to summarize changes.
- Keep commits small and focused; reference issues where applicable.

[No sources needed since this section provides general guidance]

### Pull Request Process
- Ensure typecheck and build pass before opening a PR.
- Include a clear description of changes and rationale.
- Link related issues and update docs if user-facing behavior changes.
- Request reviews from maintainers familiar with affected areas.

[No sources needed since this section provides general guidance]

### Code Style Guidelines
- Prettier is configured as a dev dependency at the workspace root.
- Enforce consistent formatting via your editor integration or pre-commit hooks.
- Prefer readable, idiomatic TypeScript over cleverness.

**Section sources**
- [package.json:15-18](file://package.json#L15-L18)

### TypeScript Best Practices
- Base compiler options enforce strict null checks, no implicit any/this, no implicit returns, and ES2022 target.
- Projects extend the base tsconfig and set module resolution to bundler.
- Use composite projects for libraries to enable incremental builds and declaration emission.

```mermaid
classDiagram
class TSConfigBase {
+strictNullChecks
+noImplicitAny
+noImplicitReturns
+moduleResolution "bundler"
+target "es2022"
}
class JobAppTSConfig {
+extends "base"
+jsx preserve
+paths "@/*"
}
class ApiServerTSConfig {
+extends "base"
+type module
}
TSConfigBase <|-- JobAppTSConfig
TSConfigBase <|-- ApiServerTSConfig
```

**Diagram sources**
- [tsconfig.base.json:1-26](file://tsconfig.base.json#L1-L26)
- [artifacts/job-application-master-profile/tsconfig.json:1-22](file://artifacts/job-application-master-profile/tsconfig.json#L1-L22)
- [artifacts/api-server/tsconfig.json:1-20](file://artifacts/api-server/tsconfig.json#L1-L20)

**Section sources**
- [tsconfig.base.json:1-26](file://tsconfig.base.json#L1-L26)
- [artifacts/job-application-master-profile/tsconfig.json:1-22](file://artifacts/job-application-master-profile/tsconfig.json#L1-L22)
- [artifacts/api-server/tsconfig.json:1-20](file://artifacts/api-server/tsconfig.json#L1-L20)

### Testing Requirements
- No test runner is explicitly configured in the provided files. If you add tests, prefer a framework compatible with Vite and TypeScript and integrate it into the package’s scripts.
- Add unit tests for new logic and regression tests for bug fixes.
- Ensure tests run under CI by wiring them into the package scripts.

[No sources needed since this section provides general guidance]

### Monorepo Package Management with pnpm
- Use pnpm workspaces; install and run commands scoped to packages when needed.
- Centralize versions via catalog and apply targeted overrides to reduce bundle size and avoid vulnerabilities.
- Respect minimum release age policy to mitigate supply-chain risks.

```mermaid
flowchart TD
A["Update dependency"] --> B{"Is it in catalog?"}
B --> |Yes| C["Update version in catalog"]
B --> |No| D["Add to package.json with workspace:* or pinned version"]
C --> E["Run pnpm install"]
D --> E
E --> F{"Override needed?"}
F --> |Yes| G["Add override in workspace config"]
F --> |No| H["Proceed"]
G --> H
```

**Section sources**
- [pnpm-workspace.yaml:28-35](file://pnpm-workspace.yaml#L28-L35)
- [pnpm-workspace.yaml:43-69](file://pnpm-workspace.yaml#L43-L69)
- [pnpm-workspace.yaml:77-160](file://pnpm-workspace.yaml#L77-L160)

### Shared Library Updates
- Update shared libraries in lib/* and ensure consumers rebuild/typecheck.
- For API-related changes, regenerate client code and Zod schemas from the OpenAPI spec.
- Validate that dependent packages still compile and pass typechecks.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Spec as "@workspace/api-spec"
participant Client as "@workspace/api-client-react"
participant App as "job-application-master-profile"
participant Server as "api-server"
Dev->>Spec : "codegen"
Spec-->>Client : "Generate React client"
Spec-->>Server : "Generate Zod schemas/types"
Dev->>App : "Rebuild and typecheck"
Dev->>Server : "Rebuild and typecheck"
```

**Diagram sources**
- [lib/api-spec/package.json:5-7](file://lib/api-spec/package.json#L5-L7)
- [artifacts/job-application-master-profile/package.json:52-52](file://artifacts/job-application-master-profile/package.json#L52-L52)
- [artifacts/api-server/package.json:13-14](file://artifacts/api-server/package.json#L13-L14)

**Section sources**
- [lib/api-spec/package.json:5-7](file://lib/api-spec/package.json#L5-L7)

### Adding New Features
- Create a feature branch and implement changes in the relevant package.
- Update types and schemas consistently across frontend and backend.
- Add or update documentation reflecting new capabilities.
- Run full typecheck and build before submitting a PR.

[No sources needed since this section provides general guidance]

### Fixing Bugs
- Reproduce the issue locally and write a failing test if possible.
- Apply minimal, focused fix and verify typecheck/build pass.
- Update relevant docs and changelogs if user-facing.

[No sources needed since this section provides general guidance]

### Updating Documentation
- Keep replit.md and READMEs up to date with environment variables, commands, and architecture notes.
- Reflect changes in package scripts or workspace configuration when they affect workflows.

**Section sources**
- [replit.md:5-12](file://replit.md#L5-L12)

### Development Environment Setup
- Required tools: Node.js 24, pnpm.
- Set DATABASE_URL for local database operations.
- Use workspace commands to run services and typechecks.

```mermaid
flowchart TD
S["Setup"] --> T["Install Node 24 and pnpm"]
T --> Env["Set DATABASE_URL"]
Env --> Deps["pnpm install"]
Deps --> TypeCheck["pnpm run typecheck"]
TypeCheck --> RunDev["Run dev servers per package"]
```

**Section sources**
- [replit.md:5-12](file://replit.md#L5-L12)

### Debugging Workflows
- API server supports source maps in start script for better debugging.
- Use package-specific dev scripts to run with hot reload and diagnostics.
- Inspect logs and health endpoints during development.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Server as "api-server"
Dev->>Server : "pnpm --filter @workspace/api-server run dev"
Server-->>Dev : "Build + start with source maps"
Dev->>Server : "GET /api/healthz"
Server-->>Dev : "Health status"
```

**Diagram sources**
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)
- [artifacts/api-server/.replit-artifact/artifact.toml:31-32](file://artifacts/api-server/.replit-artifact/artifact.toml#L31-L32)

**Section sources**
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)
- [artifacts/api-server/.replit-artifact/artifact.toml:7-14](file://artifacts/api-server/.replit-artifact/artifact.toml#L7-L14)

### Quality Assurance Processes
- Enforce type safety with workspace-wide typecheck.
- Use Prettier for consistent formatting.
- Leverage pnpm catalog and overrides to keep dependencies secure and optimized.
- Regenerate API client and schemas after spec changes to prevent drift.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [package.json:15-18](file://package.json#L15-L18)
- [pnpm-workspace.yaml:43-69](file://pnpm-workspace.yaml#L43-L69)
- [pnpm-workspace.yaml:77-160](file://pnpm-workspace.yaml#L77-L160)
- [lib/api-spec/package.json:5-7](file://lib/api-spec/package.json#L5-L7)

### Code Review Expectations
- Changes should be small, focused, and well-described.
- Ensure typecheck and build pass; include tests for non-trivial logic.
- Verify cross-package impacts (frontend, backend, shared libs).
- Confirm documentation updates align with code changes.

[No sources needed since this section provides general guidance]

### Community Guidelines
- Be respectful and collaborative in discussions and reviews.
- Follow established conventions for branches, commits, and PRs.
- Report issues clearly with steps to reproduce and expected behavior.

[No sources needed since this section provides general guidance]

## Dependency Analysis
Workspace-level dependency controls ensure consistency and security.

```mermaid
graph LR
Root["Workspace Config<br/>pnpm-workspace.yaml"] --> Catalog["Catalog Versions"]
Root --> Overrides["Overrides"]
Root --> Security["Minimum Release Age"]
Packages["Packages"] --> |Use catalog| Root
Packages --> |Apply overrides| Root
```

**Diagram sources**
- [pnpm-workspace.yaml:28-35](file://pnpm-workspace.yaml#L28-L35)
- [pnpm-workspace.yaml:43-69](file://pnpm-workspace.yaml#L43-L69)
- [pnpm-workspace.yaml:77-160](file://pnpm-workspace.yaml#L77-L160)

**Section sources**
- [pnpm-workspace.yaml:28-35](file://pnpm-workspace.yaml#L28-L35)
- [pnpm-workspace.yaml:43-69](file://pnpm-workspace.yaml#L43-L69)
- [pnpm-workspace.yaml:77-160](file://pnpm-workspace.yaml#L77-L160)

## Performance Considerations
- Use pnpm catalog to deduplicate and pin versions across packages.
- Apply platform-specific overrides to exclude unnecessary binaries and reduce install size.
- Enable incremental builds and type checking to speed up developer feedback loops.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- If installation fails due to non-pnpm usage, switch to pnpm as enforced by workspace scripts.
- For API server issues, use the dev script to rebuild and start with source maps; check health endpoint.
- When updating DB schema, use the provided push commands in the db package.

**Section sources**
- [package.json:5-7](file://package.json#L5-L7)
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)
- [lib/db/package.json:10-13](file://lib/db/package.json#L10-L13)

## Conclusion
Follow the monorepo workflows, TypeScript standards, and pnpm practices outlined here to contribute efficiently. Keep changes focused, validate with typecheck and build, and update documentation and codegen artifacts as needed. Engage constructively in code reviews and adhere to community guidelines.

## Appendices

### Quick Commands Reference
- Install dependencies: pnpm install
- Full typecheck: pnpm run typecheck
- Build all: pnpm run build
- Run API server dev: pnpm --filter @workspace/api-server run dev
- Generate API client/schemas: pnpm --filter @workspace/api-spec run codegen
- Push DB schema: pnpm --filter @workspace/db run push

**Section sources**
- [replit.md:5-12](file://replit.md#L5-L12)
- [package.json:5-10](file://package.json#L5-L10)
- [lib/api-spec/package.json:5-7](file://lib/api-spec/package.json#L5-L7)
- [lib/db/package.json:10-13](file://lib/db/package.json#L10-L13)