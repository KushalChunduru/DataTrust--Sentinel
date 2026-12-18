# 8. Frontend API Client Generation

Date: 2026-12-18

## Status
Accepted

## Context
The React + TypeScript frontend consumes the FastAPI backend. Hand-written request code and types drift from the backend contract and cause runtime errors. FastAPI already publishes an OpenAPI specification that can drive code generation.

## Decision
We auto-generate the TypeScript client from the OpenAPI spec using `openapi-typescript-codegen` (or `openapi-ts`). The generated code is committed to the repository and regenerated whenever the API contract changes.

## Consequences
### Positive
- Eliminates manual type synchronization between backend and frontend.
- Contract drift is caught at build time through TypeScript errors.
- Generated code is type-safe and consistent.

### Negative
- Generated code adds noisy diffs to pull requests.
- Customizing the client's behavior is limited to generator options and wrappers.

### Risks
- Developers may forget to regenerate; a CI check that compares generated output with the committed copy mitigates this.
- The generator tooling may become unmaintained, which would require switching to an alternative such as `openapi-ts`.
