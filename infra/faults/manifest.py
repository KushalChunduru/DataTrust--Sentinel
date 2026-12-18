"""Manifest management: write, read, validate fault injection entries."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any


class ManifestManager:
    def __init__(self, manifest_dir: Path):
        self.manifest_dir = manifest_dir
        self.manifest_dir.mkdir(parents=True, exist_ok=True)
        self._schema = self._load_schema()

    def _load_schema(self) -> dict[str, Any]:
        schema_path = Path(__file__).parent / "manifest.schema.json"
        if schema_path.exists():
            return json.loads(schema_path.read_text(encoding="utf-8"))
        return {}

    def _manifest_path(self, fault_id: str, target: str, asset: str) -> Path:
        return self.manifest_dir / f"{fault_id}_{target}_{asset}.json"

    def is_injected(self, fault_id: str, target: str, asset: str) -> bool:
        return self._manifest_path(fault_id, target, asset).exists()

    def get_entry(self, fault_id: str, target: str, asset: str) -> dict[str, Any]:
        path = self._manifest_path(fault_id, target, asset)
        return json.loads(path.read_text(encoding="utf-8"))

    def validate_entry(self, entry: dict[str, Any]) -> list[str]:
        """Validate entry against JSON schema. Returns list of error messages."""
        errors: list[str] = []
        if not self._schema:
            return errors

        required = self._schema.get("required", [])
        for field in required:
            if field not in entry:
                errors.append(f"Missing required field: {field}")

        props = self._schema.get("properties", {})

        # Validate fault_id pattern
        fault_id_prop = props.get("fault_id", {})
        if "pattern" in fault_id_prop:
            import re
            if not re.match(fault_id_prop["pattern"], entry.get("fault_id", "")):
                errors.append(f"fault_id '{entry.get('fault_id')}' does not match pattern")

        # Validate type enum
        type_prop = props.get("type", {})
        if "enum" in type_prop and entry.get("type") not in type_prop["enum"]:
            errors.append(f"type '{entry.get('type')}' not in allowed values")

        # Validate pillar enum
        pillar_prop = props.get("expected_pillar", {})
        if "enum" in pillar_prop and entry.get("expected_pillar") not in pillar_prop["enum"]:
            errors.append(f"expected_pillar '{entry.get('expected_pillar')}' not in allowed values")

        # Validate target enum
        target_prop = props.get("target", {})
        if "enum" in target_prop and entry.get("target") not in target_prop["enum"]:
            errors.append(f"target '{entry.get('target')}' not in allowed values")

        return errors

    def write_entry(self, entry: dict[str, Any]) -> Path:
        errors = self.validate_entry(entry)
        if errors:
            raise ValueError(f"Manifest validation failed: {'; '.join(errors)}")

        path = self._manifest_path(entry["fault_id"], entry["target"], entry["asset"])
        path.write_text(json.dumps(entry, indent=2, default=str) + "\n", encoding="utf-8")
        return path

    def list_entries(self, target: str | None = None) -> list[dict[str, Any]]:
        entries = []
        for p in self.manifest_dir.glob("*.json"):
            entry = json.loads(p.read_text(encoding="utf-8"))
            if target is None or entry.get("target") == target:
                entries.append(entry)
        return entries

    def clear(self, target: str | None = None, asset: str | None = None) -> int:
        """Remove manifest entries. Returns count removed."""
        removed = 0
        for p in self.manifest_dir.glob("*.json"):
            entry = json.loads(p.read_text(encoding="utf-8"))
            if target and entry.get("target") != target:
                continue
            if asset and entry.get("asset") != asset:
                continue
            p.unlink()
            removed += 1
        return removed
