# Stage 2 Handoff Log

## Current State

- **Integration branch:** `feature/stage2-mvp`
- **Contracts:** v1.0 (tag `contracts-v1.0`)
- **Completed:** 4.1 (Audit, ADRs, Frozen Contracts, Scaffold)
- **Next wave:** Wave 2 → 4.2 (DevOps & Test Data), 4.3 (Backend Core & Security), 4.4 (Connectors)

## Wave Plan

| Wave | Prompts | Focus |
|------|---------|-------|
| Wave 1 | 4.1 | Audit, contracts, scaffold (DONE) |
| Wave 2 | 4.2, 4.3, 4.4 | DevOps, backend core, connectors |
| Wave 3 | 4.5, 4.8 | Rule engine, LLM explainer |
| Wave 4 | 4.6, 4.7 | Monitors/ops, anomaly detection |
| Wave 5 | 4.9, 4.10 | Privacy/classification, lineage |
| Wave 6 | 4.11 | Frontend integration, CI/CD |

## Owners

| Prompt | Owner | Scope |
|--------|-------|-------|
| 4.2 | Dhanshri | DevOps (Docker, CI, test data seeding) |
| 4.3 | Aricia | Backend core (FastAPI, auth, RBAC, DB models) |
| 4.4 | Kushal | Connectors (SDK impl, PostgreSQL, FEP, S3) |
| 4.5 | Kushal | Rule engine, GX compiler, AI suggestions |
| 4.6 | Vedant | Scheduling, alerting, incidents, SLOs |
| 4.7 | Aricia | Anomaly detection, drift, MLflow |
| 4.8 | Kushal | LLM explainer, guardrails |
| 4.9 | Dhanshri | Privacy (Presidio, masking, labels) |
| 4.10 | Vedant | Lineage (OpenLineage, graph, label propagation) |
| 4.11 | Dhanshri | Frontend API integration, CI/CD |

## Session Summaries

### 4.1 — Audit & Contracts (DONE, 2026-12-18)

**Built:**
- Gap report mapping 61 SRS requirements → Stage 2 deliverables (54 in MVP scope, 7 deferred)
- 8 ADRs in MADR format (all Accepted):
  - ADR-001: Celery 5.4.x for job queue
  - ADR-002: Ibis for push-down analytics, raw SQL for DDL
  - ADR-003: DataSketches blobs in sketch_blob table
  - ADR-004: Time-partitioned PostgreSQL (TimescaleDB deferred)
  - ADR-005: Policy tables for RBAC (5 roles, no Casbin)
  - ADR-006: LLM provider ABC (OpenAI, Anthropic, Ollama)
  - ADR-007: Secrets provider ABC (env vars MVP, Vault prod)
  - ADR-008: openapi-typescript-codegen for frontend API client
- 5 frozen contracts v1.0:
  - `openapi.yaml` — OpenAPI 3.1, 31 paths, 43 schemas, cursor pagination, RFC 7807, idempotency keys, SSE
  - `db-schema.md` — 33 PostgreSQL 17 tables, Mermaid ERD, Stage 1→2 diff
  - `connector_sdk.py` — Pydantic v2 ABC with QueryBudget on every method
  - `metric-catalog.yaml` — 17 metrics (5 ODCS + 12 custom), 4 pillars
  - `event-model.md` — Job state machine, retry policy, 6 domain events
- 6-week plan with dependency graph, weekly milestones, demo date 2027-02-07
- Monorepo scaffolding: 10 top-level dirs, pyproject.toml, pre-commit, ruff, mypy, eslint, Docker Compose

**Key decisions (ADR refs):**
- Celery over Dramatiq (ADR-001) — mature ecosystem, beat scheduler
- Ibis over raw SQL (ADR-002) — backend portability, type safety
- PostgreSQL native partitioning over TimescaleDB (ADR-004) — zero extra deps for MVP
- Policy tables over Casbin (ADR-005) — simpler for 5 fixed roles

**Assumptions:**
- Alembic initial migration is a Week 1 / Wave 2 deliverable (not part of 4.1)
- Vedant is the 4th team member handling scheduling, lineage, and ops
- FEP connector extends PostgreSQL connector (additive, not separate)
- Pre-commit hooks configured but `pre-commit install` not run (requires venv)

**Open questions:**
1. Vedant's availability — is Vedant confirmed for 4.6 and 4.10 ownership?
2. FEP access — does the team have a Fujitsu Enterprise Postgres instance for integration testing?
3. LLM API key — which LLM provider will be used for the demo (OpenAI/Anthropic/self-hosted)?
4. Demo date confirmation — is 2027-02-07 acceptable to Fujitsu stakeholders?

**What the next sessions need:**
- Wave 2 starts from tag `contracts-v1.0` on branch `feature/stage2-mvp`
- Branches: `s2/4.2-devops-data`, `s2/4.3-backend-core`, `s2/4.4-connectors`
- 4.2 (DevOps): Set up Alembic from `db-schema.md`, seed test data, GitHub Actions CI
- 4.3 (Backend): FastAPI app from `openapi.yaml`, SQLAlchemy models from `db-schema.md`, JWT auth, RBAC from ADR-005
- 4.4 (Connectors): Implement `BaseConnector` from `connector_sdk.py`, PostgreSQL + FEP connectors

**Verification results:**

| Item | Location | Result |
|------|----------|--------|
| Gap report | `docs/stage2/gap-report.md` | **PASS** — All 54 in-scope SRS IDs have owner prompt + verification method |
| ADRs (8) | `docs/adr/001-008*.md` | **PASS** — All 8 topics covered in MADR format |
| OpenAPI spec | `contracts/openapi.yaml` | **PASS** — Valid YAML; 31 paths, 43 schemas; all required resources present |
| DB schema + ERD | `contracts/db-schema.md` | **PASS** — 33 tables with DDL; Mermaid ERD; Stage 1→2 diff |
| Connector SDK | `contracts/connector_sdk.py` | **PASS** — Valid Python; all methods take QueryBudget |
| Metric catalog | `contracts/metric-catalog.yaml` | **PASS** — Valid YAML; 17 metrics with unit/pillar/level/exact_or_approx |
| Event model | `contracts/event-model.md` | **PASS** — Job FSM + 5 domain events with payload schemas |
| Plan | `docs/stage2/plan.md` | **PASS** — 6-week milestones, owners, demo date, dependency graph |
| Scaffold | repo root | **PASS** — All 10 dirs exist; config files present |
| Alembic migration | `backend/alembic/` | **N/A** — Week 1 deliverable, not 4.1 scope |
| pre-commit | `.pre-commit-config.yaml` | **PASS** — Config exists (ruff, mypy, standard hooks) |
