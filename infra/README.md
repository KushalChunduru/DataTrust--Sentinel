# DataTrust Sentinel — Infrastructure

Local development environment using Docker Compose with profiles.

## Quick Start

```bash
# From repo root:
cp infra/.env.example infra/.env   # customise if needed
make up                             # core + sources
make up-full                        # all profiles
```

## Profiles

| Profile         | Flag                        | Services                                      |
|-----------------|-----------------------------|-----------------------------------------------|
| **Core**        | _(default, always started)_ | metadata-postgres, redis, api, worker, beat, mlflow, minio, minio-init, mailhog, frontend |
| **Sources**     | `--profile sources`         | postgres-src, mysql-src                        |
| **Observability** | `--profile observability` | otel-collector, prometheus, grafana            |
| **Auth**        | `--profile auth`            | keycloak                                       |

## Service Ports

| Service            | Port  | URL / Notes                              |
|--------------------|-------|------------------------------------------|
| metadata-postgres  | 5432  | Platform metadata DB                     |
| redis              | 6379  | Celery broker + cache                    |
| api                | 8000  | http://localhost:8000/health             |
| mlflow             | 5000  | http://localhost:5000                    |
| minio (API)        | 9000  | S3-compatible API                        |
| minio (console)    | 9001  | http://localhost:9001                    |
| mailhog (SMTP)     | 1025  | SMTP trap                                |
| mailhog (UI)       | 8025  | http://localhost:8025                    |
| frontend           | 3000  | http://localhost:3000 (stub)             |
| postgres-src       | 5433  | Source DB for profiling                  |
| mysql-src          | 3306  | Source DB for profiling                  |
| otel-collector     | 4317  | gRPC; 4318 HTTP                          |
| prometheus         | 9090  | http://localhost:9090                    |
| grafana            | 3001  | http://localhost:3001 (admin/admin_dev)  |
| keycloak           | 8080  | http://localhost:8080 (admin/admin_dev)  |

## Credentials (dev only)

| Service         | User          | Password        | Notes              |
|-----------------|---------------|-----------------|---------------------|
| metadata-postgres | datatrust   | datatrust_dev   | Platform DB         |
| postgres-src    | src_admin     | src_admin_dev   | Admin               |
| postgres-src    | src_readonly  | src_readonly_dev| Read-only connector |
| mysql-src       | src_admin     | src_admin_dev   | Admin               |
| mysql-src       | src_readonly  | src_readonly_dev| Read-only connector |
| minio           | minioadmin    | minioadmin      | Console + API       |
| grafana         | admin         | admin_dev       |                     |
| keycloak        | admin         | admin_dev       | Realm: datatrust    |

## MinIO Buckets

Created automatically by `minio-init`:
- `datatrust-sources` — uploaded source files
- `mlflow-artifacts` — MLflow experiment artifacts

## Keycloak Roles

Imported from `keycloak/datatrust-realm.json`:
- `admin` — full platform administrator
- `data_engineer` — manage pipelines, connectors, profiling
- `data_steward` — manage quality rules, review results
- `security_officer` — audit logs, access policies
- `analyst` — read-only dashboards and reports

## Resource Requirements

Minimum RAM by profile combination:

| Profiles           | Approx. RAM |
|--------------------|-------------|
| Core only          | ~3.5 GB     |
| Core + Sources     | ~4.5 GB     |
| Core + Observability | ~4.3 GB  |
| All profiles       | ~6.5 GB     |

Fits comfortably on a machine with 8 GB RAM.

## Directory Structure

```
infra/
├── docker-compose.yml          # All services with profiles
├── .env.example                # Environment variable template
├── README.md                   # This file
├── init-scripts/
│   ├── postgres-src-init.sql   # Read-only user for source PG
│   └── mysql-src-init.sql      # Read-only user for source MySQL
├── prometheus/
│   └── prometheus.yml          # Scrape config
├── grafana/
│   ├── provisioning/
│   │   ├── datasources/datasources.yml
│   │   └── dashboards/dashboards.yml
│   └── dashboards/
│       └── datatrust-overview.json
├── otel/
│   └── otel-collector-config.yml
└── keycloak/
    └── datatrust-realm.json    # Realm with 5 roles + test users
```
