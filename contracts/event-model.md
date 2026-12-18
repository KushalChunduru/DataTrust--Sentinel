# DataTrust Sentinel — Event Model v1.0

> Frozen contract. All domain events use the envelope below.
> Celery + Redis for task execution. Dead-letter queue for exhausted retries.

---

## 1. Job State Machine

```
                ┌──────────────────────────────────────────────┐
                │                                              │
                ▼                                              │
           ┌─────────┐    worker picks up    ┌─────────┐      │
  POST ──▶ │ queued   │ ──────────────────▶  │ running  │      │
           └─────────┘                       └────┬─────┘      │
                                                  │            │
                          ┌───────────────────────┼────────────┤
                          │           │           │            │
                          ▼           ▼           ▼            │
                   ┌───────────┐ ┌────────┐ ┌───────────────┐ │
                   │ succeeded │ │ failed │ │budget_exceeded│ │
                   └───────────┘ └───┬────┘ └───────────────┘ │
                                     │                         │
                                     │  retry ≤ 3              │
                                     └─────────────────────────┘
                                                               
                          ┌───────────┐
           (any state) ──▶│ cancelled │  (via DELETE /jobs/{id} or timeout)
                          └───────────┘
```

### States

| State | Description |
|-------|-------------|
| `queued` | Job accepted and enqueued in Celery. Waiting for a worker. |
| `running` | Worker has picked up the job. Progress updates via SSE. |
| `succeeded` | Job completed successfully. Result payload available. |
| `failed` | Job failed after exhausting retries. Error message set. |
| `cancelled` | Job was cancelled by user request or system timeout. |
| `budget_exceeded` | Job terminated because a `QueryBudget` limit was hit. |

### Transitions

| From | To | Trigger |
|------|----|---------|
| `queued` | `running` | Worker dequeues the task |
| `queued` | `cancelled` | User cancels or system TTL expires |
| `running` | `succeeded` | Task completes without error |
| `running` | `failed` | Task raises an exception (after retries exhausted) |
| `running` | `budget_exceeded` | `BudgetExceededError` raised by connector |
| `running` | `cancelled` | User cancels via API |
| `failed` | `queued` | Automatic retry (if retries remaining) |

---

## 2. Retry Policy

| Parameter | Value |
|-----------|-------|
| Strategy | Exponential backoff |
| Base delay | 1 second |
| Backoff sequence | 1s → 2s → 4s → 8s → 16s |
| Max retries | 3 |
| Max backoff | 16 seconds |
| Jitter | ±25% uniform random |
| Dead-letter queue | `dtsentinel.dlq` — messages routed here after all retries exhausted |
| DLQ retention | 7 days |

```python
# Celery retry configuration
@app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=1,
    retry_backoff=True,
    retry_backoff_max=16,
    retry_jitter=True,
)
def run_job(self, job_id: str) -> None:
    ...
```

After exhaustion the job is marked `failed`, the error payload is written, and the original message is routed to the dead-letter queue for manual inspection or replay.

---

## 3. Event Envelope

Every domain event is wrapped in a standard envelope:

