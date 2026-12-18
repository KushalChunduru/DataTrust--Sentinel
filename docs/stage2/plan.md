# Stage 2 Plan — DataTrust Sentinel MVP

**Version:** 1.0
**Date:** 2026-12-18
**Timeline:** 6 weeks (Weeks 1–6, starting 2026-12-23)
**Demo Date:** 2027-02-07 (Friday, Week 7)
**Team:** Kushal Krishna Chunduru (K), Aricia Dubey (A), Dhanshri Deshpande (D), Vedant (V)

---

## Dependency Graph

```
                    ┌──────────┐
                    │ Contracts│ (Week 0 — DONE)
                    │ + ADRs   │
                    └────┬─────┘
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │4.2 API   │ │4.3 Conn  │ │ DB Schema│
        │ + Auth   │ │ SDK      │ │ (Alembic)│
        └────┬─────┘ └────┬─────┘ └────┬─────┘
             │             │            │
             └──────┬──────┘            │
                    ▼                   │
              ┌──────────┐             │
              │4.4 Profiler│◄───────────┘
              └────┬─────┘
                   │
         ┌─────────┼─────────┐
         ▼         ▼         ▼
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │4.5 Rules │ │4.7 Anomaly│ │4.9 Privacy│
   └────┬─────┘ └────┬─────┘ └────┬─────┘
        │             │            │
        └──────┬──────┘            │
               ▼                   │
         ┌──────────┐             │
         │4.6 Monitors│            │
         │ + Ops     │            │
         └────┬─────┘             │
              │                    │
              ▼                    ▼
        ┌──────────┐        ┌──────────┐
        │4.8 LLM   │        │4.10 Lin- │
        │ Explainer│        │ eage     │
        └────┬─────┘        └────┬─────┘
             │                    │
             └──────┬─────────────┘
                    ▼
              ┌──────────┐
              │4.11 Front-│
              │ end + CI  │
              └──────────┘
```

---

## Week-by-Week Milestones

### Week 0 (2026-12-18 — 2026-12-22): Foundation ✅ IN PROGRESS

| Task | Owner | Deliverable | Status |
|------|-------|-------------|--------|
| Gap report | K | `docs/stage2/gap-report.md` | Done |
| ADRs (8 decisions) | K | `docs/adr/001-008*.md` | In progress |
| Frozen contracts | K | `contracts/` (OpenAPI, DB schema, SDK, metric catalog, event model) | In progress |
| Monorepo scaffolding | K | Directory structure, pyproject.toml, pre-commit, ruff, mypy, eslint, Docker Compose | Done |
| Stage 2 plan | K | `docs/stage2/plan.md` | Done |

**Gate:** All contracts reviewed and frozen before Week 1 starts.

---

### Week 1 (2026-12-23 — 2026-12-29): Core Infrastructure

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| Alembic initial migration | D | `backend/alembic/` with all tables from `db-schema.md` | Contracts |
| FastAPI app skeleton | K | `backend/app/` with router structure, Pydantic schemas, dependency injection, JWT auth middleware | Contracts |
| Connector SDK implementation | D | `connectors/base/connector.py` with `BaseConnector` ABC, `QueryBudget`, certification test harness | Contracts |
| PostgreSQL connector | D | `connectors/postgres/` — schema discovery, push-down SQL via Ibis, metadata extraction | SDK |
| Celery + Redis setup | V | Worker config, task base class, job state machine, dead-letter queue | ADR-001 |
| Health endpoint + structlog | K | `GET /health`, JSON structured logging, Prometheus metrics setup | — |

**Milestone:** `docker-compose up` starts API + PostgreSQL + Redis + Celery worker. Health endpoint returns 200. PostgreSQL connector discovers tables.

---

