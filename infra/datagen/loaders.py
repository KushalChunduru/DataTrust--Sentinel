"""Data loaders: Postgres (COPY), MySQL (LOAD DATA), Parquet, CSV, JSON."""

from __future__ import annotations

import csv
import io
import json
import os
import time
from pathlib import Path
from typing import Any, Iterator


def _col_names(rows: list[dict[str, Any]]) -> list[str]:
    return list(rows[0].keys())


# ---------------------------------------------------------------------------
# CSV / JSON file writers
# ---------------------------------------------------------------------------
def write_csv(table_name: str, chunks: Iterator[list[dict[str, Any]]], output_dir: Path) -> int:
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / f"{table_name}.csv"
    total = 0
    first = True
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer: csv.DictWriter | None = None
        for chunk in chunks:
            if not chunk:
                continue
            if first:
                writer = csv.DictWriter(f, fieldnames=_col_names(chunk))
                writer.writeheader()
                first = False
            assert writer is not None
            writer.writerows(chunk)
            total += len(chunk)
    return total


def write_json(table_name: str, chunks: Iterator[list[dict[str, Any]]], output_dir: Path) -> int:
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / f"{table_name}.jsonl"
    total = 0
    with open(path, "w", encoding="utf-8") as f:
        for chunk in chunks:
            for row in chunk:
                f.write(json.dumps(row, default=str) + "\n")
            total += len(chunk)
    return total


# ---------------------------------------------------------------------------
# Parquet (via PyArrow) with optional Hive-style partitioning
# ---------------------------------------------------------------------------
def write_parquet(
    table_name: str,
    chunks: Iterator[list[dict[str, Any]]],
    output_dir: Path,
    partition_col: str | None = None,
) -> int:
    try:
        import pyarrow as pa
        import pyarrow.parquet as pq
    except ImportError:
        raise RuntimeError("pyarrow is required for Parquet output: pip install pyarrow")

    output_dir.mkdir(parents=True, exist_ok=True)
    total = 0

    if partition_col:
        # Hive-style: dt=YYYY-MM-DD folders
        partitioned: dict[str, list[dict[str, Any]]] = {}
        for chunk in chunks:
            for row in chunk:
                key = str(row.get(partition_col, "unknown"))
                partitioned.setdefault(key, []).append(row)
            total += len(chunk)

        for part_val, rows in partitioned.items():
            part_dir = output_dir / f"dt={part_val}"
            part_dir.mkdir(parents=True, exist_ok=True)
            tbl = pa.Table.from_pylist(rows)
            pq.write_table(tbl, part_dir / f"{table_name}.parquet")
    else:
        all_rows: list[dict[str, Any]] = []
        for chunk in chunks:
            all_rows.extend(chunk)
            total += len(chunk)
        if all_rows:
            tbl = pa.Table.from_pylist(all_rows)
            pq.write_table(tbl, output_dir / f"{table_name}.parquet")

    return total


# ---------------------------------------------------------------------------
# PostgreSQL (psycopg COPY)
# ---------------------------------------------------------------------------
def _pg_create_table_sql(table_name: str, columns: list[str], sample_row: dict[str, Any]) -> str:
    from .schema import get_tables
    table_defs = {t.name: t for t in get_tables()}
    tdef = table_defs.get(table_name)
    if not tdef:
        raise ValueError(f"Unknown table: {table_name}")

    col_defs = []
    for col in tdef.columns:
        typ = col.sql_type
        pk = " PRIMARY KEY" if col.is_pk else ""
        null = "" if col.nullable or col.is_pk else " NOT NULL"
        col_defs.append(f"    {col.name} {typ}{pk}{null}")

    ddl = f"CREATE TABLE IF NOT EXISTS {table_name} (\n"
    ddl += ",\n".join(col_defs)
    ddl += "\n);"
    return ddl


def _pg_partitioned_ddl(table_name: str, partition_col: str) -> str:
    from .schema import get_tables
    table_defs = {t.name: t for t in get_tables()}
    tdef = table_defs[table_name]

    col_defs = []
    for col in tdef.columns:
        typ = col.sql_type
        pk = ""  # partitioned tables can't have simple PK
        null = "" if col.nullable else " NOT NULL"
        col_defs.append(f"    {col.name} {typ}{pk}{null}")

    ddl = f"CREATE TABLE IF NOT EXISTS {table_name} (\n"
    ddl += ",\n".join(col_defs)
    ddl += f"\n) PARTITION BY RANGE ({partition_col});\n"
    return ddl


def _pg_create_partitions(table_name: str, partition_col: str, rows: list[dict[str, Any]]) -> list[str]:
    """Generate monthly partition DDL from actual data."""
    months: set[str] = set()
    for r in rows:
        val = str(r.get(partition_col, ""))
        if len(val) >= 7:
            months.add(val[:7])  # YYYY-MM

    stmts = []
    for ym in sorted(months):
        year, month = int(ym[:4]), int(ym[5:7])
        if month == 12:
            next_ym = f"{year + 1}-01"
        else:
            next_ym = f"{year}-{month + 1:02d}"
        part_name = f"{table_name}_y{year}m{month:02d}"
        stmts.append(
            f"CREATE TABLE IF NOT EXISTS {part_name} "
            f"PARTITION OF {table_name} "
            f"FOR VALUES FROM ('{ym}-01') TO ('{next_ym}-01');"
        )
    return stmts


