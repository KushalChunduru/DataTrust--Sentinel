# Stage 2 Gap Report — DataTrust Sentinel MVP

**Version:** 1.0
**Date:** 2026-12-18
**Authors:** Kushal Krishna Chunduru, Aricia Dubey, Dhanshri Deshpande

---

## Scope

This gap report maps every SRS requirement in MVP scope (Phase 1 + partial Phase 2) against Stage 1 (wireframe prototype) status and defines the Stage 2 deliverable, owning session/prompt, and verification method.

**MVP scope**: All "Must" requirements + select "Should" requirements needed for a credible demo.

---

## Legend

| Status | Meaning |
|--------|---------|
| **Mocked** | UI exists with hardcoded/mock data; no backend |
| **Partial** | Some backend logic exists but incomplete |
| **Missing** | No implementation exists |

---

## 1. Universal Connectivity (FR-CON)

| SRS ID | Requirement | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|--------|-------------|----------------|---------------------|---------------|-------------|
| FR-CON-01 | Pluggable Connector SDK | **Mocked** — 10 connectors shown in UI with mock data | Implement `BaseConnector` ABC with `capabilities()`, `test_connection()`, `discover()`, `security_posture()`, `profile()`, `run_check()`, `sample()`, `watermark()`. Certification test suite. | 4.3 (Connectors) | Unit tests pass for ABC interface; 3 connectors pass certification |
| FR-CON-02 | PostgreSQL + Fujitsu EP connectors | **Mocked** — UI cards only | Implement PostgreSQL connector using Ibis + psycopg. Fujitsu EP connector extending PostgreSQL with FEP detection. | 4.3 | Integration test against Testcontainers PostgreSQL; FEP detection test |
| FR-CON-03 | Warehouse connectors (Snowflake, BigQuery) | **Mocked** — UI cards only | Stub Snowflake connector with Ibis backend (requires credentials for full test) | 4.3 | Unit test with mocked Ibis backend |
| FR-CON-04 | File/object storage (S3, Parquet, CSV) | **Mocked** — UI cards only | Implement S3/local file connector for Parquet + CSV via Polars/Pandas | 4.3 | Integration test reading local Parquet/CSV files |
| FR-CON-05 | NoSQL connectors | **Mocked** | NOT IN MVP SCOPE (Could priority) | — | — |
| FR-CON-06 | Streaming connector (Kafka) | **Mocked** | NOT IN MVP SCOPE (Could priority) | — | — |
| FR-CON-07 | Schema discovery, metadata extraction, push-down SQL, incremental awareness | **Missing** | Implement all 4 capabilities in PostgreSQL connector; test via certification suite | 4.3 | Certification test validates all 4 |
| FR-CON-08 | Credential management (vault integration) | **Missing** | Implement secrets provider abstraction with env-var backend (MVP) and vault interface | 4.3 | No plaintext credentials in DB; env-var retrieval works |

## 2. Profiling and Quality Checks (FR-PRF)