### Week 2 (2026-12-30 — 2027-01-05): Profiling Engine

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| Column-level profiler (push-down) | A | `workers/profiler/` — null%, distinct (HLL), min/max/mean/stddev, quantiles (KLL), top-N, histogram via Ibis push-down SQL | Connector, DB |
| Table-level profiler | A | Row count, column count, schema hash, freshness_lag_s | Connector |
| DataSketches integration | A | HLL, KLL, frequent items sketch persistence in `sketch_blob` table | ADR-003 |
| Metric time-series storage | A | `metric_value` table writes with time partitioning | ADR-004 |
| Profiling API endpoints | K | `POST /profiles` (trigger), `GET /profiles` (list), `GET /metrics` (time-series query) | API skeleton |
| Schema change detection | A | `schema_snapshot` diffing, breaking vs non-breaking classification | Profiler |
| Fujitsu EP connector | D | Extend PostgreSQL connector with FEP detection (`security_posture()`, TDE/audit-log check) | PG connector |

**Milestone:** Profile a real PostgreSQL table end-to-end. Column stats stored in DB. Schema hash computed. Metrics written to time-series. Sketches persisted.

---

### Week 3 (2027-01-06 — 2027-01-12): Rules + Trust Score

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| Rule engine core | K | `workers/rules/` — rule evaluation pipeline, built-in templates (null check, range, regex, set membership, uniqueness, recency, volume, custom SQL, referential integrity) | Profiler |
| Rule versioning | K | `rule_version` table, immutable rule history | DB |
| GX compiler | K | Rule → GX ExpectationSuite → ValidationDefinition → Checkpoint compilation (ODCS v3.x → GX Core 1.x) | ADR, GX Core |
| AI rule suggestions | K | Pattern-based suggestion from profiling results (statistical thresholds, type patterns) | Profiler |
| Trust Score computation | A | Weighted DAMA-DMBOK dimension scoring; domain aggregation | Rule results |
| Rules API endpoints | K | `GET/POST/PUT/DELETE /rules`, `GET /rules/suggestions`, `GET/POST /validations` | API |
| RBAC implementation | K | Policy tables, permission checks in API middleware, 5 roles | ADR-005 |

**Milestone:** 15+ built-in rules evaluate against profiled data. Trust Score computed from rule pass rates. GX export produces valid ExpectationSuite. RBAC enforces role-based access.

---

### Week 4 (2027-01-13 — 2027-01-19): Anomaly Detection + Classification

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| Time-series anomaly detector | A | `ml/detectors/` — STL decomposition + residual thresholding, Isolation Forest | Metric time-series |
| Drift detection | A | `ml/drift/` — PSI, KS statistic, JS divergence from KLL sketches | Sketches |
| MLflow integration | A | Model registration, hyperparameter logging, training data range tracking | — |
| Anomaly feedback storage | A | `anomaly_feedback` table, incorporation into next training cycle | DB |
| PII classification pipeline | D | `privacy/classifier/` — Presidio NER + regex patterns, push-down column-name heuristics | Connector |
| Sensitivity label assignment | D | `privacy/labels/` — label assignment from classification, configurable mappings | Classification |
| Sample masking | D | `privacy/masking/` — masking rules per sensitivity label, enforced in API responses | Labels |
| Anomaly + Classification APIs | K | `GET /anomalies`, `POST /anomalies/{id}/feedback`, `GET/POST /classifications` | API |

**Milestone:** Injected anomaly detected on synthetic time-series. Drift metrics computed. PII columns detected with ≥90% recall. Sensitive columns masked in API responses. Models tracked in MLflow.

---

### Week 5 (2027-01-20 — 2027-01-26): Operations + Lineage + Explainer

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| Scheduler (cron-based) | V | `workers/` — Celery beat schedules, concurrency limits per connector, QueryBudget enforcement | Celery |
| Alert dispatch | V | `workers/alerts/` — webhook + email dispatch, Slack integration stub | Scheduler |
| Incident workflow | V | `backend/app/services/incidents.py` — CRUD, status transitions, linked anomalies | Anomaly |
| SLO tracking | V | SLO definition per asset, compliance computation | Trust Score |
| OpenLineage ingestion | V | `POST /lineage` — parse OpenLineage events, store in `lineage_edge` table | DB |
| Lineage graph queries | V | `GET /lineage` — upstream/downstream traversal, impact analysis | Lineage |
| Label propagation | D | Propagate highest sensitivity label through lineage to downstream assets | Lineage + Labels |
| Root-cause correlation | A | Query upstream anomalies + schema changes + events; rank by proximity and lineage distance | Lineage + Anomaly |
| LLM explainer | K | `ml/explainer/` — LLM provider abstraction, prompt construction with guardrails, explanation generation | ADR-006, Root-cause |
| Audit logging | K | Append-only `audit_event` table with SHA-256 hash chain; log all API mutations | DB |

