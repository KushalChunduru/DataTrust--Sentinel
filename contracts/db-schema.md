# DataTrust Sentinel — Database Schema v1.0

> Frozen contract. PostgreSQL 17. All UUIDs use `gen_random_uuid()`.
> Timestamps are `TIMESTAMPTZ` and stored in UTC.

---

## 1. Entity Catalog

| # | Table | Description |
|---|-------|-------------|
| 1 | `organization` | Multi-tenant root |
| 2 | `user` | Platform users |
| 3 | `role` | RBAC roles |
| 4 | `permission` | Granular permission strings |
| 5 | `role_permission` | Role ↔ Permission join |
| 6 | `user_role` | User ↔ Role join |
| 7 | `source` | Registered data sources |
| 8 | `source_credential_ref` | External secret references |
| 9 | `scan_job` | Metadata scan jobs |
| 10 | `asset` | Discovered tables/views/files/streams |
| 11 | `column` | Columns within assets |
| 12 | `schema_snapshot` | Point-in-time schema captures |
| 13 | `metric_definition` | Registered metric types |
| 14 | `metric_value` | Time-series metric data (partitioned) |
| 15 | `sketch_blob` | Serialized approximate data structures |
| 16 | `rule` | Quality rules (current version) |
| 17 | `rule_version` | Immutable rule version history |
| 18 | `validation_run` | Validation execution records |
| 19 | `validation_result` | Per-rule results within a run |
| 20 | `monitor` | Scheduled check definitions |
| 21 | `anomaly` | Detected anomalies |
| 22 | `anomaly_feedback` | TP/FP/FN human feedback |
| 23 | `incident` | Grouped quality incidents |
| 24 | `incident_event` | Incident timeline events |
| 25 | `lineage_edge` | Asset-to-asset data flow edges |
| 26 | `classification` | Column sensitivity classifications |
| 27 | `sensitivity_label` | Defined sensitivity labels |
| 28 | `masking_policy` | Column masking rules |
| 29 | `alert_channel` | Notification channel configs |
| 30 | `alert_delivery` | Individual alert delivery log |
| 31 | `audit_event` | Append-only, hash-chained audit log |
| 32 | `model_version` | ML model version registry |
| 33 | `job` | Generic async job tracker |

---

## 2. Table Definitions

### 2.1 `organization`

```sql
CREATE TABLE organization (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    slug            VARCHAR(100) NOT NULL UNIQUE,
    settings        JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_organization_slug ON organization (slug);
```

### 2.2 `user`

```sql
CREATE TABLE "user" (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organization(id),
    email           VARCHAR(320) NOT NULL,
    display_name    VARCHAR(255) NOT NULL,
    avatar_url      TEXT,
    password_hash   TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, email)
);

CREATE INDEX idx_user_org ON "user" (org_id);
CREATE INDEX idx_user_email ON "user" (email);
```

### 2.3 `role`

```sql
CREATE TABLE role (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organization(id),
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    is_system       BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, name)
);
```

### 2.4 `permission`

```sql
CREATE TABLE permission (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT
);
-- Seed examples: sources:read, sources:write, rules:read, rules:write,
-- incidents:manage, audit:read, admin:all
```

### 2.5 `role_permission`

```sql
CREATE TABLE role_permission (
    role_id         UUID NOT NULL REFERENCES role(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permission(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);
```

### 2.6 `user_role`

```sql
CREATE TABLE user_role (
    user_id         UUID NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES role(id) ON DELETE CASCADE,
    granted_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    granted_by      UUID REFERENCES "user"(id),
    PRIMARY KEY (user_id, role_id)
);
```

### 2.7 `source`

