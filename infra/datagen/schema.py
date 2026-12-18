"""Table schema definitions and scale ratios for synthetic data generation."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum


class SensitivityLabel(str, Enum):
    PUBLIC = "Public"
    INTERNAL = "Internal"
    CONFIDENTIAL = "Confidential"
    RESTRICTED = "Restricted"


@dataclass
class ColumnDef:
    name: str
    sql_type: str
    sensitivity: SensitivityLabel = SensitivityLabel.PUBLIC
    is_pk: bool = False
    fk_ref: str | None = None  # "table.column"
    nullable: bool = False
    is_pii: bool = False
    json_type: bool = False


@dataclass
class TableDef:
    name: str
    columns: list[ColumnDef]
    partition_by: str | None = None
    scale_ratio: float = 1.0  # relative to base scale


SCALE_MAP: dict[str, int] = {
    "100k": 100_000,
    "1m": 1_000_000,
    "10m": 10_000_000,
    "50m": 50_000_000,
}


def get_tables() -> list[TableDef]:
    return [
        TableDef(
            name="branches",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("name", "VARCHAR(255)"),
                ColumnDef("ifsc_code", "VARCHAR(11)", sensitivity=SensitivityLabel.INTERNAL),
                ColumnDef("city", "VARCHAR(100)"),
                ColumnDef("state", "VARCHAR(100)"),
                ColumnDef("manager_id", "INTEGER", nullable=True),
                ColumnDef("created_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=0.0001,  # ~10-5000 branches
        ),
        TableDef(
            name="customers",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("name", "VARCHAR(255)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("email", "VARCHAR(320)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("phone", "VARCHAR(15)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("aadhaar", "VARCHAR(12)", sensitivity=SensitivityLabel.RESTRICTED, is_pii=True),
                ColumnDef("pan", "VARCHAR(10)", sensitivity=SensitivityLabel.RESTRICTED, is_pii=True),
                ColumnDef("dob", "DATE", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("address", "TEXT", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("city", "VARCHAR(100)"),
                ColumnDef("state", "VARCHAR(100)"),
                ColumnDef("pin_code", "VARCHAR(6)", sensitivity=SensitivityLabel.INTERNAL),
                ColumnDef("created_at", "TIMESTAMPTZ"),
                ColumnDef("updated_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=0.01,  # 1% of orders
        ),
        TableDef(
            name="accounts",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("customer_id", "INTEGER", fk_ref="customers.id"),
                ColumnDef("account_number", "VARCHAR(20)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("account_type", "VARCHAR(20)"),
                ColumnDef("balance", "NUMERIC(15,2)"),
                ColumnDef("ifsc", "VARCHAR(11)", sensitivity=SensitivityLabel.INTERNAL),
                ColumnDef("upi_id", "VARCHAR(50)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("status", "VARCHAR(20)"),
                ColumnDef("created_at", "TIMESTAMPTZ"),
                ColumnDef("updated_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=0.02,  # ~2 accounts per customer
        ),
        TableDef(
            name="products",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("name", "VARCHAR(255)"),
                ColumnDef("category", "VARCHAR(100)"),
                ColumnDef("price", "NUMERIC(10,2)"),
                ColumnDef("gstin", "VARCHAR(15)", sensitivity=SensitivityLabel.INTERNAL),
                ColumnDef("sku", "VARCHAR(50)"),
                ColumnDef("is_active", "BOOLEAN"),
                ColumnDef("created_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=0.001,
        ),
        TableDef(
            name="suppliers",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("name", "VARCHAR(255)"),
                ColumnDef("contact_email", "VARCHAR(320)", sensitivity=SensitivityLabel.INTERNAL, is_pii=True),
                ColumnDef("gstin", "VARCHAR(15)", sensitivity=SensitivityLabel.INTERNAL),
                ColumnDef("city", "VARCHAR(100)"),
                ColumnDef("state", "VARCHAR(100)"),
                ColumnDef("created_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=0.0005,
        ),
        TableDef(
            name="employees",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("name", "VARCHAR(255)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("email", "VARCHAR(320)", sensitivity=SensitivityLabel.CONFIDENTIAL, is_pii=True),
                ColumnDef("branch_id", "INTEGER", fk_ref="branches.id"),
                ColumnDef("role", "VARCHAR(100)"),
                ColumnDef("salary", "NUMERIC(10,2)", sensitivity=SensitivityLabel.RESTRICTED),
                ColumnDef("hire_date", "DATE"),
            ],
            scale_ratio=0.0005,
        ),
        TableDef(
            name="orders",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("customer_id", "INTEGER", fk_ref="customers.id"),
                ColumnDef("product_id", "INTEGER", fk_ref="products.id"),
                ColumnDef("quantity", "INTEGER"),
                ColumnDef("total_amount", "NUMERIC(12,2)"),
                ColumnDef("status", "VARCHAR(20)"),
                ColumnDef("order_date", "DATE"),
                ColumnDef("created_at", "TIMESTAMPTZ"),
            ],
            partition_by="order_date",
            scale_ratio=1.0,
        ),
        TableDef(
            name="order_items",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("order_id", "INTEGER", fk_ref="orders.id"),
                ColumnDef("product_id", "INTEGER", fk_ref="products.id"),
                ColumnDef("quantity", "INTEGER"),
                ColumnDef("unit_price", "NUMERIC(10,2)"),
                ColumnDef("line_total", "NUMERIC(12,2)"),
            ],
            scale_ratio=2.5,  # ~2.5 items per order
        ),
        TableDef(
            name="payments",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("order_id", "INTEGER", fk_ref="orders.id"),
                ColumnDef("account_id", "INTEGER", fk_ref="accounts.id", nullable=True),
                ColumnDef("amount", "NUMERIC(12,2)"),
                ColumnDef("payment_method", "VARCHAR(30)"),
                ColumnDef("card_number", "VARCHAR(19)", sensitivity=SensitivityLabel.RESTRICTED, is_pii=True),
                ColumnDef("status", "VARCHAR(20)"),
                ColumnDef("paid_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=1.0,
        ),
        TableDef(
            name="transactions",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("account_id", "INTEGER", fk_ref="accounts.id"),
                ColumnDef("amount", "NUMERIC(12,2)"),
                ColumnDef("txn_type", "VARCHAR(20)"),
                ColumnDef("description", "VARCHAR(255)"),
                ColumnDef("balance_after", "NUMERIC(15,2)"),
                ColumnDef("txn_date", "DATE"),
                ColumnDef("created_at", "TIMESTAMPTZ"),
            ],
            partition_by="txn_date",
            scale_ratio=3.0,  # 3x orders
        ),
        TableDef(
            name="shipments",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("order_id", "INTEGER", fk_ref="orders.id"),
                ColumnDef("supplier_id", "INTEGER", fk_ref="suppliers.id"),
                ColumnDef("tracking_number", "VARCHAR(30)"),
                ColumnDef("status", "VARCHAR(20)"),
                ColumnDef("shipped_at", "TIMESTAMPTZ", nullable=True),
                ColumnDef("delivered_at", "TIMESTAMPTZ", nullable=True),
            ],
            scale_ratio=0.8,
        ),
        TableDef(
            name="audit_log",
            columns=[
                ColumnDef("id", "SERIAL", is_pk=True),
                ColumnDef("table_name", "VARCHAR(100)"),
                ColumnDef("record_id", "INTEGER"),
                ColumnDef("action", "VARCHAR(20)"),
                ColumnDef("old_values", "JSONB", json_type=True, nullable=True),
                ColumnDef("new_values", "JSONB", json_type=True, nullable=True),
                ColumnDef("user_id", "INTEGER", nullable=True),
                ColumnDef("created_at", "TIMESTAMPTZ"),
            ],
            scale_ratio=0.5,
        ),
    ]
