"""Validate fault manifest entries against the manifest JSON schema."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pytest

try:
    import jsonschema
except ImportError:
    jsonschema = None  # type: ignore[assignment]


MANIFEST_SCHEMA: dict[str, Any] = {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "required": ["fault_id", "type", "description", "target_table", "severity", "detection_sql"],
    "properties": {
        "fault_id": {"type": "string", "pattern": "^F(0[1-9]|1[0-9]|20)$"},
        "type": {"type": "string", "enum": [
            "null_injection", "orphan_fk", "duplicate", "range_violation",
            "type_mismatch", "encoding_corruption", "date_anomaly",
            "precision_loss", "constraint_violation", "schema_drift",
        ]},
        "description": {"type": "string", "minLength": 10},
        "target_table": {"type": "string", "minLength": 1},
        "target_column": {"type": "string"},
        "severity": {"type": "string", "enum": ["critical", "high", "medium", "low"]},
        "detection_sql": {"type": "string", "minLength": 5},
        "injection_sql": {"type": "string"},
        "reset_sql": {"type": "string"},
        "affected_rows_estimate": {"type": "integer", "minimum": 0},
    },
    "additionalProperties": False,
}


SAMPLE_FAULTS: list[dict[str, Any]] = [
    {
        "fault_id": "F01",
        "type": "null_injection",
        "description": "Inject NULL values into required customer_id column in orders",
        "target_table": "orders",
        "target_column": "customer_id",
        "severity": "critical",
        "detection_sql": "SELECT count(*) FROM orders WHERE customer_id IS NULL",
        "injection_sql": "UPDATE orders SET customer_id = NULL WHERE id IN (SELECT id FROM orders ORDER BY RANDOM() LIMIT 50)",
        "reset_sql": "-- re-seed from clean backup",
        "affected_rows_estimate": 50,
    },
    {
        "fault_id": "F02",
        "type": "orphan_fk",
        "description": "Create order rows referencing non-existent customer IDs",
        "target_table": "orders",
        "target_column": "customer_id",
        "severity": "critical",
        "detection_sql": "SELECT count(*) FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE c.id IS NULL",
        "injection_sql": "UPDATE orders SET customer_id = 999999 WHERE id IN (SELECT id FROM orders ORDER BY RANDOM() LIMIT 30)",
        "reset_sql": "-- re-seed from clean backup",
        "affected_rows_estimate": 30,
    },
    {
        "fault_id": "F03",
        "type": "duplicate",
        "description": "Insert duplicate rows into the transactions table",
        "target_table": "transactions",
        "severity": "high",
        "detection_sql": "SELECT txn_hash, count(*) FROM transactions GROUP BY txn_hash HAVING count(*) > 1",
        "affected_rows_estimate": 20,
    },
    {
        "fault_id": "F04",
        "type": "range_violation",
        "description": "Set transaction amounts to negative or impossibly large values",
        "target_table": "transactions",
        "target_column": "amount",
        "severity": "high",
        "detection_sql": "SELECT count(*) FROM transactions WHERE amount < 0 OR amount > 1e12",
        "affected_rows_estimate": 40,
    },
    {
        "fault_id": "F05",
        "type": "type_mismatch",
        "description": "Insert string values into numeric quantity column via raw SQL",
        "target_table": "order_items",
        "target_column": "quantity",
        "severity": "medium",
        "detection_sql": "SELECT count(*) FROM order_items WHERE quantity::text !~ '^[0-9]+$'",
        "affected_rows_estimate": 25,
    },
    {
        "fault_id": "F06",
        "type": "encoding_corruption",
        "description": "Inject mojibake / invalid UTF-8 sequences into customer names",
        "target_table": "customers",
        "target_column": "name",
        "severity": "medium",
        "detection_sql": "SELECT count(*) FROM customers WHERE name ~ '[\\x80-\\xff]'",
        "affected_rows_estimate": 15,
    },
    {
        "fault_id": "F07",
        "type": "date_anomaly",
        "description": "Set order dates to future or impossibly old dates",
        "target_table": "orders",
        "target_column": "order_date",
        "severity": "medium",
        "detection_sql": "SELECT count(*) FROM orders WHERE order_date > CURRENT_DATE OR order_date < '1900-01-01'",
        "affected_rows_estimate": 35,
    },
    {
        "fault_id": "F08",
        "type": "precision_loss",
        "description": "Truncate decimal precision in financial amount columns",
        "target_table": "transactions",
        "target_column": "amount",
        "severity": "high",
        "detection_sql": "SELECT count(*) FROM transactions WHERE amount != ROUND(amount, 2)",
        "affected_rows_estimate": 60,
    },
    {
        "fault_id": "F09",
        "type": "constraint_violation",
        "description": "Insert records violating check constraints on status column",
        "target_table": "orders",
        "target_column": "status",
        "severity": "high",
        "detection_sql": "SELECT count(*) FROM orders WHERE status NOT IN ('pending','processing','shipped','delivered','cancelled')",
        "affected_rows_estimate": 20,
    },
    {
        "fault_id": "F10",
        "type": "schema_drift",
        "description": "Add an unexpected column to simulate schema drift",
        "target_table": "customers",
        "severity": "low",
        "detection_sql": "SELECT count(*) FROM information_schema.columns WHERE table_name='customers' AND column_name='_drift_col'",
        "affected_rows_estimate": 0,
    },
]


@pytest.mark.skipif(jsonschema is None, reason="jsonschema not installed")
class TestFaultManifestSchema:
    def test_all_faults_validate(self) -> None:
        for fault in SAMPLE_FAULTS:
            jsonschema.validate(instance=fault, schema=MANIFEST_SCHEMA)

    @pytest.mark.parametrize("fault", SAMPLE_FAULTS, ids=[f["fault_id"] for f in SAMPLE_FAULTS])
    def test_individual_fault(self, fault: dict[str, Any]) -> None:
        jsonschema.validate(instance=fault, schema=MANIFEST_SCHEMA)

    def test_invalid_fault_id_rejected(self) -> None:
        bad = {**SAMPLE_FAULTS[0], "fault_id": "X99"}
        with pytest.raises(jsonschema.ValidationError):
            jsonschema.validate(instance=bad, schema=MANIFEST_SCHEMA)

    def test_missing_required_field_rejected(self) -> None:
        bad = {k: v for k, v in SAMPLE_FAULTS[0].items() if k != "severity"}
        with pytest.raises(jsonschema.ValidationError):
            jsonschema.validate(instance=bad, schema=MANIFEST_SCHEMA)

    def test_invalid_severity_rejected(self) -> None:
        bad = {**SAMPLE_FAULTS[0], "severity": "ultra"}
        with pytest.raises(jsonschema.ValidationError):
            jsonschema.validate(instance=bad, schema=MANIFEST_SCHEMA)

    def test_manifest_schema_is_valid_json_schema(self) -> None:
        jsonschema.Draft202012Validator.check_schema(MANIFEST_SCHEMA)

    def test_complete_fault_set_covers_f1_through_f10(self) -> None:
        ids = {f["fault_id"] for f in SAMPLE_FAULTS}
        expected = {f"F{i:02d}" for i in range(1, 11)}
        assert ids == expected

    def test_all_fault_types_unique(self) -> None:
        types = [f["type"] for f in SAMPLE_FAULTS]
        assert len(types) == len(set(types))

    def test_schema_roundtrip_via_json(self) -> None:
        serialized = json.dumps(SAMPLE_FAULTS)
        deserialized = json.loads(serialized)
        for fault in deserialized:
            jsonschema.validate(instance=fault, schema=MANIFEST_SCHEMA)