```sql
CREATE TABLE source (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organization(id),
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    source_type         VARCHAR(50) NOT NULL
                        CHECK (source_type IN (
                            'postgresql','mysql','snowflake','bigquery',
                            'redshift','databricks','s3','gcs',
                            'azure_blob','kafka','api'
                        )),
    connection_params   JSONB NOT NULL DEFAULT '{}',
    status              VARCHAR(20) NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active','inactive','error')),
    last_scan_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, name)
);

CREATE INDEX idx_source_org ON source (org_id);
CREATE INDEX idx_source_type ON source (source_type);
```

### 2.8 `source_credential_ref`

```sql
CREATE TABLE source_credential_ref (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id       UUID NOT NULL REFERENCES source(id) ON DELETE CASCADE,
    secret_backend  VARCHAR(50) NOT NULL
                    CHECK (secret_backend IN ('vault','aws_secrets','azure_kv','gcp_sm','env')),
    secret_path     TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    rotated_at      TIMESTAMPTZ,
    UNIQUE (source_id)
);
```

### 2.9 `job`

```sql
CREATE TABLE job (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organization(id),
    job_type            VARCHAR(30) NOT NULL
                        CHECK (job_type IN (
                            'scan','profile','validation','classification','connection_test'
                        )),
    status              VARCHAR(20) NOT NULL DEFAULT 'queued'
                        CHECK (status IN (
                            'queued','running','succeeded','failed','cancelled','budget_exceeded'
                        )),
    idempotency_key     UUID,
    progress_percent    SMALLINT DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    error_message       TEXT,
    result              JSONB,
    retry_count         SMALLINT NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    started_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ
);

CREATE UNIQUE INDEX idx_job_idempotency ON job (org_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX idx_job_status ON job (status) WHERE status IN ('queued','running');
CREATE INDEX idx_job_org_created ON job (org_id, created_at DESC);
```

### 2.10 `scan_job`

```sql
CREATE TABLE scan_job (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id           UUID NOT NULL REFERENCES source(id),
    job_id              UUID NOT NULL REFERENCES job(id),
    scope               TEXT,
    assets_discovered   INTEGER,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_scan_job_source ON scan_job (source_id, created_at DESC);
```

### 2.11 `asset`

```sql
CREATE TABLE asset (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id               UUID NOT NULL REFERENCES source(id),
    name                    VARCHAR(500) NOT NULL,
    fully_qualified_name    VARCHAR(1000) NOT NULL,
    asset_type              VARCHAR(20) NOT NULL
                            CHECK (asset_type IN ('table','view','file','stream','api')),
    description             TEXT,
    row_count               BIGINT,
    size_bytes              BIGINT,
    tags                    TEXT[] NOT NULL DEFAULT '{}',
    domain                  VARCHAR(255),
    owner_id                UUID REFERENCES "user"(id),
    freshness_status        VARCHAR(20) DEFAULT 'unknown'
                            CHECK (freshness_status IN ('fresh','stale','unknown')),
    quality_score           REAL CHECK (quality_score BETWEEN 0 AND 1),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (source_id, fully_qualified_name)
);

CREATE INDEX idx_asset_source ON asset (source_id);
CREATE INDEX idx_asset_domain ON asset (domain) WHERE domain IS NOT NULL;
CREATE INDEX idx_asset_tags ON asset USING GIN (tags);
```

### 2.12 `column`

```sql
CREATE TABLE "column" (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id            UUID NOT NULL REFERENCES asset(id) ON DELETE CASCADE,
    name                VARCHAR(500) NOT NULL,
    data_type           VARCHAR(100) NOT NULL,
    ordinal_position    INTEGER NOT NULL,
    is_nullable         BOOLEAN NOT NULL DEFAULT true,
    is_primary_key      BOOLEAN NOT NULL DEFAULT false,
    description         TEXT,
    sensitivity_label   VARCHAR(100),
    tags                TEXT[] NOT NULL DEFAULT '{}',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (asset_id, name)
);

CREATE INDEX idx_column_asset ON "column" (asset_id, ordinal_position);
```

### 2.13 `schema_snapshot`

