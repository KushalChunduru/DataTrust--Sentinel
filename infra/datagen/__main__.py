"""CLI entry point: python -m datagen generate --scale 100k --seed 42 --target csv"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from .generator import DataGenerator
from .loaders import load_data
from .schema import SCALE_MAP, get_tables


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="datagen", description="Synthetic enterprise dataset generator")
    sub = parser.add_subparsers(dest="command")

    gen = sub.add_parser("generate", help="Generate synthetic data")
    gen.add_argument("--scale", required=True, choices=list(SCALE_MAP.keys()), help="Data scale")
    gen.add_argument("--seed", type=int, default=42, help="Random seed for determinism")
    gen.add_argument("--target", required=True, choices=["postgres", "mysql", "parquet", "csv", "json"], help="Output target")
    gen.add_argument("--connection-string", default=None, help="DB connection string (postgres/mysql)")
    gen.add_argument("--output-dir", default="./datagen_output", help="Output directory for file targets")
    gen.add_argument("--tables", nargs="*", default=None, help="Only generate specific tables")

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)

    if args.command != "generate":
        parser.print_help()
        return 1

    gen = DataGenerator(seed=args.seed, scale_key=args.scale)
    table_defs = {t.name: t for t in get_tables()}
    order = gen.generation_order()

    if args.tables:
        order = [t for t in order if t in args.tables]

    output_dir = Path(args.output_dir)
    if args.target in ("csv", "json", "parquet"):
        output_dir.mkdir(parents=True, exist_ok=True)

    print(f"DataTrust Sentinel — Synthetic Data Generator")
    print(f"Scale: {args.scale} ({SCALE_MAP[args.scale]:,} base rows)")
    print(f"Seed: {args.seed}  Target: {args.target}")
    print(f"{'─' * 60}")

    total_rows = 0
    total_time = 0.0

    for table_name in order:
        tdef = table_defs[table_name]
        expected = gen.get_table_count(table_name)
        print(f"  {table_name:20s}  {expected:>12,} rows ... ", end="", flush=True)

        chunks = gen.get_generator(table_name)
        count, elapsed = load_data(
            table_name=table_name,
            chunks=chunks,
            target=args.target,
            output_dir=output_dir,
            connection_string=args.connection_string,
            partition_col=tdef.partition_by,
        )

        rate = count / elapsed if elapsed > 0 else 0
        print(f"{elapsed:6.1f}s  ({rate:,.0f} rows/s)")
        total_rows += count
        total_time += elapsed

    print(f"{'─' * 60}")
    print(f"Total: {total_rows:,} rows in {total_time:.1f}s")

    # Write canary hashes
    datagen_dir = Path(__file__).parent
    gen.write_canaries(datagen_dir)
    print(f"Canary hashes written to {datagen_dir / 'canaries.sha256'}")

    # Write ground truth labels
    _write_ground_truth(datagen_dir, table_defs)
    print(f"Ground truth labels written to {datagen_dir / 'ground_truth_labels.csv'}")

    return 0


def _write_ground_truth(output_dir: Path, table_defs: dict) -> None:
    import csv as csv_mod

    path = output_dir / "ground_truth_labels.csv"
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv_mod.writer(f)
        writer.writerow(["table", "column", "sensitivity_label", "is_pii"])
        for tdef in table_defs.values():
            for col in tdef.columns:
                writer.writerow([tdef.name, col.name, col.sensitivity.value, col.is_pii])


if __name__ == "__main__":
    sys.exit(main())
