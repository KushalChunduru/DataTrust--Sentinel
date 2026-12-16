<p align="center">
  <h1 align="center">DataTrust Sentinel</h1>
  <p align="center">
    <strong>AI-Assisted Data Quality & Observability Platform</strong>
  </p>
  <p align="center">
    <a href="#features">Features</a> · <a href="#screenshots">Screenshots</a> · <a href="#quick-start">Quick Start</a> · <a href="#architecture">Architecture</a> · <a href="#team">Team</a>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
</p>

---

DataTrust Sentinel is a comprehensive data quality and observability platform that computes **Data Trust Scores** using DAMA-DMBOK dimensions, detects anomalies with AI/ML, classifies sensitive data automatically, and provides end-to-end data lineage visualization. Built as an industry project with **Fujitsu**.

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/dashboard.jpg" alt="Dashboard Overview" /><br/><em>Dashboard — KPI tiles, Trust Score donut, 30-day trends</em></td>
    <td><img src="docs/screenshots/domain-health.jpg" alt="Domain Health" /><br/><em>Domain Health — Radar charts per data domain</em></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/asset-detail.jpg" alt="Asset Detail" /><br/><em>Asset Detail — Column profiling, stats, sensitivity labels</em></td>
    <td><img src="docs/screenshots/lineage.jpg" alt="Lineage Explorer" /><br/><em>Lineage Explorer — Interactive DAG with React Flow</em></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/anomaly-detail.jpg" alt="Anomaly Detail" /><br/><em>Anomaly Detail — Time-series, AI explanation, root-cause</em></td>
    <td><img src="docs/screenshots/compliance-report.jpg" alt="Compliance Report" /><br/><em>Compliance Report — DPDP, GDPR, HIPAA, PCI DSS</em></td>
  </tr>
</table>

## Features

### Data Trust Score
- Weighted scoring across 6 DAMA-DMBOK dimensions: Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness
- Color-coded badges: 🟢 Healthy (≥85) · 🟡 Warning (≥70) · 🔴 Critical (<70)
- Domain-level aggregation with configurable weights

### AI-Powered Anomaly Detection
- 90-day time-series monitoring with seasonal pattern recognition
- "Why?" button for LLM-generated plain-English explanations
- Root-cause correlation across upstream lineage
- Drift detection metrics: PSI, KS Statistic, Jensen-Shannon Divergence
- TP/FP feedback loop for model improvement

### Data Lineage
- Interactive DAG visualization with 22+ nodes using React Flow
- Color-coded by asset type: Source, Transform, Table, View, Dashboard
- Impact analysis — blast radius for upstream changes

### Sensitive Data Classification
- Automatic PII/PHI/PCI detection (email, SSN, phone, credit card, Aadhaar)
- 4-level sensitivity labels: Public → Internal → Confidential → Restricted
- All sensitive data masked by default (`j***@***.com`)
- Compliance reporting mapped to DPDP Act, GDPR, HIPAA, PCI DSS

### Quality Rule Engine
- 17+ built-in rules (null check, range, regex, uniqueness, referential integrity)
- Custom rule editor with no-code and SQL modes
- AI-suggested rules based on profiling patterns
- Great Expectations (GX) compatible export

### Enterprise Features
- Role-Based Access Control (5 roles: Admin, Engineer, Steward, Analyst, Compliance Officer)
- Incident management with SLO tracking
- 10 data source connectors (PostgreSQL, Fujitsu EP, Snowflake, BigQuery, S3, MongoDB, Kafka, Oracle, MySQL, Databricks)
- Audit logging with CSV export
- Pipeline integrations (Airflow, dbt, Spark)

## Quick Start

```bash
# Clone the repository
git clone https://github.com/KushalChunduru/DataTrust--Sentinel.git
cd DataTrust--Sentinel

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Architecture

```
src/
├── components/          # Shared UI components
│   ├── Layout.tsx       # App shell (sidebar + topbar + breadcrumbs)
│   ├── Sidebar.tsx      # Collapsible navigation sidebar
│   ├── Topbar.tsx       # Search, env switcher, notifications, user menu
│   ├── Breadcrumbs.tsx  # Dynamic route-based breadcrumbs
│   ├── TrustScoreBadge.tsx
│   ├── SensitivityBadge.tsx
│   ├── StatusBadge.tsx
│   └── EmptyState.tsx
├── data/
│   ├── types.ts         # TypeScript interfaces & type definitions
│   └── mockData.ts      # Comprehensive mock data layer
├── pages/
│   ├── dashboard/       # Overview, Domain Health, Trust Trends
│   ├── assets/          # Asset Browse, Asset Detail (6 tabs)
│   ├── profiling/       # Run History, Column Profiles, Schema Changes
│   ├── rules/           # Rule Library, Editor, AI Suggestions, GX Export
│   ├── anomalies/       # Anomaly List, Anomaly Detail
│   ├── lineage/         # Lineage Explorer (DAG), Impact Analysis
│   ├── classification/  # Scan Results, Sensitivity Labels, Compliance
│   ├── incidents/       # Incident Queue, Detail, SLO Dashboard
│   ├── integrations/    # Connectors, Alerting, Pipeline, API Keys
│   └── admin/           # Users & Roles, Domains, Settings, Audit Log, Health
└── App.tsx              # Route definitions (~45 routes)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 with Fujitsu design tokens |
| Charts | Recharts (Pie, Area, Line, Bar, Radar) |
| Lineage DAG | React Flow (@xyflow/react v12) |
| Icons | Lucide React |
| Routing | React Router v7 |

## Design System

| Token | Value |
|-------|-------|
| Primary | `#E4002B` |
| Charcoal | `#333333` |
| Success / Warning / Error | `#00875A` / `#FFAB00` / `#DE350B` |
| Border Radius | 6px (cards) · 4px (inputs) |
| Typography | system-ui, -apple-system, "Segoe UI", sans-serif |

## Mock Data

The prototype includes a comprehensive mock data layer for demonstration:

- **10 data sources** across RDBMS, warehouses, object storage, NoSQL, and streaming
- **50 data assets** with realistic names, trust scores, and trend data
- **17 quality rules** spanning built-in, custom, and AI-suggested types
- **90-day time series** with seasonal patterns for anomaly visualization
- **22-node lineage DAG** with 23 edges forming a realistic data flow
- **14 classification results** with PII types and regulatory mappings
- **60 audit log entries** for compliance demonstration

## Team

| Name | Role |
|------|------|
| **Kushal Krishna Chunduru** | Developer |
| **Aricia Dubey** | Developer |
| **Dhanshri Deshpande** | Developer |

> TY IT-B, VIT Pune — Industry Project with Fujitsu

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