```sql
CREATE TABLE schema_snapshot (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES asset(id) ON DELETE CASCADE,
    scan_job_id     UUID NOT NULL REFERENCES scan_job(id),
    schema_hash     VARCHAR(64) NOT NULL,
    columns_json    JSONB NOT NULL,
    captured_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_schema_snapshot_asset ON schema_snapshot (asset_id, captured_at DESC);
```

### 2.14 `metric_definition`

```sql
CREATE TABLE metric_definition (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL UNIQUE,
    display_name    VARCHAR(255) NOT NULL,
    unit            VARCHAR(50),
    pillar          VARCHAR(20) NOT NULL
                    CHECK (pillar IN ('freshness','volume','schema','distribution','lineage')),
    level           VARCHAR(10) NOT NULL CHECK (level IN ('table','column')),
    exact_or_approx VARCHAR(10) NOT NULL CHECK (exact_or_approx IN ('exact','approx')),
    odcs_name       VARCHAR(100),
    description     TEXT
);
```

### 2.15 `metric_value` (time-partitioned by month)

```sql
CREATE TABLE metric_value (
    id              UUID NOT NULL DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL,
    column_id       UUID,
    metric_def_id   UUID NOT NULL REFERENCES metric_definition(id),
    value           DOUBLE PRECISION NOT NULL,
    measured_at     TIMESTAMPTZ NOT NULL,
    job_id          UUID REFERENCES job(id),
    PRIMARY KEY (id, measured_at)
) PARTITION BY RANGE (measured_at);

-- Example: monthly partitions created by Alembic or pg_partman
-- CREATE TABLE metric_value_2026_01 PARTITION OF metric_value
--     FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE INDEX idx_metric_value_asset_time
    ON metric_value (asset_id, metric_def_id, measured_at DESC);
CREATE INDEX idx_metric_value_column_time
    ON metric_value (column_id, metric_def_id, measured_at DESC)
    WHERE column_id IS NOT NULL;
```

### 2.16 `sketch_blob`

```sql
CREATE TABLE sketch_blob (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES asset(id),
    column_id       UUID REFERENCES "column"(id),
    sketch_type     VARCHAR(30) NOT NULL
                    CHECK (sketch_type IN ('hll','kll','theta','cpc','frequent_items')),
    sketch_bytes    BYTEA NOT NULL,
    row_count       BIGINT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sketch_blob_asset_col ON sketch_blob (asset_id, column_id, sketch_type);
```

### 2.17 `rule`

```sql
CREATE TABLE rule (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organization(id),
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    rule_type           VARCHAR(30) NOT NULL
                        CHECK (rule_type IN (
                            'not_null','unique','accepted_values','range',
                            'regex','freshness','volume','custom_sql','statistical'
                        )),
    severity            VARCHAR(10) NOT NULL
                        CHECK (severity IN ('low','medium','high','critical')),
    asset_id            UUID NOT NULL REFERENCES asset(id),
    column_id           UUID REFERENCES "column"(id),
    parameters          JSONB NOT NULL DEFAULT '{}',
    is_auto_generated   BOOLEAN NOT NULL DEFAULT false,
    current_version     INTEGER NOT NULL DEFAULT 1,
    enabled             BOOLEAN NOT NULL DEFAULT true,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_rule_asset ON rule (asset_id);
CREATE INDEX idx_rule_org ON rule (org_id);
```

### 2.18 `rule_version`

```sql
CREATE TABLE rule_version (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id         UUID NOT NULL REFERENCES rule(id) ON DELETE CASCADE,
    version         INTEGER NOT NULL,
    parameters      JSONB NOT NULL,
    severity        VARCHAR(10) NOT NULL,
    changed_by      UUID REFERENCES "user"(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (rule_id, version)
);
```

### 2.19 `validation_run`