def load_postgres(
    table_name: str,
    chunks: Iterator[list[dict[str, Any]]],
    connection_string: str,
    partition_col: str | None = None,
) -> int:
    try:
        import psycopg
    except ImportError:
        raise RuntimeError("psycopg is required for Postgres: pip install psycopg[binary]")

    total = 0
    first_chunk = True
    conn = psycopg.connect(connection_string)
    try:
        cur = conn.cursor()
        for chunk in chunks:
            if not chunk:
                continue

            if first_chunk:
                cols = _col_names(chunk)
                if partition_col:
                    ddl = _pg_partitioned_ddl(table_name, partition_col)
                    cur.execute(ddl)
                    for stmt in _pg_create_partitions(table_name, partition_col, chunk):
                        cur.execute(stmt)
                else:
                    ddl = _pg_create_table_sql(table_name, cols, chunk[0])
                    cur.execute(ddl)
                conn.commit()
                first_chunk = False
            elif partition_col:
                for stmt in _pg_create_partitions(table_name, partition_col, chunk):
                    cur.execute(stmt)
                conn.commit()

            # COPY via StringIO for fast bulk load
            buf = io.StringIO()
            writer = csv.DictWriter(buf, fieldnames=cols, delimiter="\t", extrasaction="ignore")
            for row in chunk:
                cleaned = {}
                for k in cols:
                    v = row.get(k)
                    if v is None:
                        cleaned[k] = "\\N"
                    else:
                        cleaned[k] = str(v).replace("\t", " ").replace("\n", " ")
                    cleaned[k] = cleaned[k]
                writer.writerow(cleaned)
            buf.seek(0)

            with cur.copy(f"COPY {table_name} ({','.join(cols)}) FROM STDIN") as copy:
                for line in buf:
                    copy.write(line.encode("utf-8"))

            conn.commit()
            total += len(chunk)
    finally:
        conn.close()

    return total


# ---------------------------------------------------------------------------
# MySQL (LOAD DATA LOCAL INFILE via temporary CSV)
# ---------------------------------------------------------------------------
def load_mysql(
    table_name: str,
    chunks: Iterator[list[dict[str, Any]]],
    connection_string: str,
) -> int:
    try:
        import MySQLdb
    except ImportError:
        raise RuntimeError("mysqlclient is required for MySQL: pip install mysqlclient")

    import tempfile
    import urllib.parse

    parsed = urllib.parse.urlparse(connection_string)
    conn = MySQLdb.connect(
        host=parsed.hostname or "localhost",
        port=parsed.port or 3306,
        user=parsed.username or "root",
        passwd=parsed.password or "",
        db=parsed.path.lstrip("/"),
        local_infile=True,
    )

    total = 0
    cur = conn.cursor()
    first_chunk = True

    for chunk in chunks:
        if not chunk:
            continue

        cols = _col_names(chunk)

        if first_chunk:
            from .schema import get_tables
            table_defs = {t.name: t for t in get_tables()}
            tdef = table_defs[table_name]
            col_defs = []
            for col in tdef.columns:
                typ = col.sql_type.replace("TIMESTAMPTZ", "DATETIME").replace("JSONB", "JSON").replace("SERIAL", "INT AUTO_INCREMENT")
                pk = " PRIMARY KEY" if col.is_pk else ""
                null = "" if col.nullable or col.is_pk else " NOT NULL"
                col_defs.append(f"    {col.name} {typ}{pk}{null}")
            ddl = f"CREATE TABLE IF NOT EXISTS {table_name} (\n" + ",\n".join(col_defs) + "\n) ENGINE=InnoDB;"
            cur.execute(ddl)
            conn.commit()
            first_chunk = False

        with tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False, encoding="utf-8") as tmp:
            writer = csv.DictWriter(tmp, fieldnames=cols, delimiter=",")
            for row in chunk:
                cleaned = {k: ("\\N" if row.get(k) is None else str(row.get(k))) for k in cols}
                writer.writerow(cleaned)
            tmp_path = tmp.name

        try:
            sql = (
                f"LOAD DATA LOCAL INFILE '{tmp_path.replace(chr(92), '/')}' "
                f"INTO TABLE {table_name} "
                f"FIELDS TERMINATED BY ',' "
                f"LINES TERMINATED BY '\\n' "
                f"({','.join(cols)})"
            )
            cur.execute(sql)
            conn.commit()
        finally:
            os.unlink(tmp_path)

        total += len(chunk)

    cur.close()
    conn.close()
    return total


# ---------------------------------------------------------------------------
# Dispatch
# ---------------------------------------------------------------------------
def load_data(
    table_name: str,
    chunks: Iterator[list[dict[str, Any]]],
    target: str,
    output_dir: Path | None = None,
    connection_string: str | None = None,
    partition_col: str | None = None,
) -> tuple[int, float]:
    """Load data and return (row_count, elapsed_seconds)."""
    start = time.monotonic()

    if target == "csv":
        assert output_dir is not None
        count = write_csv(table_name, chunks, output_dir)
    elif target == "json":
        assert output_dir is not None
        count = write_json(table_name, chunks, output_dir)
    elif target == "parquet":
        assert output_dir is not None
        count = write_parquet(table_name, chunks, output_dir, partition_col)
    elif target == "postgres":
        assert connection_string is not None
        count = load_postgres(table_name, chunks, connection_string, partition_col)
    elif target == "mysql":
        assert connection_string is not None
        count = load_mysql(table_name, chunks, connection_string)
    else:
        raise ValueError(f"Unknown target: {target}")

    elapsed = time.monotonic() - start
    return count, elapsed
