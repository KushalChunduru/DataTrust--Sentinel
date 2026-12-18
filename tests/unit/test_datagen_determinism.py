"""Verify that datagen output is deterministic given the same seed."""

from __future__ import annotations

from tests.unit.test_datagen_checksums import (
    _generate_aadhaar_batch,
    _generate_card_batch,
    _generate_gstin_batch,
    _generate_ifsc_batch,
    _generate_mobile_batch,
    _generate_pan_batch,
)

SEED = 42
COUNT = 200


def test_aadhaar_determinism() -> None:
    run1 = _generate_aadhaar_batch(seed=SEED, count=COUNT)
    run2 = _generate_aadhaar_batch(seed=SEED, count=COUNT)
    assert run1 == run2


def test_pan_determinism() -> None:
    run1 = _generate_pan_batch(seed=SEED, count=COUNT)
    run2 = _generate_pan_batch(seed=SEED, count=COUNT)
    assert run1 == run2


def test_gstin_determinism() -> None:
    run1 = _generate_gstin_batch(seed=SEED, count=COUNT)
    run2 = _generate_gstin_batch(seed=SEED, count=COUNT)
    assert run1 == run2


def test_ifsc_determinism() -> None:
    run1 = _generate_ifsc_batch(seed=SEED, count=COUNT)
    run2 = _generate_ifsc_batch(seed=SEED, count=COUNT)
    assert run1 == run2


def test_card_determinism() -> None:
    run1 = _generate_card_batch(seed=SEED, count=COUNT)
    run2 = _generate_card_batch(seed=SEED, count=COUNT)
    assert run1 == run2


def test_mobile_determinism() -> None:
    run1 = _generate_mobile_batch(seed=SEED, count=COUNT)
    run2 = _generate_mobile_batch(seed=SEED, count=COUNT)
    assert run1 == run2
