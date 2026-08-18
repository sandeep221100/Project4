# Zod Validation Schemas

<cite>
**Referenced Files in This Document**
- [openapi.yaml](file://lib/api-spec/openapi.yaml)
- [api.ts](file://lib/api-zod/src/generated/api.ts)
- [index.ts](file://lib/api-zod/src/index.ts)
- [health.ts](file://artifacts/api-server/src/routes/health.ts)
- [routes index.ts](file://artifacts/api-server/src/routes/index.ts)
- [db schema index.ts](file://lib/db/src/schema/index.ts)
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
This document explains how the application uses Zod for runtime type checking and data validation. It focuses on the generated API schemas, their usage in the API server, and guidance for extending validation across forms, API responses, and configuration objects. The goal is to provide a clear, practical guide for creating custom validators, composing complex schemas, integrating with form libraries, and maintaining consistent validation logic throughout the codebase.

## Project Structure
The validation system centers around an OpenAPI specification that drives the generation of Zod schemas. These generated schemas are re-exported from a package entry point and consumed by the API server routes to validate request/response payloads. A commented example in the database schema layer shows how Drizzle-Zod can be used to derive Zod schemas from database tables.

```mermaid
graph TB
A["OpenAPI Spec<br/>lib/api-spec/openapi.yaml"] --> B["Generated Zod Schemas<br/>lib/api-zod/src/generated/api.ts"]
B --> C["Package Re-exports<br/>lib/api-zod/src/index.ts"]
C --> D["API Server Route<br/>artifacts/api-server/src/routes/health.ts"]
D --> E["Express Router Aggregation<br/>artifacts/api-server/src/routes/index.ts"]
F["DB Schema Template<br/>lib/db/src/schema/index.ts"] -. "Optional: Drizzle-Zod integration" .-> B
```

**Diagram sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [api.ts:1-17](file://lib/api-zod/src/generated/api.ts#L1-L17)
- [index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [routes index.ts:1-8](file://artifacts/api-server/src/routes/index.ts#L1-L8)
- [db schema index.ts:1-20](file://lib/db/src/schema/index.ts#L1-L20)

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [api.ts:1-17](file://lib/api-zod/src/generated/api.ts#L1-L17)
- [index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [routes index.ts:1-8](file://artifacts/api-server/src/routes/index.ts#L1-L8)
- [db schema index.ts:1-20](file://lib/db/src/schema/index.ts#L1-L20)

## Core Components
- OpenAPI Specification: Defines endpoints and response shapes. The health endpoint returns a HealthStatus object with a required status field.
- Generated Zod Schemas: Automatically created from the OpenAPI spec using Orval. The HealthCheckResponse schema validates objects with a string status property.
- Package Entry: Re-exports generated schemas so consumers import from a single location.
- API Server Usage: Routes parse incoming or outgoing payloads against the generated schemas to ensure correctness at runtime.
- Database Schema Template: Provides a pattern for deriving Zod schemas from Drizzle tables via drizzle-zod (currently commented as a template).

Key responsibilities:
- Single source of truth for API contracts lives in the OpenAPI spec.
- Generated Zod schemas enforce contract compliance at runtime.
- Routes use schema.parse to coerce and validate data before responding.

**Section sources**
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)
- [api.ts:10-16](file://lib/api-zod/src/generated/api.ts#L10-L16)
- [index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [db schema index.ts:7-18](file://lib/db/src/schema/index.ts#L7-L18)

## Architecture Overview
The validation architecture follows a contract-first approach:
- Define API contracts in OpenAPI.
- Generate Zod schemas from the spec.
- Import and use schemas in route handlers to validate and coerce data.
- Optionally extend with domain-specific validators and form integrations.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Express as "Express Router"
participant HealthRoute as "Health Route"
participant Schema as "HealthCheckResponse"
Client->>Express : GET /api/healthz
Express->>HealthRoute : Dispatch to handler
HealthRoute->>Schema : parse({ status : "ok" })
Schema-->>HealthRoute : Validated object
HealthRoute-->>Client : JSON response
```

**Diagram sources**
- [routes index.ts:4-6](file://artifacts/api-server/src/routes/index.ts#L4-L6)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [api.ts:14-16](file://lib/api-zod/src/generated/api.ts#L14-L16)

## Detailed Component Analysis

### OpenAPI Contract and Generated Schemas
- The OpenAPI spec defines the /healthz endpoint and the HealthStatus response shape.
- Orval generates a Zod schema named HealthCheckResponse that mirrors the response structure.
- The package re-exports the generated schemas for convenient consumption.

Practical implications:
- Changes to the OpenAPI spec automatically update Zod schemas upon regeneration.
- Consumers get compile-time types and runtime validation from the same source.

**Section sources**
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)
- [api.ts:1-17](file://lib/api-zod/src/generated/api.ts#L1-L17)
- [index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)

### API Server Integration
- The health route constructs a response object and validates it using the generated schema before sending it back.
- Using schema.parse ensures only valid data reaches the client and provides immediate feedback if the payload violates the contract.

Best practices demonstrated:
- Validate at the boundary (route handlers).
- Keep business logic free of ad-hoc validation; rely on centralized schemas.

**Section sources**
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)

### Database Schema Template (Drizzle-Zod)
- The DB schema file includes commented examples showing how to create insert/select schemas from Drizzle tables using drizzle-zod.
- This pattern enables consistent validation for database operations alongside API schemas.

Usage guidance:
- Uncomment and adapt the template to generate Zod schemas for your tables.
- Use inferred types to keep TypeScript and runtime validation aligned.

**Section sources**
- [db schema index.ts:7-18](file://lib/db/src/schema/index.ts#L7-L18)

### Conceptual Overview
A typical validation flow in this project:
- Receive input (request body, query params, or config).
- Parse through the appropriate Zod schema.
- Handle errors early with descriptive messages.
- Proceed with validated data into downstream logic.

```mermaid
flowchart TD
Start(["Input Received"]) --> Parse["Parse with Zod Schema"]
Parse --> Valid{"Valid?"}
Valid --> |Yes| Proceed["Proceed with typed data"]
Valid --> |No| Error["Handle validation error"]
Proceed --> End(["Return Response"])
Error --> End
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Dependency Analysis
The validation pipeline depends on:
- OpenAPI spec as the canonical contract.
- Orval-generated Zod schemas derived from the spec.
- Express routes consuming the schemas for runtime validation.

```mermaid
graph LR
OAS["OpenAPI Spec<br/>openapi.yaml"] --> GEN["Generated Zod<br/>api.ts"]
GEN --> PKG["Re-exports<br/>index.ts"]
PKG --> ROUTE["Route Handler<br/>health.ts"]
ROUTE --> AGG["Router Aggregation<br/>routes/index.ts"]
```

**Diagram sources**
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)
- [api.ts:14-16](file://lib/api-zod/src/generated/api.ts#L14-L16)
- [index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [routes index.ts:4-6](file://artifacts/api-server/src/routes/index.ts#L4-L6)

**Section sources**
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)
- [api.ts:14-16](file://lib/api-zod/src/generated/api.ts#L14-L16)
- [index.ts:1-3](file://lib/api-zod/src/index.ts#L1-L3)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [routes index.ts:4-6](file://artifacts/api-server/src/routes/index.ts#L4-L6)

## Performance Considerations
- Prefer schema.parse for strict validation where correctness is critical; it throws on invalid input and coerces values according to the schema.
- For high-throughput paths, consider schema.safeParse to avoid throwing exceptions and handle errors more efficiently.
- Keep schemas small and composable to reduce parsing overhead.
- Avoid heavy transformations inside schemas; move complex logic to dedicated functions after validation.
- Cache parsed results when appropriate (e.g., configuration objects loaded once at startup).

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unexpected parse errors: Ensure the input matches the expected shape defined by the schema. Check for missing required fields or incorrect types.
- Type mismatches: Verify that the data source aligns with the OpenAPI contract; regenerate schemas if the spec changes.
- Form integration errors: When integrating with form libraries, map form values to the schema’s expected types and use safeParse to collect and display validation messages.
- Database schema drift: If using drizzle-zod, regenerate schemas whenever table definitions change to keep runtime validation in sync.

Debugging tips:
- Log the raw input alongside the schema name to quickly identify mismatches.
- Use safeParse to capture detailed error information without crashing the process.
- Centralize error formatting to present user-friendly messages while preserving technical details for logs.

[No sources needed since this section provides general guidance]

## Conclusion
This project adopts a contract-first validation strategy using OpenAPI and generated Zod schemas. By validating at boundaries and centralizing schemas, the codebase maintains consistency between types and runtime checks. Extending this pattern to forms, configuration, and database layers ensures robust, maintainable validation across the application.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### How to Create Custom Validators
- Extend generated schemas with additional rules using chaining methods provided by the underlying library.
- Compose multiple schemas to model complex inputs, combining base structures with optional or conditional fields.
- Place custom validators near the domain they validate to improve readability and reuse.

[No sources needed since this section provides general guidance]

### Composing Complex Schemas
- Build reusable building blocks for common patterns (e.g., timestamps, identifiers).
- Combine building blocks to represent nested entities and arrays.
- Keep composition flat and explicit to aid debugging and testing.

[No sources needed since this section provides general guidance]

### Integrating with Form Libraries
- Map form values to schema-compatible structures before parsing.
- Use safeParse to gather validation errors and surface them in the UI.
- Debounce expensive validations and cache results where appropriate.

[No sources needed since this section provides general guidance]

### Examples of Validation Scenarios
- Validating user input: Parse form submissions against domain-specific schemas before processing.
- Validating API responses: Ensure external responses conform to expected contracts before using them internally.
- Validating configuration objects: Parse startup configuration with strict schemas to fail fast on misconfiguration.

[No sources needed since this section provides general guidance]