```sql
CREATE TABLE validation_run (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID NOT NULL REFERENCES job(id),
    asset_id        UUID NOT NULL REFERENCES asset(id),
    total_rules     INTEGER NOT NULL DEFAULT 0,
    passed          INTEGER NOT NULL DEFAULT 0,
    failed          INTEGER NOT NULL DEFAULT 0,
    error           INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_validation_run_asset ON validation_run (asset_id, created_at DESC);
```

### 2.20 `validation_result`

```sql
CREATE TABLE validation_result (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    validation_run_id   UUID NOT NULL REFERENCES validation_run(id) ON DELETE CASCADE,
    rule_id             UUID NOT NULL REFERENCES rule(id),
    rule_version        INTEGER NOT NULL,
    status              VARCHAR(10) NOT NULL CHECK (status IN ('passed','failed','error')),
    observed_value      TEXT,
    expected_value      TEXT,
    details             JSONB,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_validation_result_run ON validation_result (validation_run_id);
CREATE INDEX idx_validation_result_rule ON validation_result (rule_id, created_at DESC);
```

### 2.21 `monitor`

```sql
CREATE TABLE monitor (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organization(id),
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    asset_id            UUID NOT NULL REFERENCES asset(id),
    cron_expression     VARCHAR(100) NOT NULL,
    monitor_type        VARCHAR(20) NOT NULL
                        CHECK (monitor_type IN (
                            'validation','profiling','freshness','volume','custom'
                        )),
    configuration       JSONB NOT NULL DEFAULT '{}',
    alert_channel_ids   UUID[] NOT NULL DEFAULT '{}',
    enabled             BOOLEAN NOT NULL DEFAULT true,
    last_run_at         TIMESTAMPTZ,
    next_run_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_monitor_asset ON monitor (asset_id);
CREATE INDEX idx_monitor_next_run ON monitor (next_run_at) WHERE enabled = true;
```

### 2.22 `anomaly`

```sql
CREATE TABLE anomaly (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organization(id),
    asset_id            UUID NOT NULL REFERENCES asset(id),
    column_id           UUID REFERENCES "column"(id),
    metric_name         VARCHAR(100) NOT NULL,
    severity            VARCHAR(10) NOT NULL
                        CHECK (severity IN ('low','medium','high','critical')),
    status              VARCHAR(20) NOT NULL DEFAULT 'open'
                        CHECK (status IN ('open','acknowledged','resolved')),
    expected_value      DOUBLE PRECISION,
    actual_value        DOUBLE PRECISION NOT NULL,
    deviation_sigma     DOUBLE PRECISION,
    description         TEXT,
    incident_id         UUID REFERENCES incident(id),
    model_version_id    UUID REFERENCES model_version(id),
    detected_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_anomaly_asset ON anomaly (asset_id, detected_at DESC);
CREATE INDEX idx_anomaly_severity ON anomaly (severity, status);
CREATE INDEX idx_anomaly_incident ON anomaly (incident_id) WHERE incident_id IS NOT NULL;
```

### 2.23 `anomaly_feedback`

```sql
CREATE TABLE anomaly_feedback (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    anomaly_id      UUID NOT NULL REFERENCES anomaly(id) ON DELETE CASCADE,
    label           VARCHAR(20) NOT NULL
                    CHECK (label IN ('true_positive','false_positive','false_negative')),
    comment         TEXT,
    user_id         UUID NOT NULL REFERENCES "user"(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_anomaly_feedback_anomaly ON anomaly_feedback (anomaly_id);
```

### 2.24 `incident`

```sql
CREATE TABLE incident (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organization(id),
    title               VARCHAR(500) NOT NULL,
    description         TEXT,
    severity            VARCHAR(10) NOT NULL
                        CHECK (severity IN ('low','medium','high','critical')),
    status              VARCHAR(20) NOT NULL DEFAULT 'open'
                        CHECK (status IN ('open','investigating','mitigated','resolved')),
    assigned_to         UUID REFERENCES "user"(id),
    linked_anomaly_ids  UUID[] NOT NULL DEFAULT '{}',
    linked_asset_ids    UUID[] NOT NULL DEFAULT '{}',
    resolution_notes    TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at         TIMESTAMPTZ
);

CREATE INDEX idx_incident_org_status ON incident (org_id, status);
CREATE INDEX idx_incident_severity ON incident (severity);
```

