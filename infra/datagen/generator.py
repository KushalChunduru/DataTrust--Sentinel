"""Core data generation engine: chunked, deterministic, with temporal patterns."""

from __future__ import annotations

import datetime
import hashlib
import json
import math
import random
from pathlib import Path
from typing import Any, Iterator

from faker import Faker

from . import indian_pii
from .schema import SCALE_MAP, SensitivityLabel, TableDef, get_tables

CHUNK_SIZE = 50_000
CANARY_COUNT = 50

_PRODUCT_CATEGORIES = [
    "Electronics", "Clothing", "Groceries", "Books", "Home & Kitchen",
    "Sports", "Toys", "Beauty", "Automotive", "Health",
]

_PRODUCT_NAMES: dict[str, list[str]] = {
    "Electronics": ["Smartphone", "Laptop", "Tablet", "Headphones", "Smart Watch", "Power Bank", "Speaker"],
    "Clothing": ["Kurta", "Saree", "Jeans", "T-Shirt", "Jacket", "Dhoti", "Salwar Suit"],
    "Groceries": ["Basmati Rice", "Atta", "Dal", "Tea", "Ghee", "Spices", "Sugar"],
    "Books": ["Novel", "Textbook", "Reference Guide", "Journal", "Comic", "Biography"],
    "Home & Kitchen": ["Pressure Cooker", "Mixer Grinder", "Water Purifier", "Fan", "Iron"],
    "Sports": ["Cricket Bat", "Football", "Badminton Racket", "Yoga Mat", "Dumbbells"],
    "Toys": ["Board Game", "Building Blocks", "Puzzle", "Soft Toy", "RC Car"],
    "Beauty": ["Face Cream", "Shampoo", "Perfume", "Lipstick", "Sunscreen"],
    "Automotive": ["Car Cover", "Dash Cam", "Air Freshener", "Seat Cover", "Wiper Blade"],
    "Health": ["Vitamin Tablets", "Sanitizer", "Thermometer", "BP Monitor", "First Aid Kit"],
}

_ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "returned"]
_PAYMENT_METHODS = ["upi", "credit_card", "debit_card", "net_banking", "cod", "wallet"]
_TXN_TYPES = ["credit", "debit", "transfer", "refund", "interest", "fee"]
_SHIPMENT_STATUSES = ["pending", "picked_up", "in_transit", "out_for_delivery", "delivered", "returned"]
_ACCOUNT_TYPES = ["savings", "current", "salary", "fd", "nre"]
_EMPLOYEE_ROLES = ["Manager", "Analyst", "Engineer", "Clerk", "Officer", "VP", "Director", "Associate"]
_AUDIT_ACTIONS = ["INSERT", "UPDATE", "DELETE"]


