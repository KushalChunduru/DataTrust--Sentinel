# 1. Job Queue: Celery vs Dramatiq

Date: 2026-12-18

## Status
Accepted

## Context
DataTrust Sentinel runs long-lived background work: profiling, rule execution, anomaly scoring, scheduled scans and connector syncs. We need a Python job queue with a Redis broker, periodic scheduling and operational visibility. The two realistic candidates are Celery and Dramatiq.

## Decision
We use **Celery 5.4.x** with Redis as the broker. Periodic scans are scheduled with Celery Beat, and workers are monitored with Flower.

## Consequences
### Positive
- Mature, widely deployed ecosystem with extensive documentation and community support.
- Celery Beat provides built-in periodic scheduling, so no separate scheduler is needed.
- Flower gives worker and task monitoring out of the box.
- Redis is already part of the Docker Compose stack.

### Negative
- Heavier configuration surface and more concepts (routing, serializers, result backends) than Dramatiq.
- Dramatiq's simpler API and saner defaults are given up.

### Risks
- Misconfigured acks, retries or visibility timeouts with Redis can cause duplicate or lost tasks. Tasks must be idempotent.
- Celery major upgrades may require migration effort; the version is pinned to 5.4.x.
