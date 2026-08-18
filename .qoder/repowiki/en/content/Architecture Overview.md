# Architecture Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [pnpm-workspace.yaml](file://pnpm-workspace.yaml)
- [tsconfig.base.json](file://tsconfig.base.json)
- [replit.md](file://replit.md)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [package.json (frontend)](file://artifacts/job-application-master-profile/package.json)
- [app.ts](file://artifacts/api-server/src/app.ts)
- [index.ts (api server)](file://artifacts/api-server/src/index.ts)
- [routes/index.ts](file://artifacts/api-server/src/routes/index.ts)
- [package.json (api server)](file://artifacts/api-server/package.json)
- [package.json (db)](file://lib/db/package.json)
- [package.json (api-zod)](file://lib/api-zod/package.json)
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

## Introduction
This document describes the architecture of the Job Application Master Profile Builder monorepo. It explains how a React frontend collects user input through a guided questionnaire, normalizes it into a stable master profile model, and generates downloadable resumes and CVs. It also documents the backend API server, shared libraries, development tools, and the pnpm workspaces-based monorepo structure that ties everything together.

## Project Structure
The repository is a pnpm workspace containing:
- Frontend application artifact under artifacts/job-application-master-profile (React + Vite).
- Backend API server artifact under artifacts/api-server (Express).
- Shared libraries under lib (database schema/ORM, Zod schemas, API client/spec tooling).
- Scripts for automation under scripts.
- Root configuration for TypeScript, workspace packages, and security policies.

```mermaid
graph TB
subgraph "Frontend"
FE["Job Application Master Profile<br/>React + Vite"]
end
subgraph "Backend"
BE["API Server<br/>Express + Pino"]
DB["PostgreSQL<br/>Drizzle ORM"]
end
subgraph "Shared Libraries"
LIB_DB["@workspace/db"]
LIB_ZOD["@workspace/api-zod"]
end
subgraph "Tools"
SCRIPTS["@workspace/scripts"]
end
FE --> BE
BE --> DB
BE --> LIB_DB
BE --> LIB_ZOD
SCRIPTS -.-> FE
SCRIPTS -.-> BE
```

**Diagram sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:37-41](file://pnpm-workspace.yaml#L37-L41)
- [package.json (frontend):1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [package.json (api server):1-33](file://artifacts/api-server/package.json#L1-L33)
- [package.json (db):1-26](file://lib/db/package.json#L1-L26)
- [package.json (api-zod):1-13](file://lib/api-zod/package.json#L1-L13)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:37-41](file://pnpm-workspace.yaml#L37-L41)
- [replit.md:1-49](file://replit.md#L1-L49)

## Core Components
- Frontend app shell and routing: mounts the root component and error boundary; manages state for role selection, questionnaire flow, resume import, review, and resume generation.
- Questionnaire engine: defines categories, question text, and role-specific ordering to guide users through resume-relevant sections and optional job-search fields.
- Master profile normalization: maps raw answers to a strongly typed, stable data model used by all downstream consumers.
- Resume generator: transforms the normalized profile into structured documents and exports to PDF and DOCX.
- API server: Express application with logging, CORS, JSON parsing, and route mounting; currently exposes health endpoints and is wired for future services.
- Shared libraries: database schema and ORM types, Zod validation schemas, and API client/spec tooling consumed by the backend.

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeMapper.ts:42-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L222)
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [index.ts (api server):1-26](file://artifacts/api-server/src/index.ts#L1-L26)

## Architecture Overview
High-level system boundaries and interactions:
- The browser runs the React application, which orchestrates the questionnaire, stores progress locally, builds a normalized master profile, and renders resume previews and downloads.
- The backend API server provides HTTP endpoints (currently health), uses structured logging, and can integrate with shared libraries for validation and persistence.
- Shared libraries encapsulate cross-cutting concerns: database schema/ORM and Zod schemas for consistent validation across services.

```mermaid
sequenceDiagram
participant User as "User"
participant FE as "Frontend App"
participant MP as "Master Profile Normalizer"
participant RG as "Resume Generator"
participant BE as "API Server"
participant DB as "Database"
User->>FE : Fill questionnaire
FE->>MP : Normalize answers -> MasterProfile
MP-->>FE : MasterProfile
FE->>RG : Map profile -> ResumeDocument
RG-->>FE : PDF/DOCX blobs
FE-->>User : Download files / preview
Note over FE,BE : Optional integration points for saving or syncing
FE->>BE : Health/status calls (when needed)
BE->>DB : Persist/read (future)
```

**Diagram sources**
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeMapper.ts:42-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L222)
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [index.ts (api server):1-26](file://artifacts/api-server/src/index.ts#L1-L26)

## Detailed Component Analysis

### Frontend Application Shell and Flow
- Entry point mounts the root component within an error boundary and initializes styles.
- The main app component manages:
  - Role selection and category ordering.
  - Questionnaire navigation with conditional visibility and progress tracking.
  - Local storage autosave for draft continuity.
  - A “resume complete” checkpoint gating optional job-search questions.
  - Review screen with export actions (CSV, PDF, DOCX) and resume preview.
  - Resume builder view driven by the normalized master profile.

```mermaid
flowchart TD
Start(["App start"]) --> LoadDraft["Load draft from localStorage"]
LoadDraft --> RoleSelect{"Role selected?"}
RoleSelect --> |No| ShowLanding["Show landing"]
RoleSelect --> |Yes| ImportOrStart["Resume import or start questionnaire"]
ImportOrStart --> Questionnaire["Render current category"]
Questionnaire --> UpdateAnswer["Update answer map"]
UpdateAnswer --> Autosave["Autosave to localStorage"]
UpdateAnswer --> NextQ{"More visible questions?"}
NextQ --> |Yes| FocusNext["Focus next question"]
NextQ --> |No| Checkpoint{"Resume complete gate?"}
Checkpoint --> |Yes| JobSearchGate["Optional job-search questionnaire"]
Checkpoint --> |No| Review["Review screen"]
JobSearchGate --> Review
Review --> Export["Export CSV/PDF/DOCX"]
Review --> Preview["Preview resume"]
Export --> End(["Done"])
Preview --> End
```

**Diagram sources**
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)

### Master Profile Normalization
- Maintains an explicit mapping registry from questionnaire IDs to semantic fields and normalized paths.
- Provides a canonical MasterProfile type representing contact, identity, experience, education, skills, projects, certifications, achievements, publications, leadership/volunteering, languages, memberships, additional info, and non-resume application data.
- Converts lists and handles multiple entries (e.g., experiences, education, certifications) while filtering out empty sections.

```mermaid
classDiagram
class MasterProfile {
+contact
+professionalIdentity
+summary
+experience[]
+education[]
+skills
+certifications[]
+projects[]
+achievements[]
+publications[]
+leadershipVolunteering[]
+languages[]
+memberships[]
+additionalProfessionalInformation
+nonResume
}
class MappingRegistry {
+QUESTION_SEMANTIC_MAPPINGS
+getQuestionSemanticMapping(id)
}
class Normalizer {
+normalizeAnswerMap(input)
+masterProfileFromAnswers(answers)
}
MappingRegistry --> Normalizer : "used by"
Normalizer --> MasterProfile : "produces"
```

**Diagram sources**
- [masterProfile.ts:19-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L19-L192)
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

**Section sources**
- [masterProfile.ts:19-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L19-L192)
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

### Resume Generation
- Maps the normalized MasterProfile into a structured ResumeDocument with header, summary, and categorized sections.
- Exports to PDF using jsPDF with page management, footers, and section rendering.
- Exports to DOCX using docx with headings, bullet points, and spacing.

```mermaid
sequenceDiagram
participant UI as "Review/Builder UI"
participant Mapper as "resumeMapper"
participant Doc as "ResumeDocument"
participant PDF as "jsPDF"
participant DOCX as "docx"
UI->>Mapper : mapResume(profile, settings)
Mapper-->>UI : ResumeDocument
UI->>PDF : downloadResumePdf(doc, mode, settings)
PDF-->>UI : Blob download
UI->>DOCX : downloadResumeDocx(doc, mode, settings)
DOCX-->>UI : Blob download
```

**Diagram sources**
- [resumeMapper.ts:42-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L222)

**Section sources**
- [resumeMapper.ts:42-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L222)

### Backend API Server
- Express app configured with structured request/response logging via Pino, CORS, and JSON/url parsers.
- Mounts routes under /api; currently includes a health router.
- Entrypoint validates PORT environment variable and starts listening with logging.

```mermaid
graph LR
Client["Client"] --> |HTTP| App["Express App"]
App --> |Middleware| Logger["Pino HTTP Logger"]
App --> |Routes| Router["/api routes"]
Router --> Health["Health endpoint"]
```

**Diagram sources**
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [routes/index.ts:1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [index.ts (api server):1-26](file://artifacts/api-server/src/index.ts#L1-L26)

**Section sources**
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)
- [routes/index.ts:1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [index.ts (api server):1-26](file://artifacts/api-server/src/index.ts#L1-L26)

### Monorepo Configuration and Shared Tooling
- Workspace definition groups artifacts, libraries, and scripts; enforces minimum package release age for supply-chain safety.
- Root TypeScript base config standardizes module resolution, strictness, and target across packages.
- Frontend depends on shared workspace packages (e.g., api-client-react) and dev dependencies for UI components and build tooling.
- Backend depends on shared db and api-zod packages for schema and validation.

```mermaid
graph TB
Root["Workspace Root"]
FE["Frontend Package"]
BE["Backend Package"]
LibDB["@workspace/db"]
LibZod["@workspace/api-zod"]
Scripts["@workspace/scripts"]
Root --> FE
Root --> BE
Root --> LibDB
Root --> LibZod
Root --> Scripts
FE --> LibZod
BE --> LibDB
BE --> LibZod
```

**Diagram sources**
- [pnpm-workspace.yaml:37-41](file://pnpm-workspace.yaml#L37-L41)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [package.json (frontend):1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [package.json (api server):1-33](file://artifacts/api-server/package.json#L1-L33)
- [package.json (db):1-26](file://lib/db/package.json#L1-L26)
- [package.json (api-zod):1-13](file://lib/api-zod/package.json#L1-L13)

**Section sources**
- [pnpm-workspace.yaml:1-160](file://pnpm-workspace.yaml#L1-L160)
- [tsconfig.base.json:1-27](file://tsconfig.base.json#L1-L27)
- [package.json (frontend):1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [package.json (api server):1-33](file://artifacts/api-server/package.json#L1-L33)
- [package.json (db):1-26](file://lib/db/package.json#L1-L26)
- [package.json (api-zod):1-13](file://lib/api-zod/package.json#L1-L13)

## Dependency Analysis
- Frontend-to-backend integration:
  - The frontend currently performs local processing and file generation without requiring the backend for core functionality.
  - The backend exposes a health endpoint under /api and is prepared for future integrations (e.g., saving profiles, syncing with external services).
- Shared library usage:
  - Backend consumes @workspace/db for schema/ORM and @workspace/api-zod for validation.
  - Frontend references @workspace/api-client-react for generated API clients when backend endpoints are available.

```mermaid
graph TB
FE["Frontend"]
BE["Backend"]
DBLib["@workspace/db"]
ZODLib["@workspace/api-zod"]
FE --> |"HTTP (optional)"| BE
BE --> DBLib
BE --> ZODLib
```

**Diagram sources**
- [package.json (frontend):1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [package.json (api server):1-33](file://artifacts/api-server/package.json#L1-L33)
- [package.json (db):1-26](file://lib/db/package.json#L1-L26)
- [package.json (api-zod):1-13](file://lib/api-zod/package.json#L1-L13)

**Section sources**
- [package.json (frontend):1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)
- [package.json (api server):1-33](file://artifacts/api-server/package.json#L1-L33)

## Performance Considerations
- Frontend:
  - Uses memoization for derived data (categories, counts) to avoid unnecessary recalculations during questionnaire navigation.
  - Autosaves to localStorage with debounced writes to reduce I/O overhead.
  - Generates PDF/DOCX client-side to minimize network latency and enable offline use.
- Backend:
  - Structured logging via Pino reduces overhead and improves observability.
  - Minimal middleware surface keeps request handling fast.
- Build and workspace:
  - pnpm workspace enables efficient dependency hoisting and incremental builds.
  - Strict TypeScript settings catch issues early, reducing runtime errors.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Environment variables:
  - Ensure PORT is set for the API server; missing or invalid values will prevent startup.
- Local storage:
  - If drafts do not persist, check browser storage permissions and quotas; the app falls back gracefully if writes fail.
- Network requests:
  - If integrating with the backend, verify CORS is enabled and routes are mounted under /api.
- Type checks:
  - Run full typecheck across packages to catch mismatches between shared libraries and consumers.

**Section sources**
- [index.ts (api server):1-26](file://artifacts/api-server/src/index.ts#L1-L26)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [app.ts:1-35](file://artifacts/api-server/src/app.ts#L1-L35)

## Conclusion
The monorepo cleanly separates concerns: a React frontend drives the user experience and local resume generation, while a lightweight Express backend provides infrastructure for future services and integrations. Shared libraries enforce consistency across schema and validation. The pnpm workspace setup, strict TypeScript configuration, and robust logging form a solid foundation for scalability, security, and maintainability. As features evolve, the existing boundaries make it straightforward to add persistent storage, authentication, and advanced automation workflows while preserving the core offline-first resume building experience.