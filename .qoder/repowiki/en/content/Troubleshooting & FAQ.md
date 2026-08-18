# Troubleshooting & FAQ

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [replit.md](file://replit.md)
- [vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [error-boundary.tsx](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx)
- [custom-fetch.ts](file://lib/api-client-react/src/custom-fetch.ts)
- [app.ts](file://artifacts/api-server/src/app.ts)
- [index.ts](file://artifacts/api-server/src/index.ts)
- [logger.ts](file://artifacts/api-server/src/lib/logger.ts)
- [health.ts](file://artifacts/api-server/src/routes/health.ts)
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
This document provides a comprehensive troubleshooting and FAQ guide for the project, covering setup, development, and production usage across both frontend (React + Vite) and backend (Express API server). It includes step-by-step resolutions for common issues, debugging techniques, performance optimization strategies, browser compatibility notes, error message meanings, logs analysis guidance, diagnostic tools usage, and when to seek additional help.

## Project Structure
The repository is a pnpm workspace containing:
- Frontend app: artifacts/job-application-master-profile (React + Vite)
- Backend API server: artifacts/api-server (Express 5, Pino logging)
- Shared libraries: lib/* (API client, Zod schemas, DB types)
- Scripts and tooling at the root

Key operational notes:
- Use pnpm; other package managers are blocked by a preinstall script.
- The API server requires a PORT environment variable and listens on that port.
- The frontend dev server reads PORT and BASE_PATH from environment variables.

```mermaid
graph TB
subgraph "Frontend"
FE_Vite["Vite Dev Server<br/>port from PORT env"]
FE_App["React App<br/>App.tsx"]
FE_ErrorBoundary["Error Boundary<br/>error-boundary.tsx"]
end
subgraph "Backend"
BE_Index["Server Entry<br/>index.ts"]
BE_App["Express App<br/>app.ts"]
BE_Routes["Routes<br/>routes/index.ts"]
BE_Health["Health Endpoint<br/>routes/health.ts"]
BE_Logger["Pino Logger<br/>lib/logger.ts"]
end
FE_App --> FE_ErrorBoundary
FE_App --> FE_Vite
FE_Vite --> |"HTTP requests"| BE_Index
BE_Index --> BE_App
BE_App --> BE_Routes
BE_Routes --> BE_Health
BE_App --> BE_Logger
```

**Diagram sources**
- [vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)
- [index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [logger.ts:1-21](file://artifacts/api-server/src/lib/logger.ts#L1-L21)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [replit.md:5-19](file://replit.md#L5-L19)

## Core Components
- Frontend runtime entry wraps the app with an ErrorBoundary and configures React’s createRoot to log caught errors without triggering the dev overlay.
- The main application orchestrates questionnaire flow, local storage persistence, resume generation, and optional job-search questionnaire gating.
- Backend Express app sets up logging, CORS, JSON parsing, and mounts routes under /api.
- Health endpoint validates responses using shared Zod schema and returns status ok.

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [error-boundary.tsx:1-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L1-L106)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)

## Architecture Overview
The system follows a simple client-server model:
- The Vite dev server serves the React UI and proxies or calls the API server under /api.
- The API server uses Express with Pino for structured logging and exposes health checks.
- Shared Zod schemas ensure consistent request/response validation between frontend and backend.

```mermaid
sequenceDiagram
participant User as "User Browser"
participant Vite as "Vite Dev Server"
participant React as "React App"
participant API as "Express API Server"
participant Health as "/api/healthz"
participant Logger as "Pino Logger"
User->>Vite : Open app
Vite-->>User : HTML/CSS/JS
User->>React : Interact (e.g., start profile)
React->>API : HTTP GET /api/healthz
API->>Logger : Log request
API->>Health : Route handler
Health-->>API : {status : "ok"}
API-->>React : JSON response
React-->>User : Update UI
```

**Diagram sources**
- [vite.config.ts:19-69](file://artifacts/job-application-master-profile/vite.config.ts#L19-L69)
- [index.ts:18-25](file://artifacts/api-server/src/index.ts#L18-L25)
- [app.ts:9-32](file://artifacts/api-server/src/app.ts#L9-L32)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [logger.ts:5-20](file://artifacts/api-server/src/lib/logger.ts#L5-L20)

## Detailed Component Analysis

### Frontend Error Handling and Recovery
- React createRoot is configured to log caught errors with component stack traces.
- ErrorBoundary catches render-time errors, shows a friendly fallback, and allows recovery via reset.
- In development, error messages are exposed in the fallback UI to aid debugging.

```mermaid
flowchart TD
Start(["Render"]) --> TryRender["Render children"]
TryRender --> |Error thrown| CatchErr["ErrorBoundary catches error"]
CatchErr --> ShowFallback["Show fallback UI"]
ShowFallback --> UserAction{"User clicks 'Try again'?"}
UserAction --> |Yes| Reset["Reset error state"]
Reset --> TryRender
UserAction --> |No| End(["Stays on fallback"])
```

**Diagram sources**
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)

**Section sources**
- [error-boundary.tsx:1-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L1-L106)
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)

### Application Flow and Local Persistence
- The app loads a draft from localStorage, persists answers and progress, and navigates through categories.
- A “resume complete” gate prompts users to opt into job-search questions before proceeding.
- CSV export and resume downloads are available from the review screen.

```mermaid
sequenceDiagram
participant U as "User"
participant A as "App.tsx"
participant LS as "localStorage"
U->>A : Open app
A->>LS : Load draft
LS-->>A : Draft data
U->>A : Answer questions
A->>LS : Save draft (debounced)
U->>A : Advance to next category
A->>U : Render next section
U->>A : Review and download
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)
- [App.tsx:752-780](file://artifacts/job-application-master-profile/src/App.tsx#L752-L780)

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)
- [App.tsx:752-780](file://artifacts/job-application-master-profile/src/App.tsx#L752-L780)

### API Server Setup and Logging
- The server enforces a valid PORT environment variable and starts listening with error handling.
- Pino middleware logs requests/responses with redacted sensitive headers.
- Routes are mounted under /api; health check validates response shape.

```mermaid
flowchart TD
Start(["Process start"]) --> CheckPort["Validate PORT env"]
CheckPort --> Valid{"PORT valid?"}
Valid --> |No| Exit["Throw error and exit"]
Valid --> |Yes| Listen["Listen on PORT"]
Listen --> Ready{"Listening success?"}
Ready --> |No| LogErr["Log error and exit"]
Ready --> |Yes| Serve["Serve requests"]
```

**Diagram sources**
- [index.ts:4-25](file://artifacts/api-server/src/index.ts#L4-L25)
- [app.ts:9-32](file://artifacts/api-server/src/app.ts#L9-L32)
- [logger.ts:5-20](file://artifacts/api-server/src/lib/logger.ts#L5-L20)

**Section sources**
- [index.ts:1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [logger.ts:1-21](file://artifacts/api-server/src/lib/logger.ts#L1-L21)

### API Client Error Modeling
- The API client normalizes HTTP errors into typed ApiError objects with status, headers, and parsed body.
- ResponseParseError captures JSON parse failures with raw body and cause.
- Error messages are built from status, text, and structured fields like title/detail/message.

```mermaid
classDiagram
class ApiError {
+string name
+number status
+string statusText
+unknown data
+Headers headers
+Response response
+string method
+string url
}
class ResponseParseError {
+string name
+number status
+string statusText
+Headers headers
+Response response
+string method
+string url
+string rawBody
+unknown cause
}
ApiError <|-- ResponseParseError : "extends"
```

**Diagram sources**
- [custom-fetch.ts:151-234](file://lib/api-client-react/src/custom-fetch.ts#L151-L234)

**Section sources**
- [custom-fetch.ts:147-291](file://lib/api-client-react/src/custom-fetch.ts#L147-L291)

## Dependency Analysis
- Workspace scripts enforce pnpm usage and provide typecheck/build commands across packages.
- Frontend depends on Vite plugins for error overlays and Tailwind CSS.
- Backend depends on Express 5, CORS, Pino, and Drizzle ORM; uses shared Zod schemas for validation.

```mermaid
graph LR
Root["Workspace package.json"] --> FE["@workspace/job-application-master-profile"]
Root --> BE["@workspace/api-server"]
FE --> FE_Deps["Vite, React, Tailwind, Plugins"]
BE --> BE_Deps["Express, CORS, Pino, Drizzle"]
FE --> Libs["Shared libs (api-client-react, api-zod, db)"]
BE --> Libs
```

**Diagram sources**
- [package.json:1-20](file://package.json#L1-L20)
- [artifacts/job-application-master-profile/package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [artifacts/job-application-master-profile/package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [artifacts/api-server/package.json:1-33](file://artifacts/api-server/package.json#L1-L33)

## Performance Considerations
- Frontend:
  - Avoid excessive re-renders in the questionnaire flow; memoize derived values where possible.
  - Debounce heavy operations (e.g., large PDF/DOCX generation) and consider web workers if needed.
  - Keep bundle size small by lazy-loading heavy modules (e.g., PDF/DOCX generators).
- Backend:
  - Use Pino’s structured logging efficiently; avoid logging large payloads.
  - Ensure database queries are indexed and minimal; use Drizzle query optimizations.
  - Enable compression and caching headers for static assets served by the API server if used for hosting the frontend build.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Setup Issues
- Using the wrong package manager:
  - Symptom: Installation fails with a message instructing to use pnpm.
  - Resolution: Install dependencies with pnpm; do not use npm or yarn.
- Missing or invalid PORT for API server:
  - Symptom: Server throws an error indicating PORT is required or invalid.
  - Resolution: Set a valid numeric PORT environment variable before starting the server.
- Invalid PORT for Vite dev server:
  - Symptom: Build/dev startup fails due to invalid PORT value.
  - Resolution: Ensure PORT is a positive integer; default is 5173 if unset.

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [index.ts:4-16](file://artifacts/api-server/src/index.ts#L4-L16)
- [vite.config.ts:8-15](file://artifacts/job-application-master-profile/vite.config.ts#L8-L15)

### Development Workflow
- Running the API server:
  - Use the provided script to set NODE_ENV and run build/start.
- Running the frontend dev server:
  - Use the Vite dev script; it binds to 0.0.0.0 and respects PORT/BASE_PATH.
- Typechecking:
  - Run the workspace typecheck command to validate all packages.

**Section sources**
- [replit.md:5-12](file://replit.md#L5-L12)
- [artifacts/api-server/package.json:6-10](file://artifacts/api-server/package.json#L6-L10)
- [artifacts/job-application-master-profile/package.json:6-10](file://artifacts/job-application-master-profile/package.json#L6-L10)
- [vite.config.ts:19-69](file://artifacts/job-application-master-profile/vite.config.ts#L19-L69)

### Frontend Debugging
- Errors during rendering:
  - The ErrorBoundary displays a user-friendly message and logs details in development.
  - Use the “Try again” button to reset and recover.
- Network errors:
  - API client wraps errors with status, headers, and parsed body; inspect ApiError properties.
  - For JSON parse failures, ResponseParseError includes rawBody and cause.

**Section sources**
- [error-boundary.tsx:38-65](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L38-L65)
- [error-boundary.tsx:77-83](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L77-L83)
- [custom-fetch.ts:151-234](file://lib/api-client-react/src/custom-fetch.ts#L151-L234)

### Backend Debugging
- Request/response logging:
  - Pino middleware logs method, URL, and status code; sensitive headers are redacted.
  - Adjust LOG_LEVEL to capture more verbose logs if needed.
- Health check:
  - Use GET /api/healthz to verify the server is running and responding correctly.

**Section sources**
- [app.ts:9-27](file://artifacts/api-server/src/app.ts#L9-L27)
- [logger.ts:5-20](file://artifacts/api-server/src/lib/logger.ts#L5-L20)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)

### Production Usage
- Environment variables:
  - Ensure PORT is set for both frontend and backend.
  - Configure BASE_PATH if serving behind a reverse proxy or subpath.
- Static asset hosting:
  - The Vite build outputs to dist/public; serve these files via your preferred server or integrate with the API server.

**Section sources**
- [vite.config.ts:17-20](file://artifacts/job-application-master-profile/vite.config.ts#L17-L20)
- [vite.config.ts:52-55](file://artifacts/job-application-master-profile/vite.config.ts#L52-L55)

### Browser Compatibility
- Modern browsers supported by Vite and React:
  - Ensure polyfills are included if targeting older browsers.
  - Test file downloads (CSV, PDF, DOCX) in target browsers; some environments may restrict Blob URLs.

[No sources needed since this section provides general guidance]

### Logs Analysis
- Frontend logs:
  - Console errors include component stacks from createRoot and ErrorBoundary.
- Backend logs:
  - Pino logs contain request IDs, methods, URLs, and status codes; sensitive headers are redacted.
  - In development, pretty-printed logs improve readability.

**Section sources**
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)
- [error-boundary.tsx:77-83](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L77-L83)
- [logger.ts:5-20](file://artifacts/api-server/src/lib/logger.ts#L5-L20)

### Diagnostic Tools
- Frontend:
  - Use browser DevTools Network tab to inspect API calls and responses.
  - Inspect localStorage keys for saved drafts and clear them if corrupted.
- Backend:
  - Call /api/healthz to confirm service readiness.
  - Increase LOG_LEVEL to debug detailed request flows.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [logger.ts:5-20](file://artifacts/api-server/src/lib/logger.ts#L5-L20)

### When to Seek Additional Help
- If errors persist after verifying environment variables, ports, and logs, collect:
  - Frontend console errors and network logs.
  - Backend Pino logs around the time of failure.
  - Steps to reproduce and environment details (OS, Node version, browser).

[No sources needed since this section provides general guidance]

## Conclusion
This guide consolidates common issues and their resolutions across setup, development, and production. By following the troubleshooting steps, leveraging logging and diagnostics, and understanding error models, you can quickly identify and fix problems. For persistent issues, gather logs and environment details to expedite support.

## Appendices

### Frequently Asked Questions (FAQ)

- How do I start the API server?
  - Use the provided script which sets NODE_ENV and runs build/start. Ensure PORT is set.

- How do I run the frontend locally?
  - Use the Vite dev script; it binds to 0.0.0.0 and reads PORT/BASE_PATH.

- Where is my data saved?
  - Answers and progress are stored in localStorage under a specific key; clearing storage resets the draft.

- How do I verify the API is healthy?
  - Call GET /api/healthz; expect a JSON response with status ok.

- What should I do if the server refuses to start?
  - Verify PORT is a valid positive integer; check logs for binding errors.

- Why do I see CORS errors?
  - Ensure the API server has CORS enabled and the origin matches your frontend host.

- How do I reduce bundle size?
  - Lazy-load heavy modules (PDF/DOCX), remove unused dependencies, and optimize assets.

- How do I enable more verbose logs?
  - Set LOG_LEVEL to debug or trace in the backend environment.

**Section sources**
- [replit.md:5-12](file://replit.md#L5-L12)
- [vite.config.ts:19-69](file://artifacts/job-application-master-profile/vite.config.ts#L19-L69)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [index.ts:4-16](file://artifacts/api-server/src/index.ts#L4-L16)
- [app.ts:28-32](file://artifacts/api-server/src/app.ts#L28-L32)
- [logger.ts:5-20](file://artifacts/api-server/src/lib/logger.ts#L5-L20)