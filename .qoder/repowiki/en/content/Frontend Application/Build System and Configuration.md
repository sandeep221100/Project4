# Build System and Configuration

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [tsconfig.base.json](file://tsconfig.base.json)
- [tsconfig.json](file://tsconfig.json)
- [pnpm-workspace.yaml](file://pnpm-workspace.yaml)
- [.npmrc](file://.npmrc)
- [.replitignore](file://.replitignore)
- [vite.config.ts (job-application-master-profile)](file://artifacts/job-application-master-profile/vite.config.ts)
- [vite.config.ts (mockup-sandbox)](file://artifacts/mockup-sandbox/vite.config.ts)
- [package.json (job-application-master-profile)](file://artifacts/job-application-master-profile/package.json)
- [package.json (mockup-sandbox)](file://artifacts/mockup-sandbox/package.json)
- [tsconfig.json (job-application-master-profile)](file://artifacts/job-application-master-profile/tsconfig.json)
- [tsconfig.json (mockup-sandbox)](file://artifacts/mockup-sandbox/tsconfig.json)
- [build.mjs (api-server)](file://artifacts/api-server/build.mjs)
- [package.json (api-server)](file://artifacts/api-server/package.json)
- [tsconfig.json (api-server)](file://artifacts/api-server/tsconfig.json)
- [package.json (scripts)](file://scripts/package.json)
- [tsconfig.json (scripts)](file://scripts/tsconfig.json)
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
This document explains the build system and configuration for a multi-artifact workspace using pnpm workspaces, Vite-based frontends, TypeScript, and an ESBuild-based Node server. It covers development server setup, build optimization, asset processing, environment variables, proxying considerations, deployment outputs, and how to customize or extend the pipeline safely.

## Project Structure
The repository is a pnpm workspace containing:
- Frontend artifacts built with Vite and React + Tailwind
- A Node API server built with esbuild
- Shared libraries referenced via TypeScript project references
- Workspace-wide dependency catalog and security policies

```mermaid
graph TB
subgraph "Workspace Root"
P["package.json"]
TBase["tsconfig.base.json"]
TRoot["tsconfig.json"]
PNPM["pnpm-workspace.yaml"]
NPMRC[".npmrc"]
REPLIT[".replitignore"]
end
subgraph "Frontend Artifacts"
JAP["artifacts/job-application-master-profile"]
MSB["artifacts/mockup-sandbox"]
end
subgraph "Backend Artifact"
API["artifacts/api-server"]
end
subgraph "Scripts"
SCR["scripts"]
end
P --> JAP
P --> MSB
P --> API
P --> SCR
TBase --> JAP
TBase --> MSB
TBase --> API
TBase --> SCR
TRoot --> API
PNPM --> JAP
PNPM --> MSB
PNPM --> API
PNPM --> SCR
```

**Diagram sources**
- [package.json:1-20](file://package.json#L1-L20)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [tsconfig.json:1-17](file://tsconfig.json#L1-L17)
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)
- [.npmrc:1-3](file://.npmrc#L1-L3)
- [.replitignore:1-6](file://.replitignore#L1-L6)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)

## Core Components
- Workspace orchestration:
  - Top-level scripts run type checks across libs and artifacts and invoke per-artifact builds.
  - pnpm workspace enforces minimum package release age and centralizes shared dependency versions via a catalog.
- Frontend build toolchain:
  - Vite with React plugin, Tailwind CSS, error overlay, and optional dev-only plugins.
  - Aliases for source paths and assets; strict server settings; configurable base path and port.
- Backend build toolchain:
  - esbuild bundler configured to emit ESM with linked sourcemaps, externalizing native modules and large packages.
  - Pino logging integration via a plugin; banner to emulate CommonJS globals for bundled CJS dependencies.
- TypeScript configuration:
  - Base compiler options shared across projects; per-project tsconfigs extend the base and add project-specific settings.
  - Project references connect frontend and backend to shared libraries.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [pnpm-workspace.yaml:28-68](file://pnpm-workspace.yaml#L28-L68)
- [vite.config.ts (job-application-master-profile):1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [vite.config.ts (mockup-sandbox):1-72](file://artifacts/mockup-sandbox/vite.config.ts#L1-L72)
- [build.mjs (api-server):1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [tsconfig.json:1-17](file://tsconfig.json#L1-L17)

## Architecture Overview
The workspace composes multiple independent artifacts that share common tooling and types:
- Frontend apps are developed with Vite’s dev server and preview server, producing static assets for deployment.
- The API server is bundled into a single ESM entry with esbuild and executed directly by Node.
- TypeScript project references ensure consistent type checking across components.

```mermaid
graph TB
Dev["Developer Machine"]
ViteDev["Vite Dev Server<br/>React + Tailwind"]
VitePreview["Vite Preview Server"]
API["Node API Server<br/>esbuild bundle"]
TS["TypeScript Project References"]
Libs["Shared Libraries<br/>db, api-zod, api-client-react"]
Dev --> ViteDev
Dev --> VitePreview
Dev --> API
ViteDev --> Libs
VitePreview --> Libs
API --> Libs
TS --> Libs
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Detailed Component Analysis

### Vite Configuration (Frontend Apps)
Key behaviors:
- Development server:
  - Port sourced from environment with validation; host bound to all interfaces; strict filesystem access; allowed hosts enabled.
  - Optional dev-only plugins loaded conditionally based on environment flags.
- Build output:
  - Output directory set per artifact; previous output cleaned before build.
- Asset processing:
  - React plugin enables JSX/TSX support.
  - Tailwind CSS plugin integrated for styles.
  - Error overlay plugin improves developer experience.
- Path resolution:
  - Alias “@” points to src; additional aliases for attached assets where applicable.
  - Dedupe ensures single copies of React and ReactDOM.

Environment variables:
- PORT: Required for mockup sandbox; defaults to 5173 for job application profile if unset.
- BASE_PATH: Controls the base URL for assets and routing.

Proxying:
- No explicit proxy configuration is present in the provided Vite configs. To proxy API calls, add a server.proxy block in each vite.config.ts pointing to your backend endpoint.

```mermaid
flowchart TD
Start(["Start Vite Dev"]) --> ReadEnv["Read PORT and BASE_PATH"]
ReadEnv --> Validate{"PORT valid?"}
Validate --> |No| Error["Throw invalid PORT error"]
Validate --> |Yes| LoadPlugins["Load React, Tailwind, Error Overlay"]
LoadPlugins --> DevOnly{"In dev and REPL_ID set?"}
DevOnly --> |Yes| AddDevPlugins["Add Cartographer / Dev Banner"]
DevOnly --> |No| SkipDevPlugins["Skip dev-only plugins"]
AddDevPlugins --> Serve["Serve on 0.0.0.0 with strict FS"]
SkipDevPlugins --> Serve
Serve --> End(["Ready"])
```

**Diagram sources**
- [vite.config.ts (job-application-master-profile):8-37](file://artifacts/job-application-master-profile/vite.config.ts#L8-L37)
- [vite.config.ts (mockup-sandbox):8-46](file://artifacts/mockup-sandbox/vite.config.ts#L8-L46)

**Section sources**
- [vite.config.ts (job-application-master-profile):1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [vite.config.ts (mockup-sandbox):1-72](file://artifacts/mockup-sandbox/vite.config.ts#L1-L72)

### TypeScript Configuration
Shared base options:
- Target and lib set to modern ECMAScript features.
- Module resolution set to bundler mode for compatibility with Vite.
- Strict null checks, no implicit any/this, always strict, skipLibCheck enabled.
- Incremental compilation and isolated modules for faster builds.

Per-project configurations:
- Frontend projects:
  - Include only source files; exclude tests and generated folders.
  - Preserve JSX for React; include DOM and iterable libs; enable JSON imports.
  - Types include node and vite/client for full IDE support.
  - Path mapping “@/*” to src for clean imports.
  - Project references to shared libraries where applicable.
- Backend and scripts:
  - Emit to dist with rootDir set to src; types limited to node.
  - Project references to shared libraries.

```mermaid
classDiagram
class TS_Base {
+target : "es2022"
+lib : ["es2022"]
+moduleResolution : "bundler"
+strictNullChecks : true
+noImplicitAny : true
+skipLibCheck : true
}
class TS_Frontend {
+jsx : "preserve"
+types : ["node","vite/client"]
+paths["@/*"] : "./src/*"
+references : ["api-client-react"]
}
class TS_Backend {
+outDir : "dist"
+rootDir : "src"
+types : ["node"]
+references : ["db","api-zod"]
}
TS_Base <|-- TS_Frontend
TS_Base <|-- TS_Backend
```

**Diagram sources**
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [tsconfig.json (job-application-master-profile):1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)
- [tsconfig.json (mockup-sandbox):1-19](file://artifacts/mockup-sandbox/tsconfig.json#L1-L19)
- [tsconfig.json (api-server):1-20](file://artifacts/api-server/tsconfig.json#L1-L20)
- [tsconfig.json (scripts):1-10](file://scripts/tsconfig.json#L1-L10)

**Section sources**
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [tsconfig.json:1-17](file://tsconfig.json#L1-L17)
- [tsconfig.json (job-application-master-profile):1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)
- [tsconfig.json (mockup-sandbox):1-19](file://artifacts/mockup-sandbox/tsconfig.json#L1-L19)
- [tsconfig.json (api-server):1-20](file://artifacts/api-server/tsconfig.json#L1-L20)
- [tsconfig.json (scripts):1-10](file://scripts/tsconfig.json#L1-L10)

### API Server Build Pipeline (esbuild)
Highlights:
- Entry point: src/index.ts bundled into a single ESM file under dist.
- Platform: Node; format: ESM; output extension .mjs; linked sourcemaps for debugging.
- Externalization: Native modules and heavy packages are externalized to avoid bundling issues.
- Logging: Pino transport handled via a plugin to support pretty printing in development.
- Compatibility: Banner injects require and filename/dirname shims so bundled CJS dependencies continue to work.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Script as "build.mjs"
participant ESBuild as "esbuild"
participant FS as "Filesystem"
Dev->>Script : Run "node ./build.mjs"
Script->>FS : Remove existing dist
Script->>ESBuild : Configure entry, platform, format, externalize, plugins
ESBuild-->>Script : Bundle index.mjs + sourcemaps
Script-->>Dev : Build complete at dist/index.mjs
```

**Diagram sources**
- [build.mjs (api-server):13-120](file://artifacts/api-server/build.mjs#L13-L120)

**Section sources**
- [build.mjs (api-server):1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [package.json (api-server):6-10](file://artifacts/api-server/package.json#L6-L10)

### Package Dependencies and Scripts
Workspace root:
- Enforces use of pnpm and provides top-level scripts for building and type-checking across the workspace.

Artifacts:
- Frontend apps expose dev, build, preview, and typecheck scripts using Vite and TypeScript.
- API server exposes dev (build then start), build, start, and typecheck scripts using esbuild and Node.
- Scripts utility exposes a simple hello script via tsx and a typecheck command.

Workspace policy:
- Catalog centralizes versions for key dependencies across artifacts.
- Minimum release age protects against supply-chain risks; allowlist includes trusted Replit packages.
- Overrides remove unnecessary platform binaries to reduce install size.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [package.json (job-application-master-profile):6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)
- [package.json (mockup-sandbox):6-11](file://artifacts/mockup-sandbox/package.json#L6-L11)
- [package.json (api-server):6-10](file://artifacts/api-server/package.json#L6-L10)
- [package.json (scripts):6-9](file://scripts/package.json#L6-L9)
- [pnpm-workspace.yaml:28-68](file://pnpm-workspace.yaml#L28-L68)
- [pnpm-workspace.yaml:71-160](file://pnpm-workspace.yaml#L71-L160)

### Environment Variables and Proxy Setup
Environment variables used:
- PORT: Controls dev server port; validated strictly in both Vite configs.
- BASE_PATH: Sets the base URL for assets and routes in Vite builds.
- NODE_ENV: Used to gate dev-only plugins in Vite.
- REPL_ID: Used alongside NODE_ENV to enable extra dev tools in Vite.

Proxying API calls:
- No proxy is configured in the provided Vite configs. To forward requests to the API server during development, add a server.proxy section in each vite.config.ts that maps API paths to the backend URL.

Deployment configuration:
- Frontend outputs:
  - Job application profile builds to dist/public.
  - Mockup sandbox builds to dist.
- API server output:
  - Bundled to dist/index.mjs and started with Node with source maps enabled.

**Section sources**
- [vite.config.ts (job-application-master-profile):8-18](file://artifacts/job-application-master-profile/vite.config.ts#L8-L18)
- [vite.config.ts (job-application-master-profile):52-69](file://artifacts/job-application-master-profile/vite.config.ts#L52-L69)
- [vite.config.ts (mockup-sandbox):8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)
- [vite.config.ts (mockup-sandbox):54-70](file://artifacts/mockup-sandbox/vite.config.ts#L54-L70)
- [package.json (api-server):6-10](file://artifacts/api-server/package.json#L6-L10)

### Development Workflow
Hot module replacement:
- Provided by Vite automatically when running the dev server. Changes to React components and styles are reflected instantly.

Debugging setup:
- Frontend: Runtime error overlay plugin displays errors in the browser.
- Backend: Linked sourcemaps and Node’s --enable-source-maps flag enable stack traces in the terminal.

Testing configuration:
- No test runner is configured in the provided files. You can add a testing framework (e.g., Vitest) and configure it in each artifact’s package.json scripts and tsconfig as needed.

Customizing the build process:
- Add new Vite plugins in vite.config.ts files under plugins array.
- Extend path aliases in resolve.alias to simplify imports.
- Adjust build output directories in build.outDir as required.
- For the API server, extend the external list in build.mjs to prevent bundling incompatible packages.

Adding new dependencies:
- Use pnpm to add dependencies within the appropriate artifact folder.
- If adding a shared dependency, consider adding it to the workspace catalog to centralize versions.
- Ensure peer dependencies are compatible; workspace overrides can be used to align versions if necessary.

**Section sources**
- [vite.config.ts (job-application-master-profile):21-37](file://artifacts/job-application-master-profile/vite.config.ts#L21-L37)
- [vite.config.ts (mockup-sandbox):32-46](file://artifacts/mockup-sandbox/vite.config.ts#L32-L46)
- [build.mjs (api-server):104-119](file://artifacts/api-server/build.mjs#L104-L119)
- [pnpm-workspace.yaml:43-68](file://pnpm-workspace.yaml#L43-L68)

## Dependency Analysis
Workspace-wide controls:
- Catalog pins versions for core libraries (React, Vite, Tailwind, etc.) ensuring consistency across artifacts.
- Minimum release age prevents installing newly published packages without a safety window.
- Overrides remove unnecessary platform binaries to reduce install footprint.
- Only built dependencies are explicitly listed to control native builds.

Artifact coupling:
- Frontend and backend reference shared libraries via TypeScript project references, enabling cross-component type safety without runtime coupling.
- Frontend artifacts depend on UI libraries and utilities; backend depends on Express, Drizzle ORM, and logging.

```mermaid
graph LR
Root["Workspace Root"]
Catalog["Catalog Versions"]
JAP["Job App Frontend"]
MSB["Mockup Sandbox"]
API["API Server"]
Libs["Shared Libraries"]
Root --> Catalog
Catalog --> JAP
Catalog --> MSB
Catalog --> API
Libs --> JAP
Libs --> API
```

**Diagram sources**
- [pnpm-workspace.yaml:43-68](file://pnpm-workspace.yaml#L43-L68)
- [tsconfig.json:5-15](file://tsconfig.json#L5-L15)

**Section sources**
- [pnpm-workspace.yaml:28-68](file://pnpm-workspace.yaml#L28-L68)
- [pnpm-workspace.yaml:71-160](file://pnpm-workspace.yaml#L71-L160)
- [tsconfig.json:5-15](file://tsconfig.json#L5-L15)

## Performance Considerations
- Use incremental TypeScript builds and isolated modules to speed up type checking and rebuilds.
- Keep Vite plugins minimal in production; dev-only plugins are gated by environment conditions.
- Externalize large or native packages in the API server build to reduce bundle size and avoid bundling issues.
- Remove unnecessary platform binaries via workspace overrides to shrink installs.
- Prefer alias imports (“@/*”) to improve IDE performance and reduce long relative paths.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid PORT:
  - Vite validates PORT and throws an error if missing or invalid. Ensure the environment variable is set to a positive integer.
- Missing BASE_PATH:
  - Mockup sandbox requires BASE_PATH; provide it before running dev or build.
- Dev-only plugins not loading:
  - They are conditionally loaded based on NODE_ENV and REPL_ID. Verify these environment variables when expecting them.
- API server build fails due to native modules:
  - Ensure they are listed in the external array in build.mjs to avoid bundling issues.
- Source maps not working:
  - Confirm linked sourcemaps are enabled in the API server build and that Node is started with source map support.

**Section sources**
- [vite.config.ts (job-application-master-profile):8-18](file://artifacts/job-application-master-profile/vite.config.ts#L8-L18)
- [vite.config.ts (mockup-sandbox):8-28](file://artifacts/mockup-sandbox/vite.config.ts#L8-L28)
- [build.mjs (api-server):25-103](file://artifacts/api-server/build.mjs#L25-L103)
- [package.json (api-server):6-10](file://artifacts/api-server/package.json#L6-L10)

## Conclusion
This workspace uses a robust, scalable build system centered around pnpm workspaces, Vite for frontends, and esbuild for the API server. TypeScript project references ensure type safety across components, while workspace catalogs and security policies keep dependencies consistent and safe. With clear environment variable usage, straightforward build outputs, and extensible plugin architecture, teams can confidently develop, test, and deploy each artifact independently or together.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Quick Commands
- Workspace build and type check:
  - Use the top-level scripts to run type checks and builds across artifacts.
- Frontend dev:
  - Run the artifact’s dev script to start Vite with HMR.
- Frontend preview:
  - Use the preview script to serve the built output locally.
- API server:
  - Build with the artifact’s build script; start with the start script.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [package.json (job-application-master-profile):6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)
- [package.json (mockup-sandbox):6-11](file://artifacts/mockup-sandbox/package.json#L6-L11)
- [package.json (api-server):6-10](file://artifacts/api-server/package.json#L6-L10)