### 2.25 `incident_event`

```sql
CREATE TABLE incident_event (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id     UUID NOT NULL REFERENCES incident(id) ON DELETE CASCADE,
    event_type      VARCHAR(30) NOT NULL
                    CHECK (event_type IN (
                        'created','status_changed','severity_changed',
                        'assigned','comment_added','anomaly_linked','resolved'
                    )),
    actor_id        UUID NOT NULL REFERENCES "user"(id),
    payload         JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_incident_event_incident ON incident_event (incident_id, created_at);
```

### 2.26 `lineage_edge`

```sql
CREATE TABLE lineage_edge (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_asset_id     UUID NOT NULL REFERENCES asset(id),
    target_asset_id     UUID NOT NULL REFERENCES asset(id),
    edge_type           VARCHAR(20) NOT NULL
                        CHECK (edge_type IN ('data_flow','transformation','dependency')),
    job_facet           JSONB,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (source_asset_id, target_asset_id, edge_type)
);

CREATE INDEX idx_lineage_edge_source ON lineage_edge (source_asset_id);
CREATE INDEX idx_lineage_edge_target ON lineage_edge (target_asset_id);
```

### 2.27 `classification`

```sql
CREATE TABLE classification (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL REFERENCES asset(id),
    column_id       UUID NOT NULL REFERENCES "column"(id),
    job_id          UUID NOT NULL REFERENCES job(id),
    label_id        UUID NOT NULL REFERENCES sensitivity_label(id),
    confidence      REAL NOT NULL CHECK (confidence BETWEEN 0 AND 1),
    engine          VARCHAR(50) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_classification_column ON classification (column_id, created_at DESC);
CREATE INDEX idx_classification_asset ON classification (asset_id);
```

### 2.28 `sensitivity_label`

```sql
CREATE TABLE sensitivity_label (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organization(id),
    name            VARCHAR(100) NOT NULL,
    category        VARCHAR(20) NOT NULL
                    CHECK (category IN ('pii','phi','pci','confidential','public','internal')),
    regulation      VARCHAR(50),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, name)
);
```

### 2.29 `masking_policy`

```sql
CREATE TABLE masking_policy (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    column_id           UUID NOT NULL REFERENCES "column"(id),
    strategy            VARCHAR(20) NOT NULL
                        CHECK (strategy IN ('redact','hash','mask','generalize','tokenize','encrypt')),
    parameters          JSONB NOT NULL DEFAULT '{}',
    applies_to_roles    UUID[] NOT NULL DEFAULT '{}',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (column_id)
);
```

### 2.30 `alert_channel`

