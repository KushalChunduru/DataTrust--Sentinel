# 5. Policy Engine: Casbin vs Policy Tables

Date: 2026-12-18

## Status
Accepted

## Context
The platform has five fixed roles and needs role-based access control, plus column-level visibility driven by sensitivity labels. Access decisions must be auditable. We considered Casbin and plain database policy tables.

## Decision
We use policy tables (`role`, `permission` and a `role_permission` junction) with a lightweight Python policy evaluator. Column-level visibility (ABAC) is enforced in the API layer by checking `sensitivity_label`. We will revisit Casbin or a dedicated engine if multi-tenant ABAC is needed.

## Consequences
### Positive
- Simple for five fixed roles, with no new framework to learn.
- Policies are queryable and auditable with ordinary SQL.
- Fewer dependencies and a smaller attack surface.

### Negative
- Complex attribute-based rules must be coded by hand in the API layer.
- No built-in policy model or tooling that Casbin would provide.

### Risks
- ABAC logic scattered across the API layer could become inconsistent; it should be centralized in the evaluator.
- Multi-tenant requirements would force a rework or migration to a dedicated engine.
