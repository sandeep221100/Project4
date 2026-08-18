# API Specifications

<cite>
**Referenced Files in This Document**
- [openapi.yaml](file://lib/api-spec/openapi.yaml)
- [orval.config.ts](file://lib/api-spec/orval.config.ts)
- [package.json](file://lib/api-spec/package.json)
- [custom-fetch.ts](file://lib/api-client-react/src/custom-fetch.ts)
- [index.ts](file://lib/api-client-react/src/index.ts)
- [package.json](file://lib/api-client-react/package.json)
- [package.json](file://lib/api-zod/package.json)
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
This document describes the OpenAPI-based contract used to define the API surface between frontend and backend services. It covers schema definitions, endpoint specifications, request/response models, validation rules, and how these specs drive code generation for TypeScript types and React Query clients. It also provides guidance on adding new endpoints, updating schemas, maintaining version compatibility, and ensuring design consistency across the API surface.

## Project Structure
The API specification and code generation are centralized under lib/api-spec. The spec defines endpoints and shared schemas, while Orval generates:
- A React Query client with typed hooks and functions
- Zod schemas and TypeScript types for runtime validation and compile-time safety

```mermaid
graph TB
subgraph "API Spec"
OAS["openapi.yaml"]
ORVAL["orval.config.ts"]
PKG_SPEC["package.json (codegen script)"]
end
subgraph "React Client"
IDX["src/index.ts"]
FETCH["src/custom-fetch.ts"]
GEN_CLIENT["generated/* (React Query client)"]
end
subgraph "Zod Types"
PKG_ZOD["package.json (zod package)"]
GEN_TYPES["generated/types/* (TS + Zod)"]
end
OAS --> ORVAL
ORVAL --> GEN_CLIENT
ORVAL --> GEN_TYPES
IDX --> GEN_CLIENT
IDX --> FETCH
PKG_SPEC --> ORVAL
PKG_ZOD --> GEN_TYPES
```

**Diagram sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [package.json:1-12](file://lib/api-spec/package.json#L1-L12)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [package.json:1-13](file://lib/api-zod/package.json#L1-L13)

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [package.json:1-12](file://lib/api-spec/package.json#L1-L12)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [package.json:1-13](file://lib/api-zod/package.json#L1-L13)

## Core Components
- OpenAPI Specification: Defines the API contract including paths, operations, tags, and reusable schemas.
- Orval Configuration: Orchestrates code generation for both a React Query client and Zod/TypeScript schemas from the same OpenAPI file.
- Generated React Query Client: Provides typed hooks and functions that call the backend via a custom fetch implementation.
- Custom Fetch Implementation: Centralizes base URL configuration, bearer token injection, response parsing, error handling, and content-type negotiation.
- Zod Schemas and Types: Provide runtime validation and strongly-typed models derived from the OpenAPI schemas.

Key responsibilities:
- openapi.yaml: Single source of truth for API contracts.
- orval.config.ts: Maps the spec into multiple outputs (React client, Zod/TS).
- custom-fetch.ts: Encapsulates HTTP behavior and error modeling.
- index.ts: Re-exports generated APIs and fetch utilities for consumers.

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)

## Architecture Overview
The architecture follows a contract-first approach:
- Authors update openapi.yaml to evolve the API.
- Orval regenerates typed clients and schemas.
- Frontend consumes generated React Query hooks and Zod validators.
- Backend implements routes that conform to the OpenAPI spec.

```mermaid
sequenceDiagram
participant FE as "Frontend App"
participant RC as "Generated React Client"
participant CF as "Custom Fetch"
participant BE as "Backend Server"
FE->>RC : Call generated hook/function
RC->>CF : Build request (method, path, headers, body)
CF->>BE : HTTP request (with optional Bearer token)
BE-->>CF : Response (JSON/text/blob)
CF-->>RC : Parse body / throw ApiError on non-OK
RC-->>FE : Typed data or error
```

**Diagram sources**
- [orval.config.ts:16-42](file://lib/api-spec/orval.config.ts#L16-L42)
- [custom-fetch.ts:325-371](file://lib/api-client-react/src/custom-fetch.ts#L325-L371)

## Detailed Component Analysis

### OpenAPI Specification
- Versioning and metadata: Declares OpenAPI version, title, version, and description.
- Base server: Configures a relative base path for all endpoints.
- Tags: Organize operations by domain (e.g., health).
- Paths and Operations: Define endpoints, operation IDs, summaries, descriptions, and responses.
- Shared Schemas: Centralize reusable data models referenced by responses.

Example elements:
- Health check endpoint with a simple status object schema.
- Responses reference shared schemas for consistent modeling.

Guidelines:
- Keep titles stable to avoid breaking generated import paths.
- Use descriptive operationId values for clear generated function names.
- Prefer reusable components/schemas for repeated structures.

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)

### Orval Configuration and Code Generation
Orval is configured to generate two outputs from the same OpenAPI file:
- React Query client:
  - Uses split mode to organize generated files.
  - Sets a base URL for requests.
  - Integrates a custom fetch mutator for authentication and parsing.
- Zod schemas and TypeScript types:
  - Generates TS types and Zod validators.
  - Enables coercion for query/param/body/response types.
  - Supports Date and BigInt usage.

Generation workflow:
- Run the codegen script to regenerate outputs whenever the spec changes.
- Ensure clean output to avoid stale artifacts.

Best practices:
- Pin Orval version to ensure deterministic generation.
- Keep transformer logic minimal and explicit.
- Validate generated types locally before committing.

**Section sources**
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [package.json:1-12](file://lib/api-spec/package.json#L1-L12)

### Generated React Query Client and Custom Fetch
The generated client calls the backend using a custom fetch implementation that:
- Prepends a configurable base URL to relative paths.
- Injects a Bearer token when an auth getter is configured.
- Infers response types based on Content-Type.
- Parses JSON safely and throws structured errors for non-OK responses.
- Handles edge cases like empty bodies, BOM stripping, and text vs blob responses.

Consumers can:
- Configure base URL globally for different environments.
- Provide an async token getter for authenticated flows.
- Import generated hooks/functions and use them with React Query.

Error model:
- ApiError includes status, statusText, headers, raw data, method, and URL.
- ResponseParseError captures parse failures with context.

**Section sources**
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)

### Zod Schemas and TypeScript Types
Zod generation produces:
- TypeScript interfaces aligned with OpenAPI schemas.
- Zod validators for runtime checks on inputs and outputs.
- Coercion rules for common types in queries, params, bodies, and responses.

Usage patterns:
- Validate incoming payloads at boundaries.
- Use generated types for type-safe interactions with the API.
- Combine with React Query for robust data fetching and caching.

**Section sources**
- [orval.config.ts:43-71](file://lib/api-spec/orval.config.ts#L43-L71)
- [package.json:1-13](file://lib/api-zod/package.json#L1-L13)

## Dependency Analysis
The following diagram shows how the OpenAPI spec drives generation and consumption:

```mermaid
graph LR
OAS["openapi.yaml"] --> CFG["orval.config.ts"]
CFG --> RGC["React Query Client (generated)"]
CFG --> ZT["Zod + TS Types (generated)"]
RGC --> CF["custom-fetch.ts"]
RGC --> IDX["index.ts (re-exports)"]
ZT --> APP["Consumers (validation + typing)"]
```

**Diagram sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)

**Section sources**
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)

## Performance Considerations
- Use split mode to keep generated bundles modular and tree-shakeable.
- Avoid unnecessary network calls by leveraging React Query caching strategies.
- Prefer JSON responses where possible; custom fetch infers types efficiently.
- Minimize payload sizes by defining precise schemas and avoiding over-fetching.
- Reuse generated types to reduce runtime validation overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication not applied:
  - Ensure setAuthTokenGetter is called before making requests.
  - Verify no explicit Authorization header overrides the injected token.
- Wrong base URL:
  - Confirm setBaseUrl is configured per environment.
  - Check that paths are relative and start with “/”.
- Parsing errors:
  - Inspect ApiError.data and ResponseParseError.rawBody for details.
  - Validate Content-Type expectations match server responses.
- Stale generated code:
  - Re-run the codegen script after spec changes.
  - Clean generated directories if necessary.

**Section sources**
- [custom-fetch.ts:28-45](file://lib/api-client-react/src/custom-fetch.ts#L28-L45)
- [custom-fetch.ts:151-172](file://lib/api-client-react/src/custom-fetch.ts#L151-L172)
- [custom-fetch.ts:202-233](file://lib/api-client-react/src/custom-fetch.ts#L202-L233)
- [custom-fetch.ts:325-371](file://lib/api-client-react/src/custom-fetch.ts#L325-L371)
- [package.json:1-12](file://lib/api-spec/package.json#L1-L12)

## Conclusion
This setup establishes a robust, contract-first API workflow:
- Maintain a single OpenAPI specification as the source of truth.
- Generate type-safe clients and validators to eliminate drift.
- Centralize HTTP behavior and error handling for consistency.
- Follow best practices for evolution, testing, and documentation to keep the API reliable and developer-friendly.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### How to Add a New Endpoint
Steps:
- Define the endpoint in openapi.yaml under paths with method, operationId, tags, summary, description, and responses referencing shared schemas.
- If introducing new models, add them under components/schemas.
- Run the codegen script to regenerate the React client and Zod/TS types.
- Update tests and documentation accordingly.

**Section sources**
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)
- [package.json:1-12](file://lib/api-spec/package.json#L1-L12)

### How to Update Existing Schemas
Guidelines:
- Modify components/schemas to evolve data models.
- Keep backward compatibility when possible (additive changes preferred).
- Regenerate outputs and validate consumers still compile and pass tests.
- Document breaking changes and plan migration steps.

**Section sources**
- [openapi.yaml:27-35](file://lib/api-spec/openapi.yaml#L27-L35)
- [orval.config.ts:16-71](file://lib/api-spec/orval.config.ts#L16-L71)

### Maintaining Version Compatibility
Recommendations:
- Treat the OpenAPI title as stable to avoid breaking generated imports.
- Introduce new versions by adding new paths or tags rather than mutating existing ones.
- Use deprecation notices in descriptions when phasing out fields or endpoints.
- Pin generator versions to ensure reproducible builds.

**Section sources**
- [orval.config.ts:8-14](file://lib/api-spec/orval.config.ts#L8-L14)
- [openapi.yaml:1-12](file://lib/api-spec/openapi.yaml#L1-L12)

### Using the Specs for Testing and Documentation
- Contract testing:
  - Use the OpenAPI spec to generate test fixtures and assertions.
  - Validate responses against generated Zod schemas.
- Documentation:
  - Publish the OpenAPI spec to a documentation portal.
  - Keep examples aligned with schemas and endpoints.
- Mocking:
  - Generate mock servers from the spec for local development.

[No sources needed since this section provides general guidance]

### Relationship Between OpenAPI Specs and Generated TypeScript Types
- The OpenAPI schemas map directly to TypeScript interfaces and Zod validators.
- Changes in the spec propagate to generated types automatically.
- Consumers rely on these types for compile-time safety and runtime validation.

**Section sources**
- [orval.config.ts:43-71](file://lib/api-spec/orval.config.ts#L43-L71)
- [openapi.yaml:27-35](file://lib/api-spec/openapi.yaml#L27-L35)

### Guidelines for API Design Consistency
- Use consistent naming for paths, parameters, and response fields.
- Standardize error shapes and status codes.
- Group related operations under meaningful tags.
- Provide clear summaries and descriptions for each operation.
- Prefer reusable schemas to avoid duplication.

[No sources needed since this section provides general guidance]