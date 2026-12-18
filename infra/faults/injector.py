"""Fault injector: injects labeled anomalies into test data sources."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import jsonschema

MANIFEST_DIR = Path(__file__).parent / "manifests"
SCHEMA_PATH = Path(__file__).parent / "manifest.schema.json"


def _load_schema() -> dict:
    return json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))


def _save_manifest(entry: dict[str, Any]) -> Path:
    schema = _load_schema()
    jsonschema.validate(entry, schema)
    MANIFEST_DIR.mkdir(parents=True, exist_ok=True)
    path = MANIFEST_DIR / f"{entry['fault_id']}_{entry['run_id']}.json"
    path.write_text(json.dumps(entry, indent=2, default=str), encoding="utf-8")
    return path


def _already_injected(fault_id: str, target: str, asset: str) -> bool:
    if not MANIFEST_DIR.exists():
        return False
    for f in MANIFEST_DIR.glob(f"{fault_id}_*.json"):
        data = json.loads(f.read_text(encoding="utf-8"))
        if data["target"] == target and data["asset"] == asset:
            return True
    return False


def _get_connection(target: str, connection_string: str | None = None):
    import psycopg
    if connection_string:
        return psycopg.connect(connection_string)
    defaults = {
        "postgres-src": "postgresql://src_admin:src_admin_dev@localhost:5433/enterprise_data",
    }
    return psycopg.connect(defaults.get(target, ""))


def inject_f1_null_spike(
    target: str, asset: str, connection_string: str | None = None,
    column: str = "customer_id", null_pct: float = 0.35,
    effective_from: str = "2027-01-15",
) -> dict:
    """F1: Null spike in a key column."""
    if _already_injected("F1", target, asset):
        print(f"F1 already injected on {target}/{asset}, skipping")
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"UPDATE {asset} SET {column} = NULL "
                f"WHERE random() < %s AND order_date = %s",
                (null_pct, effective_from),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F1",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "null_spike",
        "parameters": {"null_pct": null_pct, "affected_rows": affected},
        "expected_pillar": "distribution",
        "expected_signal": f"null_pct jumps from 0% to ~{int(null_pct*100)}% in {column}",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f2_volume_drop(
    target: str, asset: str, connection_string: str | None = None,
    drop_pct: float = 0.60, effective_from: str = "2027-01-15",
) -> dict:
    """F2: Volume drop ~60% for a day's partition."""
    if _already_injected("F2", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"DELETE FROM {asset} WHERE order_date = %s AND random() < %s",
                (effective_from, drop_pct),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F2",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "volume_drop",
        "parameters": {"drop_pct": drop_pct, "deleted_rows": affected},
        "expected_pillar": "volume",
        "expected_signal": f"row_count drops ~{int(drop_pct*100)}% for partition {effective_from}",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f3_duplicate_burst(
    target: str, asset: str, connection_string: str | None = None,
    dup_pct: float = 0.08, effective_from: str = "2027-01-15",
) -> dict:
    """F3: Duplicate burst — 5-10% duplicated rows."""
    if _already_injected("F3", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"INSERT INTO {asset} (customer_id, product_id, quantity, total_amount, status, order_date, created_at) "
                f"SELECT customer_id, product_id, quantity, total_amount, status, order_date, created_at "
                f"FROM {asset} WHERE order_date = %s AND random() < %s",
                (effective_from, dup_pct),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F3",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "duplicate_burst",
        "parameters": {"dup_pct": dup_pct, "duplicated_rows": affected},
        "expected_pillar": "distribution",
        "expected_signal": f"duplicate_values increases by ~{int(dup_pct*100)}%",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f4_freshness_breach(
    target: str, asset: str, connection_string: str | None = None,
    effective_from: str = "2027-01-15",
) -> dict:
    """F4: Late/missing partition — freshness breach."""
    if _already_injected("F4", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"DELETE FROM {asset} WHERE order_date = %s",
                (effective_from,),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F4",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "freshness_breach",
        "parameters": {"deleted_partition_rows": affected},
        "expected_pillar": "freshness",
        "expected_signal": f"Missing partition for {effective_from} — freshness_lag exceeds threshold",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f5a_drop_column(
    target: str, asset: str, connection_string: str | None = None,
    column: str = "status",
) -> dict:
    """F5a: Schema change — dropped column."""
    if _already_injected("F5a", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(f"ALTER TABLE {asset} DROP COLUMN IF EXISTS {column}")
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F5a",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "type": "schema_drop_column",
        "parameters": {"dropped_column": column},
        "expected_pillar": "schema",
        "expected_signal": f"Column '{column}' missing from schema snapshot",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f5b_rename_column(
    target: str, asset: str, connection_string: str | None = None,
    old_name: str = "total_amount", new_name: str = "amount_total",
) -> dict:
    """F5b: Schema change — renamed column."""
    if _already_injected("F5b", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(f"ALTER TABLE {asset} RENAME COLUMN {old_name} TO {new_name}")
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F5b",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [old_name, new_name],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "type": "schema_rename_column",
        "parameters": {"old_name": old_name, "new_name": new_name},
        "expected_pillar": "schema",
        "expected_signal": f"Column '{old_name}' gone, '{new_name}' appeared",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f5c_type_change(
    target: str, asset: str, connection_string: str | None = None,
    column: str = "quantity", new_type: str = "TEXT",
) -> dict:
    """F5c: Schema change — type change."""
    if _already_injected("F5c", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"ALTER TABLE {asset} ALTER COLUMN {column} TYPE {new_type} USING {column}::text"
            )
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F5c",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "type": "schema_type_change",
        "parameters": {"column": column, "new_type": new_type},
        "expected_pillar": "schema",
        "expected_signal": f"Column '{column}' type changed to {new_type}",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f6_distribution_drift(
    target: str, asset: str, connection_string: str | None = None,
    column: str = "total_amount", shift_pct: float = 0.25,
    days: int = 10, start_date: str = "2027-01-10",
) -> dict:
    """F6: Gradual distribution drift over N days."""
    if _already_injected("F6", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    total_affected = 0
    try:
        with conn.cursor() as cur:
            for day_offset in range(days):
                from datetime import timedelta
                d = datetime.strptime(start_date, "%Y-%m-%d").date() + timedelta(days=day_offset)
                daily_shift = 1.0 + (shift_pct * (day_offset + 1) / days)
                cur.execute(
                    f"UPDATE {asset} SET {column} = {column} * %s WHERE order_date = %s",
                    (daily_shift, str(d)),
                )
                total_affected += cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F6",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": start_date,
        "type": "distribution_drift",
        "parameters": {"shift_pct": shift_pct, "days": days, "affected_rows": total_affected},
        "expected_pillar": "distribution",
        "expected_signal": f"Mean of {column} shifts +{int(shift_pct*100)}% over {days} days",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f7_category_shift(
    target: str, asset: str, connection_string: str | None = None,
    column: str = "status", new_value: str = "disputed",
    effective_from: str = "2027-01-15", replace_pct: float = 0.5,
) -> dict:
    """F7: Sudden category shift — new/unseen category dominates."""
    if _already_injected("F7", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"UPDATE {asset} SET {column} = %s WHERE order_date = %s AND random() < %s",
                (new_value, effective_from, replace_pct),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F7",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "category_shift",
        "parameters": {"new_value": new_value, "replace_pct": replace_pct, "affected_rows": affected},
        "expected_pillar": "distribution",
        "expected_signal": f"New category '{new_value}' dominates {column} (~{int(replace_pct*100)}%)",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f8_referential_integrity(
    target: str, asset: str, connection_string: str | None = None,
    fk_column: str = "customer_id", orphan_count: int = 100,
    effective_from: str = "2027-01-15",
) -> dict:
    """F8: Referential-integrity break — orphan FK rows."""
    if _already_injected("F8", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            orphan_id = 999999999
            cur.execute(
                f"UPDATE {asset} SET {fk_column} = %s "
                f"WHERE order_date = %s ORDER BY id LIMIT %s",
                (orphan_id, effective_from, orphan_count),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F8",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [fk_column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "referential_integrity_break",
        "parameters": {"orphan_id": orphan_id, "orphan_count": affected},
        "expected_pillar": "distribution",
        "expected_signal": f"{affected} orphan rows in {fk_column} referencing nonexistent ID",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f9_pii_leak(
    target: str, asset: str, connection_string: str | None = None,
    source_table: str = "customers", pii_column: str = "aadhaar",
    target_column: str = "description", effective_from: str = "2027-01-15",
) -> dict:
    """F9: PII leaked into a Public-labeled table column."""
    if _already_injected("F9", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"UPDATE {asset} SET {target_column} = "
                f"(SELECT {pii_column} FROM {source_table} ORDER BY random() LIMIT 1) "
                f"WHERE txn_date = %s AND random() < 0.05",
                (effective_from,),
            )
            affected = cur.rowcount
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F9",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": [target_column],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "pii_leak",
        "parameters": {"source_table": source_table, "pii_column": pii_column, "affected_rows": affected},
        "expected_pillar": "distribution",
        "expected_signal": f"PII ({pii_column}) from {source_table} leaked into {asset}.{target_column}",
        "expected_root_cause_asset": None,
    }
    _save_manifest(entry)
    return entry


def inject_f10_upstream_propagation(
    target: str, asset: str, connection_string: str | None = None,
    upstream_asset: str = "transactions",
    effective_from: str = "2027-01-15",
) -> dict:
    """F10: Upstream failure propagating downstream."""
    if _already_injected("F10", target, asset):
        return {}

    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            # First corrupt upstream
            cur.execute(
                f"UPDATE {upstream_asset} SET amount = NULL WHERE txn_date = %s AND random() < 0.5",
                (effective_from,),
            )
            upstream_affected = cur.rowcount

            # Create downstream summary table if not exists
            cur.execute(
                "CREATE TABLE IF NOT EXISTS daily_summary ("
                "  id SERIAL PRIMARY KEY,"
                "  summary_date DATE NOT NULL,"
                "  total_amount NUMERIC(15,2),"
                "  txn_count INTEGER,"
                "  created_at TIMESTAMPTZ DEFAULT now()"
                ")"
            )
            # Recompute from corrupted upstream
            cur.execute(
                "INSERT INTO daily_summary (summary_date, total_amount, txn_count) "
                f"SELECT txn_date, SUM(amount), COUNT(*) FROM {upstream_asset} "
                f"WHERE txn_date = %s GROUP BY txn_date",
                (effective_from,),
            )
        conn.commit()
    finally:
        conn.close()

    entry = {
        "fault_id": "F10",
        "run_id": str(uuid.uuid4()),
        "target": target,
        "asset": asset,
        "columns": ["total_amount"],
        "injected_at": datetime.now(timezone.utc).isoformat(),
        "effective_from": effective_from,
        "type": "upstream_propagation",
        "parameters": {"upstream_asset": upstream_asset, "upstream_nulled": upstream_affected},
        "expected_pillar": "lineage",
        "expected_signal": f"Corrupted {upstream_asset} propagates incorrect totals to {asset}",
        "expected_root_cause_asset": upstream_asset,
    }
    _save_manifest(entry)
    return entry


FAULT_MAP = {
    "F1": inject_f1_null_spike,
    "F2": inject_f2_volume_drop,
    "F3": inject_f3_duplicate_burst,
    "F4": inject_f4_freshness_breach,
    "F5a": inject_f5a_drop_column,
    "F5b": inject_f5b_rename_column,
    "F5c": inject_f5c_type_change,
    "F6": inject_f6_distribution_drift,
    "F7": inject_f7_category_shift,
    "F8": inject_f8_referential_integrity,
    "F9": inject_f9_pii_leak,
    "F10": inject_f10_upstream_propagation,
}


def inject(
    fault_id: str, target: str, asset: str,
    connection_string: str | None = None, **kwargs: Any,
) -> dict:
    fn = FAULT_MAP.get(fault_id)
    if fn is None:
        raise ValueError(f"Unknown fault: {fault_id}. Valid: {', '.join(FAULT_MAP)}")
    return fn(target=target, asset=asset, connection_string=connection_string, **kwargs)


def reset(target: str, connection_string: str | None = None) -> None:
    """Reset by dropping all enterprise tables and clearing manifests."""
    conn = _get_connection(target, connection_string)
    try:
        with conn.cursor() as cur:
            cur.execute("DROP SCHEMA IF EXISTS enterprise CASCADE")
            cur.execute("DROP TABLE IF EXISTS daily_summary CASCADE")
        conn.commit()
    finally:
        conn.close()

    if MANIFEST_DIR.exists():
        for f in MANIFEST_DIR.glob("*.json"):
            f.unlink()
    print(f"Reset complete: dropped tables and cleared manifests for {target}")


def generate_history(
    target: str, days: int = 30,
    connection_string: str | None = None, seed: int = 42, scale: str = "100k",
) -> None:
    """Generate N days of clean history for time-series mode."""
    import sys
    sys.path.insert(0, str(Path(__file__).parent.parent))
    from datagen.generator import DataGenerator
    from datagen.loaders import load_data
    from datagen.schema import get_tables

    gen = DataGenerator(seed=seed, scale_key=scale)
    table_defs = {t.name: t for t in get_tables()}

    if not connection_string:
        connection_string = "postgresql://src_admin:src_admin_dev@localhost:5433/enterprise_data"

    for table_name in gen.generation_order():
        tdef = table_defs[table_name]
        chunks = gen.get_generator(table_name)
        count, elapsed = load_data(
            table_name=table_name,
            chunks=chunks,
            target="postgres",
            connection_string=connection_string,
            partition_col=tdef.partition_by,
        )
        print(f"  {table_name}: {count:,} rows in {elapsed:.1f}s")

    print(f"History baseline generated: {days} days of clean data")
