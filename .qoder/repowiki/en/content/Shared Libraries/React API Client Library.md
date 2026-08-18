# React API Client Library

<cite>
**Referenced Files in This Document**
- [index.ts](file://lib/api-client-react/src/index.ts)
- [custom-fetch.ts](file://lib/api-client-react/src/custom-fetch.ts)
- [openapi.yaml](file://lib/api-spec/openapi.yaml)
- [orval.config.ts](file://lib/api-spec/orval.config.ts)
- [package.json](file://lib/api-client-react/package.json)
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
This document describes the React API client library that provides a type-safe, reusable way to consume backend APIs from React applications. It is built on top of Orval-generated React Query hooks and a custom fetch implementation that centralizes configuration, authentication, error handling, and response parsing. The library exposes:
- Generated API hooks for endpoints defined in the OpenAPI spec
- A custom fetch mutator with robust error handling and content-type inference
- Configuration helpers to set base URL and bearer token retrieval
- Type safety via generated TypeScript types and schemas

The goal is to make API usage consistent across the application while keeping code minimal and maintainable.

## Project Structure
The library is organized into three main areas:
- API specification and generation configuration
- Custom fetch implementation and exports
- Package metadata and entry points

```mermaid
graph TB
subgraph "API Spec"
OAS["openapi.yaml"]
ORVAL["orval.config.ts"]
end
subgraph "React Client"
IDX["src/index.ts"]
CF["src/custom-fetch.ts"]
PKG["package.json"]
end
OAS --> ORVAL
ORVAL --> IDX
IDX --> CF
PKG --> IDX
```

**Diagram sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [package.json:1-16](file://lib/api-client-react/package.json#L1-L16)

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [package.json:1-16](file://lib/api-client-react/package.json#L1-L16)

## Core Components
- Generated API hooks and schemas: Provided by Orval based on the OpenAPI spec and configured to use React Query as the client. These are re-exported from the package entry point alongside configuration helpers.
- Custom fetch mutator: Centralizes request/response behavior, including base URL resolution, bearer token injection, content-type handling, response parsing, and error normalization.
- Configuration helpers: Functions to set the base URL and an asynchronous or synchronous token getter used to attach Authorization headers automatically.

Key responsibilities:
- Base URL prepending for relative paths
- Automatic Content-Type detection for JSON bodies
- Accept header defaults for JSON responses
- Bearer token attachment when configured
- Unified error objects with status, headers, and parsed data
- Response body parsing with support for JSON, text, and blob

**Section sources**
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [orval.config.ts:16-42](file://lib/api-spec/orval.config.ts#L16-L42)

## Architecture Overview
The library integrates three layers:
- Specification layer: OpenAPI defines endpoints and schemas
- Generation layer: Orval generates React Query hooks and types using the custom fetch mutator
- Runtime layer: Application configures base URL and auth token retrieval; generated hooks call the custom fetch under the hood

```mermaid
sequenceDiagram
participant App as "Application"
participant Hooks as "Generated React Query Hooks"
participant Fetch as "customFetch"
participant Server as "Backend API"
App->>Hooks : Call endpoint hook (e.g., healthCheck)
Hooks->>Fetch : Invoke with path and options
Fetch->>Fetch : Apply base URL<br/>Merge headers<br/>Attach Bearer token
Fetch->>Server : HTTP request
Server-->>Fetch : Response
alt Success
Fetch->>Fetch : Parse body (json/text/blob)
Fetch-->>Hooks : Typed data
Hooks-->>App : Data + loading/error state
else Error
Fetch->>Fetch : Build ApiError with status/data/headers
Fetch-->>Hooks : Throw ApiError
Hooks-->>App : Error state
end
```

**Diagram sources**
- [orval.config.ts:16-42](file://lib/api-spec/orval.config.ts#L16-L42)
- [custom-fetch.ts:28-45](file://lib/api-client-react/src/custom-fetch.ts#L28-L45)
- [custom-fetch.ts:325-371](file://lib/api-client-react/src/custom-fetch.ts#L325-L371)

## Detailed Component Analysis

### Custom Fetch Implementation
The custom fetch function handles:
- Base URL resolution for relative paths
- Method resolution and validation (no body for GET/HEAD)
- Header merging and automatic Content-Type setting for JSON strings
- Accept header defaulting for JSON responses
- Bearer token injection via a configurable getter
- Robust response parsing with media type inference
- Unified error throwing with detailed context

```mermaid
flowchart TD
Start(["Entry: customFetch"]) --> ResolveBase["Resolve base URL for relative paths"]
ResolveBase --> MergeHeaders["Merge headers and set defaults"]
MergeHeaders --> AuthCheck{"Authorization header present?"}
AuthCheck --> |No| GetToken["Invoke token getter if configured"]
AuthCheck --> |Yes| Proceed["Proceed to fetch"]
GetToken --> SetAuth{"Token returned?"}
SetAuth --> |Yes| Proceed
SetAuth --> |No| Proceed
Proceed --> DoFetch["Perform fetch"]
DoFetch --> Ok{"response.ok?"}
Ok --> |No| ParseErr["Parse error body"]
ParseErr --> ThrowErr["Throw ApiError"]
Ok --> |Yes| ParseBody["Infer and parse success body"]
ParseBody --> Return["Return typed data"]
```

**Diagram sources**
- [custom-fetch.ts:63-73](file://lib/api-client-react/src/custom-fetch.ts#L63-L73)
- [custom-fetch.ts:81-112](file://lib/api-client-react/src/custom-fetch.ts#L81-L112)
- [custom-fetch.ts:325-371](file://lib/api-client-react/src/custom-fetch.ts#L325-L371)

**Section sources**
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)

### Error Handling Patterns
Two primary error types are thrown:
- ApiError: For non-OK responses, carrying status, statusText, headers, parsed data, method, and URL
- ResponseParseError: For failures when parsing expected JSON payloads, including raw body and cause

Error messages are constructed from response metadata and structured fields like title, detail, message, or error_description when available.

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
ApiError <|-- ResponseParseError : "conceptual hierarchy"
```

**Diagram sources**
- [custom-fetch.ts:174-234](file://lib/api-client-react/src/custom-fetch.ts#L174-L234)

**Section sources**
- [custom-fetch.ts:174-234](file://lib/api-client-react/src/custom-fetch.ts#L174-L234)
- [custom-fetch.ts:254-283](file://lib/api-client-react/src/custom-fetch.ts#L254-L283)

### Type Safety Features
- OpenAPI-driven types: Schemas and endpoint signatures are generated from the OpenAPI spec
- Zod integration: Separate generation produces Zod validators and TypeScript types for runtime validation and coercion
- React Query hooks: Generated hooks provide strongly-typed query/mutation functions and data shapes

Configuration ensures:
- Consistent API title for stable import paths
- Output targeting the React client workspace
- Use of the custom fetch mutator for all generated calls
- Base URL alignment with server routes

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [orval.config.ts:16-73](file://lib/api-spec/orval.config.ts#L16-L73)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)

### Using Generated API Hooks
- Import hooks and schemas from the package entry point
- Configure base URL and token retrieval once at app initialization
- Use generated hooks to perform reads and writes; React Query manages caching, retries, and background updates
- Handle errors by catching ApiError instances thrown by mutations or queries

Typical steps:
- Initialize configuration (base URL, token getter)
- Render components that call generated hooks
- Display loading states via React Query’s built-in flags
- Show user-friendly errors derived from ApiError properties

**Section sources**
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:28-45](file://lib/api-client-react/src/custom-fetch.ts#L28-L45)

### Authentication Integration
- Provide a token getter that returns a string or null
- The custom fetch attaches a Bearer token when no explicit Authorization header is set
- Suitable for environments where cookies are not automatically sent (e.g., mobile or cross-origin scenarios)

Best practices:
- Keep token retrieval fast and memoized
- Clear or update the getter when authentication state changes
- Avoid hardcoding tokens; prefer secure storage and refresh flows

**Section sources**
- [custom-fetch.ts:32-45](file://lib/api-client-react/src/custom-fetch.ts#L32-L45)
- [custom-fetch.ts:352-359](file://lib/api-client-react/src/custom-fetch.ts#L352-L359)

### Optimistic Updates
While optimistic updates are typically implemented at the React Query level, this library enables them by:
- Providing strongly-typed hooks and schemas for predictable data shapes
- Ensuring consistent error boundaries so rollbacks can be triggered on ApiError
- Allowing mutation callbacks to update local cache immediately and revert on error

Recommended approach:
- Update cache optimistically in mutation onMutate
- Invalidate or refetch on success
- Revert to previous state on ApiError

[No sources needed since this section provides general guidance]

### Retry Logic
Retry behavior is managed by React Query configuration. You can:
- Set global retry policies in your QueryClient provider
- Override per-query or per-mutation retry settings
- Combine with exponential backoff strategies for resilience

[No sources needed since this section provides general guidance]

## Dependency Analysis
The library depends on:
- @tanstack/react-query for data fetching, caching, and lifecycle management
- Orval for code generation from OpenAPI
- The custom fetch mutator for unified network behavior

```mermaid
graph LR
PKG["@workspace/api-client-react package.json"]
IDX["src/index.ts"]
CF["src/custom-fetch.ts"]
ORVAL["orval.config.ts"]
OAS["openapi.yaml"]
PKG --> IDX
IDX --> CF
ORVAL --> IDX
OAS --> ORVAL
```

**Diagram sources**
- [package.json:1-16](file://lib/api-client-react/package.json#L1-L16)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [custom-fetch.ts:1-372](file://lib/api-client-react/src/custom-fetch.ts#L1-L372)
- [orval.config.ts:1-73](file://lib/api-spec/orval.config.ts#L1-L73)
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)

**Section sources**
- [package.json:1-16](file://lib/api-client-react/package.json#L1-L16)
- [index.ts:1-5](file://lib/api-client-react/src/index.ts#L1-L5)
- [orval.config.ts:16-42](file://lib/api-spec/orval.config.ts#L16-L42)

## Performance Considerations
- Prefer auto response type inference to minimize overhead; specify json/text/blob only when necessary
- Use React Query caching and stale-time settings to reduce network requests
- Avoid heavy computations inside token getters; cache tokens appropriately
- Leverage pagination and selective field fetching where supported by the backend

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unexpected 4xx/5xx responses: Inspect ApiError.status and ApiError.data for server-provided details
- JSON parse failures: Check ResponseParseError.rawBody and cause to identify malformed payloads
- Missing Authorization header: Ensure setAuthTokenGetter is configured and returns a token; verify no explicit Authorization header overrides it
- Incorrect base URL: Confirm setBaseUrl is called before making requests and matches server routing

Diagnostic tips:
- Log ApiError.url and ApiError.method to confirm request targets
- Validate Content-Type and Accept headers during development
- Use browser/network tools to inspect actual requests and responses

**Section sources**
- [custom-fetch.ts:174-234](file://lib/api-client-react/src/custom-fetch.ts#L174-L234)
- [custom-fetch.ts:254-283](file://lib/api-client-react/src/custom-fetch.ts#L254-L283)
- [custom-fetch.ts:325-371](file://lib/api-client-react/src/custom-fetch.ts#L325-L371)

## Conclusion
This React API client library provides a robust foundation for consuming APIs with strong typing, centralized error handling, and flexible configuration. By combining Orval-generated hooks with a custom fetch mutator, teams can achieve consistent, maintainable, and type-safe API interactions across their applications. Adopting best practices around authentication, caching, and error handling will further improve reliability and developer experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Configuration Options Summary
- Base URL: Set globally to prepend to relative paths
- Token getter: Supply an async or sync function returning a bearer token
- Response type: Choose json/text/blob/auto per request when needed
- Headers: Merge and override as required; avoid duplicating Authorization when using token getter

**Section sources**
- [custom-fetch.ts:28-45](file://lib/api-client-react/src/custom-fetch.ts#L28-L45)
- [custom-fetch.ts:325-371](file://lib/api-client-react/src/custom-fetch.ts#L325-L371)

### Endpoints and Types
- Endpoints and schemas are defined in the OpenAPI specification and generate corresponding TypeScript types and React Query hooks
- Example endpoint includes a health check operation with a typed response schema

**Section sources**
- [openapi.yaml:13-36](file://lib/api-spec/openapi.yaml#L13-L36)