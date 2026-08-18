# Development Tools

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [tsconfig.base.json](file://tsconfig.base.json)
- [scripts/package.json](file://scripts/package.json)
- [scripts/src/hello.ts](file://scripts/src/hello.ts)
- [scripts/tsconfig.json](file://scripts/tsconfig.json)
- [scripts/post-merge.sh](file://scripts/post-merge.sh)
- [artifacts/mockup-sandbox/vite.config.ts](file://artifacts/mockup-sandbox/vite.config.ts)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts)
- [artifacts/mockup-sandbox/src/App.tsx](file://artifacts/mockup-sandbox/src/App.tsx)
- [artifacts/mockup-sandbox/src/main.tsx](file://artifacts/mockup-sandbox/src/main.tsx)
- [artifacts/mockup-sandbox/package.json](file://artifacts/mockup-sandbox/package.json)
- [artifacts/api-server/build.mjs](file://artifacts/api-server/build.mjs)
- [artifacts/api-server/package.json](file://artifacts/api-server/package.json)
- [artifacts/job-application-master-profile/vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [artifacts/job-application-master-profile/package.json](file://artifacts/job-application-master-profile/package.json)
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
This document explains the development tools and utilities that streamline the workflow across the workspace. It covers:
- Script utilities, including a simple hello script and a post-merge hook for automated tasks
- The mockup sandbox environment for testing UI components in isolation
- Build system configuration, TypeScript compilation settings, and asset processing pipelines
- Debugging tools, testing approaches, and development best practices
- Guidance on creating new development utilities, extending the build process, and integrating additional tools

## Project Structure
The repository is organized as a pnpm workspace with multiple artifacts and shared tooling:
- scripts: Node-based utilities and hooks (TypeScript + shell)
- artifacts:
  - mockup-sandbox: Vite-based React app with a custom plugin to discover and preview UI components
  - api-server: Node/Express server built with esbuild
  - job-application-master-profile: Vite-based React application with Tailwind and Replit dev plugins
- Root-level TypeScript base config and workspace scripts orchestrate type-checking and builds

```mermaid
graph TB
A["Root package.json<br/>Workspace scripts"] --> B["scripts/*<br/>Utilities & hooks"]
A --> C["artifacts/mockup-sandbox/*<br/>Vite + React + Tailwind"]
A --> D["artifacts/api-server/*<br/>esbuild + Express"]
A --> E["artifacts/job-application-master-profile/*<br/>Vite + React + Tailwind"]
F["tsconfig.base.json<br/>Shared TS settings"] --> B
F --> C
F --> D
F --> E
```

**Diagram sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)

## Core Components
- Workspace scripts:
  - Type checking and build orchestration at the root level
  - Per-package scripts for dev, build, preview, and typecheck
- Scripts utility package:
  - A small TypeScript utility with a hello command
  - Post-merge hook to install dependencies and push database schema
- Mockup sandbox:
  - Vite + React + Tailwind setup
  - Custom plugin that auto-discovers component previews and generates an import map
  - Runtime loader that renders a selected component by URL path
- API server:
  - esbuild-based bundler configured for Node ESM output with source maps and Pino transport handling
  - Externalized native or unbundleable packages
- Job application profile app:
  - Vite + React + Tailwind with Replit dev plugins and runtime error overlay

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [scripts/package.json:6-9](file://scripts/package.json#L6-L9)
- [scripts/post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)
- [artifacts/mockup-sandbox/vite.config.ts:1-72](file://artifacts/mockup-sandbox/vite.config.ts#L1-L72)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:1-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L1-L181)
- [artifacts/mockup-sandbox/src/App.tsx:1-147](file://artifacts/mockup-sandbox/src/App.tsx#L1-L147)
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)

## Architecture Overview
High-level development architecture:
- Root workspace orchestrates type checks and per-package builds
- Scripts provide CLI utilities and Git hooks
- Mockup sandbox provides isolated UI component previews via a dynamic module map generated at build/start time
- API server bundles with esbuild and runs as a Node ESM bundle
- Frontend apps use Vite with Tailwind and optional Replit dev plugins

```mermaid
graph TB
subgraph "Workspace"
R["Root scripts<br/>typecheck/build"]
S["scripts/*<br/>hello, post-merge"]
end
subgraph "UI Sandbox"
MS["mockup-sandbox vite.config.ts"]
MP["mockupPreviewPlugin.ts"]
MA["App.tsx<br/>PreviewRenderer"]
end
subgraph "API Server"
AB["build.mjs<br/>esbuild config"]
end
subgraph "Frontend App"
JA["job-application-master-profile vite.config.ts"]
end
R --> S
R --> MS
R --> AB
R --> JA
MS --> MP
MS --> MA
```

**Diagram sources**
- [package.json:5-9](file://package.json#L5-L9)
- [scripts/package.json:6-9](file://scripts/package.json#L6-L9)
- [artifacts/mockup-sandbox/vite.config.ts:1-72](file://artifacts/mockup-sandbox/vite.config.ts#L1-L72)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:1-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L1-L181)
- [artifacts/mockup-sandbox/src/App.tsx:1-147](file://artifacts/mockup-sandbox/src/App.tsx#L1-L147)
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)

## Detailed Component Analysis

### Scripts Utilities
- Hello script:
  - Executed via tsx from the scripts package
  - Useful as a template for new CLI utilities
- Post-merge hook:
  - Runs after merge to ensure consistent dependency state and apply DB migrations
  - Uses pnpm with frozen lockfile for deterministic installs

```mermaid
flowchart TD
Start(["Git post-merge"]) --> Install["pnpm install --frozen-lockfile"]
Install --> PushDB["pnpm --filter db push"]
PushDB --> End(["Done"])
```

**Diagram sources**
- [scripts/post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)

**Section sources**
- [scripts/package.json:6-9](file://scripts/package.json#L6-L9)
- [scripts/src/hello.ts:1-2](file://scripts/src/hello.ts#L1-L2)
- [scripts/post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)

### Mockup Sandbox Environment
Purpose:
- Isolated environment to develop and preview UI components without full application context
- Auto-discovery of component files under a dedicated directory
- Dynamic loading and rendering based on URL paths

Key behaviors:
- Vite configuration enforces required environment variables for port and base path
- Custom plugin scans for component files, ignores private directories/files, and writes a generated module map
- On file changes, the generator refreshes and triggers rebuilds
- Runtime resolves a component by name or default export and renders it

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Vite as "Vite Server"
participant Plugin as "mockupPreviewPlugin"
participant FS as "File System"
participant App as "App.tsx"
Dev->>Vite : Start dev server
Vite->>Plugin : configureServer()
Plugin->>FS : Create src/components/mockups if missing
Plugin->>Plugin : discoverComponents()
Plugin->>FS : Write src/.generated/mockup-components.ts
Dev->>Vite : Request /preview/ComponentName
Vite->>App : Render App
App->>App : Parse URL to get componentPath
App->>Plugin : modules[componentPath]()
Plugin-->>App : Module promise
App->>App : Resolve exported component
App-->>Dev : Rendered component preview
```

**Diagram sources**
- [artifacts/mockup-sandbox/vite.config.ts:1-72](file://artifacts/mockup-sandbox/vite.config.ts#L1-L72)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:1-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L1-L181)
- [artifacts/mockup-sandbox/src/App.tsx:1-147](file://artifacts/mockup-sandbox/src/App.tsx#L1-L147)

**Section sources**
- [artifacts/mockup-sandbox/vite.config.ts:1-72](file://artifacts/mockup-sandbox/vite.config.ts#L1-L72)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:1-181](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L1-L181)
- [artifacts/mockup-sandbox/src/App.tsx:1-147](file://artifacts/mockup-sandbox/src/App.tsx#L1-L147)
- [artifacts/mockup-sandbox/src/main.tsx:1-6](file://artifacts/mockup-sandbox/src/main.tsx#L1-L6)
- [artifacts/mockup-sandbox/package.json:6-10](file://artifacts/mockup-sandbox/package.json#L6-L10)

### API Server Build Pipeline
- esbuild-based build script:
  - Cleans dist directory
  - Bundles entry point into Node ESM with linked source maps
  - Externalizes native or unbundleable packages
  - Injects banner to support CJS-only packages in ESM output
  - Configures Pino transport for pretty logging during development

```mermaid
flowchart TD
Start(["Build start"]) --> Clean["Remove dist/"]
Clean --> Bundle["esbuild build()<br/>entryPoints, platform=node, format=esm"]
Bundle --> Plugins["Apply plugins<br/>pino transports"]
Plugins --> Banner["Inject banner for CJS compatibility"]
Banner --> Output["Write .mjs outputs with sourcemaps"]
Output --> End(["Build complete"])
```

**Diagram sources**
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)

**Section sources**
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)

### Frontend App Configuration (Job Application Profile)
- Vite configuration:
  - Enforces PORT validation
  - Sets base path for deployment flexibility
  - Enables React, Tailwind, runtime error overlay, and optional Replit dev plugins
  - Aliases for source and assets
  - Strict server and preview options

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [artifacts/job-application-master-profile/package.json:6-10](file://artifacts/job-application-master-profile/package.json#L6-L10)

## Dependency Analysis
- Root workspace scripts coordinate typechecking and building across packages
- Shared TypeScript base configuration ensures consistent compiler behavior
- Each artifact defines its own dev/build scripts and dependencies appropriate to its role

```mermaid
graph LR
Root["Root package.json"] --> Scripts["@workspace/scripts"]
Root --> Mockup["@workspace/mockup-sandbox"]
Root --> API["@workspace/api-server"]
Root --> App["@workspace/job-application-master-profile"]
Base["tsconfig.base.json"] --> Scripts
Base --> Mockup
Base --> API
Base --> App
```

**Diagram sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)

## Performance Considerations
- Use incremental builds and type checks where supported to speed up feedback loops
- Keep externalization lists updated for large or native packages to avoid bloated bundles
- Prefer strict mode and targeted lib/target settings to reduce unnecessary polyfills
- In the mockup sandbox, leverage file watching and incremental generation to minimize rebuild overhead
- For the API server, keep source maps enabled in development for faster debugging

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing environment variables in mockup sandbox:
  - Ensure PORT and BASE_PATH are set before starting the dev server; invalid values will cause startup errors
- 404 when accessing component previews:
  - Verify the component exists under the expected directory and is not in a private folder/file
  - The server may trigger a regeneration on 404 for relevant paths; confirm watcher is active
- Post-merge hook failures:
  - Confirm pnpm is installed and lockfile is present; check permissions for database operations
- API server build errors:
  - Review externalization list if a package fails to bundle; add to external array if necessary
  - Ensure Pino transports are available and compatible with your environment

**Section sources**
- [artifacts/mockup-sandbox/vite.config.ts:8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)
- [artifacts/mockup-sandbox/mockupPreviewPlugin.ts:129-171](file://artifacts/mockup-sandbox/mockupPreviewPlugin.ts#L129-L171)
- [scripts/post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)
- [artifacts/api-server/build.mjs:25-103](file://artifacts/api-server/build.mjs#L25-L103)

## Conclusion
The workspace provides a cohesive set of development tools:
- Lightweight scripts and hooks to automate routine tasks
- A robust mockup sandbox for rapid UI iteration
- A streamlined API server build pipeline optimized for Node ESM
- Consistent TypeScript configuration and clear separation of concerns across artifacts
Adopt these patterns to extend the workflow with new utilities, integrate additional tools, and maintain high developer productivity.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Creating New Development Utilities
- Add a new script in scripts/src with TypeScript
- Expose a command in scripts/package.json using tsx
- Run type checks locally via the scripts package’s typecheck script
- If the utility needs to run post-merge, update scripts/post-merge.sh accordingly

**Section sources**
- [scripts/src/hello.ts:1-2](file://scripts/src/hello.ts#L1-L2)
- [scripts/package.json:6-9](file://scripts/package.json#L6-L9)
- [scripts/post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)

### Extending the Build Process
- For frontend apps, add Vite plugins in the respective vite.config.ts files
- For the API server, extend build.mjs with additional esbuild plugins or externalizations
- Update root scripts to include new packages in typecheck or build flows as needed

**Section sources**
- [artifacts/mockup-sandbox/vite.config.ts:30-47](file://artifacts/mockup-sandbox/vite.config.ts#L30-L47)
- [artifacts/job-application-master-profile/vite.config.ts:19-38](file://artifacts/job-application-master-profile/vite.config.ts#L19-L38)
- [artifacts/api-server/build.mjs:17-120](file://artifacts/api-server/build.mjs#L17-L120)
- [package.json:5-9](file://package.json#L5-L9)

### Integrating Additional Development Tools
- Add dependencies to the appropriate package.json (e.g., mockup-sandbox or job-application-master-profile)
- Configure tooling in Vite or esbuild configs as needed
- Ensure environment variables and aliases are set consistently across environments

**Section sources**
- [artifacts/mockup-sandbox/package.json:12-73](file://artifacts/mockup-sandbox/package.json#L12-L73)
- [artifacts/job-application-master-profile/package.json:12-77](file://artifacts/job-application-master-profile/package.json#L12-L77)
- [artifacts/mockup-sandbox/vite.config.ts:48-57](file://artifacts/mockup-sandbox/vite.config.ts#L48-L57)
- [artifacts/job-application-master-profile/vite.config.ts:39-55](file://artifacts/job-application-master-profile/vite.config.ts#L39-L55)