| SRS ID | Requirement | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|--------|-------------|----------------|---------------------|---------------|-------------|
| FR-PRF-01 | Column-level profiling | **Mocked** — UI shows mock column stats (null%, distinct, min/max/mean, histogram, top-N) | Implement push-down SQL profiling via Ibis. Approximate metrics via DataSketches (HLL for distinct, KLL for quantiles). | 4.4 (Profiler) | Profile output matches expected on 1M-row reference dataset within 5% for approx metrics |
| FR-PRF-02 | Table-level profiling (row count, schema hash, freshness) | **Mocked** — UI shows mock values | Implement via push-down SQL; schema hash via SHA-256 of ordered column signatures | 4.4 | Schema hash changes detected on DDL modification |
| FR-PRF-03 | Volume monitoring (row count over time, alert on spikes/drops) | **Mocked** — 30-day trend chart in UI | Implement metric_value time-series storage; volume check with configurable thresholds | 4.4 + 4.6 (Monitors) | Synthetic volume spike detected and alert fired |
| FR-PRF-04 | Freshness monitoring | **Mocked** — freshness shown as "last profiled" timestamp | Implement freshness_lag_s metric; staleness threshold alert | 4.4 + 4.6 | Alert fires when staleness exceeds threshold |
| FR-PRF-05 | Schema change detection | **Mocked** — SchemaChanges page shows mock DDL changes | Implement schema_snapshot diffing between consecutive runs; classify breaking vs non-breaking | 4.4 | Synthetic column rename detected and classified as breaking |
| FR-PRF-06 | Distribution monitoring | **Mocked** — distribution histogram in Asset Detail | Implement KLL sketch persistence; compute PSI/KS/JS between runs | 4.4 + 4.7 (Anomaly) | Synthetic mean shift detected and flagged |
| FR-PRF-07 | Null/uniqueness checks | **Mocked** — null% shown in column profiles | Implement as built-in rules; track over time | 4.5 (Rules) | Null rate increase from 0% to 5% triggers alert at 1% threshold |
| FR-PRF-08 | Referential integrity checks | **Missing** | Implement as rule type with FK relationship config | 4.5 | Synthetic orphan rows detected |
| FR-PRF-09 | Business rule checks (custom SQL, Python, expression) | **Mocked** — custom rule editor UI exists | Implement custom SQL rule evaluation via push-down; expression parser | 4.5 | Custom SQL rule evaluates correctly |
| FR-PRF-10 | Rule library (≥15 built-in templates) | **Mocked** — 17 rules shown in UI | Implement rule template engine with parameterization; store in DB | 4.5 | ≥15 built-in templates; each parameterizable via API |
| FR-PRF-11 | AI-suggested rules | **Mocked** — AI suggestions page with accept/reject buttons | Implement pattern-based rule suggestion from profiling results (statistical analysis, not LLM) | 4.5 | ≥3 relevant suggestions per profiled table |
| FR-PRF-12 | GX-compatible expectations | **Mocked** — GX Export page exists | Implement rule → GX ExpectationSuite compiler (ODCS v3.x → GX Core 1.x pipeline) | 4.5 | Exported suite validates via GX `validate()` |
| FR-PRF-13 | Data Trust Score | **Mocked** — donut chart, badges, 0-100 score displayed | Implement weighted average computation from dimension pass rates; configurable weights | 4.4 | Score changes when rule results change; weights adjustable via API |
| FR-PRF-14 | Domain-level Trust Score | **Mocked** — domain health cards with radar charts | Implement aggregation of asset scores weighted by criticality | 4.4 | Domain score reflects asset scores |
| FR-PRF-15 | Incremental profiling | **Missing** | Implement partition/watermark-based incremental profiling | 4.4 | Only new partition processed; time proportional to partition size |
| FR-PRF-16 | Smart sampling | **Missing** | Implement stratified sampling with configurable size/confidence | 4.4 | Large table profiled via sampling in reasonable time |

## 3. AI/ML (FR-ML)

| SRS ID | Requirement | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|--------|-------------|----------------|---------------------|---------------|-------------|
| FR-ML-01 | Time-series anomaly detection | **Mocked** — 90-day time-series chart with anomaly markers | Implement STL decomposition + residual thresholding; Isolation Forest. Store models in MLflow. | 4.7 (Anomaly) | Injected 3σ spike detected with ≤5% FPR on 90-day synthetic series |
| FR-ML-02 | Drift detection (PSI, KS, JS) | **Mocked** — drift metrics table in anomaly detail | Implement PSI, KS stat, JS divergence computation from KLL sketches | 4.7 | Synthetic 1σ mean shift detected by KS test with p < 0.01 |
| FR-ML-03 | Root-cause correlation | **Mocked** — root-cause candidates list | Implement lineage traversal + temporal correlation of upstream anomalies, schema changes, events | 4.7 | Upstream schema change → downstream null spike: correct root cause identified |
| FR-ML-04 | LLM-generated explanation | **Mocked** — AI explanation panel with mock text | Implement prompt construction (metadata only) + LLM API call with provider abstraction | 4.8 (Explainer) | Explanation generated; prompt contains no raw data; references correct event |
| FR-ML-05 | LLM guardrails | **Missing** | Implement pre-send scrubbing: strip sensitive column values, replace with stats, limit prompt size, audit log | 4.8 | Guardrail unit tests: no sensitive values in prompt; audit entry created |
| FR-ML-06 | Model tracking in MLflow | **Missing** | Register anomaly models in MLflow with hyperparams, training range, metrics | 4.7 | Models visible in MLflow; metrics logged per run |
| FR-ML-07 | Automatic retraining | **Missing** | Implement scheduled retraining (weekly default) or on drift | 4.7 | Retraining triggers; new model version registered |
| FR-ML-08 | Feedback loop (TP/FP/FN) | **Mocked** — TP/FP buttons in anomaly detail UI | Implement feedback storage; incorporate into next training cycle | 4.7 | FP-labeled alert excluded from next training |
| FR-ML-09 | Anomaly suppression | **Missing** | NOT IN MVP SCOPE (Could priority) | — | — |

## 4. Data Classification and Privacy (FR-CLS)

