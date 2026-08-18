# Shared Libraries

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [pnpm-workspace.yaml](file://pnpm-workspace.yaml)
- [lib/api-client-react/package.json](file://lib/api-client-react/package.json)
- [lib/api-client-react/src/index.ts](file://lib/api-client-react/src/index.ts)
- [lib/api-spec/package.json](file://lib/api-spec/package.json)
- [lib/api-spec/openapi.yaml](file://lib/api-spec/openapi.yaml)
- [lib/api-zod/package.json](file://lib/api-zod/package.json)
- [lib/api-zod/src/index.ts](file://lib/api-zod/src/index.ts)
- [lib/db/package.json](file://lib/db/package.json)
- [lib/db/src/index.ts](file://lib/db/src/index.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document describes the shared libraries that provide reusable functionality across the monorepo. It focuses on:
- The React API client library with hooks for consuming APIs, error handling patterns, and type safety.
- The OpenAPI-based API specifications and code generation pipeline.
- Zod validation schemas for runtime type checking derived from the API spec.
- The database abstraction layer built on Drizzle ORM with PostgreSQL.
It also covers version management via pnpm workspaces and catalogs, dependency sharing strategies, best practices for extending these libraries, usage examples in different contexts, and guidelines to maintain consistency across the codebase.

## Project Structure
The shared libraries live under lib/ and are organized by concern:
- api-spec: Single source of truth for API contracts (OpenAPI).
- api-zod: Generated Zod schemas and types from the API spec.
- api-client-react: Generated React Query hooks and utilities for API consumption.
- db: Database schema definitions and a typed Drizzle client.

```mermaid
graph TB
A["api-spec<br/>openapi.yaml"] --> B["api-zod<br/>generated Zod schemas/types"]
A --> C["api-client-react<br/>generated hooks & types"]
D["db<br/>Drizzle schema + client"] --> E["Artifacts/Apps<br/>consume db client"]
C --> F["Artifacts/Apps<br/>use React hooks"]
B --> F
B --> E
```

**Diagram sources**
- [lib/api-spec/openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [lib/api-zod/src/index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [lib/api-client-react/src/index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [lib/db/src/index.ts:1-17](file://lib/db/src/index.ts#L1-L17)

**Section sources**
- [package.json:1-20](file://package.json#L1-L20)
- [pnpm-workspace.yaml:37-68](file://pnpm-workspace.yaml#L37-L68)

## Core Components
- API Specification (OpenAPI): Defines endpoints, tags, and schemas used as the contract between clients and server.
- Zod Schemas: Runtime validation and TypeScript types generated from the OpenAPI spec.
- React API Client: Generated hooks and utilities for fetching data with React Query integration; exposes configuration helpers for base URL and auth token retrieval.
- Database Abstraction: Typed Drizzle client over PostgreSQL with exported schema for consistent DB access.

**Section sources**
- [lib/api-spec/openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [lib/api-zod/src/index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [lib/api-client-react/src/index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [lib/db/src/index.ts:1-17](file://lib/db/src/index.ts#L1-L17)

## Architecture Overview
The system follows a contract-first approach:
- The OpenAPI spec is the single source of truth.
- Code generation produces Zod schemas/types and React Query hooks.
- Applications consume both the generated hooks and Zod schemas for end-to-end type safety.
- The database layer provides a typed interface to PostgreSQL using Drizzle ORM.

```mermaid
sequenceDiagram
participant App as "Application"
participant Hooks as "React API Client"
participant Fetch as "Custom Fetch"
participant Server as "API Server"
participant DB as "Database"
App->>Hooks : Call generated hook
Hooks->>Fetch : Request with base URL + auth
Fetch->>Server : HTTP GET /healthz
Server->>DB : Read health status
DB-->>Server : HealthStatus
Server-->>Fetch : JSON response
Fetch-->>Hooks : Parsed data
Hooks-->>App : Typed result + loading/error state
```

**Diagram sources**
- [lib/api-client-react/src/index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [lib/api-spec/openapi.yaml:13-26](file://lib/api-spec/openapi.yaml#L13-L26)
- [lib/db/src/index.ts:1-17](file://lib/db/src/index.ts#L1-L17)

## Detailed Component Analysis

### API Specification (OpenAPI)
- Purpose: Central contract defining endpoints and data models.
- Key elements:
  - Base path configured for server routing.
  - Health endpoint returning a structured status object.
  - Schema definition for responses consumed by clients.
- Generation: Used by Orval to produce types and hooks for the React client and Zod schemas for validation.

Best practices:
- Keep titles stable to avoid import path breakage.
- Version the spec explicitly and update incrementally.
- Use tags to group operations and improve generated documentation.

**Section sources**
- [lib/api-spec/openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [lib/api-spec/package.json:1-12](file://lib/api-spec/package.json#L1-L12)

### Zod Validation Schemas
- Purpose: Provide runtime validation and TypeScript types derived from the API spec.
- Exports: Aggregated from generated modules for convenient imports.
- Usage: Validate API responses and form inputs at runtime to ensure data integrity.

Guidelines:
- Always validate external data before use.
- Prefer using generated schemas for API payloads to keep types in sync.
- Extend or wrap schemas when domain-specific rules are needed.

**Section sources**
- [lib/api-zod/src/index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [lib/api-zod/package.json:1-13](file://lib/api-zod/package.json#L1-L13)

### React API Client Library
- Purpose: Generate React Query hooks and utilities for calling the API with strong typing.
- Exposes:
  - Generated hooks and types from the API spec.
  - Configuration functions to set the base URL and an asynchronous token getter for authorization headers.
- Typical flow:
  - Configure base URL and token getter once at app bootstrap.
  - Use generated hooks in components to fetch data with automatic caching, retries, and error states.

Error handling patterns:
- Rely on React Query’s built-in error states and retry policies.
- Normalize errors at the fetch layer if needed.
- Surface user-friendly messages in UI while preserving technical details for logging.

Type safety:
- End-to-end types from OpenAPI to hooks and Zod schemas.
- Avoid manual casting; rely on generated types for requests and responses.

Usage examples:
- In a React component, call the generated hook to fetch health status and render based on loading and error states.
- For mutations, use the generated mutation hook with input validated by Zod schemas.

**Section sources**
- [lib/api-client-react/src/index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [lib/api-client-react/package.json:1-16](file://lib/api-client-react/package.json#L1-L16)

### Database Abstraction Layer
- Purpose: Provide a typed, centralized database client and schema exports.
- Implementation:
  - Uses Drizzle ORM with PostgreSQL.
  - Validates environment configuration for the database connection string.
  - Exports a pool and a typed drizzle instance along with schema definitions.

Operational notes:
- Ensure DATABASE_URL is set before initialization.
- Use the exported schema for migrations and queries to maintain consistency.
- Encapsulate all DB access through this module to centralize configuration and reuse connections.

**Section sources**
- [lib/db/src/index.ts:1-17](file://lib/db/src/index.ts#L1-L17)
- [lib/db/package.json:1-26](file://lib/db/package.json#L1-L26)

## Dependency Analysis
- Workspace-level tooling:
  - pnpm workspace defines packages and catalogs for shared dependencies.
  - Catalog pins versions for critical packages like React, TypeScript, Drizzle, and Zod.
- Library dependencies:
  - api-client-react depends on React Query and requires React as a peer dependency.
  - api-zod depends on Zod for runtime validation.
  - db depends on Drizzle ORM, PostgreSQL driver, and Zod for schema validation.
  - api-spec uses Orval for code generation from OpenAPI.

```mermaid
graph LR
WS["Workspace Catalog<br/>pnpm-workspace.yaml"] --> RQ["@tanstack/react-query"]
WS --> Z["Zod"]
WS --> DR["Drizzle ORM"]
WS --> PG["PostgreSQL Driver"]
L1["api-client-react"] --> RQ
L2["api-zod"] --> Z
L3["db"] --> DR
L3 --> PG
L3 --> Z
L4["api-spec"] --> ORV["Orval"]
```

**Diagram sources**
- [pnpm-workspace.yaml:43-68](file://pnpm-workspace.yaml#L43-L68)
- [lib/api-client-react/package.json:1-16](file://lib/api-client-react/package.json#L1-L16)
- [lib/api-zod/package.json:1-13](file://lib/api-zod/package.json#L1-L13)
- [lib/db/package.json:1-26](file://lib/db/package.json#L1-L26)
- [lib/api-spec/package.json:1-12](file://lib/api-spec/package.json#L1-L12)

**Section sources**
- [pnpm-workspace.yaml:43-68](file://pnpm-workspace.yaml#L43-L68)
- [lib/api-client-react/package.json:1-16](file://lib/api-client-react/package.json#L1-L16)
- [lib/api-zod/package.json:1-13](file://lib/api-zod/package.json#L1-L13)
- [lib/db/package.json:1-26](file://lib/db/package.json#L1-L26)
- [lib/api-spec/package.json:1-12](file://lib/api-spec/package.json#L1-L12)

## Performance Considerations
- Use generated React Query hooks to leverage caching, deduplication, and background refetching.
- Configure appropriate stale times and retry policies per endpoint characteristics.
- Validate payloads early with Zod to reduce unnecessary network calls and processing.
- Reuse the database connection pool provided by the db module to minimize overhead.
- Keep the OpenAPI spec minimal and precise to reduce generated payload sizes and improve clarity.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing database configuration:
  - Symptom: Initialization fails due to missing DATABASE_URL.
  - Resolution: Set DATABASE_URL in the environment before starting the service.
- Incorrect base URL or auth token:
  - Symptom: Network errors or 401/403 responses.
  - Resolution: Ensure base URL is set correctly and the token getter returns a valid token asynchronously.
- Type mismatches after API changes:
  - Symptom: TypeScript errors in generated code or runtime validation failures.
  - Resolution: Regenerate artifacts from the updated OpenAPI spec and re-run type checks.

**Section sources**
- [lib/db/src/index.ts:7-11](file://lib/db/src/index.ts#L7-L11)
- [lib/api-client-react/src/index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)

## Conclusion
This monorepo adopts a contract-first architecture centered on an OpenAPI specification. Generated Zod schemas and React Query hooks ensure end-to-end type safety and efficient data fetching. The database abstraction provides a consistent, typed interface to PostgreSQL. Using pnpm workspaces and catalogs keeps dependencies synchronized and secure. Following the outlined best practices will help maintain consistency, reliability, and performance across applications consuming these shared libraries.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Version Management and Dependency Sharing
- Use pnpm workspace catalogs to pin shared dependency versions centrally.
- Enforce minimum release age to mitigate supply-chain risks.
- Pin peer dependencies where necessary (e.g., React) to ensure compatibility across consumers.

**Section sources**
- [pnpm-workspace.yaml:1-35](file://pnpm-workspace.yaml#L1-L35)
- [pnpm-workspace.yaml:43-68](file://pnpm-workspace.yaml#L43-L68)

### Best Practices for Extending Libraries
- Update the OpenAPI spec first, then regenerate artifacts for Zod and React client.
- Add new endpoints and schemas consistently with existing tags and naming conventions.
- Export only stable interfaces from each library; keep internal modules private.
- Validate all external inputs with Zod before processing or persisting.
- Centralize database access via the db module; avoid ad-hoc connections in apps.

[No sources needed since this section provides general guidance]

### Usage Examples Across Contexts
- React application:
  - Configure base URL and token getter once at startup.
  - Use generated hooks to fetch and mutate data; handle loading and error states via React Query.
- Node.js service:
  - Import Zod schemas to validate incoming request bodies and outgoing responses.
  - Use the db client for typed queries and transactions.
- Scripts and tools:
  - Leverage generated types for consistent data handling in automation scripts.

[No sources needed since this section provides general guidance]