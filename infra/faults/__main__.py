"""CLI entry point: python -m faults inject --fault F1 --target postgres-src --asset orders"""

from __future__ import annotations

import argparse
import sys

from .injector import FAULT_MAP, generate_history, inject, reset


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="faults", description="DataTrust Sentinel fault injector")
    sub = parser.add_subparsers(dest="command", required=True)

    inj = sub.add_parser("inject", help="Inject a labeled fault")
    inj.add_argument("--fault", required=True, choices=list(FAULT_MAP.keys()), help="Fault ID")
    inj.add_argument("--target", default="postgres-src", help="Target data source")
    inj.add_argument("--asset", default="orders", help="Table/asset to inject into")
    inj.add_argument("--connection-string", help="DB connection string")
    inj.add_argument("--effective-from", default="2027-01-15", help="Date the fault affects")

    rst = sub.add_parser("reset", help="Reset target to clean state")
    rst.add_argument("--target", default="postgres-src", help="Target to reset")
    rst.add_argument("--connection-string", help="DB connection string")

    hist = sub.add_parser("history", help="Generate clean history baseline")
    hist.add_argument("--days", type=int, default=30, help="Days of history")
    hist.add_argument("--target", default="postgres-src", help="Target data source")
    hist.add_argument("--connection-string", help="DB connection string")
    hist.add_argument("--seed", type=int, default=42, help="Random seed")
    hist.add_argument("--scale", default="100k", help="Data scale")

    args = parser.parse_args(argv)

    if args.command == "inject":
        print(f"Injecting {args.fault} into {args.target}/{args.asset}")
        entry = inject(
            fault_id=args.fault,
            target=args.target,
            asset=args.asset,
            connection_string=args.connection_string,
            effective_from=args.effective_from,
        )
        if entry:
            print(f"  Manifest: {entry.get('run_id', 'skipped')}")
            print(f"  Signal: {entry.get('expected_signal', 'N/A')}")
        else:
            print("  Already injected, skipped")
        return 0

    elif args.command == "reset":
        reset(target=args.target, connection_string=args.connection_string)
        return 0

    elif args.command == "history":
        print(f"Generating {args.days} days of clean history on {args.target}")
        generate_history(
            target=args.target,
            days=args.days,
            connection_string=args.connection_string,
            seed=args.seed,
            scale=args.scale,
        )
        return 0

    return 1


if __name__ == "__main__":
    sys.exit(main())
