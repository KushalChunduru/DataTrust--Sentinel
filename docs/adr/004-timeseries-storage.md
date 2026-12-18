# 4. Time-Series Storage: Partitioned PostgreSQL vs TimescaleDB

Date: 2026-12-18

## Status
Accepted

## Context
Quality metrics are recorded per asset and column over time and are queried for trends, anomaly baselines and dashboards. Initial volume is under 10M rows per month. We need a storage approach that scales to that volume without adding operational dependencies.

## Decision
We use time-partitioned **PostgreSQL 17** with native declarative partitioning by month on the `metric_value` table for the MVP. We will migrate to TimescaleDB if query performance degrades once retention exceeds one year.

## Consequences
### Positive
- No extra dependency or extension install for the MVP.
- Native partitioning handles the expected scale and makes retention simple (drop old partitions).
- Same database, tooling and backup strategy as the rest of the metadata.

### Negative
- No continuous aggregates; rollups must be built manually or via scheduled jobs.
- Partition creation must be automated (for example in a Celery Beat task or migration).

### Risks
- Performance may degrade beyond one year of retention or higher ingest than planned; this triggers the TimescaleDB migration.
- A missing future partition could cause insert failures; monitoring and pre-creation are required.
