# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [pnpm-workspace.yaml](file://pnpm-workspace.yaml)
- [.npmrc](file://.npmrc)
- [artifacts/job-application-master-profile/package.json](file://artifacts/job-application-master-profile/package.json)
- [artifacts/job-application-master-profile/vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [artifacts/job-application-master-profile/src/main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [artifacts/api-server/package.json](file://artifacts/api-server/package.json)
- [artifacts/api-server/src/index.ts](file://artifacts/api-server/src/index.ts)
- [artifacts/api-server/src/app.ts](file://artifacts/api-server/src/app.ts)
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
This guide helps you set up and run the Job Application Master Profile Builder locally. You will install Node.js and pnpm, clone the repository, configure your environment, start the frontend development server, and (optionally) start the backend API server. You will also learn how to create your first master profile and generate a resume document.

## Project Structure
The project is a pnpm workspace with:
- Frontend application under artifacts/job-application-master-profile (Vite + React)
- Backend API server under artifacts/api-server (Express + TypeScript)
- Workspace configuration at the root that defines packages and shared dependencies

```mermaid
graph TB
A["Root workspace<br/>package.json"] --> B["Frontend app<br/>artifacts/job-application-master-profile"]
A --> C["API server<br/>artifacts/api-server"]
B --> D["Vite config<br/>vite.config.ts"]
B --> E["React entry<br/>src/main.tsx"]
C --> F["Server entry<br/>src/index.ts"]
C --> G["App setup<br/>src/app.ts"]
```

**Diagram sources**
- [package.json:1-20](file://package.json#L1-L20)
- [artifacts/job-application-master-profile/package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [artifacts/job-application-master-profile/src/main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)

## Core Components
- Frontend (Vite + React): Provides the interactive questionnaire, master profile builder, and resume generation UI. It runs on port 5173 by default or via the PORT environment variable.
- Backend (Express): Minimal API server that requires a PORT environment variable and serves under /api.

Key scripts:
- Frontend dev: pnpm --filter "@workspace/job-application-master-profile" run dev
- Frontend build/preview: pnpm --filter "@workspace/job-application-master-profile" run build / serve
- Backend dev/build/start: pnpm --filter "@workspace/api-server" run dev / build / start

Environment variables:
- PORT: Required for both frontend (default 5173) and backend (must be provided).
- BASE_PATH: Optional base path for the frontend Vite server.

**Section sources**
- [artifacts/job-application-master-profile/package.json:6-10](file://artifacts/job-application-master-profile/package.json#L6-L10)
- [artifacts/job-application-master-profile/vite.config.ts:8-20](file://artifacts/job-application-master-profile/vite.config.ts#L8-L20)
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)
- [artifacts/api-server/src/index.ts:4-16](file://artifacts/api-server/src/index.ts#L4-L16)

## Architecture Overview
The frontend runs as a standalone Vite dev server and renders the React application. The optional backend Express server can be started separately; it exposes an /api router and requires PORT to be set.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant FE as "Frontend (Vite)"
participant BE as "Backend (Express)"
Dev->>FE : Start dev server (PORT=5173)
FE-->>Dev : Open http : //localhost : 5173
Dev->>BE : Start server (set PORT)
BE-->>Dev : Listening on PORT
Note over FE,BE : Frontend and backend are independent services
```

**Diagram sources**
- [artifacts/job-application-master-profile/vite.config.ts:56-69](file://artifacts/job-application-master-profile/vite.config.ts#L56-L69)
- [artifacts/api-server/src/index.ts:18-25](file://artifacts/api-server/src/index.ts#L18-L25)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)

## Detailed Component Analysis

### Frontend Setup and Startup
- Install dependencies using pnpm at the workspace root so all packages are linked.
- Start the frontend dev server:
  - pnpm --filter "@workspace/job-application-master-profile" run dev
- Access the app in your browser:
  - http://localhost:5173 (or the port specified by PORT)
- Build for production:
  - pnpm --filter "@workspace/job-application-master-profile" run build
- Preview the built output:
  - pnpm --filter "@workspace/job-application-master-profile" run serve

Configuration highlights:
- Vite reads PORT from environment and binds to 0.0.0.0 for local access.
- Base path can be customized via BASE_PATH.
- React entry mounts into #root and wraps the app in an error boundary.

**Section sources**
- [artifacts/job-application-master-profile/package.json:6-10](file://artifacts/job-application-master-profile/package.json#L6-L10)
- [artifacts/job-application-master-profile/vite.config.ts:8-20](file://artifacts/job-application-master-profile/vite.config.ts#L8-L20)
- [artifacts/job-application-master-profile/vite.config.ts:56-69](file://artifacts/job-application-master-profile/vite.config.ts#L56-L69)
- [artifacts/job-application-master-profile/src/main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)

### Backend Setup and Startup
- Ensure PORT is set before starting the server.
- Start the backend:
  - Development: pnpm --filter "@workspace/api-server" run dev
  - Build: pnpm --filter "@workspace/api-server" run build
  - Run: pnpm --filter "@workspace/api-server" run start
- The server listens on the configured PORT and logs when ready.

Notes:
- The Express app sets up CORS, JSON parsing, URL-encoded parsing, and mounts routes under /api.

**Section sources**
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)
- [artifacts/api-server/src/index.ts:4-16](file://artifacts/api-server/src/index.ts#L4-L16)
- [artifacts/api-server/src/index.ts:18-25](file://artifacts/api-server/src/index.ts#L18-L25)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)

### Quick Start: Create Your First Master Profile and Generate a Resume
- Start the frontend dev server and open http://localhost:5173.
- Choose a role and complete the questionnaire steps.
- When prompted, review your answers and use the download options to export:
  - CSV of your answers
  - PDF resume
  - Word resume
- If you opted into job search questions, complete those additional fields to enrich your profile.

[No sources needed since this section provides user workflow guidance]

## Dependency Analysis
Workspace and package management:
- Root package.json enforces pnpm usage and provides workspace-wide scripts.
- pnpm-workspace.yaml declares packages, catalogs shared versions, and restricts unsafe builds.
- .npmrc disables auto-install of peer dependencies and strict peer dependency checks.

```mermaid
graph LR
P["Root package.json"] --> W["pnpm-workspace.yaml"]
W --> F["@workspace/job-application-master-profile"]
W --> S["@workspace/api-server"]
W --> L["lib/*"]
W --> R["scripts"]
```

**Diagram sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:37-41](file://pnpm-workspace.yaml#L37-L41)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)
- [.npmrc:1-3](file://.npmrc#L1-L3)

## Performance Considerations
- Use pnpm to benefit from fast installs and efficient disk usage across workspaces.
- Keep NODE_ENV unset during development for the fastest feedback loop; set to production only when building or previewing.
- Avoid running multiple services on the same PORT to prevent conflicts.
- For large resumes, prefer generating PDF/Word exports rather than rendering very long pages in the browser.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

- pnpm not used:
  - Symptom: Installation fails or warning about using pnpm.
  - Resolution: Use pnpm instead of npm/yarn. The root script enforces pnpm.

- Missing or invalid PORT:
  - Frontend: If PORT is not a valid positive number, Vite throws an error.
  - Backend: If PORT is missing or invalid, the server exits with an error.
  - Resolution: Set PORT to a valid number (e.g., 5173 for frontend, another port for backend).

- Port already in use:
  - Symptom: Server cannot bind to the requested port.
  - Resolution: Change PORT or stop the process using the port.

- Browser compatibility:
  - Symptom: Features like modern JavaScript or CSS do not render correctly.
  - Resolution: Use a recent version of Chrome, Edge, Firefox, or Safari.

- Workspace dependency resolution:
  - Symptom: Conflicts or unexpected peer dependency behavior.
  - Resolution: Ensure you are installing from the workspace root with pnpm and rely on the cataloged versions.

- Strict peer dependencies disabled:
  - Behavior: Peer dependencies are not enforced strictly.
  - Resolution: If you encounter runtime issues, align versions with the workspace catalog.

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [artifacts/job-application-master-profile/vite.config.ts:8-20](file://artifacts/job-application-master-profile/vite.config.ts#L8-L20)
- [artifacts/api-server/src/index.ts:4-16](file://artifacts/api-server/src/index.ts#L4-L16)
- [.npmrc:1-3](file://.npmrc#L1-L3)

## Conclusion
You now have everything needed to set up, run, and use the Job Application Master Profile Builder locally. Start the frontend to build your master profile and generate resumes, and optionally start the backend API server if you need to integrate with APIs. Refer to the troubleshooting section if you encounter common setup issues.

## Appendices

### Environment Variables Reference
- PORT: Used by both frontend and backend. Required for backend; defaults to 5173 for frontend if not set.
- BASE_PATH: Optional base path for the frontend Vite server.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:8-20](file://artifacts/job-application-master-profile/vite.config.ts#L8-L20)
- [artifacts/api-server/src/index.ts:4-16](file://artifacts/api-server/src/index.ts#L4-L16)

### Commands Cheat Sheet
- Install dependencies: pnpm install (from workspace root)
- Start frontend: pnpm --filter "@workspace/job-application-master-profile" run dev
- Build frontend: pnpm --filter "@workspace/job-application-master-profile" run build
- Preview frontend: pnpm --filter "@workspace/job-application-master-profile" run serve
- Start backend: pnpm --filter "@workspace/api-server" run dev
- Build backend: pnpm --filter "@workspace/api-server" run build
- Run backend: pnpm --filter "@workspace/api-server" run start

**Section sources**
- [artifacts/job-application-master-profile/package.json:6-10](file://artifacts/job-application-master-profile/package.json#L6-L10)
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)