| SRS ID | Requirement | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|--------|-------------|----------------|---------------------|---------------|-------------|
| FR-CLS-01 | Automatic PII/PHI/PCI detection | **Mocked** — classification scan results page | Implement Presidio-based detection pipeline with regex + NER; push-down column-name heuristics | 4.9 (Privacy) | ≥90% recall, ≥85% precision on test dataset |
| FR-CLS-02 | Credential detection | **Missing** | Implement pattern matching for API keys, tokens, connection strings | 4.9 | ≥80% recall on planted API keys |
| FR-CLS-03 | Sensitivity labels | **Mocked** — L0-L3 labels displayed in UI | Implement label assignment from classification; configurable per org; editable by steward | 4.9 | Labels correctly assigned; editable via API |
| FR-CLS-04 | Label propagation through lineage | **Missing** | Implement lineage traversal to propagate highest upstream label downstream | 4.9 + 4.10 (Lineage) | Downstream label auto-set from upstream classification |
| FR-CLS-05 | Compliance mapping | **Mocked** — compliance report page | Implement DPDP/GDPR/HIPAA/PCI mapping from labels; handling requirements | 4.9 | Report lists applicable regulations per column |
| FR-CLS-06 | Sample masking/redaction | **Mocked** — emails shown as `j***@***.com` in UI | Implement masking rules per sensitivity label; enforce in API responses | 4.9 | UI never displays unmasked PII; masking format matches config |
| FR-CLS-07 | Zero-sample mode | **Missing** | Implement org-level setting to store no sample rows | 4.9 | When enabled, no samples stored; profiling still works via push-down |

## 5. Operations and Integrations (FR-OPS)

| SRS ID | Requirement | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|--------|-------------|----------------|---------------------|---------------|-------------|
| FR-OPS-01 | Alerting channels (email, Slack, webhooks) | **Mocked** — alerting config page | Implement webhook + email alert dispatch; Slack integration stub | 4.6 (Monitors) | Alert delivered within 60s of check failure |
| FR-OPS-02 | Incident workflow | **Mocked** — incident list/detail pages | Implement incident CRUD; link to anomalies; status transitions | 4.6 | Incident created from alert; status tracked |
| FR-OPS-03 | SLA/SLO definitions | **Mocked** — SLO dashboard with mock data | Implement SLO definition per asset; compliance tracking | 4.6 | SLO compliance computed and displayed |
| FR-OPS-04 | Airflow integration | **Missing** | Implement `DataTrustSentinelOperator` for Airflow DAGs | 4.6 | Operator executes checks; DAG fails on critical failure |
| FR-OPS-05 | dbt integration | **Missing** | NOT IN MVP SCOPE (Should — deferred to v1) | — | — |
| FR-OPS-06 | Spark integration | **Missing** | NOT IN MVP SCOPE (Should — deferred to v1) | — | — |
| FR-OPS-07 | Kafka integration | **Missing** | NOT IN MVP SCOPE (Could) | — | — |
| FR-OPS-08 | REST API (OpenAPI 3.1) | **Missing** | Implement full FastAPI REST API per frozen OpenAPI contract | 4.2 (API) | OpenAPI spec validates; all CRUD ops testable via Swagger UI |
| FR-OPS-09 | GraphQL API | **Missing** | NOT IN MVP SCOPE (Could) | — | — |
| FR-OPS-10 | OpenLineage ingestion | **Missing** | Implement HTTP endpoint for OpenLineage events; parse to lineage graph | 4.10 (Lineage) | Airflow events ingested; lineage graph correct |
| FR-OPS-11 | Platform observability | **Missing** | Implement structlog JSON logging + Prometheus metrics for key operations | 4.2 | Health endpoint returns metrics |
| FR-OPS-12 | Scheduling (cron syntax, concurrency limits) | **Missing** | Implement Celery-based scheduler with cron config; concurrency limits per connector | 4.6 | Scheduled checks execute; concurrency respected |
| FR-OPS-13 | Query cost/budget guards | **Missing** | Implement QueryBudget (timeout_s, max_rows, max_bytes, max_concurrency) in connector SDK | 4.3 | Query exceeding budget is cancelled |

## 6. Non-Functional Requirements (MVP subset)

