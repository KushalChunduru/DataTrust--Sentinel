"""Shared test fixtures for DataTrust Sentinel."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent
INFRA_DIR = REPO_ROOT / "infra"
DATAGEN_DIR = INFRA_DIR / "datagen"
FAULTS_DIR = INFRA_DIR / "faults"


@pytest.fixture(scope="session")
def repo_root() -> Path:
    return REPO_ROOT


@pytest.fixture(scope="session")
def infra_dir() -> Path:
    return INFRA_DIR


@pytest.fixture(scope="session")
def datagen_dir() -> Path:
    return DATAGEN_DIR


@pytest.fixture(scope="session")
def faults_dir() -> Path:
    return FAULTS_DIR


@pytest.fixture(scope="session", autouse=True)
def _add_infra_to_path() -> None:
    """Ensure infra/ modules are importable in tests."""
    for p in [str(INFRA_DIR), str(DATAGEN_DIR), str(FAULTS_DIR)]:
        if p not in sys.path:
            sys.path.insert(0, p)
