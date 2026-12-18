# Stage 2 Handoff Log

## Current State

- **Integration branch:** `feature/stage2-mvp`
- **Contracts:** v1.0 (tag `contracts-v1.0`)
- **Completed:** 4.1 (Audit, ADRs, Frozen Contracts, Scaffold), 4.2 (DevOps, Synthetic Data, Fault Injection, CI)
- **Next wave:** Wave 2 (remaining) → 4.3 (Backend Core & Security), 4.4 (Connectors)

## Wave Plan

| Wave | Prompts | Focus |
|------|---------|-------|
| Wave 1 | 4.1 | Audit, contracts, scaffold (DONE) |
| Wave 2 | 4.2, 4.3, 4.4 | DevOps (DONE), backend core, connectors |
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

### 4.2 — Synthetic Data, Fault Injection, DevOps & CI (DONE, 2026-12-18)

**Branch:** `s2/4.2-devops-data`

**Built:**

1. **Synthetic Enterprise Dataset** (`infra/datagen/`):
   - 12-table Indian retail/banking dataset (branches, customers, accounts, products, suppliers, employees, orders, order_items, payments, transactions, shipments, audit_log)
   - Deterministic generation with configurable seed (default 42)
   - 4 scale tiers: 100k, 1m, 10m, 50m
   - Indian PII generators with valid checksums: Aadhaar (Verhoeff), PAN, GSTIN (check digit), IFSC, mobile, UPI, card numbers (Luhn)
   - 5 output targets: CSV, JSONL, Parquet (Hive-partitioned), PostgreSQL (COPY bulk load), MySQL (LOAD DATA)
   - Chunked generation (50k rows/chunk) for memory efficiency
   - PII canary set (first 50 customers, SHA-256 hashes in `canaries.sha256`)
   - Ground truth sensitivity labels (`ground_truth_labels.csv`) for all columns
   - Mermaid ERD in README
   - CLI: `python -m datagen generate --scale 100k --seed 42 --target postgres`

2. **Labeled Fault Injector** (`infra/faults/`):
   - 10 fault scenarios (F1–F10), F5 split into 3 sub-variants (a/b/c):
     - F1: Null spike (~35% nulls in key column)
     - F2: Volume drop (~60% rows deleted for a partition)
     - F3: Duplicate burst (~5-10% duplicated rows)
     - F4: Freshness breach (missing partition)
     - F5a: Schema — dropped column
     - F5b: Schema — renamed column
     - F5c: Schema — type change (INT→TEXT)
     - F6: Distribution drift (gradual shift over N days)
     - F7: Category shift (new unseen category dominates)
     - F8: Referential integrity break (orphan FK rows)
     - F9: PII leak (Aadhaar leaked into Public column)
     - F10: Upstream propagation (corrupted upstream → incorrect downstream totals)
   - JSON Schema manifest validation for every injection
   - Idempotent: skips if already injected on same target/asset
   - Reset command: drops all tables and clears manifests
   - History generation: seeds N days of clean baseline data
   - CLI: `python -m faults inject --fault F1 --target postgres-src --asset orders`

3. **Docker Compose** (`infra/docker-compose.yml`):
   - 4 profiles: core (always), sources, observability, auth
   - Core: metadata-postgres, redis, api (stub), worker (stub), beat (stub), mlflow, minio, minio-init, mailhog, frontend (stub)
   - Sources: postgres-src (with read-only user init script), mysql-src
   - Observability: otel-collector, prometheus, grafana (with provisioned dashboards/datasources)
   - Auth: keycloak (with realm import)
   - All services have healthchecks and deploy resource limits

4. **Makefile** (111 lines):
   - Targets: up, up-full, down, reset, seed, inject, history, demo, test, test-unit, test-integration, bench, eval, lint, fmt, logs, ps, help

5. **CI/CD** (`.github/workflows/`):
   - `lint.yml`: ruff + mypy (Python), eslint + tsc (frontend)
   - `test.yml`: unit + integration (Testcontainers) with coverage
   - `contract.yml`: OpenAPI validation (schemathesis skipped until 4.3)
   - `e2e.yml`: Playwright placeholder (skipped until 4.11)
   - `security.yml`: pip-audit, npm audit, gitleaks, PII leak test (skipped until 4.8)

6. **Tests**:
   - 42 unit tests (all pass): Aadhaar/PAN/GSTIN/Luhn/IFSC checksums, determinism, fault manifest validation
   - Integration tests: datagen load (Testcontainers PostgreSQL), fault injection detection and reset

**Key files:**

| File | Purpose |
|------|---------|
| `infra/datagen/generator.py` | Core DataGenerator with 12 table generators |
| `infra/datagen/indian_pii.py` | Indian PII generators (Verhoeff, Luhn, GSTIN) |
| `infra/datagen/loaders.py` | 5 target loaders (CSV/JSON/Parquet/PG/MySQL) |
| `infra/datagen/schema.py` | Table definitions with sensitivity labels |
| `infra/datagen/validators.py` | Checksum validation functions |
| `infra/faults/injector.py` | Fault injection logic (F1–F10) |
| `infra/faults/manifest.schema.json` | JSON Schema for manifest entries |
| `infra/docker-compose.yml` | Full compose with 4 profiles |
| `Makefile` | Developer workflow automation |

**What the next sessions need:**
- 4.3 (Backend): `make up` starts core services; datagen seeds test data via `make seed`
- 4.4 (Connectors): postgres-src and mysql-src are ready with read-only users; datagen populates them
- 4.8 (LLM/Privacy): canary hashes in `canaries.sha256`; ground truth labels in `ground_truth_labels.csv`
- 4.9 (Privacy): sensitivity labels in schema.py map every column to Public/Internal/Confidential/Restricted