```sql
CREATE TABLE alert_channel (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organization(id),
    name            VARCHAR(255) NOT NULL,
    channel_type    VARCHAR(20) NOT NULL
                    CHECK (channel_type IN ('email','slack','pagerduty','webhook','teams')),
    configuration   JSONB NOT NULL DEFAULT '{}',
    enabled         BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 2.31 `alert_delivery`

```sql
CREATE TABLE alert_delivery (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id      UUID NOT NULL REFERENCES alert_channel(id),
    anomaly_id      UUID REFERENCES anomaly(id),
    incident_id     UUID REFERENCES incident(id),
    status          VARCHAR(20) NOT NULL
                    CHECK (status IN ('pending','sent','failed','retrying')),
    attempts        SMALLINT NOT NULL DEFAULT 0,
    last_error      TEXT,
    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_alert_delivery_channel ON alert_delivery (channel_id, created_at DESC);
CREATE INDEX idx_alert_delivery_status ON alert_delivery (status) WHERE status IN ('pending','retrying');
```

### 2.32 `audit_event` (append-only, hash-chained)

```sql
CREATE TABLE audit_event (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organization(id),
    timestamp       TIMESTAMPTZ NOT NULL DEFAULT now(),
    actor_id        UUID NOT NULL REFERENCES "user"(id),
    action          VARCHAR(100) NOT NULL,
    resource_type   VARCHAR(50) NOT NULL,
    resource_id     UUID NOT NULL,
    changes         JSONB,
    ip_address      INET,
    user_agent      TEXT,
    prev_hash       VARCHAR(64),
    row_hash        VARCHAR(64) NOT NULL
);

-- Append-only: enforce via REVOKE UPDATE, DELETE on this table
-- Hash chain: row_hash = SHA-256(prev_hash || id || timestamp || action || resource_id)

CREATE INDEX idx_audit_event_org_time ON audit_event (org_id, timestamp DESC);
CREATE INDEX idx_audit_event_actor ON audit_event (actor_id, timestamp DESC);
CREATE INDEX idx_audit_event_resource ON audit_event (resource_type, resource_id);
```

### 2.33 `model_version`

```sql
CREATE TABLE model_version (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organization(id),
    model_name      VARCHAR(255) NOT NULL,
    version         VARCHAR(50) NOT NULL,
    mlflow_run_id   VARCHAR(100),
    algorithm       VARCHAR(100) NOT NULL,
    hyperparameters JSONB NOT NULL DEFAULT '{}',
    metrics         JSONB NOT NULL DEFAULT '{}',
    stage           VARCHAR(20) NOT NULL DEFAULT 'staging'
                    CHECK (stage IN ('staging','production','archived')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, model_name, version)
);
```

---

## 3. Entity-Relationship Diagram

```mermaid
erDiagram
    organization ||--o{ user : "has"
    organization ||--o{ role : "defines"
    organization ||--o{ source : "owns"
    organization ||--o{ incident : "tracks"
    organization ||--o{ anomaly : "detects"
    organization ||--o{ monitor : "schedules"
    organization ||--o{ alert_channel : "configures"
    organization ||--o{ sensitivity_label : "defines"
    organization ||--o{ model_version : "registers"
    organization ||--o{ audit_event : "logs"
    organization ||--o{ job : "runs"

    user ||--o{ user_role : "assigned"
    role ||--o{ user_role : "grants"
    role ||--o{ role_permission : "includes"
    permission ||--o{ role_permission : "granted_via"

    source ||--o| source_credential_ref : "secured_by"
    source ||--o{ scan_job : "scanned_by"
    source ||--o{ asset : "contains"

    scan_job }o--|| job : "tracked_by"

    asset ||--o{ column : "has"
    asset ||--o{ schema_snapshot : "versioned_as"
    asset ||--o{ metric_value : "measured_by"
    asset ||--o{ sketch_blob : "approximated_by"
    asset ||--o{ rule : "governed_by"
    asset ||--o{ validation_run : "validated_by"
    asset ||--o{ anomaly : "flagged_in"
    asset ||--o{ classification : "classified_in"
    asset ||--o{ monitor : "monitored_by"

    column ||--o{ metric_value : "measured_by"
    column ||--o{ sketch_blob : "approximated_by"
    column ||--o{ classification : "classified_as"
    column ||--o| masking_policy : "masked_by"

    rule ||--o{ rule_version : "versioned_as"
    rule ||--o{ validation_result : "checked_by"

    validation_run ||--o{ validation_result : "contains"
    validation_run }o--|| job : "tracked_by"

    anomaly ||--o{ anomaly_feedback : "feedback_on"
    anomaly }o--o| incident : "grouped_into"
    anomaly }o--o| model_version : "detected_by"

    incident ||--o{ incident_event : "timeline"

    lineage_edge }o--|| asset : "from"
    lineage_edge }o--|| asset : "to"

    classification }o--|| sensitivity_label : "labeled_as"
    classification }o--|| job : "triggered_by"

    alert_channel ||--o{ alert_delivery : "delivers_via"
    alert_delivery }o--o| anomaly : "about"
    alert_delivery }o--o| incident : "about"

    schema_snapshot }o--|| scan_job : "captured_by"
```

---

## 4. Stage 1 → Stage 2 Diff

### Stage 1 TypeScript types → Stage 2 PostgreSQL tables

| Stage 1 Type | Stage 2 Table(s) | Change |
|---|---|---|
| `DataSource` | `source` + `source_credential_ref` | Renamed. Credentials extracted to separate table with external secret store references. Added `org_id`, `connection_params` JSONB, `status` enum. |
| `Asset` | `asset` | **New** — Stage 1 had no standalone asset entity. Now first-class with `fully_qualified_name`, `quality_score`, `freshness_status`, `domain`, `tags[]`. |
| `ColumnProfile` | `column` + `metric_value` + `sketch_blob` | Split. Column metadata is now a persistent `column` table. Profile metrics go to time-series `metric_value`. Approximate structures stored in `sketch_blob`. |
| `QualityRule` | `rule` + `rule_version` | Expanded. Added immutable version history, `is_auto_generated` flag, severity levels, typed `parameters` JSONB. |
| `Anomaly` | `anomaly` + `anomaly_feedback` | Expanded. Added `deviation_sigma`, `model_version_id`, status lifecycle (open→acknowledged→resolved). Feedback (TP/FP/FN) is a separate table. |
| `TimeSeriesPoint` | `metric_value` (partitioned) | Renamed + upgraded. Now time-partitioned by month for scalability. References `metric_definition` for type safety. |
| `LineageNode` | `asset` (via lineage API) | Merged. Lineage nodes map to `asset` rows. Graph is expressed via `lineage_edge`. |
| `LineageEdge` | `lineage_edge` | Expanded. Added `job_facet` JSONB for OpenLineage facets (P6). Edge types formalized. |
| `ClassificationResult` | `classification` + `sensitivity_label` | Expanded. Labels are now a managed `sensitivity_label` table with regulation references. Classification records link to `job` and include `confidence` + `engine`. |
| `Incident` | `incident` + `incident_event` | Expanded. Added event timeline (`incident_event`), status lifecycle (open→investigating→mitigated→resolved), linked anomaly/asset arrays. |
| `User` | `user` + `role` + `permission` + join tables | Expanded. Full RBAC with role→permission mapping. Added `org_id` for multi-tenancy. |
| `AuditLogEntry` | `audit_event` | Renamed + hardened. Now append-only with hash-chaining (`prev_hash`, `row_hash`). Added `changes` JSONB for before/after diffs. |
| `DomainHealth` | Computed from `asset.quality_score` + `anomaly` aggregation | **Removed as stored entity.** Now a computed view/query over asset and anomaly data. |
| `DriftMetric` | `metric_value` with `psi`/`ks_stat`/`js_distance` metric defs | **Removed as stored entity.** Drift metrics are stored as regular `metric_value` rows referencing distribution-pillar metric definitions. |
| *(new)* | `organization` | **New** — Multi-tenant root entity. |
| *(new)* | `schema_snapshot` | **New** — Point-in-time column schema captures for schema drift detection. |
| *(new)* | `metric_definition` | **New** — Registry of metric types (maps to metric catalog contract). |
| *(new)* | `sketch_blob` | **New** — Serialized Apache DataSketches for P3 (approximate with sketches). |
| *(new)* | `monitor` | **New** — Scheduled check definitions with cron expressions. |
| *(new)* | `alert_channel` + `alert_delivery` | **New** — Multi-channel alerting infrastructure. |
| *(new)* | `masking_policy` | **New** — Column-level masking for P7 (privacy). |
| *(new)* | `model_version` | **New** — MLflow model version registry for anomaly detection models. |
| *(new)* | `job` | **New** — Generic async job tracker with idempotency keys. |
