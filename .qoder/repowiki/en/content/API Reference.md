# API Reference

<cite>
**Referenced Files in This Document**
- [openapi.yaml](file://lib/api-spec/openapi.yaml)
- [health.ts](file://artifacts/api-server/src/routes/health.ts)
- [index.ts (routes)](file://artifacts/api-server/src/routes/index.ts)
- [app.ts](file://artifacts/api-server/src/app.ts)
- [index.ts (server entry)](file://artifacts/api-server/src/index.ts)
- [logger.ts](file://artifacts/api-server/src/lib/logger.ts)
- [package.json (api-server)](file://artifacts/api-server/package.json)
- [custom-fetch.ts](file://lib/api-client-react/src/custom-fetch.ts)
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
This document provides a comprehensive API reference for the exposed endpoints and interfaces, focusing on the health check endpoint. It includes request/response schemas, status codes, usage examples, authentication and security considerations, rate limiting notes, client implementation guidance, troubleshooting tips, and versioning/migration information based on the repository’s OpenAPI specification and server implementation.

## Project Structure
The API server is an Express application that mounts routes under a base path and exposes a single health check endpoint. The OpenAPI specification defines the contract for the health endpoint and its response schema. A Zod-based types package is used to validate responses at runtime.

```mermaid
graph TB
Client["Client"] --> Base["Base Path /api"]
Base --> HealthRoute["GET /api/healthz"]
HealthRoute --> HealthHandler["Health Check Handler"]
HealthHandler --> Schema["Zod Schema Validation"]
Schema --> Response["JSON Response"]
```

**Diagram sources**
- [app.ts:7-32](file://artifacts/api-server/src/app.ts#L7-L32)
- [index.ts (routes):1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)

**Section sources**
- [app.ts:7-32](file://artifacts/api-server/src/app.ts#L7-L32)
- [index.ts (routes):1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)

## Core Components
- Health Check Endpoint: GET /api/healthz returns a simple health status object.
- Server Configuration: Express app sets up logging, CORS, JSON parsing, URL-encoded parsing, and mounts routes under /api.
- Logging: Structured HTTP request/response logging with sensitive header redaction.
- OpenAPI Contract: Defines the health endpoint and response schema.

Key responsibilities:
- Route registration and handler logic for health checks.
- Request/response validation using Zod schemas derived from the OpenAPI spec.
- Secure logging configuration that redacts sensitive headers.

**Section sources**
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [app.ts:7-32](file://artifacts/api-server/src/app.ts#L7-L32)
- [logger.ts:1-20](file://artifacts/api-server/src/lib/logger.ts#L1-L20)
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)

## Architecture Overview
The API server uses Express as the HTTP framework, with middleware for logging, CORS, and body parsing. Routes are organized by feature and mounted under a common base path. The health endpoint is minimal and validates its response against a Zod schema before sending it back to clients.

```mermaid
sequenceDiagram
participant C as "Client"
participant E as "Express App"
participant R as "Routes Index"
participant H as "Health Router"
participant Z as "Zod Schema"
C->>E : GET /api/healthz
E->>R : route match
R->>H : forward to health router
H->>Z : parse({ status : "ok" })
Z-->>H : validated object
H-->>C : 200 OK { "status" : "ok" }
```

**Diagram sources**
- [app.ts:7-32](file://artifacts/api-server/src/app.ts#L7-L32)
- [index.ts (routes):1-9](file://artifacts/api-server/src/routes/index.ts#L1-L9)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)

## Detailed Component Analysis

### Health Check Endpoint
- Method: GET
- Path: /api/healthz
- Summary: Returns server health status
- Description: Returns a JSON object indicating the server’s health status.

Request:
- No request body or parameters required.

Response:
- Status Code: 200 OK
- Content-Type: application/json
- Schema: HealthStatus
  - Properties:
    - status: string (required)

Usage Examples:
- cURL: curl https://your-domain/api/healthz
- JavaScript Fetch: fetch("/api/healthz").then(r => r.json())
- Python Requests: requests.get("https://your-domain/api/healthz")

Notes:
- The endpoint responds with a validated object conforming to the HealthStatus schema.
- The server logs each request with method and URL, excluding query strings.

**Section sources**
- [openapi.yaml:13-35](file://lib/api-spec/openapi.yaml#L13-L35)
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)
- [app.ts:9-27](file://artifacts/api-server/src/app.ts#L9-L27)

### Authentication Methods
- Current Implementation: No explicit authentication middleware is present for the health endpoint.
- Client-Side Bearer Token Handling: The React API client supports attaching a Bearer token when configured via an auth getter. This can be used for other endpoints if added later.

Recommendations:
- If you add protected endpoints, consider adding authentication middleware early in the pipeline.
- Use environment variables for secrets and avoid logging sensitive data.

**Section sources**
- [custom-fetch.ts:352-359](file://lib/api-client-react/src/custom-fetch.ts#L352-L359)

### Rate Limiting
- Current Implementation: No rate limiting middleware is configured in the server setup.
- Recommendation: Introduce a rate limiter (e.g., express-rate-limit) to protect endpoints from abuse and manage load.

**Section sources**
- [app.ts:7-32](file://artifacts/api-server/src/app.ts#L7-L32)

### Security Considerations
- CORS: Enabled globally; restrict origins in production to known domains.
- Logging: Sensitive headers (Authorization, Cookie) are redacted in logs to prevent leakage.
- Input Parsing: JSON and URL-encoded bodies are parsed; ensure future endpoints validate inputs rigorously.

**Section sources**
- [app.ts:28-30](file://artifacts/api-server/src/app.ts#L28-L30)
- [logger.ts:5-11](file://artifacts/api-server/src/lib/logger.ts#L5-L11)

### Error Handling
- Health Endpoint: Returns 200 OK with a valid schema. Errors would typically arise from misconfiguration or unexpected states.
- General Server Errors: Not explicitly handled in the provided files; consider adding global error-handling middleware for consistent error responses.

**Section sources**
- [health.ts:6-9](file://artifacts/api-server/src/routes/health.ts#L6-L9)

## Dependency Analysis
The API server depends on Express, CORS, Pino logging, and a shared Zod schema package. The OpenAPI spec drives type generation and validation contracts.

```mermaid
graph LR
OpenAPI["OpenAPI Spec"] --> ZodTypes["Zod Types/Schemas"]
ZodTypes --> HealthRoute["Health Route"]
HealthRoute --> App["Express App"]
App --> Logger["Pino Logger"]
App --> CORS["CORS Middleware"]
```

**Diagram sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)
- [health.ts:1-12](file://artifacts/api-server/src/routes/health.ts#L1-L12)
- [app.ts:7-32](file://artifacts/api-server/src/app.ts#L7-L32)
- [logger.ts:1-20](file://artifacts/api-server/src/lib/logger.ts#L1-L20)

**Section sources**
- [package.json (api-server):12-21](file://artifacts/api-server/package.json#L12-L21)
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)

## Performance Considerations
- Minimal Endpoint: The health check is lightweight and fast.
- Logging Overhead: Pino logging adds structured logs; tune log levels per environment.
- CORS: Enabling CORS has negligible overhead but should be scoped to necessary origins.
- Body Parsing: Only enabled where needed; keep middleware minimal to reduce latency.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common Issues and Resolutions:
- Port Misconfiguration:
  - Symptom: Server fails to start due to invalid PORT.
  - Resolution: Ensure PORT is set and is a positive integer.
- CORS Errors:
  - Symptom: Browser blocks requests due to origin mismatch.
  - Resolution: Configure CORS to allow your frontend domain in production.
- Missing Authorization Header:
  - Symptom: Protected endpoints reject unauthenticated requests.
  - Resolution: Attach Authorization: Bearer <token> via client configuration.
- Unexpected Response Format:
  - Symptom: Client cannot parse response.
  - Resolution: Verify Content-Type is application/json and schema matches expectations.

Operational Tips:
- Inspect logs for request IDs, methods, and URLs to trace issues.
- Validate environment variables (PORT, LOG_LEVEL).
- Use the health endpoint to verify service availability during deployments.

**Section sources**
- [index.ts (server entry):4-16](file://artifacts/api-server/src/index.ts#L4-L16)
- [app.ts:9-27](file://artifacts/api-server/src/app.ts#L9-L27)
- [logger.ts:5-11](file://artifacts/api-server/src/lib/logger.ts#L5-L11)

## Conclusion
The API currently exposes a single health check endpoint under /api/healthz, returning a simple status object. The server is configured with structured logging, CORS, and JSON parsing. The OpenAPI specification defines the contract for the health endpoint. For production readiness, consider adding authentication, rate limiting, and robust error handling.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### OpenAPI Specification Summary
- Title: Api
- Version: 0.1.0
- Base Path: /api
- Endpoints:
  - GET /healthz
    - Operation ID: healthCheck
    - Tags: health
    - Responses:
      - 200 OK: HealthStatus object with required field status (string)

**Section sources**
- [openapi.yaml:1-37](file://lib/api-spec/openapi.yaml#L1-L37)

### Client Implementation Examples
- React/JavaScript (using built-in fetch):
  - Example: fetch("/api/healthz").then(r => r.json())
- React/TypeScript (using generated client with bearer token support):
  - Configure an auth getter to attach Authorization: Bearer <token> automatically.
- Python:
  - Example: requests.get("https://your-domain/api/healthz")
- Go:
  - Example: http.Get("https://your-domain/api/healthz")

Note: These examples illustrate typical usage patterns. Adjust base URLs and headers according to your deployment.

**Section sources**
- [custom-fetch.ts:352-359](file://lib/api-client-react/src/custom-fetch.ts#L352-L359)

### Versioning Strategy and Migration Paths
- Versioning:
  - The OpenAPI spec declares version 0.1.0. Keep the title unchanged to preserve import paths.
  - Consider prefixing endpoints with a version segment (e.g., /v1/) when introducing breaking changes.
- Migration:
  - Maintain backward compatibility where possible.
  - Deprecate old fields/endpoints gradually and communicate changes via release notes.
  - Update OpenAPI spec and regenerate types/schemas to reflect changes.

**Section sources**
- [openapi.yaml:1-9](file://lib/api-spec/openapi.yaml#L1-L9)