class DataGenerator:
    def __init__(self, seed: int, scale_key: str):
        self.seed = seed
        self.base_scale = SCALE_MAP[scale_key]
        self.rng = random.Random(seed)
        self.fake = Faker("en_IN")
        Faker.seed(seed)
        self.tables = get_tables()
        self._table_counts: dict[str, int] = {}
        self._canaries: list[dict[str, str]] = []

        for t in self.tables:
            count = max(10, int(self.base_scale * t.scale_ratio))
            self._table_counts[t.name] = count

    def get_table_count(self, table_name: str) -> int:
        return self._table_counts[table_name]

    def _make_timestamp(self, base_date: datetime.date, rng: random.Random) -> str:
        hour = rng.randint(0, 23)
        minute = rng.randint(0, 59)
        second = rng.randint(0, 59)
        return f"{base_date}T{hour:02d}:{minute:02d}:{second:02d}+05:30"

    def _seasonal_date(self, rng: random.Random, days_span: int = 365) -> datetime.date:
        """Generate a date with daily/weekly seasonality and growth trend."""
        base = datetime.date(2026, 1, 1)
        day_offset = rng.randint(0, days_span - 1)
        # Weight toward recent dates (growth trend)
        day_offset = int(day_offset * (rng.random() ** 0.5))
        day_offset = min(day_offset, days_span - 1)
        d = base + datetime.timedelta(days=day_offset)
        # Weekday weighting: more orders on weekdays
        weekday = d.weekday()
        if weekday >= 5:  # weekend
            if rng.random() < 0.3:
                d += datetime.timedelta(days=(7 - weekday))
        return d

    def generate_branches(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["branches"]
        rng = random.Random(self.seed + 1)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            addr = indian_pii.generate_address(rng)
            row = {
                "id": i,
                "name": f"{addr['city']} Branch {rng.randint(1, 50)}",
                "ifsc_code": indian_pii.generate_ifsc(rng),
                "city": addr["city"],
                "state": addr["state"],
                "manager_id": None,
                "created_at": self._make_timestamp(datetime.date(2024, rng.randint(1, 12), rng.randint(1, 28)), rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_customers(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["customers"]
        rng = random.Random(self.seed + 2)
        fake = Faker("en_IN")
        Faker.seed(self.seed + 2)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            addr = indian_pii.generate_address(rng)
            name = fake.name()
            created = datetime.date(2024, 1, 1) + datetime.timedelta(days=rng.randint(0, 730))
            row = {
                "id": i,
                "name": name,
                "email": fake.email(),
                "phone": indian_pii.generate_mobile(rng),
                "aadhaar": indian_pii.generate_aadhaar(rng),
                "pan": indian_pii.generate_pan(rng),
                "dob": indian_pii.generate_dob(rng),
                "address": addr["address"],
                "city": addr["city"],
                "state": addr["state"],
                "pin_code": addr["pin_code"],
                "created_at": self._make_timestamp(created, rng),
                "updated_at": self._make_timestamp(created + datetime.timedelta(days=rng.randint(0, 60)), rng),
            }
            # First N are canaries
            if i <= CANARY_COUNT:
                self._canaries.append({
                    "table": "customers",
                    "id": str(i),
                    "aadhaar_sha256": hashlib.sha256(row["aadhaar"].encode()).hexdigest(),
                    "pan_sha256": hashlib.sha256(row["pan"].encode()).hexdigest(),
                    "email_sha256": hashlib.sha256(row["email"].encode()).hexdigest(),
                })
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_accounts(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["accounts"]
        num_customers = self._table_counts["customers"]
        rng = random.Random(self.seed + 3)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            cust_id = rng.randint(1, num_customers)
            created = datetime.date(2024, 1, 1) + datetime.timedelta(days=rng.randint(0, 730))
            row = {
                "id": i,
                "customer_id": cust_id,
                "account_number": "".join(str(rng.randint(0, 9)) for _ in range(14)),
                "account_type": rng.choice(_ACCOUNT_TYPES),
                "balance": round(rng.uniform(100, 5_000_000), 2),
                "ifsc": indian_pii.generate_ifsc(rng),
                "upi_id": indian_pii.generate_upi(rng),
                "status": rng.choice(["active", "inactive", "frozen"]),
                "created_at": self._make_timestamp(created, rng),
                "updated_at": self._make_timestamp(created + datetime.timedelta(days=rng.randint(0, 90)), rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_products(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["products"]
        rng = random.Random(self.seed + 4)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            category = rng.choice(_PRODUCT_CATEGORIES)
            names = _PRODUCT_NAMES.get(category, ["Item"])
            row = {
                "id": i,
                "name": f"{rng.choice(names)} {rng.choice(['Pro', 'Plus', 'Lite', 'Max', 'Mini', ''])}".strip(),
                "category": category,
                "price": round(rng.uniform(50, 100_000), 2),
                "gstin": indian_pii.generate_gstin(rng),
                "sku": f"SKU-{i:08d}",
                "is_active": rng.random() > 0.1,
                "created_at": self._make_timestamp(datetime.date(2024, rng.randint(1, 12), rng.randint(1, 28)), rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_suppliers(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["suppliers"]
        rng = random.Random(self.seed + 5)
        fake = Faker("en_IN")
        Faker.seed(self.seed + 5)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            addr = indian_pii.generate_address(rng)
            row = {
                "id": i,
                "name": fake.company(),
                "contact_email": fake.company_email(),
                "gstin": indian_pii.generate_gstin(rng),
                "city": addr["city"],
                "state": addr["state"],
                "created_at": self._make_timestamp(datetime.date(2024, rng.randint(1, 12), rng.randint(1, 28)), rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_employees(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["employees"]
        num_branches = self._table_counts["branches"]
        rng = random.Random(self.seed + 6)
        fake = Faker("en_IN")
        Faker.seed(self.seed + 6)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            row = {
                "id": i,
                "name": fake.name(),
                "email": fake.email(),
                "branch_id": rng.randint(1, max(1, num_branches)),
                "role": rng.choice(_EMPLOYEE_ROLES),
                "salary": round(rng.uniform(25_000, 500_000), 2),
                "hire_date": str(datetime.date(2020, 1, 1) + datetime.timedelta(days=rng.randint(0, 2000))),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_orders(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["orders"]
        num_customers = self._table_counts["customers"]
        num_products = self._table_counts["products"]
        rng = random.Random(self.seed + 7)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            order_date = self._seasonal_date(rng)
            product_id = rng.randint(1, max(1, num_products))
            qty = rng.randint(1, 10)
            price = round(rng.uniform(50, 100_000), 2)
            row = {
                "id": i,
                "customer_id": rng.randint(1, max(1, num_customers)),
                "product_id": product_id,
                "quantity": qty,
                "total_amount": round(price * qty, 2),
                "status": rng.choice(_ORDER_STATUSES),
                "order_date": str(order_date),
                "created_at": self._make_timestamp(order_date, rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_order_items(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["order_items"]
        num_orders = self._table_counts["orders"]
        num_products = self._table_counts["products"]
        rng = random.Random(self.seed + 8)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            qty = rng.randint(1, 5)
            unit_price = round(rng.uniform(50, 50_000), 2)
            row = {
                "id": i,
                "order_id": rng.randint(1, max(1, num_orders)),
                "product_id": rng.randint(1, max(1, num_products)),
                "quantity": qty,
                "unit_price": unit_price,
                "line_total": round(unit_price * qty, 2),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_payments(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["payments"]
        num_orders = self._table_counts["orders"]
        num_accounts = self._table_counts["accounts"]
        rng = random.Random(self.seed + 9)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            method = rng.choice(_PAYMENT_METHODS)
            paid_date = self._seasonal_date(rng)
            row = {
                "id": i,
                "order_id": rng.randint(1, max(1, num_orders)),
                "account_id": rng.randint(1, max(1, num_accounts)) if method != "cod" else None,
                "amount": round(rng.uniform(50, 500_000), 2),
                "payment_method": method,
                "card_number": indian_pii.generate_card_number(rng) if method in ("credit_card", "debit_card") else None,
                "status": rng.choice(["success", "failed", "pending", "refunded"]),
                "paid_at": self._make_timestamp(paid_date, rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_transactions(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["transactions"]
        num_accounts = self._table_counts["accounts"]
        rng = random.Random(self.seed + 10)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            txn_date = self._seasonal_date(rng)
            txn_type = rng.choice(_TXN_TYPES)
            amount = round(rng.uniform(10, 200_000), 2)
            row = {
                "id": i,
                "account_id": rng.randint(1, max(1, num_accounts)),
                "amount": amount,
                "txn_type": txn_type,
                "description": f"{txn_type.capitalize()} - {rng.choice(['ATM', 'UPI', 'NEFT', 'IMPS', 'POS', 'Online'])}",
                "balance_after": round(rng.uniform(100, 5_000_000), 2),
                "txn_date": str(txn_date),
                "created_at": self._make_timestamp(txn_date, rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_shipments(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["shipments"]
        num_orders = self._table_counts["orders"]
        num_suppliers = self._table_counts["suppliers"]
        rng = random.Random(self.seed + 11)
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            shipped = self._seasonal_date(rng)
            status = rng.choice(_SHIPMENT_STATUSES)
            delivered = shipped + datetime.timedelta(days=rng.randint(1, 10)) if status == "delivered" else None
            row = {
                "id": i,
                "order_id": rng.randint(1, max(1, num_orders)),
                "supplier_id": rng.randint(1, max(1, num_suppliers)),
                "tracking_number": f"TRK{rng.randint(100000000, 999999999)}",
                "status": status,
                "shipped_at": self._make_timestamp(shipped, rng) if status != "pending" else None,
                "delivered_at": self._make_timestamp(delivered, rng) if delivered else None,
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def generate_audit_log(self) -> Iterator[list[dict[str, Any]]]:
        count = self._table_counts["audit_log"]
        rng = random.Random(self.seed + 12)
        table_names = [t.name for t in self.tables if t.name != "audit_log"]
        chunk: list[dict[str, Any]] = []
        for i in range(1, count + 1):
            tbl = rng.choice(table_names)
            action = rng.choice(_AUDIT_ACTIONS)
            log_date = self._seasonal_date(rng)
            row = {
                "id": i,
                "table_name": tbl,
                "record_id": rng.randint(1, 100_000),
                "action": action,
                "old_values": json.dumps({"status": "old"}) if action in ("UPDATE", "DELETE") else None,
                "new_values": json.dumps({"status": "new"}) if action in ("INSERT", "UPDATE") else None,
                "user_id": rng.randint(1, 1000) if rng.random() > 0.1 else None,
                "created_at": self._make_timestamp(log_date, rng),
            }
            chunk.append(row)
            if len(chunk) >= CHUNK_SIZE:
                yield chunk
                chunk = []
        if chunk:
            yield chunk

    def get_generator(self, table_name: str) -> Iterator[list[dict[str, Any]]]:
        generators = {
            "branches": self.generate_branches,
            "customers": self.generate_customers,
            "accounts": self.generate_accounts,
            "products": self.generate_products,
            "suppliers": self.generate_suppliers,
            "employees": self.generate_employees,
            "orders": self.generate_orders,
            "order_items": self.generate_order_items,
            "payments": self.generate_payments,
            "transactions": self.generate_transactions,
            "shipments": self.generate_shipments,
            "audit_log": self.generate_audit_log,
        }
        return generators[table_name]()

    def write_canaries(self, output_dir: Path) -> None:
        """Write PII canary SHA-256 hashes to file. NEVER writes plaintext."""
        canary_path = output_dir / "canaries.sha256"
        lines = ["# PII Canary Hashes — DO NOT store plaintext canary values"]
        for c in self._canaries:
            lines.append(f"table={c['table']} id={c['id']} aadhaar_sha256={c['aadhaar_sha256']} pan_sha256={c['pan_sha256']} email_sha256={c['email_sha256']}")
        canary_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    def generation_order(self) -> list[str]:
        """Tables in FK-safe insertion order."""
        return [
            "branches", "customers", "accounts", "products", "suppliers",
            "employees", "orders", "order_items", "payments", "transactions",
            "shipments", "audit_log",
        ]