**Milestone:** Scheduled checks execute on cron. Alerts fire within 60s. OpenLineage events ingested and lineage graph queryable. Root-cause identifies upstream changes. LLM explains anomalies in plain English (metadata only). Full audit trail with hash chain.

---

### Week 6 (2027-01-27 — 2027-02-02): Frontend + CI + Integration

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| API client generation | D | Auto-generate TypeScript client from OpenAPI spec | ADR-008, OpenAPI |
| Frontend API integration | D | Replace all mock data imports with API calls; login page; JWT token management | API client |
| S3/file connector | D | `connectors/s3/` — local file + S3 for Parquet/CSV via Polars | SDK |
| GitHub Actions CI | D | Build, test, lint, typecheck on every PR; Docker image build | — |
| Integration tests | All | Testcontainers-based tests for all major flows (profile → rules → anomaly → alert) | All |
| Airflow operator | V | `DataTrustSentinelOperator` — trigger checks, fail DAG on critical failure | API |
| End-to-end test | All | Playwright test: login → add source → profile → view Trust Score → trigger alert | All |
| Performance baseline | A | Measure profiling time on 1M-row table; API p95 latency under load | All |

**Milestone:** Full stack runs end-to-end. Frontend shows real data from API. CI pipeline passes. Integration tests cover major flows. Performance baselines recorded.

---

### Week 7 (2027-02-03 — 2027-02-07): Demo Prep

| Task | Owner | Deliverable | Depends On |
|------|-------|-------------|------------|
| Demo script | K | Step-by-step demo walkthrough covering all SRS requirements | All |
| Demo data seeding | A | Realistic demo dataset with pre-computed anomalies, classifications, lineage | All |
| Bug fixes | All | Fix blockers found in integration testing | Integration tests |
| Documentation | All | API docs (auto from OpenAPI), connector SDK guide, deployment guide | All |
| Presentation | All | Final presentation slides, measured results, SRS traceability | All |

**Demo date: 2027-02-07 (Friday)**

---

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| GX Core 1.x API instability | Medium | High | Pin exact version; write thin adapter layer; fallback to direct SQL checks |
| Ibis backend gaps (FEP-specific SQL) | Medium | Medium | SQLGlot transpilation fallback; raw SQL for edge cases |
| MLflow 3.x breaking changes | Low | Medium | Pin version; isolate behind interface |
| Team velocity (3 students, ~20h/week each) | High | High | Aggressive scoping; MVP-only features; defer "Could" requirements |
| Testcontainers flakiness on Windows | Medium | Low | CI runs on Linux (GitHub Actions); local tests use Docker Desktop |
| FEP access unavailable | Medium | High | PostgreSQL connector works identically; FEP detection is additive |

---

## Owner Summary

| Owner | Primary Areas | Weeks Active |
|-------|--------------|-------------|
| **Kushal (K)** | API, auth, RBAC, rules engine, GX compiler, LLM explainer, audit | 1–6 |
| **Aricia (A)** | Profiler, DataSketches, Trust Score, anomaly detection, drift, MLflow | 2–6 |
| **Dhanshri (D)** | Connectors (PG, FEP, S3), classification, masking, frontend integration, CI | 1–6 |
| **Vedant (V)** | Celery/scheduler, alerts, incidents, SLOs, lineage, Airflow operator | 1–6 |

---

## Definition of Done (MVP)

A requirement is "Done" when:
1. Code is implemented and passes unit tests (≥80% coverage for the module)
2. Integration test passes against real Testcontainers (PostgreSQL + Redis)
3. API endpoint matches the frozen OpenAPI contract
4. Frontend page renders with real API data (no mock data imports)
5. Measured result matches the SRS acceptance criteria
6. No raw data stored in platform DB or sent to LLM
7. All actions logged to audit trail
