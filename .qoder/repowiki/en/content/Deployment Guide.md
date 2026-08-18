# Deployment Guide

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [pnpm-workspace.yaml](file://pnpm-workspace.yaml)
- [artifacts/job-application-master-profile/package.json](file://artifacts/job-application-master-profile/package.json)
- [artifacts/job-application-master-profile/vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [artifacts/api-server/package.json](file://artifacts/api-server/package.json)
- [artifacts/api-server/build.mjs](file://artifacts/api-server/build.mjs)
- [artifacts/api-server/src/index.ts](file://artifacts/api-server/src/index.ts)
- [artifacts/api-server/src/app.ts](file://artifacts/api-server/src/app.ts)
- [artifacts/api-server/src/routes/index.ts](file://artifacts/api-server/src/routes/index.ts)
- [artifacts/api-server/src/routes/health.ts](file://artifacts/api-server/src/routes/health.ts)
- [artifacts/job-application-master-profile/src/main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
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
This guide provides production deployment instructions for the Job Application Master Profile Builder, covering both the React frontend and the Express API backend. It explains build processes, optimization steps, environment configuration, security considerations, monitoring setup, containerization options, CI/CD integration, scaling strategies, and step-by-step deployment on common platforms.

## Project Structure
The repository is a pnpm workspace containing:
- Frontend: A Vite + React application under artifacts/job-application-master-profile that builds to a static site (dist/public).
- Backend: An Express server under artifacts/api-server that bundles with esbuild and runs Node.js.

```mermaid
graph TB
subgraph "Frontend"
FE_PKG["job-application-master-profile/package.json"]
FE_VITE["vite.config.ts"]
FE_MAIN["src/main.tsx"]
end
subgraph "Backend"
BE_PKG["api-server/package.json"]
BE_BUILD["build.mjs"]
BE_APP["src/app.ts"]
BE_INDEX["src/index.ts"]
BE_ROUTES["routes/index.ts"]
BE_HEALTH["routes/health.ts"]
end
FE_PKG --> FE_VITE
FE_VITE --> FE_MAIN
BE_PKG --> BE_BUILD
BE_BUILD --> BE_APP
BE_APP --> BE_ROUTES
BE_ROUTES --> BE_HEALTH
BE_INDEX --> BE_APP
```

**Diagram sources**
- [artifacts/job-application-master-profile/package.json:1-11](file://artifacts/job-application-master-profile/package.json#L1-L11)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [artifacts/job-application-master-profile/src/main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/api-server/src/routes/index.ts:1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)
- [artifacts/job-application-master-profile/package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)

## Core Components
- Frontend build pipeline: Vite builds React app into optimized static assets under dist/public. Base path can be configured via BASE_PATH. Development server binds to 0.0.0.0 and uses strict file system access.
- Backend build pipeline: esbuild bundles TypeScript entry src/index.ts into ESM output under dist with linked source maps. Certain native or large packages are externalized to avoid bundling issues.
- Runtime: The server reads PORT from environment variables and starts listening; it mounts CORS, JSON parsing, URL-encoded parsing, and routes under /api. A health endpoint is available at GET /api/healthz.

Key runtime and build behaviors:
- Frontend base path: configurable via BASE_PATH to support subpath deployments.
- Server port: required via PORT; invalid values cause startup failure.
- Logging: HTTP logging via pino-http with structured request/response serialization.

**Section sources**
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)

## Architecture Overview
The system consists of a static React frontend served by any static host and an Express API backend. The frontend can call the backend over HTTPS when deployed behind a reverse proxy or CDN.

```mermaid
graph TB
Client["Browser"]
CDN["Static Site Host<br/>Serves dist/public"]
FE["React App<br/>Vite Build"]
Proxy["Reverse Proxy / WAF"]
API["Express Server<br/>Node.js"]
Health["GET /api/healthz"]
Client --> CDN
CDN --> FE
Client --> Proxy
Proxy --> API
API --> Health
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Detailed Component Analysis

### Frontend Build and Optimization
- Build command: run the workspace build script which invokes per-package scripts; the frontend uses vite build to produce optimized assets under dist/public.
- Output directory: configured to write to dist/public for easy serving as static files.
- Base path: set via BASE_PATH to support deployments under subpaths.
- Dev server: binds to 0.0.0.0 and enforces strict filesystem access; preview server mirrors these settings.
- Plugins: React, Tailwind, and optional Replit dev plugins in non-production environments.

Recommended production steps:
- Run the workspace build to typecheck and build all packages.
- Verify the generated dist/public contains index.html and asset bundles.
- Serve dist/public with your chosen static hosting provider.

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [artifacts/job-application-master-profile/package.json:1-11](file://artifacts/job-application-master-profile/package.json#L1-L11)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)

### Backend Build and Runtime
- Build command: node ./build.mjs using esbuild to bundle TypeScript into ESM under dist with linked source maps.
- External dependencies: many native or large packages are externalized to ensure compatibility and smaller bundles.
- Runtime entry: src/index.ts reads PORT from environment, validates it, and starts the Express app.
- Middleware: pino-http for structured logging, cors enabled, JSON and URL-encoded body parsers.
- Routes: mounted under /api; includes a health check at GET /api/healthz.

Production notes:
- Ensure NODE_ENV is set appropriately if used by dependencies.
- Provide a valid PORT environment variable.
- Use process managers or containers to keep the service alive and restart on failures.

**Section sources**
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [artifacts/api-server/src/routes/index.ts:1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)

### Frontend-to-Backend Request Flow
```mermaid
sequenceDiagram
participant Browser as "Browser"
participant StaticHost as "Static Site Host"
participant API as "Express Server"
participant Health as "/api/healthz"
Browser->>StaticHost : GET /index.html
StaticHost-->>Browser : HTML + assets
Browser->>API : GET /api/healthz
API->>Health : Route handler
Health-->>API : { status : "ok" }
API-->>Browser : 200 OK
```

**Diagram sources**
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)

## Dependency Analysis
Workspace-level dependency management and security:
- pnpm workspace enforces minimum package release age to mitigate supply-chain risks.
- Catalog pins shared versions across packages.
- Overrides remove unnecessary platform binaries to reduce image size.
- Only built dependencies are allowed for specific packages to control native builds.

```mermaid
graph LR
Root["Root package.json"]
Workspace["pnpm-workspace.yaml"]
FE["Frontend package.json"]
BE["Backend package.json"]
Root --> Workspace
Workspace --> FE
Workspace --> BE
```

**Diagram sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)
- [artifacts/job-application-master-profile/package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)

**Section sources**
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)

## Performance Considerations
- Frontend:
  - Use Vite’s production build to generate optimized bundles and assets.
  - Set BASE_PATH correctly to avoid extra redirects or 404s.
  - Serve static assets via a CDN or caching-enabled host for best performance.
- Backend:
  - Keep externalized dependencies out of the bundle to reduce memory usage.
  - Enable gzip/brotli compression at the reverse proxy layer.
  - Monitor CPU and memory; consider horizontal scaling behind a load balancer.
- Database and I/O:
  - If adding databases later, use connection pooling and read replicas where applicable.
- Caching:
  - Cache immutable assets with long-lived cache headers.
  - Use short cache times for dynamic responses.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common deployment issues and resolutions:
- Missing or invalid PORT:
  - The server requires a valid numeric PORT environment variable; otherwise, startup fails.
- Frontend base path misconfiguration:
  - If assets fail to load, verify BASE_PATH matches the deployment subpath.
- CORS errors:
  - Ensure the browser origin is allowed; CORS is enabled globally in the server configuration.
- Health checks failing:
  - Confirm the route is reachable at /api/healthz and the server is running.
- Build failures:
  - Run the workspace typecheck and build commands to catch TypeScript errors early.
  - For backend, ensure esbuild completes successfully and produces dist/index.mjs.

Operational checks:
- Validate the health endpoint returns a success response.
- Inspect logs emitted by pino-http for request details and errors.
- Verify static assets are present under dist/public after building the frontend.

**Section sources**
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)

## Conclusion
Deploy the React frontend as a static site and the Express backend as a Node.js service. Configure environment variables carefully, secure traffic with HTTPS and a reverse proxy, monitor with structured logs, and scale horizontally as needed. Use the provided build scripts and configurations to ensure consistent, optimized production outputs.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Configuration
- Required:
  - PORT: Numeric port for the API server.
- Optional:
  - BASE_PATH: Subpath for the frontend build (e.g., /app).
  - NODE_ENV: Set to production for optimized behavior in some tools.
- Security:
  - Enforce HTTPS at the reverse proxy.
  - Restrict CORS origins in production if needed.
  - Store secrets in a secrets manager; do not hardcode them.

**Section sources**
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)

### Containerization Options
- Backend:
  - Use a minimal Node.js image.
  - Copy only the built dist folder and install production dependencies if needed.
  - Expose the PORT defined in the environment.
- Frontend:
  - No container required; serve dist/public directly.
  - Optionally containerize with a lightweight HTTP server like nginx or caddy.

[No sources needed since this section provides general guidance]

### CI/CD Pipeline Integration
- Steps:
  - Install dependencies with pnpm.
  - Run workspace typecheck and build.
  - Upload frontend dist/public as static assets.
  - Package backend dist for deployment.
  - Run smoke tests against /api/healthz.
- Artifacts:
  - Preserve dist folders for rollback and audit.

[No sources needed since this section provides general guidance]

### Scaling Considerations
- Horizontal scaling:
  - Run multiple instances of the API behind a load balancer.
  - Stateless design allows easy scaling; persist state externally if added later.
- Vertical scaling:
  - Increase CPU/memory for high-throughput workloads.
- Caching:
  - Use CDN for static assets and edge caching for API responses where appropriate.

[No sources needed since this section provides general guidance]

### Step-by-Step Deployment Instructions

#### Static Site Hosting (Frontend)
- Prerequisites:
  - pnpm installed.
- Build:
  - Run the workspace build to generate optimized assets.
- Deploy:
  - Upload dist/public to your static hosting provider.
  - Ensure BASE_PATH matches your deployment path if using subpaths.
- Verify:
  - Load the root URL and confirm assets load correctly.

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [artifacts/job-application-master-profile/package.json:1-11](file://artifacts/job-application-master-profile/package.json#L1-L11)
- [artifacts/job-application-master-profile/vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)

#### Server Deployment (API Backend)
- Prerequisites:
  - Node.js runtime suitable for ESM.
  - PORT environment variable set.
- Build:
  - Run the backend build script to produce dist.
- Start:
  - Execute the start script to run the bundled server.
- Verify:
  - Call GET /api/healthz to confirm the service is healthy.

**Section sources**
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)
- [artifacts/api-server/build.mjs:1-127](file://artifacts/api-server/build.mjs#L1-L127)
- [artifacts/api-server/src/index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)

#### Reverse Proxy and HTTPS
- Place a reverse proxy (nginx, caddy, cloud load balancer) in front of the API.
- Terminate TLS at the proxy.
- Forward requests to the backend PORT.
- Serve the frontend static assets from the same domain or a CDN.

[No sources needed since this section provides general guidance]

### Monitoring Setup
- Logs:
  - The server emits structured logs via pino-http; forward to a log aggregation service.
- Health checks:
  - Implement liveness/readiness probes using /api/healthz.
- Metrics:
  - Add metrics collection if needed (e.g., request latency, error rates).

**Section sources**
- [artifacts/api-server/src/app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [artifacts/api-server/src/routes/health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)