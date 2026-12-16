# Software Requirements Specification
## DataTrust Sentinel — AI-Assisted Data Quality & Observability Platform

**Version:** 1.0  
**Date:** 2026-12-16  
**Authors:** Kushal Krishna Chunduru, Aricia Dubey, Dhanshri Deshpande  
**Affiliation:** TY IT-B, VIT Pune — Industry project with Fujitsu  

---

## Table of Contents

1. [Executive Summary and Problem Statement](#1-executive-summary-and-problem-statement)
2. [Objectives, Scope, Assumptions, Constraints](#2-objectives-scope-assumptions-constraints)
3. [Personas and Key User Journeys](#3-personas-and-key-user-journeys)
4. [Competitive Analysis Matrix and Differentiators](#4-competitive-analysis-matrix-and-differentiators)
5. [Functional Requirements](#5-functional-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Data Classification and Security Design](#7-data-classification-and-security-design)
8. [High-Level Architecture](#8-high-level-architecture)
9. [Metadata Data Model](#9-metadata-data-model)
10. [UI Feature and Menu List](#10-ui-feature-and-menu-list)
11. [Phased Roadmap](#11-phased-roadmap)
12. [Risks and Mitigations](#12-risks-and-mitigations)
13. [Traceability Matrix](#13-traceability-matrix)
14. [References](#14-references)

---

## 1. Executive Summary and Problem Statement

### 1.1 The Cost of Bad Data

Poor data quality is one of the most expensive and pervasive problems in enterprise IT. According to Gartner research, organizations lose an average of **$12.9 million per year** due to poor data quality [1]. An IBM Institute for Business Value study (2025) found that over a quarter of organizations estimate losses exceeding **$5 million annually** from data quality issues [2]. Meanwhile, **59% of organizations do not measure data quality at all** [1], meaning most enterprises lack visibility into the magnitude of the problem.

The rise of AI and machine learning has amplified the stakes: Gartner (March 2025) identifies poor data quality as one of the most frequently cited barriers to advanced analytics and AI deployment, with only **4% of organizations** considered to have AI-ready data [3]. Bad data doesn't merely produce wrong reports — it poisons ML models, triggers false alerts, erodes business trust, and creates regulatory liability.

### 1.2 The Problem

Enterprise data pipelines are growing in complexity — spanning cloud warehouses, on-premise databases (including Fujitsu Enterprise Postgres), lakehouses, streaming systems, and file stores. Data quality failures manifest as:

- **Silent data corruption**: Schema changes, null inflation, distribution drift, stale data — none of which raise exceptions in the pipeline.
- **Alert fatigue**: Existing tools generate high volumes of raw anomaly alerts without explaining *why* a metric changed or which upstream event caused it.
- **Fragmented tooling**: Organizations use separate tools for validation (Great Expectations), observability (Monte Carlo), cataloging (Collibra/Atlan), and lineage (OpenLineage), with no unified trust signal.
- **Privacy blind spots**: Sensitive data (PII/PHI/PCI) flows through pipelines undetected, creating compliance risk under GDPR, India's DPDP Act 2023, HIPAA, and PCI DSS.
- **No "data trust" metric**: Business users have no single, transparent score indicating whether a dataset is reliable for decision-making.

### 1.3 The Solution

**DataTrust Sentinel** is an AI-assisted data quality and observability platform that:

1. **Connects to any data source** via a pluggable connector SDK — RDBMS, warehouses, lakehouses, object stores, NoSQL, and streaming systems.
2. **Automatically profiles datasets** and suggests quality rules using AI, with full GX (Great Expectations) compatibility.
3. **Detects anomalies** using seasonality-aware ML models (STL/Prophet, Isolation Forest) and drift detectors (PSI, KS, Jensen-Shannon).
4. **Explains root causes** by correlating anomalies with lineage (OpenLineage), schema changes, deployment events, and upstream failures — then generating plain-English explanations via LLM (with guardrails to prevent sensitive data leakage).
5. **Classifies sensitive data** automatically (PII/PHI/PCI/credentials) using regex, dictionaries, and ML/NER (Presidio), and propagates sensitivity labels through lineage.
6. **Computes a transparent Data Trust Score** per asset and domain, grounded in DAMA-DMBOK quality dimensions.
7. **Never moves raw data** — computation pushes down to the source; only metadata and aggregated metrics are collected.

The platform is designed for enterprise scale (billions of rows, thousands of assets), supports SaaS, on-prem, and hybrid deployment, and is built on an open-source-friendly stack: Python, Pandas, PySpark, Great Expectations, PostgreSQL, and MLflow.

---

## 2. Objectives, Scope, Assumptions, Constraints

### 2.1 Objectives

| ID | Objective |
|----|-----------|
| OBJ-01 | Provide a single platform for data profiling, quality validation, anomaly detection, root-cause analysis, and sensitive-data classification across heterogeneous data sources. |
| OBJ-02 | Deliver a transparent, composable **Data Trust Score** per dataset, table, column, and domain. |
| OBJ-03 | Reduce mean-time-to-detection (MTTD) for data quality incidents from hours/days to minutes. |
| OBJ-04 | Reduce mean-time-to-resolution (MTTR) through AI-powered root-cause explanations grounded in lineage and metadata. |
| OBJ-05 | Ensure zero raw-data exfiltration: all profiling and checks execute via push-down SQL or run inside the customer's network. |
| OBJ-06 | Comply with India DPDP Act 2023, GDPR, HIPAA, and PCI DSS from day one. |
| OBJ-07 | Support Fujitsu Enterprise Postgres as a first-class data source. |

### 2.2 Scope

#### In Scope

- Universal connector SDK and built-in connectors (see §5.1)
- Dataset profiling, schema change detection, freshness/volume monitoring
- Rule library (built-in + custom + AI-suggested), GX-compatible expectations
- ML-based anomaly detection and drift detection
- Root-cause correlation using lineage, schema change, and event data
- LLM-generated plain-English explanations (metadata/metrics only — no raw data)
- Automatic sensitive-data classification and sensitivity label propagation
- Data Trust Score computation and dashboard
- Alerting integrations (email, Slack, Teams, PagerDuty, webhooks)
- Pipeline integrations (Airflow, dbt, Spark, Kafka)
- REST and GraphQL APIs
- OpenLineage ingestion
- RBAC/ABAC security model with SSO (SAML/OIDC)
- MLflow model tracking for anomaly detection models
- Web-based UI (responsive)

#### Out of Scope

- Data transformation / ETL execution (we observe, not transform)
- Master Data Management (MDM)
- Full data cataloging (we ingest catalog metadata but do not replace Collibra/Atlan/DataHub)
- Data access governance enforcement (we classify and label; enforcement is downstream)
- Real-time streaming quality checks on individual events (batch/micro-batch only in MVP; streaming in v2)
- Mobile native apps

### 2.3 Assumptions

| ID | Assumption |
|----|------------|
| A-01 | Source databases will grant read-only access with appropriate permissions for metadata queries and push-down profiling. |
| A-02 | Fujitsu Enterprise Postgres supports standard PostgreSQL wire protocol and can be accessed via psycopg2/SQLAlchemy. |
| A-03 | An LLM API (e.g., OpenAI GPT-4, Anthropic Claude, or a self-hosted model) will be available for explanation generation; the platform itself does not train or host the LLM. |
| A-04 | The team has access to a Spark cluster (local or cloud) for distributed profiling tests. |
| A-05 | OpenLineage events are available from at least one orchestrator (Airflow) in the test environment. |
| A-06 | The 16-week development timeline is based on a team of three working approximately 20 hours/week each. |

### 2.4 Constraints

| ID | Constraint |
|----|------------|
| C-01 | **Team size**: 3 student developers; no dedicated DevOps or QA. |
| C-02 | **Timeline**: 16 weeks (university semester project). |
| C-03 | **Budget**: Zero SaaS spend; all infrastructure must be free-tier or open-source. |
| C-04 | **LLM guardrails**: No raw data, PII, or sample rows may be sent to any external LLM API. Only metadata, column statistics, and aggregated metrics are permitted. |
| C-05 | **Fujitsu compatibility**: Must demonstrate connectivity and profiling on Fujitsu Enterprise Postgres. |
| C-06 | **Regulatory**: Platform design must not violate India DPDP Act 2023 data minimization and purpose limitation principles. |

---

## 3. Personas and Key User Journeys

### 3.1 Personas

| Persona | Role | Goals | Pain Points |
|---------|------|-------|-------------|
| **Data Engineer** | Builds and maintains pipelines | Catch data quality issues before they hit downstream consumers; reduce debugging time | Alert fatigue; no root-cause context; must check 5 tools to diagnose one failure |
| **Data Steward** | Defines and monitors quality rules across domains | Maintain quality standards; track compliance | Rule authoring is code-heavy; no visibility into rule effectiveness; no trust score |
| **Data Owner** (Business) | Accountable for a data domain's trustworthiness | Know at a glance whether their domain's data is healthy | Receives "the data is wrong" complaints without context; no self-serve dashboard |
| **Data Analyst** | Consumes data for reporting and analytics | Trust that the data they query is accurate and timely | Silent data issues cause wrong reports; no way to know if a table is stale or drifted |
| **Security/Compliance Officer** | Ensures data handling meets regulatory requirements | Identify PII/PHI across all sources; prove compliance | Manual classification; no lineage-aware sensitivity propagation; audit gaps |
| **Platform Admin** | Operates the DataTrust Sentinel platform | Ensure the platform is healthy, secure, and performant | Config sprawl; connector credential management; capacity planning |

### 3.2 Key User Journeys

#### Journey 1: Data Engineer — Pipeline Failure Investigation

1. Engineer receives a Slack alert: "Table `orders_daily` Trust Score dropped from 92 → 61."
2. Opens DataTrust Sentinel dashboard → sees the Trust Score breakdown: freshness OK, volume OK, **null rate on `customer_id` spiked from 0.1% to 34%**.
3. Clicks "Why?" → AI-generated explanation: *"Upstream table `raw_events` had a schema change at 02:14 UTC — column `cust_id` was renamed to `customer_identifier`. The join in pipeline `etl_orders` now produces NULLs. Change was deployed in commit abc123 by user X."*
4. Engineer clicks lineage graph → sees the broken join highlighted.
5. Fixes the pipeline, re-runs, confirms Trust Score recovers to 91.

#### Journey 2: Data Steward — Rule Authoring and AI Suggestions

1. Steward selects table `transactions` → runs profiling.
2. Platform auto-suggests rules: *"Column `amount` should be > 0"*, *"`currency_code` should be one of [USD, EUR, GBP, INR]"*, *"`transaction_date` should not be in the future."*
3. Steward accepts two, modifies one, adds a custom business rule: *"Sum of `amount` per `region` per day should not deviate > 20% from the 30-day rolling average."*
4. Rules are saved to the rule library, tagged to domain "Finance," and scheduled to run hourly.

#### Journey 3: Compliance Officer — Sensitive Data Discovery

1. Officer launches a classification scan on schema `analytics_prod`.
2. Platform identifies 14 columns containing PII (email, phone, SSN patterns) across 8 tables.
3. Each column is labeled "Confidential" and the label propagates downstream through lineage — the 3 derived views and 2 BI dashboards fed by those tables are also flagged.
4. Officer exports a compliance report mapping flagged columns to DPDP Act, GDPR, and HIPAA requirements.

#### Journey 4: Data Owner — Domain Health Dashboard

1. Owner opens the "Customer 360" domain dashboard.
2. Sees aggregate Trust Score: 87/100. Breakdown by dimension: Accuracy 92, Completeness 85, Timeliness 90, Consistency 78, Validity 94, Uniqueness 88.
3. Drills into Consistency → sees that `customer.email` in the warehouse doesn't match `crm.email` for 12% of records (referential integrity check).
4. Creates an incident ticket linked to the owning Data Engineer.

#### Journey 5: Platform Admin — Connector and Health Management

1. Admin adds a new Snowflake connector via the UI: provides connection string, selects vault for credentials, runs certification test.
2. Checks the platform health dashboard: all agents healthy, job queue depth normal, API p95 latency 180ms.
3. Sets a query cost budget of $50/day for the Snowflake connector to prevent production overload.

---

## 4. Competitive Analysis Matrix and Differentiators

### 4.1 Feature Comparison Matrix

The following matrix compares 15 tools across 10 dimensions. Ratings: **●** = strong native support, **◐** = partial / requires config, **○** = not supported or unknown.

| Tool | Connectors | Profiling Depth | Rule Authoring | ML Anomaly Detection | Root-Cause / Lineage | Classification / PII | Security Model | Deployment | Scale | Pricing |
|------|-----------|----------------|---------------|---------------------|---------------------|--------------------|---------------|-----------|-------|---------|
| **Great Expectations (GX)** | ◐ SQLAlchemy + Spark + Pandas; no native NoSQL/streaming | ◐ Column-level via expectations; no auto-profiling dashboard | ● Code-first expectations; large gallery; extensible | ○ None built-in | ○ No lineage | ○ None | ○ No auth/RBAC (library) | On-prem (Python lib); GX Cloud = SaaS | ● Spark-backed scales well | OSS free; GX Cloud paid (custom) |
| **Soda** | ● 20+ connectors; Spark, Snowflake, BigQuery, Postgres, etc. | ◐ Dataset-level profiling; auto-generated checks | ● SodaCL (YAML); AI-suggested checks; data contracts | ● Anomaly dashboard; smart anomaly treatment; feedback loops | ◐ Limited lineage (integrates with Atlan) | ○ None native | ◐ Cloud RBAC; SSO on paid plans | Hybrid: Soda Agent (self-hosted) + Soda Cloud (SaaS) | ● Scales with Spark | Freemium; paid Cloud tiers (custom) |
| **AWS Glue DQ / Deequ** | ◐ AWS-native (Glue Catalog, S3, Redshift, RDS); no multi-cloud | ● Auto-statistics and rule recommendation | ● DQDL rules; auto-suggested; extensible via Deequ API | ● ML-based detection for hidden issues | ○ No lineage | ○ None | ● IAM-based; VPC isolation | AWS-only SaaS (serverless) | ● Serverless, scales with Glue | Pay-per-use (Glue pricing) |
| **Monte Carlo** | ● 50+ connectors; warehouses, BI, orchestrators, streaming | ◐ Automated profiling (null rates, cardinality); freshness/volume monitors | ◐ Monitors (threshold/custom SQL); less expressive than GX | ● AI-powered; auto-baseline; backfill/backtest 1 year | ● Field-level lineage from query logs; root-cause correlation | ○ None native | ● SOC 2; SSO; RBAC | SaaS (agent-based for some sources) | ● Enterprise-grade (400+ customers claimed) | Custom pricing (enterprise, $$$) |
| **Bigeye** | ● Broad warehouse/lakehouse support | ◐ Auto-metrics monitoring | ◐ Metric-based monitors | ● ML-based threshold detection | ◐ Basic lineage | ○ None native | ◐ SOC 2; RBAC | SaaS | ● Designed for scale | Custom pricing (criticized as expensive [4]) |
| **Anomalo** | ● Warehouses + lakehouses | ◐ Automated profiling | ◐ Anomaly-first; less rule-centric | ● Strong unsupervised anomaly detection | ● Root-cause with samples, visualizations, lineage | ○ None native | ● In-VPC deployment option | SaaS or in-VPC | ● Enterprise | Custom pricing |
| **Elementary** | ◐ dbt-native; supports dbt-connected warehouses | ◐ dbt model-level | ◐ dbt tests + Elementary tests | ● Anomaly detection on dbt metrics | ◐ dbt lineage only | ○ None | ○ Minimal (OSS) | On-prem (dbt package) + Elementary Cloud | ◐ Tied to dbt scale | OSS free; Cloud paid |
| **dbt tests** | ◐ dbt-connected warehouses only | ○ No profiling | ● schema.yml tests; custom SQL tests; packages | ○ None (requires Elementary/external) | ◐ dbt DAG lineage | ○ None | ○ No auth (CLI) | On-prem / dbt Cloud | ● Warehouse-native | OSS free; dbt Cloud paid |
| **Databricks Lakehouse Monitoring** | ○ Databricks-only | ● Profile tables, statistical summaries, drift | ◐ Monitor-based; expectations via partner integrations | ● Built-in drift and anomaly detection | ◐ Unity Catalog lineage | ◐ Unity Catalog tags | ● Unity Catalog RBAC; SSO | Databricks SaaS | ● Spark-native | Databricks SKU pricing |
| **Informatica DQ** | ● 100+ connectors; enterprise breadth | ● Deep profiling, standardization, matching | ● Rule engine; scorecards; business rules | ◐ Statistical outlier detection | ◐ Lineage within Informatica ecosystem | ● Built-in PII discovery and masking | ● Enterprise RBAC; encryption; SOC 2 | On-prem / Cloud / hybrid | ● Enterprise | License ($$$); now Salesforce-owned |
| **Collibra** | ● 100+ connectors via marketplace | ● Data profiling and scorecards | ● Business rules; stewardship workflows | ○ Limited | ● End-to-end lineage | ● Built-in classification; PII detection | ● Enterprise RBAC; ABAC; SSO; SOC 2 | SaaS / on-prem | ● Enterprise | License ($$$) |
| **Atlan** | ● 50+ connectors; modern stack focused | ◐ Leverages partner tools (GX, Soda, Monte Carlo) | ◐ Catalog-level policies; relies on partner DQ tools | ○ None native | ● Column-level lineage | ● AI-powered classification | ● RBAC; SSO; SOC 2 | SaaS | ● Enterprise | Custom pricing |
| **OpenMetadata** | ● 50+ connectors; open-source | ● Auto-profiling; data quality framework | ● Test suites with built-in and custom tests | ○ Limited | ● Column-level lineage | ◐ Tag-based; no auto-PII detection | ◐ RBAC; SSO (OIDC); no ABAC | Self-hosted (K8s/Docker) | ◐ Depends on infra | OSS free; Collate Cloud paid |
| **DataHub** | ● 50+ connectors; open-source (LinkedIn heritage) | ◐ Basic profiling via ingestion | ◐ Assertions framework | ○ None | ● Column-level lineage; impact analysis | ◐ Tag-based; glossary terms | ◐ RBAC; OIDC | Self-hosted (K8s/Docker) | ◐ Depends on infra | OSS free; Acryl Cloud paid |
| **Microsoft Purview** | ◐ Azure-centric; 100+ for Azure/M365; limited non-Azure | ● Automated scanning and profiling | ◐ DQ rules in preview; limited expressiveness | ○ None | ● Azure-native lineage (ADF, Synapse) | ● Built-in classification (200+ classifiers); sensitivity labels | ● Azure AD; RBAC; MIP integration | Azure SaaS | ● Azure-native scale | Pay-as-you-go (Azure billing) |

*Sources: Vendor documentation, G2 comparisons [5], Algoscale comparison [6], Datadog knowledge center [7], AWS Glue docs [8], Atlan comparison pages [9]. All vendor claims are unverified unless noted.*

### 4.2 Standards Alignment

| Standard | Description | Relevance to DataTrust Sentinel |
|----------|-------------|---------------------------------|
| **DAMA-DMBOK 2** | Defines data management knowledge areas including Data Quality Management with six core dimensions: Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness [10] | Trust Score formula is built on these six dimensions plus Freshness and Volume. |
| **ISO 8000** | Specifies requirements for data quality, including how to state requirements, verify conformance, and exchange conformant data [11] | Platform rule definitions can map to ISO 8000 conformance assertions. |
| **ISO/IEC 25012** (SQuaRE) | Defines 15 data quality characteristics from inherent and system-dependent viewpoints [11] | Profiling metrics map to ISO 25012 characteristics. |
| **DCAM** (EDM Council) | Data management Capability Assessment Model for financial services; emphasizes data governance, quality, and architecture capabilities [12] | Trust Score and governance workflows support DCAM assessment evidence. |
| **BCBS 239** | Basel Committee principles for effective risk data aggregation and risk reporting; mandates accuracy, completeness, timeliness, adaptability [13] | Financial-services customers can map Trust Score dimensions to BCBS 239 principles. |
| **OpenLineage** | Open standard for lineage metadata; JSON event model with run/job/dataset entities; client libraries for Python and Java; integrations with Airflow, Spark [14] | DataTrust Sentinel ingests OpenLineage events natively for root-cause correlation. |

### 4.3 Gap Analysis and DataTrust Sentinel Differentiators

From the competitive matrix, we identify five underserved areas that DataTrust Sentinel addresses:

| Gap | Current State | DataTrust Sentinel Differentiator |
|-----|---------------|-----------------------------------|
| **Unified trust metric** | No tool provides a single, transparent, composable trust score grounded in DAMA-DMBOK dimensions with a published formula. Monte Carlo has an internal health score but it is opaque. | **Data Trust Score**: a weighted, decomposable score per asset/column/domain with configurable dimension weights and full drill-down. Users see *why* the score is what it is. |
| **AI root-cause explanation** | Monte Carlo correlates failures; Anomalo shows samples. No tool generates natural-language explanations of *why* a metric changed, grounded in lineage + change events. | **LLM-powered "Why?" button**: Given an anomaly, the system assembles context (lineage, schema diff, deployment events, metric history) and prompts an LLM to produce a plain-English root-cause explanation — with guardrails ensuring no raw data leaves the boundary. |
| **Privacy-first by design** | Most tools pull sample rows to their SaaS layer. Anomalo's in-VPC option is closest. No tool combines push-down execution, automatic PII classification, sensitivity label propagation through lineage, and redacted samples in one platform. | **Metadata-only / push-down architecture**: Profiling SQL runs in the source database. Only statistics and metadata are collected. PII columns are auto-detected and labels propagate through lineage to downstream assets. Sample rows are masked by default or not stored at all. |
| **Classification + quality in one plane** | Quality tools (GX, Soda, Monte Carlo) don't classify. Catalog tools (Collibra, Purview) classify but have basic quality. No tool does both deeply. | **Single pane**: Profiling, quality rules, anomaly detection, PII classification, and trust scoring in one platform, with classification influencing quality rules (e.g., stricter checks on PII columns). |
| **Pluggable, vendor-neutral connector SDK** | GX uses SQLAlchemy (limited); Monte Carlo/Bigeye connectors are closed. OpenMetadata has open connectors but limited quality features. | **Open Connector SDK**: A published interface spec with versioning, certification tests, and community-contributed connectors. First-class support for Fujitsu Enterprise Postgres alongside standard RDBMS/warehouse/lakehouse/file/NoSQL sources. |
| **Open-source core with enterprise shell** | GX/Soda are open-source but their advanced features (anomaly detection, collaboration) are SaaS-only. Monte Carlo/Bigeye/Anomalo are fully proprietary. | **Open-core model**: Core profiling, rule engine, and connector SDK are open-source (Apache 2.0). Enterprise features (SSO, ABAC, multi-tenancy, advanced LLM explanations) are licensed. |

---

## 5. Functional Requirements

### 5.1 Universal Connectivity (FR-CON)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-CON-01 | Provide a pluggable Connector SDK with a published Python interface (`BaseConnector`), versioned API (semver), and a certification test suite that validates metadata discovery, schema extraction, push-down query execution, and incremental awareness. | Must | SDK documentation published; at least 3 connectors pass certification tests. |
| FR-CON-02 | Built-in RDBMS connectors: PostgreSQL, Fujitsu Enterprise Postgres, Oracle, SQL Server, MySQL, DB2. Connection via JDBC/ODBC/SQLAlchemy/native drivers. | Must (PG, Fujitsu PG); Should (Oracle, SQL Server, MySQL); Could (DB2) | Each connector passes certification suite; Fujitsu EP demonstrated in acceptance demo. |
| FR-CON-03 | Built-in warehouse/lakehouse connectors: Snowflake, BigQuery, Redshift, Databricks (Delta Lake), Apache Iceberg, Apache Hudi, Hive. | Should (Snowflake, BigQuery, Databricks); Could (Redshift, Iceberg, Hudi, Hive) | Each connector passes certification suite with a sample dataset. |
| FR-CON-04 | Built-in file/object storage connectors: S3, Azure Data Lake Storage (ADLS), Google Cloud Storage (GCS), HDFS. File formats: Parquet, ORC, Avro, CSV, JSON. | Should (S3, Parquet, CSV, JSON); Could (ADLS, GCS, HDFS, ORC, Avro) | Connector can list files, infer schema, and execute profiling on specified file sets. |
| FR-CON-05 | Built-in NoSQL connectors: MongoDB, Cassandra. | Could | Connector can discover collections/keyspaces, infer schema, and profile fields. |
| FR-CON-06 | Built-in streaming connector: Kafka (consume topic metadata and materialized views/tables for quality checks). | Could | Connector can discover topics, read schema registry, and profile materialized tables. |
| FR-CON-07 | Each connector must support: schema discovery (databases, schemas, tables, columns, types), metadata extraction (row counts, partition info, last-modified timestamps), push-down SQL execution (or equivalent query delegation), and incremental/CDC awareness (detect new/changed partitions/rows). | Must | Certification test validates all four capabilities. |
| FR-CON-08 | Credential management: connectors accept credentials from environment variables, config files, or a secrets vault integration (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager). No credentials stored in plaintext in the platform database. | Must | Credentials retrieved from vault during connector initialization; plaintext scan of DB finds no stored secrets. |

### 5.2 Profiling and Quality Checks (FR-PRF)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-PRF-01 | **Column-level profiling**: For each column, compute: data type, null count/%, distinct count (exact or HyperLogLog approximate), min, max, mean, median (or t-digest approximate), standard deviation, histogram (10-100 bins configurable), top-N frequent values (with counts), pattern analysis (regex frequency). | Must | Profile output matches expected values on a 1M-row reference dataset within 5% tolerance for approximate metrics. |
| FR-PRF-02 | **Table-level profiling**: Row count, column count, estimated size, schema hash (for change detection), freshness (time since last row insert/update). | Must | Metrics collected; schema hash changes detected on DDL modification. |
| FR-PRF-03 | **Volume monitoring**: Track row count over time; alert on anomalous drops/spikes relative to historical pattern. | Must | Synthetic volume spike detected and alert fired within one check cycle. |
| FR-PRF-04 | **Freshness monitoring**: Track time since last data arrival; alert when staleness exceeds a configurable threshold or deviates from historical cadence. | Must | Alert fires when simulated staleness exceeds threshold. |
| FR-PRF-05 | **Schema change detection**: Detect column additions, removals, type changes, and name changes between consecutive profiling runs. Alert on any change and classify severity (breaking vs. non-breaking). | Must | Synthetic column rename detected and classified as breaking change. |
| FR-PRF-06 | **Distribution monitoring**: Track statistical distribution (mean, variance, quantiles) per column over time. Detect distribution shifts using configurable thresholds or ML-based anomaly detection (see §5.3). | Must | Synthetic mean shift detected and flagged. |
| FR-PRF-07 | **Null/uniqueness checks**: Track null rates and uniqueness (distinct/total) per column over time; alert on threshold violations. | Must | Null rate increase from 0% to 5% triggers alert when threshold is 1%. |
| FR-PRF-08 | **Referential integrity checks**: Given a configured foreign-key relationship (or auto-discovered from DB metadata), verify that all FK values exist in the referenced table. Report orphan count and %. | Should | Synthetic orphan rows detected; count matches expected. |
| FR-PRF-09 | **Business rule checks**: Support custom SQL-based rules, Python-based rules, and expression-based rules (e.g., `column_A + column_B == column_C`). | Must | Custom SQL rule evaluates correctly; result stored with rule metadata. |
| FR-PRF-10 | **Rule library**: Maintain a versioned library of built-in rules (null check, range check, regex match, set membership, uniqueness, recency, volume, referential integrity) with parameterization. | Must | Library contains ≥ 15 built-in rule templates; each parameterizable via UI or API. |
| FR-PRF-11 | **AI-suggested rules**: After profiling, the system suggests candidate quality rules based on observed data patterns (e.g., "column `age` is always between 0 and 120" → suggest range check). | Should | For a profiled table, at least 3 relevant rule suggestions generated. |
| FR-PRF-12 | **GX-compatible expectations**: Rules can be exported as Great Expectations `ExpectationSuite` JSON for use in existing GX pipelines. | Should | Exported suite validates successfully via GX `validate()`. |
| FR-PRF-13 | **Data Trust Score**: Compute a per-asset score (0-100) as a weighted average of dimension scores: Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness (DAMA-DMBOK aligned). Weights configurable per domain. Formula: `TrustScore = Σ(w_i × d_i)` where `d_i ∈ [0,100]` is the dimension score and `Σw_i = 1`. Dimension scores derived from the pass rate of rules tagged to that dimension. | Must | Score computed; changing rule results changes score; weights adjustable via API. |
| FR-PRF-14 | **Domain-level Trust Score**: Aggregate asset-level Trust Scores to a domain level (weighted by asset criticality). | Should | Domain score reflects constituent asset scores. |
| FR-PRF-15 | **Incremental profiling**: Support profiling only new/changed partitions or rows (using timestamps, partition keys, or CDC markers) to avoid full-table scans on large tables. | Must | Profiling on a partitioned table processes only the new partition; execution time proportional to partition size, not table size. |
| FR-PRF-16 | **Smart sampling**: For tables exceeding a configurable row threshold, automatically apply stratified sampling with configurable sample size and confidence level. | Should | Profiling 1B-row table with sampling completes in < 10 minutes (target). |

### 5.3 AI/ML (FR-ML)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-ML-01 | **Time-series anomaly detection**: For each monitored metric (row count, null rate, mean, etc.), maintain a time-series model that detects anomalies considering seasonality (daily, weekly). Supported algorithms: STL decomposition + residual thresholding, Prophet (or NeuralProphet), Isolation Forest, DBSCAN. Configurable per metric. | Must | Injected anomaly (3σ spike on a seasonal metric) detected with ≤ 5% false-positive rate on a 90-day synthetic series. |
| FR-ML-02 | **Drift detection**: For each numeric column, compute Population Stability Index (PSI), Kolmogorov-Smirnov (KS) statistic, and Jensen-Shannon divergence between current and reference distributions. For categorical columns, compute chi-squared divergence. Alert when drift exceeds configurable threshold. | Must | Synthetic drift (mean shift of 1σ) detected by KS test with p < 0.01. |
| FR-ML-03 | **Root-cause correlation**: When an anomaly is detected, automatically query: (a) upstream assets in the lineage graph for concurrent anomalies, (b) schema change log for recent changes, (c) deployment/event log for recent pipeline deployments, (d) metadata change log. Rank candidate causes by temporal proximity and lineage distance. | Must | For a simulated scenario (upstream schema change → downstream null spike), root-cause correctly identifies the upstream change as the top candidate. |
| FR-ML-04 | **LLM-generated explanation**: Given the root-cause correlation output, construct a prompt containing only metadata and aggregated metrics (never raw data values or PII) and send to a configured LLM API. Return a plain-English explanation (2-5 sentences) of what happened, why, and suggested remediation. | Should | Explanation generated; prompt contains no raw data values; explanation references the correct upstream event. |
| FR-ML-05 | **LLM guardrails**: Before sending any prompt to the LLM: (a) strip any values from columns classified as sensitive (PII/PHI/PCI), (b) replace specific data values with statistical summaries, (c) limit prompt size to avoid cost explosion, (d) log all prompts for audit. | Must | Guardrail unit tests pass: sensitive column values never appear in prompt; audit log entry created. |
| FR-ML-06 | **Model tracking in MLflow**: Each anomaly detection model (per metric per asset) is registered in MLflow with: model type, hyperparameters, training data range, performance metrics (precision, recall, F1 on historical labels). | Should | Models visible in MLflow UI; metrics logged per training run. |
| FR-ML-07 | **Automatic retraining**: Models are retrained on a configurable schedule (default: weekly) or when drift is detected in the metric's own behavior. Retraining uses the latest N days of data (configurable). | Should | Retraining triggers on schedule; new model version registered in MLflow; old model archived. |
| FR-ML-08 | **Feedback loop**: Users can mark anomaly alerts as true positive (TP), false positive (FP), or false negative (FN). FP/FN labels are incorporated into the next retraining cycle to improve model accuracy. | Should | FP-labeled alert is excluded from next training; model precision improves (or at least doesn't degrade) on next evaluation. |
| FR-ML-09 | **Anomaly suppression**: Allow users to suppress alerts for known issues (e.g., planned maintenance windows) with a time-bound suppression rule. | Could | Alert not generated during suppression window; fires again after window expires. |

### 5.4 Data Classification and Privacy (FR-CLS)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-CLS-01 | **Automatic PII/PHI/PCI detection**: Scan column names (heuristic), column metadata, and sampled values (within the source, via push-down) using: (a) regex patterns for known formats (SSN, email, phone, credit card, Aadhaar), (b) dictionary matching, (c) ML/NER model (Microsoft Presidio or equivalent). | Must | Detection of email, phone, SSN, credit card columns in a test dataset with ≥ 90% recall and ≥ 85% precision. |
| FR-CLS-02 | **Credential detection**: Identify columns or values resembling API keys, passwords, tokens, connection strings using pattern matching. | Should | Test dataset with planted API keys detected with ≥ 80% recall. |
| FR-CLS-03 | **Sensitivity labels**: Assign labels: Public, Internal, Confidential, Restricted. Labels configurable per organization. Default mappings: PII → Confidential, PHI → Restricted, PCI → Restricted, credentials → Restricted. | Must | Labels correctly assigned based on classification results; labels editable by steward. |
| FR-CLS-04 | **Label propagation through lineage**: When a Confidential column feeds a downstream table (via OpenLineage or configured lineage), the downstream column inherits the highest sensitivity label of its upstream sources. | Must | Downstream column's label automatically set to match upstream classification. |
| FR-CLS-05 | **Compliance mapping**: Map sensitivity labels to regulatory requirements: India DPDP Act 2023, GDPR, HIPAA, PCI DSS. For each labeled column, indicate which regulations apply and what handling requirements exist. | Should | Compliance report lists applicable regulations per column; mappings correct for test data. |
| FR-CLS-06 | **Sample masking/redaction**: Any sample data shown in the UI is masked by default (email → `j***@***.com`, SSN → `***-**-1234`). Masking rules configurable per sensitivity label. | Must | UI never displays unmasked PII values; masking format matches configuration. |
| FR-CLS-07 | **Zero-sample mode**: Organization-level setting to store no sample rows at all — only statistical summaries and metadata. | Must | When enabled, no sample data stored in the platform database; profiling still functions using push-down queries. |

### 5.5 Operations and Integrations (FR-OPS)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-OPS-01 | **Alerting channels**: Send alerts via email, Slack, Microsoft Teams, PagerDuty, and generic webhooks. Alert content includes: asset name, check name, severity, Trust Score delta, and a link to the detail page. | Must | Alert delivered to Slack within 60 seconds of check failure; content includes all required fields. |
| FR-OPS-02 | **Incident workflow**: Allow users to create, assign, and track incidents from alert details. Incidents have status (Open, Investigating, Resolved), assignee, notes, and linked alerts. | Should | Incident created from alert; status transitions tracked; resolution time recorded. |
| FR-OPS-03 | **SLA/SLO definitions**: Allow Data Owners to define SLOs per asset (e.g., "Trust Score ≥ 85", "Freshness ≤ 1 hour", "No critical check failures"). Track SLO compliance over time. | Could | SLO defined; compliance percentage computed and displayed on dashboard. |
| FR-OPS-04 | **Airflow integration**: Provide an Airflow operator (`DataTrustSentinelOperator`) that runs quality checks as a DAG task and fails the task (configurable) if critical checks fail. | Must | Operator executes checks; DAG fails on critical check failure; results visible in DataTrust Sentinel UI. |
| FR-OPS-05 | **dbt integration**: Provide a dbt post-hook or package that triggers quality checks after `dbt run` and reports results back to DataTrust Sentinel. | Should | Checks run after dbt model; results appear in DataTrust Sentinel linked to the dbt model. |
| FR-OPS-06 | **Spark integration**: Provide a PySpark library that can be called within Spark jobs to run profiling and checks on DataFrames in-memory, with results pushed to DataTrust Sentinel. | Should | Library profiles a Spark DataFrame; results appear in DataTrust Sentinel. |
| FR-OPS-07 | **Kafka integration**: Consume metadata events from Kafka topics (e.g., schema registry changes) for lineage and change correlation. | Could | Schema registry change event consumed and correlated with downstream anomaly. |
| FR-OPS-08 | **REST API**: Expose all platform functionality via a versioned REST API (OpenAPI 3.1 documented). | Must | OpenAPI spec passes validation; all CRUD operations testable via Swagger UI. |
| FR-OPS-09 | **GraphQL API**: Expose a GraphQL endpoint for flexible metadata querying (assets, rules, check results, lineage, Trust Scores). | Could | GraphQL schema published; sample queries return correct results. |
| FR-OPS-10 | **OpenLineage ingestion**: Accept OpenLineage events (JSON) via HTTP endpoint. Parse run/job/dataset entities and facets to populate the lineage graph. | Must | Airflow OpenLineage events ingested; lineage graph displays correct upstream/downstream relationships. |
| FR-OPS-11 | **Platform observability**: Emit structured logs (JSON), Prometheus metrics (job duration, queue depth, error rates, API latency), and OpenTelemetry traces for all platform operations. | Should | Grafana dashboard displays platform health metrics; traces visible in Jaeger/Tempo. |
| FR-OPS-12 | **Scheduling**: Allow checks to be scheduled (cron syntax) per asset or globally. Support concurrency limits to prevent overloading source databases. | Must | Scheduled checks execute at configured times; concurrency limit respected. |
| FR-OPS-13 | **Query cost/budget guards**: For cloud warehouses (Snowflake, BigQuery), estimate query cost before execution and abort if it exceeds a configurable budget per connector per day. | Should | Query exceeding budget is blocked; alert sent to Platform Admin. |

---

## 6. Non-Functional Requirements

### 6.1 Performance (NFR-PERF)

| ID | Requirement | Target | Measurement |
|----|-------------|--------|-------------|
| NFR-PERF-01 | Profiling time for a 1-billion-row table (100 columns) using push-down SQL on a modern warehouse | ≤ 15 minutes with sampling; ≤ 60 minutes full scan | End-to-end time from job start to results stored. **[Assumption: warehouse has adequate compute resources.]** |
| NFR-PERF-02 | Profiling time for a 10-million-row table (50 columns) on PostgreSQL | ≤ 2 minutes | End-to-end time on a standard 8-core PostgreSQL instance. |
| NFR-PERF-03 | Alert latency: time from check failure detection to alert delivery | ≤ 60 seconds | Measured from check result timestamp to alert channel receipt timestamp. |
| NFR-PERF-04 | API response time (p95) for dashboard queries | ≤ 500 ms | Measured under typical load (100 concurrent users). |
| NFR-PERF-05 | API response time (p99) for dashboard queries | ≤ 2 seconds | Measured under peak load (500 concurrent users). |
| NFR-PERF-06 | LLM explanation generation time | ≤ 10 seconds | From "Why?" click to explanation displayed. **[Dependent on LLM API latency.]** |
| NFR-PERF-07 | Trust Score computation time (single asset) | ≤ 1 second | After all check results are available. |

### 6.2 Scalability (NFR-SCALE)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-SCALE-01 | Number of monitored assets (tables/views/files) | ≥ 50,000 |
| NFR-SCALE-02 | Number of active quality rules | ≥ 500,000 |
| NFR-SCALE-03 | Check executions per day | ≥ 1,000,000 |
| NFR-SCALE-04 | Lineage graph nodes | ≥ 100,000 |
| NFR-SCALE-05 | Metric time-series retention | ≥ 1 year at 1-hour granularity |
| NFR-SCALE-06 | Horizontal scaling | Platform services (API, scheduler, workers) must be stateless and horizontally scalable behind a load balancer. |

### 6.3 Availability (NFR-AVAIL)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-AVAIL-01 | Platform availability (SaaS deployment) | 99.9% uptime (≤ 8.76 hours/year downtime) |
| NFR-AVAIL-02 | Scheduled maintenance windows | ≤ 1 hour/month, with 48-hour advance notice |
| NFR-AVAIL-03 | Recovery Time Objective (RTO) | ≤ 1 hour |
| NFR-AVAIL-04 | Recovery Point Objective (RPO) | ≤ 15 minutes |

### 6.4 Security (NFR-SEC)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-SEC-01 | Encryption in transit | TLS 1.2+ for all API and UI connections; mTLS between internal services. |
| NFR-SEC-02 | Encryption at rest | AES-256 for all stored data (metadata DB, metric store, audit logs). |
| NFR-SEC-03 | Authentication | SSO via SAML 2.0 and OIDC; local accounts with bcrypt-hashed passwords and MFA support. |
| NFR-SEC-04 | Authorization | RBAC with pre-defined roles (Admin, Steward, Engineer, Analyst, Viewer) + ABAC for row/column-level visibility based on sensitivity labels. |
| NFR-SEC-05 | Audit logging | Immutable audit log of all user actions, API calls, and configuration changes. Retained ≥ 1 year. |
| NFR-SEC-06 | Secrets management | All credentials stored in an external vault (HashiCorp Vault, cloud KMS). No secrets in environment variables or config files in production. |
| NFR-SEC-07 | Multi-tenancy isolation | Tenant data logically isolated (separate schemas or row-level security). No cross-tenant data leakage. |
| NFR-SEC-08 | Vulnerability management | Dependencies scanned weekly; critical CVEs patched within 7 days. |
| NFR-SEC-09 | Penetration testing | Annual penetration test by a qualified third party (or simulated by the team for the academic project). |

### 6.5 Privacy (NFR-PRIV)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-PRIV-01 | Data minimization | Platform stores only metadata and aggregated metrics; no raw data at rest in the platform. |
| NFR-PRIV-02 | Purpose limitation | Collected metadata used only for quality assessment, anomaly detection, and lineage analysis. |
| NFR-PRIV-03 | Right to erasure | Provide API to delete all metadata for a given asset, including profiling history and check results. |
| NFR-PRIV-04 | Data residency | On-prem/hybrid deployment ensures metadata never leaves the customer's network boundary. |

### 6.6 Usability (NFR-USE)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-USE-01 | Time to onboard a new data source | ≤ 15 minutes from connector setup to first profiling results. |
| NFR-USE-02 | Time to create a custom quality rule | ≤ 5 minutes via the UI wizard. |
| NFR-USE-03 | Accessibility | WCAG 2.1 AA compliance for the web UI. |
| NFR-USE-04 | Browser support | Chrome, Firefox, Edge (latest 2 versions). |

### 6.7 Maintainability (NFR-MAINT)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-MAINT-01 | Code test coverage | ≥ 80% line coverage for core modules. |
| NFR-MAINT-02 | CI/CD pipeline | Automated build, test, lint, and deploy on every PR merge. |
| NFR-MAINT-03 | Documentation | API docs auto-generated from OpenAPI spec; connector SDK docs with examples. |
| NFR-MAINT-04 | Modular architecture | Each major component (connector, profiler, rule engine, anomaly detector, classifier, API) is a separate Python package with defined interfaces. |

---

## 7. Data Classification and Security Design

### 7.1 Classification Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Classification Pipeline                │
│                                                          │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐           │
│  │ Column   │───▶│ Regex +  │───▶│ ML/NER   │           │
│  │ Name     │    │ Dict     │    │ (Presidio)│           │
│  │ Heuristic│    │ Patterns │    │          │           │
│  └──────────┘    └──────────┘    └──────────┘           │
│        │               │               │                 │
│        └───────────────┼───────────────┘                 │
│                        ▼                                 │
│              ┌──────────────────┐                        │
│              │  Confidence      │                        │
│              │  Aggregator      │                        │
│              │  (ensemble vote) │                        │
│              └────────┬─────────┘                        │
│                       ▼                                  │
│              ┌──────────────────┐                        │
│              │ Sensitivity Label│                        │
│              │ Assignment       │                        │
│              └────────┬─────────┘                        │
│                       ▼                                  │
│              ┌──────────────────┐                        │
│              │ Lineage-Based    │                        │
│              │ Label Propagation│                        │
│              └──────────────────┘                        │
└─────────────────────────────────────────────────────────┘
```

**Classification runs inside the data source** (via push-down SQL for pattern matching, or via the lightweight agent for NER inference). Only classification labels and confidence scores are sent to the platform.

### 7.2 Sensitivity Label Hierarchy

| Level | Label | Description | Handling Requirements |
|-------|-------|-------------|----------------------|
| 0 | Public | No restrictions | Open access |
| 1 | Internal | Organization-internal | Authenticated access; no external sharing |
| 2 | Confidential | PII, business-sensitive | Need-to-know access; masking in UI; audit logging of access |
| 3 | Restricted | PHI, PCI, credentials, Aadhaar | Strict access control; always masked; encrypted at rest; compliance controls |

### 7.3 Compliance Mapping

| Regulation | Scope | Key Requirements Addressed |
|------------|-------|---------------------------|
| **India DPDP Act 2023** | Personal data of Indian data principals | Purpose limitation (§4), data minimization (§4), storage limitation, right to erasure (§12). Platform collects only metadata; classification identifies personal data for downstream enforcement. |
| **GDPR** | Personal data of EU/EEA residents | Articles 5 (principles), 25 (data protection by design), 30 (records of processing), 35 (DPIA). Push-down architecture = no cross-border data transfer of raw data. |
| **HIPAA** | Protected Health Information (PHI) | PHI columns classified as Restricted; access logged; masking enforced; BAA support for SaaS deployment. |
| **PCI DSS** | Cardholder data | PAN/CVV columns classified as Restricted; masking enforced; no storage of unmasked card data in the platform. |

### 7.4 STRIDE Threat Model

| Threat | Category | Attack Vector | Mitigation |
|--------|----------|---------------|------------|
| T-01 | **Spoofing** | Attacker impersonates a legitimate user via stolen credentials | SSO with MFA; session tokens with short TTL; IP allowlisting option. |
| T-02 | **Spoofing** | Rogue connector sends fabricated metadata | Connector certification; signed connector packages; mTLS between agent and platform. |
| T-03 | **Tampering** | Attacker modifies check results to hide data quality failures | Immutable audit log (append-only, hash-chained); result integrity checksums. |
| T-04 | **Tampering** | SQL injection via custom rule definitions | Parameterized queries; rule SQL sandboxed with read-only permissions; input validation. |
| T-05 | **Repudiation** | User denies modifying a quality rule or suppressing an alert | All actions logged to immutable audit log with user identity, timestamp, and action details. |
| T-06 | **Information Disclosure** | Sample data leaks via UI, API, or LLM prompt | Masking by default; zero-sample mode; LLM guardrails strip sensitive values; ABAC hides classified columns from unauthorized users. |
| T-07 | **Information Disclosure** | Metric time-series reveals sensitive business information | RBAC restricts metric access per domain; API enforces authorization; no anonymous access. |
| T-08 | **Denial of Service** | Expensive profiling queries overload production database | Query cost/budget guards; concurrency limits; push-down timeout; circuit breaker per connector. |
| T-09 | **Denial of Service** | API flood | Rate limiting (per-user, per-IP); WAF in SaaS deployment. |
| T-10 | **Elevation of Privilege** | Analyst escalates to Admin role | RBAC enforced at API layer; no client-side role check; role changes require Admin + audit log. |
| T-11 | **Elevation of Privilege** | Connector service account has write access | Least-privilege read-only accounts; connector certification validates no write operations. |

### 7.5 Deployment Security by Mode

| Mode | Description | Security Controls |
|------|-------------|-------------------|
| **SaaS** | Fully hosted by DataTrust Sentinel | Tenant isolation; encryption at rest/in transit; SOC 2 controls; customer data = metadata only. |
| **On-Premises** | Deployed inside customer's network | Customer manages infrastructure; no data leaves network; vault integration for secrets. |
| **Hybrid (Agent)** | Lightweight agent inside customer network; control plane in SaaS | Agent executes queries locally; only metadata/metrics sent to control plane via mTLS; agent auto-updates with signed packages. |

---

## 8. High-Level Architecture

### 8.1 Component Overview

| Component | Technology | Responsibility |
|-----------|-----------|----------------|
| **Web UI** | React + TypeScript | Dashboards, rule authoring, lineage visualization, incident management |
| **API Gateway** | FastAPI (Python) | REST/GraphQL API; authentication; rate limiting; routing |
| **Connector Service** | Python (Connector SDK) | Manages connections; executes push-down queries; schema discovery |
| **Profiler Engine** | Python + Pandas + PySpark | Column/table profiling; statistical computation; sampling |
| **Rule Engine** | Python + Great Expectations (core) | Rule evaluation; GX expectation execution; result aggregation |
| **Anomaly Detector** | Python + scikit-learn + Prophet + MLflow | Time-series anomaly detection; drift detection; model management |
| **Classifier** | Python + Presidio + spaCy | PII/PHI/PCI classification; sensitivity labeling |
| **Lineage Service** | Python + NetworkX (or Neo4j for scale) | OpenLineage ingestion; lineage graph storage and querying |
| **Root-Cause Analyzer** | Python | Correlation of anomalies with lineage, schema changes, events |
| **LLM Explanation Service** | Python | Prompt construction (with guardrails); LLM API invocation; response formatting |
| **Trust Score Engine** | Python | Score computation from check results; aggregation to domain level |
| **Scheduler** | Celery + Redis (or APScheduler for MVP) | Job scheduling; concurrency management; retry logic |
| **Alert Service** | Python | Multi-channel alert dispatch (Slack, email, Teams, PagerDuty, webhooks) |
| **Metadata Store** | PostgreSQL | Asset catalog, rules, check results, scores, audit logs, user data |
| **Metric Store** | TimescaleDB (PostgreSQL extension) or InfluxDB | Time-series metric storage for profiling history and anomaly detection |
| **Cache** | Redis | API response caching; session management; job queue |
| **Object Store** | S3 / MinIO (on-prem) | MLflow artifact storage; profiling report archives |

### 8.2 Architecture Diagram (Mermaid)

```mermaid
graph TB
    subgraph "Data Sources"
        DS1[("PostgreSQL / Fujitsu EP")]
        DS2[("Snowflake / BigQuery")]
        DS3[("S3 / ADLS<br/>Parquet, CSV")]
        DS4[("MongoDB / Kafka")]
    end

    subgraph "Customer Network (Agent)"
        AGENT["Lightweight Agent<br/>(Connector + Profiler + Classifier)"]
        AGENT -->|Push-down SQL| DS1
        AGENT -->|Push-down SQL| DS2
        AGENT -->|File read| DS3
        AGENT -->|Native driver| DS4
    end

    subgraph "DataTrust Sentinel Platform"
        subgraph "Ingestion Layer"
            CONN["Connector Service<br/>(SDK-based)"]
            OL_IN["OpenLineage<br/>Ingestion"]
        end

        subgraph "Processing Layer"
            PROF["Profiler Engine<br/>(Pandas / PySpark)"]
            RULES["Rule Engine<br/>(GX-compatible)"]
            ANOM["Anomaly Detector<br/>(Prophet, IF, STL)"]
            CLASS["Classifier<br/>(Presidio + NER)"]
            RCA["Root-Cause<br/>Analyzer"]
            LLM_SVC["LLM Explanation<br/>Service"]
            TRUST["Trust Score<br/>Engine"]
        end

        subgraph "Data Layer"
            METADB[("Metadata Store<br/>PostgreSQL")]
            TSDB[("Metric Store<br/>TimescaleDB")]
            GRAPHDB[("Lineage Graph<br/>NetworkX / Neo4j")]
            MLFLOW["MLflow<br/>Model Registry"]
            CACHE["Redis<br/>Cache + Queue"]
        end

        subgraph "Service Layer"
            API["API Gateway<br/>(FastAPI)"]
            SCHED["Scheduler<br/>(Celery)"]
            ALERT["Alert Service"]
        end

        subgraph "Presentation Layer"
            UI["Web UI<br/>(React)"]
        end
    end

    subgraph "External Integrations"
        AIRFLOW["Airflow"]
        DBT["dbt"]
        SPARK["Spark Jobs"]
        SLACK["Slack / Teams"]
        PD["PagerDuty"]
        LLM_API["LLM API<br/>(OpenAI / Claude)"]
        VAULT["Secrets Vault<br/>(HashiCorp / KMS)"]
    end

    AGENT -->|"Metadata + Metrics<br/>(mTLS)"| CONN
    CONN --> PROF
    CONN --> CLASS
    OL_IN --> GRAPHDB
    PROF --> METADB
    PROF --> TSDB
    RULES --> METADB
    ANOM --> TSDB
    ANOM --> MLFLOW
    CLASS --> METADB
    RCA --> GRAPHDB
    RCA --> METADB
    RCA --> LLM_SVC
    LLM_SVC -->|"Metadata only"| LLM_API
    TRUST --> METADB
    SCHED --> PROF
    SCHED --> RULES
    SCHED --> ANOM
    SCHED --> CLASS
    API --> METADB
    API --> TSDB
    API --> GRAPHDB
    UI --> API
    ALERT --> SLACK
    ALERT --> PD
    CONN --> VAULT

    AIRFLOW -->|"Operator"| API
    DBT -->|"Post-hook"| API
    SPARK -->|"Library"| API
```

### 8.3 Data Flow

1. **Ingestion**: The Agent (or direct Connector Service) connects to data sources using push-down queries. Only metadata, schema info, and aggregated statistics are extracted.
2. **Profiling**: The Profiler Engine computes column/table statistics either via push-down SQL (preferred) or in-memory (Pandas/PySpark for file sources).
3. **Quality Checks**: The Rule Engine evaluates configured rules against profiling results and push-down query results.
4. **Anomaly Detection**: The Anomaly Detector compares current metrics against historical time-series models in the Metric Store.
5. **Classification**: The Classifier scans column metadata and push-down pattern queries to identify sensitive data.
6. **Lineage**: OpenLineage events are ingested and stored in the Lineage Graph.
7. **Root-Cause Analysis**: On anomaly detection, the Root-Cause Analyzer traverses the lineage graph, queries recent schema/event changes, and correlates upstream anomalies.
8. **Explanation**: The LLM Explanation Service constructs a metadata-only prompt and queries the LLM API.
9. **Trust Score**: The Trust Score Engine computes scores from check results and stores them in the Metadata Store.
10. **Alerting**: The Alert Service dispatches notifications via configured channels.
11. **Presentation**: The Web UI queries the API Gateway for all dashboards, detail views, and interactions.

### 8.4 Deployment Options

| Option | Components Inside Customer Network | Components Hosted |
|--------|-----------------------------------|--------------------|
| **SaaS** | None (or optional Agent for push-down) | All platform components |
| **On-Premises** | All platform components + Agent | None |
| **Hybrid** | Agent (Connector + Profiler + Classifier) | Control plane (API, UI, Scheduler, Stores, ML) |

---

## 9. Metadata Data Model

### 9.1 Core Entities

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  DataSource  │1────N│    Asset     │1────N│   Column     │
│─────────────│       │─────────────│       │─────────────│
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ name        │       │ source_id(FK)│       │ asset_id(FK) │
│ type (enum) │       │ database    │       │ name        │
│ conn_config │       │ schema      │       │ data_type   │
│ vault_ref   │       │ name        │       │ ordinal_pos │
│ created_at  │       │ type (table/│       │ nullable    │
│ updated_at  │       │  view/file) │       │ sensitivity │
│ status      │       │ domain_id(FK)│       │  _label     │
└─────────────┘       │ trust_score │       │ classification│
                      │ criticality │       │  _confidence │
                      │ created_at  │       │ created_at  │
                      │ updated_at  │       └─────────────┘
                      └─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Domain     │       │    Rule     │       │  RuleResult  │
│─────────────│       │─────────────│       │─────────────│
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ name        │       │ name        │       │ rule_id (FK) │
│ owner_id(FK)│       │ type (enum) │       │ asset_id(FK) │
│ trust_score │       │ dimension   │       │ column_id(FK)│
│ dimension   │       │  (accuracy, │       │ run_id (FK)  │
│  _weights   │       │  complete.. │       │ status (pass │
│ created_at  │       │  ness, etc.)│       │  /fail/error)│
└─────────────┘       │ definition  │       │ details_json │
                      │ severity    │       │ executed_at  │
                      │ asset_id(FK)│       └─────────────┘
                      │ column_id   │
                      │  (FK,null)  │
                      │ is_builtin  │
                      │ is_ai_sug   │
                      │ created_by  │
                      │ created_at  │
                      └─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│ ProfilingRun │       │  MetricTS   │       │ LineageEdge  │
│─────────────│       │─────────────│       │─────────────│
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ asset_id(FK)│       │ asset_id(FK)│       │ upstream_id  │
│ started_at  │       │ column_id   │       │  (FK→Asset)  │
│ completed_at│       │  (FK,null)  │       │ downstream_id│
│ status      │       │ metric_name │       │  (FK→Asset)  │
│ row_count   │       │ value       │       │ job_name    │
│ col_count   │       │ timestamp   │       │ job_namespace│
│ schema_hash │       │             │       │ run_id      │
│ profile_json│       └─────────────┘       │ facets_json │
└─────────────┘                             │ discovered_at│
                                            └─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Anomaly    │       │  Incident   │       │  AuditLog    │
│─────────────│       │─────────────│       │─────────────│
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ metric_ts_id│       │ title       │       │ user_id (FK) │
│  (FK)       │       │ status (enum│       │ action      │
│ asset_id(FK)│       │  open/inv/  │       │ resource_type│
│ column_id   │       │  resolved)  │       │ resource_id  │
│ anomaly_type│       │ severity    │       │ details_json │
│ severity    │       │ assignee_id │       │ ip_address  │
│ expected_val│       │  (FK→User)  │       │ timestamp   │
│ actual_value│       │ notes       │       │ checksum    │
│ explanation │       │ created_at  │       └─────────────┘
│ root_causes │       │ resolved_at │
│  _json      │       │ linked      │
│ user_feedback│       │  _anomalies │
│  (TP/FP/FN) │       └─────────────┘
│ detected_at │
│ suppressed  │
└─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User      │       │   TrustScore│       │SchemaChange  │
│─────────────│       │   History   │       │─────────────│
│ id (PK)     │       │─────────────│       │ id (PK)     │
│ email       │       │ id (PK)     │       │ asset_id(FK) │
│ name        │       │ asset_id(FK)│       │ change_type  │
│ role (enum) │       │ domain_id   │       │  (add/remove/│
│ sso_subject │       │  (FK,null)  │       │  rename/type)│
│ org_id (FK) │       │ score       │       │ column_name  │
│ created_at  │       │ dimension   │       │ old_value   │
│ updated_at  │       │  _breakdown │       │ new_value   │
│ last_login  │       │ computed_at │       │ detected_at │
└─────────────┘       └─────────────┘       │ severity    │
                                            └─────────────┘
```

### 9.2 Key Relationships

- **DataSource → Asset**: One-to-many (a source contains many tables/views/files).
- **Asset → Column**: One-to-many.
- **Domain → Asset**: One-to-many (assets are grouped into business domains).
- **Asset → Rule**: One-to-many (rules are scoped to assets; optionally to specific columns).
- **Rule → RuleResult**: One-to-many (each rule execution produces a result).
- **Asset → ProfilingRun**: One-to-many (profiling runs periodically).
- **Asset/Column → MetricTS**: One-to-many (time-series metrics per asset and column).
- **Asset → LineageEdge**: Many-to-many via upstream/downstream (forms a DAG).
- **MetricTS → Anomaly**: One-to-many (anomalies detected on specific metric points).
- **Anomaly → Incident**: Many-to-many (incidents may group multiple anomalies).

---

## 10. UI Feature and Menu List

### 10.1 Top-Level Navigation

| Menu Item | Sub-Items | Description |
|-----------|-----------|-------------|
| **Dashboard** | Overview, Domain Health, Trust Score Trends | Landing page with aggregate Trust Scores, recent alerts, pipeline health |
| **Assets** | Browse, Search, Asset Detail | Browse/search all monitored assets; drill into profiling, rules, lineage, classification |
| **Profiling** | Run History, Column Profiles, Schema Changes | View profiling results, column statistics, distribution charts, schema diff |
| **Quality Rules** | Rule Library, Custom Rules, AI Suggestions, GX Export | Manage rules; create/edit custom rules; review AI suggestions; export to GX |
| **Anomalies** | Active Anomalies, History, Feedback | View detected anomalies with severity, explanation, root-cause; provide TP/FP feedback |
| **Lineage** | Lineage Explorer, Impact Analysis | Interactive lineage graph with upstream/downstream navigation; impact blast radius |
| **Classification** | Scan Results, Sensitivity Labels, Compliance Report | View classified columns; manage labels; export compliance reports |
| **Incidents** | Active, Resolved, SLO Dashboard | Incident management; assignment; resolution tracking; SLO compliance |
| **Integrations** | Connectors, Alerting, Pipeline, API Keys | Manage data source connectors; configure alert channels; view API keys |
| **Administration** | Users & Roles, Domains, Settings, Audit Log, Platform Health | User management; RBAC/ABAC config; scheduler settings; audit log viewer; health dashboard |

### 10.2 Key UI Views (for wireframing)

| View | Key Elements |
|------|-------------|
| **Dashboard > Overview** | Trust Score donut chart (global), Trust Score trend sparkline (30 days), Top 10 declining assets table, Recent alerts list (last 24h), Active incidents count, Quick stats (total assets, rules, checks today, anomalies today). |
| **Dashboard > Domain Health** | Domain cards with Trust Score, dimension breakdown radar chart, asset count, alert count. Click → Domain detail. |
| **Asset Detail** | Header: asset name, source, domain, Trust Score badge, sensitivity label badge. Tabs: Profile (column stats table, distribution histograms), Rules (rule list with pass/fail status), Anomalies (timeline chart of anomalies), Lineage (mini lineage graph), Classification (column sensitivity table), History (Trust Score trend). |
| **Asset Detail > Profile Tab** | Column list table: name, type, null%, distinct count, min, max, mean, top values. Click column → distribution histogram, pattern analysis, metric time-series. |
| **Asset Detail > Anomaly Detail** | Metric time-series chart with anomaly highlighted. "Why?" button → LLM explanation panel. Root-cause candidates ranked list. Lineage subgraph showing correlated upstream anomalies. Feedback buttons (TP/FP/FN). |
| **Quality Rules > Rule Editor** | Rule type selector (built-in, SQL, Python, expression). Parameter form. Dimension tag selector. Severity selector. Preview (dry run). Schedule config. |
| **Quality Rules > AI Suggestions** | Table of suggested rules with confidence score, preview, accept/reject/modify buttons. |
| **Lineage Explorer** | Full-screen DAG visualization (D3.js or Dagre). Node = asset with Trust Score color. Edge = data flow. Click node → sidebar with asset summary. Filter by domain, source, sensitivity. Impact analysis mode: select a node → highlight all downstream dependents. |
| **Classification > Scan Results** | Table: column, asset, detected type (PII subtype), confidence, assigned label, compliance tags. Filter by label, regulation, source. |
| **Classification > Compliance Report** | Grouped by regulation (DPDP, GDPR, HIPAA, PCI DSS). For each: list of affected columns, current label, handling requirements, compliance status. Export to PDF/CSV. |
| **Incidents > Detail** | Incident header (ID, title, severity, status, assignee). Linked anomalies list. Timeline of events. Notes/comments. Resolution form. |
| **Administration > Audit Log** | Searchable, filterable table: timestamp, user, action, resource, details. Export to CSV. |
| **Administration > Platform Health** | Job queue depth, worker utilization, API p95 latency, error rate, connector health status per source, scheduler next-run times, disk/memory usage. |
| **Administration > Trust Score Config** | Per-domain dimension weight sliders (summing to 100%). Preview of score impact. |

---

## 11. Phased Roadmap

**Total timeline: 16 weeks** (university semester, 3 developers × ~20 hours/week = ~960 person-hours).

### Phase 1: MVP (Weeks 1–6)

**Goal**: Core profiling, basic rule engine, and Trust Score on PostgreSQL.

| Week | Deliverables |
|------|-------------|
| 1 | Project setup (repo, CI/CD, linting, Docker Compose). Connector SDK interface definition. PostgreSQL connector (schema discovery, push-down SQL, metadata extraction). |
| 2 | Profiler Engine: column-level profiling (null%, distinct count, min/max/mean, type detection) on PostgreSQL. Table-level metrics (row count, schema hash). Metric Store schema (TimescaleDB). |
| 3 | Rule Engine: 8 built-in rule templates (null check, range, regex, set membership, uniqueness, recency, volume, custom SQL). Rule evaluation pipeline. Result storage. |
| 4 | Trust Score computation (6 DAMA-DMBOK dimensions, configurable weights). REST API (FastAPI) for assets, profiles, rules, results, scores. Basic API authentication (JWT). |
| 5 | Web UI (React): Dashboard with Trust Score, Asset list, Asset detail with Profile tab and Rules tab. Schema change detection and alerting (email/webhook). |
| 6 | Fujitsu Enterprise Postgres connector (validate compatibility). Integration tests. MVP demo preparation. |

**MVP Deliverables**: PostgreSQL/Fujitsu EP profiling, 8 rule types, Trust Score, REST API, basic web UI.

### Phase 2: v1 — Intelligence (Weeks 7–11)

**Goal**: Anomaly detection, classification, lineage, LLM explanations.

| Week | Deliverables |
|------|-------------|
| 7 | Anomaly Detector: time-series anomaly detection (STL + Isolation Forest) on profiling metrics. MLflow integration for model tracking. Drift detection (PSI, KS). |
| 8 | Classifier: PII detection pipeline (regex + Presidio NER). Sensitivity label assignment and storage. Sample masking in UI. |
| 9 | Lineage Service: OpenLineage event ingestion (HTTP endpoint). Lineage graph storage (NetworkX or PostgreSQL adjacency). Lineage Explorer UI (basic DAG visualization). |
| 10 | Root-Cause Analyzer: correlate anomalies with upstream lineage, schema changes, and events. LLM Explanation Service: prompt construction with guardrails; integration with OpenAI/Claude API. "Why?" button in UI. |
| 11 | Alerting (Slack, email). Airflow operator. AI-suggested rules (based on profiling patterns). Feedback loop (TP/FP marking). Integration tests. v1 demo. |

**v1 Deliverables**: Anomaly detection + drift, PII classification, lineage, root-cause + LLM explanation, Slack alerts, Airflow integration.

### Phase 3: v2 — Scale and Polish (Weeks 12–16)

**Goal**: Additional connectors, RBAC, incident management, hardening.

| Week | Deliverables |
|------|-------------|
| 12 | Additional connectors: Snowflake (or BigQuery) + S3/Parquet. Incremental profiling. Smart sampling. Push-down optimization. |
| 13 | RBAC implementation (5 roles). ABAC for column-level visibility based on sensitivity labels. SSO integration (OIDC). Audit logging. |
| 14 | Incident management workflow (create, assign, resolve). SLO definitions and tracking. Domain-level Trust Score aggregation. Classification → compliance mapping report. |
| 15 | Label propagation through lineage. Query cost/budget guards. Concurrency limits. Performance optimization and load testing. |
| 16 | GX export. Documentation (API docs, connector SDK guide, user guide). Security review. Final demo and presentation preparation. |

**v2 Deliverables**: Multi-source (warehouse + file), RBAC/ABAC, SSO, incidents, SLOs, compliance reports, lineage label propagation, performance optimization.

---

## 12. Risks and Mitigations

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|------------|
| R-01 | **LLM API availability/cost**: External LLM API may be unavailable, slow, or expensive. | Medium | Medium | Support multiple LLM providers (OpenAI, Claude, local models via Ollama). Cache explanations for identical anomaly patterns. Explanation is a "Should" feature — platform works without it. |
| R-02 | **Fujitsu EP compatibility**: Fujitsu Enterprise Postgres may have non-standard extensions or behaviors. | Low | High | Early testing (Week 6); fall back to standard PostgreSQL wire protocol; engage Fujitsu mentor for access and documentation. |
| R-03 | **Scope creep**: 16-week timeline is tight for a 3-person team; feature requests may expand scope. | High | High | Strict MoSCoW prioritization; MVP locked by Week 6; weekly scope reviews. |
| R-04 | **Performance on large datasets**: Push-down queries may be slow on under-provisioned test databases. | Medium | Medium | Smart sampling; approximate algorithms (HyperLogLog, t-digest); test with synthetic large datasets early. |
| R-05 | **PII classification accuracy**: Regex and NER may produce false positives/negatives on non-English or domain-specific data. | Medium | Medium | Ensemble approach (regex + NER + dictionary); configurable confidence thresholds; human review workflow. |
| R-06 | **OpenLineage event availability**: Test environments may not have Airflow/Spark emitting OpenLineage events. | Medium | Medium | Build a mock OpenLineage event generator for testing; support manual lineage definition via UI. |
| R-07 | **Team skill gaps**: Team may lack experience with PySpark, ML model operationalization, or React. | Medium | Medium | Allocate first week for spike tasks; leverage MLflow for model management (reduces custom code); use component library (Ant Design / Shadcn) for UI. |
| R-08 | **Security vulnerabilities**: Custom SQL rules or API endpoints may introduce injection or access control bugs. | Low | High | Parameterized queries; input validation; SQL rule sandboxing (read-only user, timeout, row limit); regular dependency scanning; OWASP checklist review. |

### Open Questions

| ID | Question | Decision Needed By |
|----|----------|-------------------|
| OQ-01 | Which LLM provider to use as default? (OpenAI GPT-4, Anthropic Claude, or self-hosted via Ollama for privacy?) | Week 7 (before LLM integration) |
| OQ-02 | Should the lineage graph be stored in PostgreSQL (adjacency list) or Neo4j for better graph queries? | Week 9 (before lineage implementation) |
| OQ-03 | Exact Trust Score dimension weights — should there be industry-specific presets (e.g., financial services emphasizes Accuracy and Timeliness per BCBS 239)? | Week 4 (during Trust Score implementation) |
| OQ-04 | Licensing model for open-core: which features are open-source vs. enterprise? | Post-project (not blocking development) |
| OQ-05 | Should the MVP support a single-node Docker Compose deployment only, or also Kubernetes Helm charts? | Week 1 (architecture decision) |
| OQ-06 | What level of Fujitsu-specific features (e.g., Fujitsu EP partitioning schemes, pgpool integration) should be supported beyond standard PostgreSQL? | Week 6 (after initial Fujitsu EP testing) |

---

## 13. Traceability Matrix

This matrix maps requirements to features (UI views), architecture components, and test categories.

| Requirement | Feature/UI View | Architecture Component | Test Type |
|------------|----------------|----------------------|-----------|
| FR-CON-01 (Connector SDK) | Integrations > Connectors | Connector Service | Unit + Integration (certification suite) |
| FR-CON-02 (RDBMS connectors) | Integrations > Connectors | Connector Service | Integration (per-DB) |
| FR-CON-07 (Schema discovery) | Assets > Browse | Connector Service | Integration |
| FR-CON-08 (Credential mgmt) | Integrations > Connectors | Connector Service + Vault | Integration + Security |
| FR-PRF-01 (Column profiling) | Asset Detail > Profile Tab | Profiler Engine | Unit + Integration |
| FR-PRF-02 (Table profiling) | Asset Detail > Profile Tab | Profiler Engine | Unit + Integration |
| FR-PRF-03 (Volume monitoring) | Dashboard > Overview | Profiler Engine + Anomaly Detector | Integration + E2E |
| FR-PRF-04 (Freshness monitoring) | Dashboard > Overview | Profiler Engine + Anomaly Detector | Integration + E2E |
| FR-PRF-05 (Schema change) | Asset Detail > Profile Tab | Profiler Engine | Integration |
| FR-PRF-07 (Null/uniqueness) | Asset Detail > Profile Tab | Profiler Engine + Rule Engine | Unit |
| FR-PRF-08 (Referential integrity) | Asset Detail > Rules Tab | Rule Engine | Integration |
| FR-PRF-09 (Business rules) | Quality Rules > Rule Editor | Rule Engine | Unit + Integration |
| FR-PRF-10 (Rule library) | Quality Rules > Rule Library | Rule Engine | Unit |
| FR-PRF-11 (AI-suggested rules) | Quality Rules > AI Suggestions | Rule Engine + Profiler | Integration |
| FR-PRF-12 (GX export) | Quality Rules > GX Export | Rule Engine | Integration |
| FR-PRF-13 (Trust Score) | Dashboard > Overview; Asset Detail | Trust Score Engine | Unit + E2E |
| FR-PRF-14 (Domain Trust Score) | Dashboard > Domain Health | Trust Score Engine | Unit |
| FR-PRF-15 (Incremental profiling) | Asset Detail > Profile Tab | Profiler Engine | Performance |
| FR-PRF-16 (Smart sampling) | Asset Detail > Profile Tab | Profiler Engine | Performance |
| FR-ML-01 (Anomaly detection) | Anomalies > Active | Anomaly Detector + MLflow | Unit + Integration |
| FR-ML-02 (Drift detection) | Anomalies > Active | Anomaly Detector | Unit |
| FR-ML-03 (Root-cause) | Anomaly Detail > Root Cause | Root-Cause Analyzer | Integration + E2E |
| FR-ML-04 (LLM explanation) | Anomaly Detail > "Why?" | LLM Explanation Service | Integration (mocked LLM) |
| FR-ML-05 (LLM guardrails) | — (backend) | LLM Explanation Service | Unit + Security |
| FR-ML-06 (MLflow tracking) | — (MLflow UI) | Anomaly Detector + MLflow | Integration |
| FR-ML-07 (Retraining) | — (backend) | Anomaly Detector + Scheduler | Integration |
| FR-ML-08 (Feedback loop) | Anomaly Detail > Feedback | Anomaly Detector | Integration + E2E |
| FR-CLS-01 (PII detection) | Classification > Scan Results | Classifier | Unit + Integration |
| FR-CLS-03 (Sensitivity labels) | Classification > Labels | Classifier + Metadata Store | Unit |
| FR-CLS-04 (Label propagation) | Classification > Labels | Classifier + Lineage Service | Integration |
| FR-CLS-05 (Compliance mapping) | Classification > Compliance Report | Classifier | Unit |
| FR-CLS-06 (Sample masking) | Asset Detail (all tabs) | API Gateway + UI | Security + E2E |
| FR-CLS-07 (Zero-sample mode) | Administration > Settings | Profiler Engine + API | Integration + Security |
| FR-OPS-01 (Alerting) | Integrations > Alerting | Alert Service | Integration |
| FR-OPS-04 (Airflow integration) | — (Airflow DAG) | API + Airflow Operator | Integration |
| FR-OPS-08 (REST API) | — (OpenAPI spec) | API Gateway | Unit + Contract |
| FR-OPS-10 (OpenLineage) | Lineage > Explorer | Lineage Service | Integration |
| FR-OPS-11 (Platform observability) | Admin > Platform Health | All components | Integration |
| FR-OPS-12 (Scheduling) | Administration > Settings | Scheduler | Integration |
| FR-OPS-13 (Cost guards) | Integrations > Connectors | Connector Service | Unit + Integration |
| NFR-SEC-03 (Authentication) | Login page | API Gateway | Security |
| NFR-SEC-04 (Authorization) | All views (filtered) | API Gateway + ABAC | Security + E2E |
| NFR-SEC-05 (Audit logging) | Admin > Audit Log | API Gateway + Metadata Store | Security |
| NFR-PERF-01..07 | — | Various | Performance / Load |

---

## 14. References

1. Gartner, "Data Quality" research page — reports $12.9M average annual cost of poor data quality; 59% of organizations do not measure data quality. Available at: gartner.com/en/data-analytics/topics/data-quality
2. IBM Institute for Business Value (2025), "The Cost of Poor Data Quality" — over 25% of organizations estimate losses > $5M/year. Available at: ibm.com/think/insights/cost-of-poor-data-quality
3. Gartner (March 2025), "Three Areas to Help Data & Analytics Leaders Scale AI" — only 4% of organizations have AI-ready data. Available at: gartner.com/en/newsroom/press-releases/2025-03-03
4. G2 comparison reviews: Great Expectations vs. Soda vs. Monte Carlo. Available at: g2.com/compare/great-expectations-vs-monte-carlo-vs-soda
5. Modern Data Tools comparisons. Available at: modern-datatools.com/compare/monte-carlo-vs-great-expectations-vs-soda
6. Algoscale, "Data Observability Stack Comparison." Available at: algoscale.com/go/blog/data-observability-stack-comparison/
7. Datadog, "Data Quality Tools: Types, Comparison, and How to Choose." Available at: datadoghq.com/knowledge-center/data-quality-tools/
8. AWS, "AWS Glue Data Quality" documentation. Available at: docs.aws.amazon.com/glue/latest/dg/glue-data-quality
9. Atlan, "Alation vs Collibra vs OpenMetadata vs Atlan." Available at: atlan.com/alation-vs-collibra-vs-openmetadata-vs-atlan/
10. DAMA International, *DAMA-DMBOK: Data Management Body of Knowledge*, 2nd Edition (2017). Core quality dimensions: Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness.
11. ISO/IEC 25012:2008, "Software engineering — Software product Quality Requirements and Evaluation (SQuaRE) — Data quality model." ISO 8000 series for data quality management. Summary via Dataversity: dataversity.net/mind-the-gap-did-you-know-about-the-iso-25000-series-data-quality-standards-me-neither/
12. EDM Council, "DCAM — Data Management Capability Assessment Model." Available at: edmcouncil.org/frameworks/dcam/
13. Basel Committee on Banking Supervision, "BCBS 239 — Principles for effective risk data aggregation and risk reporting" (2013). Key principles: accuracy, completeness, timeliness, adaptability.
14. OpenLineage Project. Specification and documentation. Available at: openlineage.io/docs/; GitHub: github.com/OpenLineage/OpenLineage
15. MDPI (2024), "Mapping Data Quality Dimensions across Frameworks" — compares TDQM, ISO 8000, ISO 25012, DAMA-DMBOK, BCBS 239. Available at: mdpi.com/2504-2289/9/4/93
16. Monte Carlo platform documentation. Available at: montecarlo.ai/platform/
17. Soda documentation. Available at: docs.soda.io
18. Great Expectations documentation (v1.25). Available at: docs.greatexpectations.io/docs/
19. Microsoft Presidio — data de-identification and anonymization SDK. Available at: github.com/microsoft/presidio
20. MLflow — open-source platform for ML lifecycle management. Available at: mlflow.org

---

## Appendix A: Proposed Stack Additions (with Justification)

| Addition | Purpose | Justification |
|----------|---------|---------------|
| **FastAPI** | API framework | High-performance async Python framework with auto-generated OpenAPI docs; native Pydantic validation; better suited for API-first platform than Flask/Django. |
| **TimescaleDB** | Time-series metric storage | PostgreSQL extension — zero additional DB to operate; optimized for time-series queries (hypertables, continuous aggregates); aligns with the PostgreSQL-centric stack. |
| **React + TypeScript** | Web UI | Industry standard for data platform UIs; large component ecosystem (Ant Design, Recharts, Dagre for lineage graphs). |
| **Celery + Redis** | Task scheduling and queuing | Mature distributed task queue; supports cron scheduling, concurrency limits, retries; Redis doubles as cache layer. |
| **NetworkX** (MVP) / **Neo4j** (scale) | Lineage graph | NetworkX for in-memory graph operations in MVP; Neo4j if graph queries become a bottleneck at scale. |
| **Microsoft Presidio** | PII/NER detection | Open-source, production-tested, supports multiple NER backends (spaCy, Stanza, transformers); extensible with custom recognizers. |
| **Prophet** (or NeuralProphet) | Seasonality-aware forecasting | Handles daily/weekly/yearly seasonality; interpretable decomposition; widely used in anomaly detection; MIT license. |
| **Docker + Docker Compose** | Development and deployment | Containerized services for consistent development; Compose for single-node deployment (MVP); Kubernetes-ready for scale. |
| **HashiCorp Vault** (or cloud KMS) | Secrets management | Industry-standard secrets storage; avoids plaintext credentials; supports dynamic secrets for database access. |

---

## Appendix B: Glossary

| Term | Definition |
|------|-----------|
| **Asset** | A monitored data object: table, view, file, or dataset. |
| **Connector** | A plugin that provides access to a specific data source type. |
| **Data Trust Score** | A composite quality score (0-100) per asset or domain, computed from DAMA-DMBOK dimension scores. |
| **Dimension** | One of the six DAMA-DMBOK data quality dimensions: Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness. |
| **Domain** | A logical grouping of assets by business area (e.g., "Finance," "Customer 360"). |
| **Expectation** | A declarative data quality rule, as defined in Great Expectations. |
| **GX** | Great Expectations — the open-source data quality framework. |
| **Lineage** | The upstream-downstream dependency graph showing how data flows between assets. |
| **OpenLineage** | An open standard for data lineage metadata collection. |
| **PII** | Personally Identifiable Information. |
| **PHI** | Protected Health Information (HIPAA). |
| **PCI** | Payment Card Industry data (card numbers, CVVs). |
| **Push-down** | Executing computation (SQL queries) inside the data source rather than extracting data to an external engine. |
| **SodaCL** | Soda's check language for defining data quality checks in YAML. |
| **STL** | Seasonal-Trend decomposition using LOESS — a time-series decomposition method. |
| **PSI** | Population Stability Index — a measure of distribution drift. |
| **KS** | Kolmogorov-Smirnov test — a statistical test for distribution differences. |

---

*End of Document*
