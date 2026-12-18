"""Integration tests: fault injection, detection, and reset.

For each fault F1–F10, injects the fault into seeded data, verifies
it is detectable via SQL assertion, then resets and confirms clean state.
"""

from __future__ import annotations

from typing import Any

import pytest

try:
    import sqlalchemy as sa
    from sqlalchemy import text
except ImportError:
    sa = None  # type: ignore[assignment]

from tests.integration.test_datagen_load import SCHEMA_SQL, _seed_data

pytestmark = pytest.mark.skipif(sa is None, reason="sqlalchemy not installed")


FAULT_DEFINITIONS: list[dict[str, Any]] = [
    {
        "fault_id": "F01",
        "name": "null_injection",
        "inject": "UPDATE orders SET customer_id = NULL WHERE id IN (SELECT id FROM orders LIMIT 5)",
        "detect": "SELECT count(*) FROM orders WHERE customer_id IS NULL",
        "reset_pre": "DELETE FROM orders WHERE customer_id IS NULL",
    },
    {
        "fault_id": "F02",
        "name": "orphan_fk",
        "inject": "INSERT INTO orders (customer_id, order_date, status, total_amount) VALUES (999999, CURRENT_DATE, 'pending', 0)",
        "detect": "SELECT count(*) FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE c.id IS NULL",
        "reset_pre": "DELETE FROM orders WHERE customer_id NOT IN (SELECT id FROM customers)",
    },
    {
        "fault_id": "F03",
        "name": "duplicate_txn",
        "inject": "INSERT INTO transactions (order_id, amount, card_number, txn_hash) SELECT order_id, amount, card_number, txn_hash FROM transactions LIMIT 3",
        "detect": "SELECT count(*) FROM (SELECT txn_hash FROM transactions GROUP BY txn_hash HAVING count(*) > 1) t",
        "reset_pre": "DELETE FROM transactions WHERE id NOT IN (SELECT MIN(id) FROM transactions GROUP BY txn_hash)",
    },
    {
        "fault_id": "F04",
        "name": "range_violation",
        "inject": "UPDATE transactions SET amount = -999.99 WHERE id IN (SELECT id FROM transactions LIMIT 5)",
        "detect": "SELECT count(*) FROM transactions WHERE amount < 0",
        "reset_pre": "UPDATE transactions SET amount = ABS(amount) WHERE amount < 0",
    },
    {
        "fault_id": "F05",
        "name": "bad_quantity",
        "inject": "UPDATE order_items SET quantity = -1 WHERE id IN (SELECT id FROM order_items LIMIT 3)",
        "detect": "SELECT count(*) FROM order_items WHERE quantity < 0",
        "reset_pre": "UPDATE order_items SET quantity = ABS(quantity) WHERE quantity < 0",
    },
    {
        "fault_id": "F06",
        "name": "encoding_corruption",
        "inject": "UPDATE customers SET name = name || E'\\xC0\\xC1' WHERE id IN (SELECT id FROM customers LIMIT 3)",
        "detect": "SELECT count(*) FROM customers WHERE name LIKE '%' || E'\\xC0' || '%'",
        "reset_pre": "UPDATE customers SET name = regexp_replace(name, E'[\\xC0\\xC1]', '', 'g') WHERE name LIKE '%' || E'\\xC0' || '%'",
    },
    {
        "fault_id": "F07",
        "name": "date_anomaly",
        "inject": "UPDATE orders SET order_date = '2099-12-31' WHERE id IN (SELECT id FROM orders LIMIT 5)",
        "detect": "SELECT count(*) FROM orders WHERE order_date > CURRENT_DATE",
        "reset_pre": "UPDATE orders SET order_date = CURRENT_DATE WHERE order_date > CURRENT_DATE",
    },
    {
        "fault_id": "F08",
        "name": "precision_loss",
        "inject": "UPDATE transactions SET amount = 123.456789 WHERE id IN (SELECT id FROM transactions LIMIT 5)",
        "detect": "SELECT count(*) FROM transactions WHERE amount != ROUND(amount, 2)",
        "reset_pre": "UPDATE transactions SET amount = ROUND(amount, 2)",
    },
    {
        "fault_id": "F09",
        "name": "bad_status",
        "inject": "UPDATE orders SET status = 'INVALID_STATUS' WHERE id IN (SELECT id FROM orders LIMIT 5)",
        "detect": "SELECT count(*) FROM orders WHERE status NOT IN ('pending','processing','shipped','delivered','cancelled')",
        "reset_pre": "UPDATE orders SET status = 'pending' WHERE status NOT IN ('pending','processing','shipped','delivered','cancelled')",
    },
    {
        "fault_id": "F10",
        "name": "schema_drift",
        "inject": "ALTER TABLE customers ADD COLUMN IF NOT EXISTS _drift_col TEXT DEFAULT 'drift'",
        "detect": "SELECT count(*) FROM information_schema.columns WHERE table_name='customers' AND column_name='_drift_col'",
        "reset_pre": "ALTER TABLE customers DROP COLUMN IF EXISTS _drift_col",
    },
]


@pytest.fixture(scope="module")
def engine(pg_url: str) -> Any:
    eng = sa.create_engine(pg_url)
    with eng.begin() as conn:
        # Drop and recreate to get a fresh state for fault tests
        conn.execute(text("DROP TABLE IF EXISTS order_items CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS transactions CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS orders CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS customers CASCADE"))
    _seed_data(eng, scale=200)
    return eng


class TestFaultInjection:
    @pytest.mark.parametrize(
        "fault",
        FAULT_DEFINITIONS,
        ids=[f["fault_id"] for f in FAULT_DEFINITIONS],
    )
    def test_inject_detect_reset(self, engine: Any, fault: dict[str, Any]) -> None:
        with engine.begin() as conn:
            # 1) Inject the fault
            conn.execute(text(fault["inject"]))

        with engine.connect() as conn:
            # 2) Detect: the detection query should return > 0
            count = conn.execute(text(fault["detect"])).scalar()
            assert count is not None and count > 0, (
                f"{fault['fault_id']} ({fault['name']}): detection query returned {count}, expected > 0"
            )

        with engine.begin() as conn:
            # 3) Reset
            conn.execute(text(fault["reset_pre"]))

        with engine.connect() as conn:
            # 4) Verify clean: detection query should return 0
            count = conn.execute(text(fault["detect"])).scalar()
            assert count == 0, (
                f"{fault['fault_id']} ({fault['name']}): after reset, detection returned {count}"
            )
