# DataTrust Sentinel — Wireframe Prototype

High-fidelity clickable wireframe/prototype for **DataTrust Sentinel**, an AI-Assisted Data Quality & Observability Platform. Built as part of an industry project with Fujitsu by Kushal Krishna Chunduru, Aricia Dubey, and Dhanshri Deshpande (TY IT-B, VIT Pune).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS 3** with Fujitsu-inspired enterprise design tokens
- **Recharts** for charts (PieChart, AreaChart, LineChart, BarChart, RadarChart)
- **React Flow** (@xyflow/react v12) for lineage DAG visualization
- **Lucide React** for icons
- **React Router v7** for client-side routing

## Design Tokens

| Token | Value |
|-------|-------|
| Primary (Fujitsu Red) | `#E4002B` |
| Primary Hover | `#C00025` |
| Charcoal | `#333333` |
| Dark Grey | `#666666` |
| Medium Grey | `#999999` |
| Light Grey | `#F5F5F5` |
| Success | `#00875A` |
| Warning | `#FFAB00` |
| Error | `#DE350B` |
| Info | `#0065FF` |
| Font | system-ui, -apple-system, "Segoe UI", sans-serif |
| Border Radius (Cards) | 6px |
| Border Radius (Inputs) | 4px |

## Sitemap — All Routes

### Dashboard
| Route | Page |
|-------|------|
| `/dashboard` | Overview (landing) |
| `/dashboard/overview` | Overview |
| `/dashboard/domain-health` | Domain Health cards with radar charts |
| `/dashboard/trust-trends` | Trust Score Trends (multi-line chart) |

### Assets
| Route | Page |
|-------|------|
| `/assets` | Browse & search all assets |
| `/assets/:id` | Asset Detail (6 tabs: Profile, Rules, Anomalies, Lineage, Classification, History) |

### Profiling
| Route | Page |
|-------|------|
| `/profiling` | Run History |
| `/profiling/run-history` | Run History table |
| `/profiling/column-profiles` | Column Profile cards with histograms |
| `/profiling/schema-changes` | Schema Change log (breaking/non-breaking) |

### Quality Rules
| Route | Page |
|-------|------|
| `/rules` | Rule Library |
| `/rules/library` | Full rule library table |
| `/rules/custom-rules` | Custom Rule Editor (no-code + SQL modes) |
| `/rules/ai-suggestions` | AI-Suggested Rules (accept/modify/reject) |
| `/rules/gx-export` | Great Expectations JSON export preview |

### Anomalies
| Route | Page |
|-------|------|
| `/anomalies` | Active anomalies |
| `/anomalies/active` | Active anomaly list |
| `/anomalies/history` | Anomaly history |
| `/anomalies/feedback` | Feedback view |
| `/anomalies/:id` | Anomaly Detail (time-series chart, "Why?" AI explanation, root-cause, drift metrics, TP/FP feedback) |

### Lineage
| Route | Page |
|-------|------|
| `/lineage` | Lineage Explorer (full-screen React Flow DAG) |
| `/lineage/explorer` | Lineage Explorer |
| `/lineage/impact-analysis` | Impact Analysis (blast radius) |

### Classification
| Route | Page |
|-------|------|
| `/classification` | Scan Results |
| `/classification/scan-results` | Scan Results table |
| `/classification/sensitivity-labels` | Sensitivity Label hierarchy (L0–L3) |
| `/classification/compliance-report` | Compliance Report by regulation (DPDP, GDPR, HIPAA, PCI DSS) |

### Incidents
| Route | Page |
|-------|------|
| `/incidents` | Active incidents |
| `/incidents/active` | Active incident queue |
| `/incidents/resolved` | Resolved incidents |
| `/incidents/slo-dashboard` | SLO Compliance dashboard |
| `/incidents/:id` | Incident Detail (linked anomalies, timeline, notes, status workflow) |

### Integrations
| Route | Page |
|-------|------|
| `/integrations` | Connector Gallery |
| `/integrations/connectors` | Connector cards with sync/configure |
| `/integrations/alerting` | Alert channel configuration |
| `/integrations/pipeline` | Pipeline integration status (Airflow, dbt, Spark) |
| `/integrations/api-keys` | API Key management |

### Administration
| Route | Page |
|-------|------|
| `/admin` | Users & Roles |
| `/admin/users` | User table + RBAC permission matrix |
| `/admin/domains` | Domain management with weights |
| `/admin/settings` | Platform Settings (General, Security, Scheduler, LLM Config) |
| `/admin/audit-log` | Searchable audit log with CSV export |
| `/admin/platform-health` | Platform Health (API latency chart, connector health) |

## SRS Requirement Coverage

### Section 10 — UI Feature and Menu List

