# Build Configuration

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [tsconfig.base.json](file://tsconfig.base.json)
- [tsconfig.json](file://tsconfig.json)
- [artifacts/job-application-master-profile/vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [artifacts/job-application-master-profile/package.json](file://artifacts/job-application-master-profile/package.json)
- [artifacts/job-application-master-profile/tsconfig.json](file://artifacts/job-application-master-profile/tsconfig.json)
- [artifacts/mockup-sandbox/vite.config.ts](file://artifacts/mockup-sandbox/vite.config.ts)
- [artifacts/mockup-sandbox/package.json](file://artifacts/mockup-sandbox/package.json)
- [artifacts/mockup-sandbox/tsconfig.json](file://artifacts/mockup-sandbox/tsconfig.json)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts)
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
This document explains the build system configuration for the project’s Vite-based applications using TypeScript. It covers development server setup, build optimization, plugin usage, asset processing, TypeScript compiler options and path mappings, environment variables, proxy considerations, and production build optimizations. It also provides guidance on customizing the build process for different deployment targets across two artifacts: job-application-master-profile and mockup-sandbox.

## Project Structure
The repository uses a monorepo layout with shared base TypeScript configuration and multiple frontend artifacts that each define their own Vite and TypeScript settings. The root orchestrates type checking and builds across packages.

```mermaid
graph TB
A["Root package.json<br/>scripts: build, typecheck"] --> B["job-application-master-profile<br/>vite.config.ts + package.json + tsconfig.json"]
A --> C["mockup-sandbox<br/>vite.config.ts + package.json + tsconfig.json"]
D["Shared tsconfig.base.json"] --> B
D --> C
```

**Diagram sources**
- [package.json:5-10](file://package.json#L5-L10)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [artifacts/job-application-master-profile/vite.config.ts:19-70](file://artifacts/job-application-master-profile/vite.config.ts#L19-L70)
- [artifacts/mockup-sandbox/vite.config.ts:30-71](file://artifacts/mockup-sandbox/vite.config.ts#L30-L71)

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)

## Core Components
- Vite configurations per artifact define plugins, aliases, server/preview ports, output directories, and base paths.
- TypeScript is configured via a shared base config extended by each artifact, ensuring consistent compiler behavior and strictness.
- Root scripts coordinate type checking and building across workspaces.

Key responsibilities:
- Development server: port binding, host exposure, strict file system access, allowed hosts.
- Build pipeline: output directory, emptying previous outputs, plugin-driven transformations (React, Tailwind, error overlays).
- Type safety: strict TS flags, module resolution, JSX handling, and path aliases.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:19-70](file://artifacts/job-application-master-profile/vite.config.ts#L19-L70)
- [artifacts/mockup-sandbox/vite.config.ts:30-71](file://artifacts/mockup-sandbox/vite.config.ts#L30-L71)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [artifacts/job-application-master-profile/tsconfig.json:1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)
- [artifacts/mockup-sandbox/tsconfig.json:1-19](file://artifacts/mockup-sandbox/tsconfig.json#L1-L19)

## Architecture Overview
Each artifact runs its own Vite dev server and produces a static build optimized for deployment. Plugins enhance DX (error overlay, optional cartographer/dev banner), while React and Tailwind are integrated through official plugins. TypeScript types are validated separately from the build to ensure correctness without emitting files.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant ViteDev as "Vite Dev Server"
participant Plugins as "Plugins (React/Tailwind/Error Overlay)"
participant TS as "TypeScript (tsc --noEmit)"
participant Build as "Vite Build"
participant Output as "dist/*"
Dev->>ViteDev : Run dev script
ViteDev->>Plugins : Transform modules (HMR)
Note over ViteDev,Plugins : Fast refresh and error overlay enabled
Dev->>TS : Run typecheck
TS-->>Dev : Report type errors (no emit)
Dev->>Build : Run build script
Build->>Plugins : Optimize and bundle
Build-->>Output : Write static assets
```

**Diagram sources**
- [artifacts/job-application-master-package.json:6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)
- [artifacts/mockup-sandbox/package.json:6-11](file://artifacts/mockup-sandbox/package.json#L6-L11)
- [artifacts/job-application-master-profile/vite.config.ts:21-38](file://artifacts/job-application-master-profile/vite.config.ts#L21-L38)
- [artifacts/mockup-sandbox/vite.config.ts:32-47](file://artifacts/mockup-sandbox/vite.config.ts#L32-L47)

## Detailed Component Analysis

### Vite Configuration: job-application-master-profile
- Base path: configurable via BASE_PATH; defaults to root when not set.
- Plugins: React, Tailwind CSS, runtime error overlay; optional Replit dev tools when not in production and REPL_ID is present.
- Aliases: @ maps to src; @assets maps to attached_assets at workspace level.
- Dedupe: React and ReactDOM deduplicated to avoid duplicate instances.
- Server/Preview: binds to 0.0.0.0, strict port enforcement, allowed hosts, strict filesystem mode.
- Build: outputs to dist/public and clears previous output.

Environment variables:
- PORT: used for dev and preview servers; validated to be a positive number.
- BASE_PATH: sets Vite base URL for deployments under subpaths.
- NODE_ENV and REPL_ID: conditionally enable dev-only plugins.

Proxy configuration:
- No explicit proxy rules are defined in this artifact’s Vite config. If API proxying is required, add a server.proxy block targeting your backend endpoints.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:9-17](file://artifacts/job-application-master-profile/vite.config.ts#L9-L17)
- [artifacts/job-application-master-profile/vite.config.ts:21-38](file://artifacts/job-application-master-profile/vite.config.ts#L21-L38)
- [artifacts/job-application-master-profile/vite.config.ts:39-50](file://artifacts/job-application-master-profile/vite.config.ts#L39-L50)
- [artifacts/job-application-master-profile/vite.config.ts:52-69](file://artifacts/job-application-master-profile/vite.config.ts#L52-L69)
- [artifacts/job-application-master-profile/package.json:6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)

### Vite Configuration: mockup-sandbox
- Base path: requires BASE_PATH to be set; no default fallback.
- Plugins: React, Tailwind CSS, runtime error overlay, plus a custom mockupPreviewPlugin; optional Replit cartographer in non-production REPL environments.
- Aliases: @ maps to src.
- Server/Preview: binds to 0.0.0.0, allowed hosts, strict filesystem mode.
- Build: outputs to dist and clears previous output.

Environment variables:
- PORT: required and validated to be a positive number.
- BASE_PATH: required for correct asset routing.
- NODE_ENV and REPL_ID: conditionally enable dev-only plugins.

Custom plugin: mockupPreviewPlugin
- Scans src/components/mockups for .tsx components, generates an index of discoverable modules into src/.generated/mockup-components.ts, and watches for changes during development.
- Integrates with Vite’s dev server middleware to auto-rescan on 404s within the mockups area.

**Section sources**
- [artifacts/mockup-sandbox/vite.config.ts:8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)
- [artifacts/mockup-sandbox/vite.config.ts:32-47](file://artifacts/mockup-sandbox/vite.config.ts#L32-L47)
- [artifacts/mockup-sandbox/vite.config.ts:48-71](file://artifacts/mockup-sandbox/vite.config.ts#L48-L71)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:16-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L16-L181)

### TypeScript Configuration
Shared base options (applied to all projects):
- Target and lib: ES2022 target with modern libs.
- Module resolution: bundler strategy suitable for Vite.
- Strictness: strictNullChecks, strictBindCallApply, strictPropertyInitialization, noImplicitAny/this, noImplicitReturns, alwaysStrict, useUnknownInCatchVariables.
- Incremental builds and isolatedModules for faster type checks.
- skipLibCheck enabled for performance.

Per-artifact overrides:
- job-application-master-profile: includes src/**/*, preserves JSX, enables DOM libs, resolves JSON modules, allows importing .ts extensions, sets types for node and vite/client, defines path alias @/* -> ./src/*, references shared api-client-react library.
- mockup-sandbox: includes src/**/* and tooling files, incremental TS build info, preserves JSX, enables DOM libs, esModuleInterop, allows importing .ts extensions, sets types for node and vite/client, defines path alias @/* -> ./src/*.

Path mappings:
- Both artifacts map @/* to ./src/* for clean imports.

Type checking workflow:
- Each artifact exposes a typecheck script running tsc -p tsconfig.json --noEmit.
- Root script aggregates typechecks across libraries and artifacts.

**Section sources**
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [tsconfig.json:1-17](file://tsconfig.json#L1-L17)
- [artifacts/job-application-master-profile/tsconfig.json:1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)
- [artifacts/mockup-sandbox/tsconfig.json:1-19](file://artifacts/mockup-sandbox/tsconfig.json#L1-L19)
- [package.json:5-10](file://package.json#L5-L10)

### Package Scripts and Workflows
Root:
- build: runs typecheck then invokes build scripts across relevant packages.
- typecheck: runs typechecks for libs and artifacts/scripts.

Artifacts:
- job-application-master-profile:
  - dev: starts Vite with explicit host binding.
  - build: builds using the artifact’s Vite config.
  - serve: previews built output with host binding.
  - typecheck: runs tsc with no emit.
- mockup-sandbox:
  - dev/build/preview: standard Vite commands.
  - typecheck: runs tsc with no emit.

These scripts provide a consistent developer experience across environments.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [artifacts/job-application-master-profile/package.json:6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)
- [artifacts/mockup-sandbox/package.json:6-11](file://artifacts/mockup-sandbox/package.json#L6-L11)

### Environment Variables and Proxy Configuration
- PORT: controls dev/preview server port; validated in both artifacts’ configs.
- BASE_PATH: controls Vite base URL; required in mockup-sandbox, optional with default in job-application-master-profile.
- NODE_ENV and REPL_ID: conditionally enable Replit-specific dev plugins.
- Proxy: neither artifact defines a proxy in Vite config. To proxy API calls during development, add a server.proxy section pointing to your backend service. For example, proxy /api to http://localhost:PORT/api.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:9-17](file://artifacts/job-application-master-profile/vite.config.ts#L9-L17)
- [artifacts/mockup-sandbox/vite.config.ts:8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)

### Production Build Optimizations
- Output directories:
  - job-application-master-profile: dist/public
  - mockup-sandbox: dist
- Previous outputs are cleared before each build to avoid stale artifacts.
- Plugins like React and Tailwind are included in production builds; dev-only plugins are excluded based on environment conditions.
- To further optimize:
  - Enable Rollup minification and chunk splitting (default in Vite production builds).
  - Configure code splitting strategies if needed.
  - Use appropriate asset compression (e.g., gzip/brotli) at the hosting layer.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:52-55](file://artifacts/job-application-master-profile/vite.config.ts#L52-L55)
- [artifacts/mockup-sandbox/vite.config.ts:54-57](file://artifacts/mockup-sandbox/vite.config.ts#L54-L57)
- [artifacts/job-application-master-profile/vite.config.ts:21-38](file://artifacts/job-application-master-profile/vite.config.ts#L21-L38)
- [artifacts/mockup-sandbox/vite.config.ts:32-47](file://artifacts/mockup-sandbox/vite.config.ts#L32-L47)

### Customizing for Different Deployment Targets
- Subpath deployments: set BASE_PATH to the desired subpath (e.g., /app/) so all assets and routes resolve correctly.
- Containerized deployments: bind server to 0.0.0.0 and expose the configured PORT; both artifacts already support this.
- Reverse proxy setups: ensure BASE_PATH matches the proxy prefix; configure upstream to forward requests to the Vite preview or static server.
- CDN/static hosting: deploy the generated dist folder; ensure correct MIME types and caching headers.

[No sources needed since this section provides general guidance]

## Dependency Analysis
The build depends on Vite plugins for React and Tailwind, optional Replit dev plugins, and TypeScript for type checking. The mockup-sandbox adds a custom plugin to generate component indexes dynamically.

```mermaid
graph LR
Vite["Vite"] --> React["@vitejs/plugin-react"]
Vite --> Tailwind["@tailwindcss/vite"]
Vite --> ErrorOverlay["@replit/vite-plugin-runtime-error-modal"]
Vite --> Cartographer["@replit/vite-plugin-cartographer"]
Vite --> DevBanner["@replit/vite-plugin-dev-banner"]
Vite --> Mockup["mockupPreviewPlugin.ts"]
TS["TypeScript"] --> |typecheck| Vite
```

**Diagram sources**
- [artifacts/job-application-master-profile/vite.config.ts:21-38](file://artifacts/job-application-master-profile/vite.config.ts#L21-L38)
- [artifacts/mockup-sandbox/vite.config.ts:32-47](file://artifacts/mockup-sandbox/vite.config.ts#L32-L47)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:16-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L16-L181)

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:21-38](file://artifacts/job-application-master-profile/vite.config.ts#L21-L38)
- [artifacts/mockup-sandbox/vite.config.ts:32-47](file://artifacts/mockup-sandbox/vite.config.ts#L32-L47)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:16-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L16-L181)

## Performance Considerations
- Incremental TypeScript builds reduce type-check time.
- Isolated modules improve parallelization.
- Deduplicating React and ReactDOM prevents duplicate bundles and reduces memory usage.
- Strict filesystem mode in dev improves security and reliability.
- Conditional loading of dev-only plugins avoids unnecessary overhead in production.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or missing PORT:
  - Ensure PORT is set to a valid positive integer; both artifacts validate this and will throw descriptive errors otherwise.
- Missing BASE_PATH (mockup-sandbox):
  - Set BASE_PATH to a string representing your deployment subpath; the config requires it.
- Type errors blocking builds:
  - Run the typecheck script to identify issues before building; the root script coordinates typechecks across packages.
- Unexpected asset paths:
  - Verify BASE_PATH aligns with your deployment route; adjust accordingly.
- Dev-only features not appearing:
  - Confirm NODE_ENV and REPL_ID values; some plugins activate only in non-production REPL environments.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:9-17](file://artifacts/job-application-master-profile/vite.config.ts#L9-L17)
- [artifacts/mockup-sandbox/vite.config.ts:8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)
- [package.json:5-10](file://package.json#L5-L10)

## Conclusion
The build system leverages Vite and TypeScript to deliver fast development experiences and optimized production builds across multiple artifacts. Shared TypeScript settings ensure consistency, while per-artifact Vite configurations tailor server behavior, plugins, and outputs. Environment variables control deployment specifics such as base paths and ports. With clear scripts and robust validation, teams can confidently develop, test, and deploy to various targets.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Quick Reference: Environment Variables
- PORT: Dev/preview server port (validated).
- BASE_PATH: Vite base URL for deployments under subpaths.
- NODE_ENV: Controls dev vs production behavior for plugins.
- REPL_ID: Enables Replit-specific dev plugins when set in non-production.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:9-17](file://artifacts/job-application-master-profile/vite.config.ts#L9-L17)
- [artifacts/mockup-sandbox/vite.config.ts:8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)