| SRS ID | Requirement | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|--------|-------------|----------------|---------------------|---------------|-------------|
| NFR-SEC-01 | Encryption in transit (TLS) | **Missing** | HTTPS config in deployment; handled by reverse proxy | 4.2 | TLS termination in Docker Compose via Caddy/nginx |
| NFR-SEC-03 | Authentication (JWT) | **Missing** | Implement JWT auth with bcrypt passwords; API middleware | 4.2 | Protected endpoints reject unauthenticated requests |
| NFR-SEC-04 | Authorization (RBAC) | **Mocked** — role switcher in UI; no enforcement | Implement RBAC with 5 roles in API layer; permission checks | 4.2 | Role-restricted endpoints enforce permissions |
| NFR-SEC-05 | Audit logging (immutable, hash-chained) | **Mocked** — 60 mock audit entries | Implement append-only audit_event table with SHA-256 hash chain | 4.2 | Audit entries created for all actions; hash chain verifiable |
| NFR-SEC-06 | Secrets management | **Missing** | Implement secrets provider interface; env-var backend for MVP | 4.3 | No plaintext secrets in DB |
| NFR-PRIV-01 | Data minimization (metadata only) | **N/A** — no backend stores data yet | Enforce in all connectors: only metadata/aggregates stored | 4.3 + 4.4 | No raw data at rest in platform DB |
| NFR-MAINT-01 | Test coverage ≥80% | **Missing** | Write unit + integration tests for all core modules | All | Coverage report shows ≥80% |
| NFR-MAINT-02 | CI/CD pipeline | **Missing** | GitHub Actions: build, test, lint on every PR | 4.11 (CI) | PR checks pass; failures block merge |

## 7. UI / Frontend (Stage 1 → Stage 2)

| Area | Current Status | Stage 2 Deliverable | Owning Prompt | Verification |
|------|----------------|---------------------|---------------|-------------|
| All pages | **Mocked** — 45+ routes, all with mock data | Connect to real REST API; replace mock data imports with API calls | 4.11 (Frontend) | All pages render with API data; no mock imports |
| API client | **Missing** | Auto-generate TypeScript client from OpenAPI spec (openapi-typescript-codegen or similar) | 4.11 | Generated client matches OpenAPI contract |
| Auth flow | **Mocked** — role switcher dropdown | Implement login page, JWT token management, protected routes | 4.11 | Unauthenticated users redirected to login |
| Real-time updates | **Missing** | Implement SSE or polling for job progress on scan/validation pages | 4.11 | Job progress updates shown without manual refresh |

---

## Summary Statistics

| Category | Total Reqs | Mocked | Partial | Missing | In MVP Scope | Out of MVP |
|----------|-----------|--------|---------|---------|-------------|------------|
| FR-CON | 8 | 6 | 0 | 2 | 6 | 2 |
| FR-PRF | 16 | 12 | 0 | 4 | 16 | 0 |
| FR-ML | 9 | 4 | 0 | 5 | 8 | 1 |
| FR-CLS | 7 | 4 | 0 | 3 | 7 | 0 |
| FR-OPS | 13 | 3 | 0 | 10 | 9 | 4 |
| NFR (subset) | 8 | 1 | 0 | 7 | 8 | 0 |
| **Total** | **61** | **30** | **0** | **31** | **54** | **7** |

**Key insight**: Stage 1 delivered excellent UI coverage (30/61 requirements have working mock UI), but zero backend exists. Stage 2 must build the entire backend, connect the frontend, and pass all verification criteria.

---

## Prompt Ownership Map

| Prompt | Scope | Owner |
|--------|-------|-------|
| 4.2 — API & Auth | FastAPI REST API, JWT auth, RBAC, audit logging, health, OpenAPI compliance | Kushal |
| 4.3 — Connectors | Connector SDK, PostgreSQL/FEP/S3 connectors, secrets provider, QueryBudget | Dhanshri |
| 4.4 — Profiler | Column/table profiling, DataSketches, incremental profiling, Trust Score computation | Aricia |
| 4.5 — Rules | Rule engine, built-in templates, custom SQL, GX compiler, AI suggestions | Kushal |
| 4.6 — Monitors & Ops | Scheduling, alerting, incidents, SLOs, Airflow operator | Vedant |
| 4.7 — Anomaly Detection | Time-series detectors, drift (PSI/KS/JS), MLflow, feedback loop, root-cause correlation | Aricia |
| 4.8 — LLM Explainer | LLM provider abstraction, prompt construction, guardrails, explanation generation | Kushal |
| 4.9 — Privacy & Classification | Presidio pipeline, sensitivity labels, masking, compliance mapping, zero-sample mode | Dhanshri |
| 4.10 — Lineage | OpenLineage ingestion, graph storage, label propagation, impact analysis | Vedant |
| 4.11 — Frontend & CI | API client generation, auth flow, connect pages to API, GitHub Actions CI | Dhanshri |
