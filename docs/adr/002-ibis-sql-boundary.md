# 2. Ibis vs Raw SQL for Push-Down Queries

Date: 2026-12-18

## Status
Accepted

## Context
Data quality checks and profiling must run inside the customer's data store (push-down) rather than pulling data into the platform. Targets include PostgreSQL, Snowflake and BigQuery, each with its own SQL dialect. Hand-written SQL per backend would be costly to maintain and error-prone.

## Decision
We use **Ibis 9.5.x** for all analytics queries. Raw SQL is allowed only for DDL metadata and connector-specific introspection. SQLGlot is used for SQL transpilation where Ibis lacks coverage.

## Consequences
### Positive
- Ibis compiles expressions to backend-native SQL, giving backend portability.
- Expression-based queries provide type safety and are easier to test and compose than SQL strings.
- A single check implementation works across all supported connectors.

### Negative
- Contributors must learn the Ibis API.
- Some backend-specific functions are not expressible in Ibis and need a fallback.

### Risks
- Ibis upgrades may change compiled SQL or APIs; the version is pinned to 9.5.x and covered by per-backend tests.
- Overuse of the raw-SQL and SQLGlot escape hatches could erode the boundary; reviewers should enforce it.
