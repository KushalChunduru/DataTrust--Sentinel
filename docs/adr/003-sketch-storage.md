# 3. Sketch Storage Format

Date: 2026-12-18

## Status
Accepted

## Context
Profiling large tables repeatedly is expensive. We need compact per-column summaries that support approximate distinct counts, quantiles and frequent items, and that can be merged across partitions or runs without re-scanning data.

## Decision
We store serialized **Apache DataSketches 5.1.x** blobs in a `sketch_blob` table in PostgreSQL 17 with columns `asset_id`, `column_id`, `sketch_type`, `sketch_bytes` (BYTEA) and `created_at`. Sketch types include HLL (distinct counts), KLL (quantiles) and frequent items.

## Consequences
### Positive
- Sketches are compact (under 10 KB each) and mergeable.
- Approximate distinct counts, quantiles and frequent items are available without re-scanning data.
- Storing them in PostgreSQL avoids an extra storage system and keeps them transactional with metadata.

### Negative
- Results are approximate, with bounded error that must be surfaced to users.
- Blobs are opaque to SQL; inspection requires deserialization in Python.

### Risks
- The DataSketches serialization format may change between versions; the version is pinned to 5.1.x and `sketch_type` allows future versioning.
- Row growth over time may require retention or compaction of old sketches.