| SRS Menu / View | Prototype Screen | Status |
|-----------------|-----------------|--------|
| Dashboard > Overview | `/dashboard` | Covered |
| Dashboard > Domain Health | `/dashboard/domain-health` | Covered |
| Dashboard > Trust Score Trends | `/dashboard/trust-trends` | Covered |
| Assets > Browse / Search | `/assets` | Covered |
| Assets > Asset Detail (Profile, Rules, Anomalies, Lineage, Classification, History tabs) | `/assets/:id` | Covered |
| Profiling > Run History | `/profiling/run-history` | Covered |
| Profiling > Column Profiles | `/profiling/column-profiles` | Covered |
| Profiling > Schema Changes | `/profiling/schema-changes` | Covered |
| Quality Rules > Rule Library | `/rules/library` | Covered |
| Quality Rules > Custom Rules (Rule Editor) | `/rules/custom-rules` | Covered |
| Quality Rules > AI Suggestions | `/rules/ai-suggestions` | Covered |
| Quality Rules > GX Export | `/rules/gx-export` | Covered |
| Anomalies > Active | `/anomalies/active` | Covered |
| Anomalies > History | `/anomalies/history` | Covered |
| Anomalies > Feedback | `/anomalies/feedback` | Covered |
| Anomaly Detail (time-series, "Why?" button, root-cause, TP/FP feedback) | `/anomalies/:id` | Covered |
| Lineage > Lineage Explorer (DAG) | `/lineage/explorer` | Covered |
| Lineage > Impact Analysis | `/lineage/impact-analysis` | Covered |
| Classification > Scan Results | `/classification/scan-results` | Covered |
| Classification > Sensitivity Labels | `/classification/sensitivity-labels` | Covered |
| Classification > Compliance Report | `/classification/compliance-report` | Covered |
| Incidents > Active | `/incidents/active` | Covered |
| Incidents > Resolved | `/incidents/resolved` | Covered |
| Incidents > SLO Dashboard | `/incidents/slo-dashboard` | Covered |
| Incident Detail (linked anomalies, timeline, notes) | `/incidents/:id` | Covered |
| Integrations > Connectors | `/integrations/connectors` | Covered |
| Integrations > Alerting | `/integrations/alerting` | Covered |
| Integrations > Pipeline | `/integrations/pipeline` | Covered |
| Integrations > API Keys | `/integrations/api-keys` | Covered |
| Administration > Users & Roles | `/admin/users` | Covered |
| Administration > Domains | `/admin/domains` | Covered |
| Administration > Settings | `/admin/settings` | Covered |
| Administration > Audit Log | `/admin/audit-log` | Covered |
| Administration > Platform Health | `/admin/platform-health` | Covered |

### Functional Requirements Coverage

| Requirement | Description | Prototype Screen |
|-------------|-------------|-----------------|
| FR-PRF-01 | Column-level profiling stats | `/profiling/column-profiles`, `/assets/:id` Profile tab |
| FR-PRF-05 | Schema change detection | `/profiling/schema-changes` |
| FR-PRF-10 | Rule library (15+ built-in) | `/rules/library` |
| FR-PRF-11 | AI-suggested rules | `/rules/ai-suggestions` |
| FR-PRF-12 | GX-compatible export | `/rules/gx-export` |
| FR-PRF-13 | Data Trust Score (DAMA-DMBOK) | Trust Score badges on all asset views |
| FR-PRF-14 | Domain-level Trust Score | `/dashboard/domain-health` |
| FR-ML-01 | Time-series anomaly detection | `/anomalies/:id` time-series chart |
| FR-ML-02 | Drift detection (PSI, KS, JS) | `/anomalies/:id` drift metrics table |
| FR-ML-03 | Root-cause correlation | `/anomalies/:id` root-cause panel |
| FR-ML-04 | LLM-generated explanation | `/anomalies/:id` "Why?" AI panel |
| FR-ML-08 | Feedback loop (TP/FP) | `/anomalies/:id` feedback buttons |
| FR-CLS-01 | PII/PHI/PCI detection | `/classification/scan-results` |
| FR-CLS-03 | Sensitivity labels (L0–L3) | `/classification/sensitivity-labels` |
| FR-CLS-05 | Compliance mapping | `/classification/compliance-report` |
| FR-CLS-06 | Sample masking/redaction | All views — sensitive data masked by default |
| FR-OPS-01 | Alerting channels | `/integrations/alerting` |
| FR-OPS-02 | Incident workflow | `/incidents/:id` |
| FR-OPS-03 | SLO definitions | `/incidents/slo-dashboard` |
| FR-OPS-04 | Airflow integration | `/integrations/pipeline` |
| FR-OPS-05 | dbt integration | `/integrations/pipeline` |
| FR-OPS-06 | Spark integration | `/integrations/pipeline` |
| FR-OPS-08 | REST API (key management) | `/integrations/api-keys` |
| FR-OPS-10 | OpenLineage ingestion | `/lineage/explorer` |

### Cross-Cutting Features

| Feature | Implementation |
|---------|---------------|
| Trust Score badges (green/yellow/red) | Color-coded: green >= 85, yellow >= 70, red < 70 |
| Sensitive data masking | Emails, names masked by default (e.g., `j***@***.com`) |
| Role-based access (RBAC) | 5 roles: Admin, Engineer, Steward, Analyst, Compliance Officer; nav filtered by role |
| Role switcher | User menu dropdown to preview different role perspectives |
| Environment switcher | Production / Staging / Development toggle in top bar |
| Global search | Search bar in top bar |
| Notifications | Bell icon with dropdown showing recent alerts |
| Breadcrumbs | Dynamic breadcrumbs on every page |
| Collapsible sidebar | Left sidebar with collapse/expand toggle |
| Empty/loading/error states | EmptyState component with icons and CTAs |
| WCAG AA | Semantic HTML, keyboard-navigable, color contrast ratios |
| Responsive | Optimized for 1280px+ viewports |

## Mock Data

- **10 data sources**: PostgreSQL, Fujitsu EP, Snowflake, BigQuery, S3, MongoDB, Kafka, Oracle, MySQL, Databricks
- **50 assets** with realistic names, trust scores, and trend data
- **15 column profiles** with statistics and distributions
- **17 quality rules** (built-in, custom, AI-suggested)
- **7 anomalies** with explanations and root causes
- **90-day time series** with seasonal patterns
- **22 lineage nodes + 23 edges** forming a realistic DAG
- **14 classification results** with PII types and regulations
- **6 incidents** with linked anomalies and timelines
- **8 users** across 5 RBAC roles
- **60 audit log entries**
- **8 domain health records** with dimension breakdowns
- **6 drift metrics** (PSI, KS, Jensen-Shannon)