```json
{
  "event_id": "550e8400-e29b-41d4-a716-446655440000",
  "event_type": "scan.completed",
  "version": "1.0",
  "timestamp": "2026-12-18T10:30:00.000Z",
  "source_service": "scanner",
  "correlation_id": "job-abc-123",
  "payload": { ... }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `event_id` | UUID | Unique event identifier |
| `event_type` | string | Dot-separated event name |
| `version` | string | Schema version of this event type |
| `timestamp` | ISO-8601 | When the event occurred (UTC) |
| `source_service` | string | Emitting service (scanner, profiler, validator, detector, incident_mgr) |
| `correlation_id` | string | Job ID or request ID for tracing |
| `payload` | object | Event-type-specific data (see below) |

---

## 4. Domain Events

### 4.1 `scan.completed`

Emitted when a metadata scan finishes successfully.

```json
{
  "event_type": "scan.completed",
  "version": "1.0",
  "payload": {
    "scan_id": "uuid",
    "source_id": "uuid",
    "asset_ids": ["uuid", "uuid"],
    "assets_discovered": 42,
    "assets_updated": 5,
    "assets_removed": 1,
    "duration_s": 12.5,
    "row_counts": {
      "asset-uuid-1": 1000000,
      "asset-uuid-2": 50000
    }
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `scan_id` | UUID | The scan job ID |
| `source_id` | UUID | Source that was scanned |
| `asset_ids` | UUID[] | All assets found/updated |
| `assets_discovered` | int | New assets found |
| `assets_updated` | int | Existing assets with metadata changes |
| `assets_removed` | int | Assets no longer present in source |
| `duration_s` | float | Total scan duration in seconds |
| `row_counts` | object | Map of asset_id → row count |

### 4.2 `profile.completed`

Emitted when a profiling run finishes.

```json
{
  "event_type": "profile.completed",
  "version": "1.0",
  "payload": {
    "profile_id": "uuid",
    "asset_id": "uuid",
    "mode": "full",
    "columns_profiled": 15,
    "rows_scanned": 1000000,
    "duration_s": 45.2,
    "sketches_stored": 12
  }
}
```

### 4.3 `validation.failed`

Emitted when a validation run contains at least one failed rule.

```json
{
  "event_type": "validation.failed",
  "version": "1.0",
  "payload": {
    "validation_id": "uuid",
    "asset_id": "uuid",
    "total_rules": 10,
    "passed": 7,
    "failed": 3,
    "failures": [
      {
        "rule_id": "uuid",
        "rule_name": "orders_not_null_customer_id",
        "severity": "high",
        "observed_value": "1523",
        "expected_value": "0",
        "details": {
          "column": "customer_id",
          "check_type": "not_null"
        }
      }
    ]
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `validation_id` | UUID | The validation run ID |
| `asset_id` | UUID | Asset that was validated |
| `total_rules` | int | Total rules evaluated |
| `passed` | int | Rules that passed |
| `failed` | int | Rules that failed |
| `failures` | array | Detail of each failed rule |
| `failures[].rule_id` | UUID | Rule that failed |
| `failures[].rule_name` | string | Human-readable rule name |
| `failures[].severity` | enum | low / medium / high / critical |
| `failures[].observed_value` | string | What was found |
| `failures[].expected_value` | string | What was expected |
| `failures[].details` | object | Rule-type-specific context |

### 4.4 `anomaly.detected`

Emitted when the anomaly detection model flags a metric deviation.

```json
{
  "event_type": "anomaly.detected",
  "version": "1.0",
  "payload": {
    "anomaly_id": "uuid",
    "asset_id": "uuid",
    "column_id": "uuid or null",
    "metric_name": "row_count",
    "severity": "high",
    "expected": 100000.0,
    "actual": 15000.0,
    "deviation_sigma": -4.2,
    "model_version_id": "uuid",
    "detection_method": "isolation_forest",
    "window_start": "2026-12-17T00:00:00Z",
    "window_end": "2026-12-18T00:00:00Z"
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `anomaly_id` | UUID | The anomaly record ID |
| `asset_id` | UUID | Affected asset |
| `column_id` | UUID \| null | Affected column (null for table-level metrics) |
| `metric_name` | string | Metric from the metric catalog |
| `severity` | enum | low / medium / high / critical |
| `expected` | float | Model's expected value |
| `actual` | float | Observed value |
| `deviation_sigma` | float | Standard deviations from expected |
| `model_version_id` | UUID | ML model that detected it |
| `detection_method` | string | Algorithm name |
| `window_start` | ISO-8601 | Start of the evaluation window |
| `window_end` | ISO-8601 | End of the evaluation window |

### 4.5 `incident.opened`

Emitted when a new incident is created (manually or auto-grouped from anomalies).

```json
{
  "event_type": "incident.opened",
  "version": "1.0",
  "payload": {
    "incident_id": "uuid",
    "title": "Severe row count drop in orders table",
    "severity": "critical",
    "linked_anomaly_ids": ["uuid", "uuid"],
    "linked_asset_ids": ["uuid"],
    "created_by": "uuid or 'system'",
    "auto_grouped": true
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `incident_id` | UUID | The incident record ID |
| `title` | string | Incident title |
| `severity` | enum | low / medium / high / critical |
| `linked_anomaly_ids` | UUID[] | Anomalies grouped into this incident |
| `linked_asset_ids` | UUID[] | Affected assets |
| `created_by` | string | User UUID or "system" for auto-creation |
| `auto_grouped` | bool | Whether the system grouped anomalies automatically |

### 4.6 `incident.resolved`

Emitted when an incident is resolved.

```json
{
  "event_type": "incident.resolved",
  "version": "1.0",
  "payload": {
    "incident_id": "uuid",
    "resolved_by": "uuid",
    "resolution_notes": "Data pipeline backfill completed. Row counts restored.",
    "duration_s": 3600,
    "linked_anomaly_ids": ["uuid", "uuid"]
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `incident_id` | UUID | The incident record ID |
| `resolved_by` | UUID | User who resolved it |
| `resolution_notes` | string | Free-text resolution description |
| `duration_s` | float | Seconds from incident creation to resolution |
| `linked_anomaly_ids` | UUID[] | Anomalies that were resolved with this incident |

---

## 5. Event Consumers

Events are published to Redis Streams and consumed by these services:

| Event | Consumers |
|-------|-----------|
| `scan.completed` | Profiler (auto-trigger), Lineage Builder, Schema Drift Detector |
| `profile.completed` | Anomaly Detector, Metric Store Writer |
| `validation.failed` | Alert Dispatcher, Incident Manager (auto-group) |
| `anomaly.detected` | Alert Dispatcher, Incident Manager (auto-group), Feedback Loop |
| `incident.opened` | Alert Dispatcher, Audit Logger |
| `incident.resolved` | Alert Dispatcher, Audit Logger, ML Feedback Loop |

---

## 6. SSE Progress Events

Jobs expose real-time progress via `GET /jobs/{id}/events` (Server-Sent Events):

```
event: progress
data: {"percent": 25, "message": "Scanning schema public..."}

event: progress
data: {"percent": 75, "message": "Profiling 15 of 20 columns..."}

event: completed
data: {"status": "succeeded", "result": {...}}
```

```
event: error
data: {"message": "Connection refused", "detail": "Could not reach host db.example.com:5432"}
```

| SSE Event Type | Payload | Description |
|----------------|---------|-------------|
| `progress` | `{percent: int, message: string}` | Incremental progress update |
| `completed` | `{status: string, result: object}` | Job finished (any terminal state) |
| `error` | `{message: string, detail: string}` | Unrecoverable error |
