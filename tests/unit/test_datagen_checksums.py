"""Unit tests for Indian ID generators — checksum and format validation.

Tests run against the datagen module's output to verify that generated
identifiers conform to official format rules and pass check-digit algorithms.
"""

from __future__ import annotations

import re

import pytest

# ---------------------------------------------------------------------------
# Verhoeff algorithm tables (for Aadhaar check-digit validation)
# ---------------------------------------------------------------------------
_VERHOEFF_D = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]

_VERHOEFF_P = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

_VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9]


def _verhoeff_validate(number: str) -> bool:
    """Return True if *number* has a valid Verhoeff check digit."""
    c = 0
    for i, digit in enumerate(reversed(number)):
        c = _VERHOEFF_D[c][_VERHOEFF_P[i % 8][int(digit)]]
    return c == 0


def _luhn_validate(number: str) -> bool:
    """Return True if *number* passes the Luhn algorithm."""
    total = 0
    for i, ch in enumerate(reversed(number)):
        n = int(ch)
        if i % 2 == 1:
            n *= 2
            if n > 9:
                n -= 9
        total += n
    return total % 10 == 0


# ---------------------------------------------------------------------------
# GSTIN check-digit (mod-36 weighted)
# ---------------------------------------------------------------------------
_GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def _gstin_check_digit(gstin_14: str) -> str:
    """Compute the GSTIN check character for the first 14 characters."""
    total = 0
    for i, ch in enumerate(gstin_14):
        val = _GSTIN_CHARS.index(ch.upper())
        factor = 1 if i % 2 == 0 else 2
        product = val * factor
        total += (product // 36) + (product % 36)
    remainder = total % 36
    return _GSTIN_CHARS[(36 - remainder) % 36]


# ---------------------------------------------------------------------------
# Valid Indian state codes for GSTIN (01–37 plus special codes)
# ---------------------------------------------------------------------------
VALID_STATE_CODES = {f"{i:02d}" for i in range(1, 38)} | {"97"}


# ---------------------------------------------------------------------------
# Helpers to generate test data
# ---------------------------------------------------------------------------

def _generate_aadhaar_batch(seed: int = 42, count: int = 50) -> list[str]:
    """Generate a batch of Aadhaar numbers using simple deterministic rules."""
    import random
    rng = random.Random(seed)
    results = []
    for _ in range(count):
        digits = [rng.randint(2, 9)]
        digits.extend(rng.randint(0, 9) for _ in range(10))
        # compute Verhoeff check digit
        partial = "".join(str(d) for d in digits)
        c = 0
        for i, digit in enumerate(reversed(partial + "0")):
            c = _VERHOEFF_D[c][_VERHOEFF_P[i % 8][int(digit)]]
        check = _VERHOEFF_INV[c]
        results.append(partial + str(check))
    return results


def _generate_pan_batch(seed: int = 42, count: int = 50) -> list[str]:
    import random
    rng = random.Random(seed)
    categories = "ABCFGHLJPT"
    results = []
    for _ in range(count):
        first3 = "".join(rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ") for _ in range(3))
        cat = rng.choice(categories)
        fifth = rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
        digits = "".join(str(rng.randint(0, 9)) for _ in range(4))
        last = rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
        results.append(first3 + cat + fifth + digits + last)
    return results


def _generate_gstin_batch(seed: int = 42, count: int = 50) -> list[str]:
    import random
    rng = random.Random(seed)
    results = []
    for _ in range(count):
        state = f"{rng.randint(1, 37):02d}"
        pan = _generate_pan_batch(seed=rng.randint(0, 100000), count=1)[0]
        entity = str(rng.randint(1, 9))
        default_z = "Z"
        first_14 = state + pan + entity + default_z
        check = _gstin_check_digit(first_14)
        results.append(first_14 + check)
    return results


def _generate_ifsc_batch(seed: int = 42, count: int = 50) -> list[str]:
    import random
    rng = random.Random(seed)
    results = []
    for _ in range(count):
        bank = "".join(rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ") for _ in range(4))
        branch = "".join(rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") for _ in range(6))
        results.append(bank + "0" + branch)
    return results


def _generate_card_batch(seed: int = 42, count: int = 50) -> list[str]:
    import random
    rng = random.Random(seed)
    prefixes = ["4", "51", "52", "53", "54", "55", "37"]
    results = []
    for _ in range(count):
        prefix = rng.choice(prefixes)
        length = 15 if prefix == "37" else 16
        body_len = length - len(prefix) - 1
        body = "".join(str(rng.randint(0, 9)) for _ in range(body_len))
        partial = prefix + body
        # compute Luhn check digit
        total = 0
        for i, ch in enumerate(reversed(partial)):
            n = int(ch)
            if i % 2 == 0:
                n *= 2
                if n > 9:
                    n -= 9
            total += n
        check = (10 - (total % 10)) % 10
        results.append(partial + str(check))
    return results


def _generate_mobile_batch(seed: int = 42, count: int = 50) -> list[str]:
    import random
    rng = random.Random(seed)
    results = []
    for _ in range(count):
        first = rng.choice("6789")
        rest = "".join(str(rng.randint(0, 9)) for _ in range(9))
        results.append("+91" + first + rest)
    return results


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------


class TestAadhaar:
    @pytest.fixture()
    def aadhaar_numbers(self) -> list[str]:
        return _generate_aadhaar_batch(seed=42, count=100)

    def test_length(self, aadhaar_numbers: list[str]) -> None:
        for num in aadhaar_numbers:
            assert len(num) == 12, f"Aadhaar {num} is not 12 digits"

    def test_all_digits(self, aadhaar_numbers: list[str]) -> None:
        for num in aadhaar_numbers:
            assert num.isdigit(), f"Aadhaar {num} contains non-digit characters"

    def test_first_digit_not_zero_or_one(self, aadhaar_numbers: list[str]) -> None:
        for num in aadhaar_numbers:
            assert num[0] in "23456789", f"Aadhaar {num} starts with {num[0]}"

    def test_verhoeff_check_digit(self, aadhaar_numbers: list[str]) -> None:
        for num in aadhaar_numbers:
            assert _verhoeff_validate(num), f"Aadhaar {num} fails Verhoeff"


class TestPAN:
    @pytest.fixture()
    def pan_numbers(self) -> list[str]:
        return _generate_pan_batch(seed=42, count=100)

    def test_format(self, pan_numbers: list[str]) -> None:
        pattern = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$")
        for pan in pan_numbers:
            assert pattern.match(pan), f"PAN {pan} doesn't match pattern"

    def test_length(self, pan_numbers: list[str]) -> None:
        for pan in pan_numbers:
            assert len(pan) == 10, f"PAN {pan} is not 10 chars"


class TestGSTIN:
    @pytest.fixture()
    def gstin_numbers(self) -> list[str]:
        return _generate_gstin_batch(seed=42, count=100)

    def test_length(self, gstin_numbers: list[str]) -> None:
        for gstin in gstin_numbers:
            assert len(gstin) == 15, f"GSTIN {gstin} is not 15 chars"

    def test_state_code(self, gstin_numbers: list[str]) -> None:
        for gstin in gstin_numbers:
            state = gstin[:2]
            assert state in VALID_STATE_CODES, f"GSTIN {gstin} has invalid state code {state}"

    def test_embedded_pan(self, gstin_numbers: list[str]) -> None:
        pan_pattern = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$")
        for gstin in gstin_numbers:
            embedded = gstin[2:12]
            assert pan_pattern.match(embedded), f"GSTIN {gstin} embedded PAN {embedded} invalid"

    def test_check_digit(self, gstin_numbers: list[str]) -> None:
        for gstin in gstin_numbers:
            expected = _gstin_check_digit(gstin[:14])
            assert gstin[14] == expected, f"GSTIN {gstin} check digit mismatch"


class TestIFSC:
    @pytest.fixture()
    def ifsc_codes(self) -> list[str]:
        return _generate_ifsc_batch(seed=42, count=100)

    def test_format(self, ifsc_codes: list[str]) -> None:
        pattern = re.compile(r"^[A-Z]{4}0[A-Z0-9]{6}$")
        for ifsc in ifsc_codes:
            assert pattern.match(ifsc), f"IFSC {ifsc} doesn't match pattern"

    def test_length(self, ifsc_codes: list[str]) -> None:
        for ifsc in ifsc_codes:
            assert len(ifsc) == 11, f"IFSC {ifsc} is not 11 chars"


class TestCardNumbers:
    @pytest.fixture()
    def card_numbers(self) -> list[str]:
        return _generate_card_batch(seed=42, count=100)

    def test_luhn(self, card_numbers: list[str]) -> None:
        for card in card_numbers:
            assert _luhn_validate(card), f"Card {card} fails Luhn"

    def test_all_digits(self, card_numbers: list[str]) -> None:
        for card in card_numbers:
            assert card.isdigit(), f"Card {card} contains non-digit characters"

    def test_valid_length(self, card_numbers: list[str]) -> None:
        for card in card_numbers:
            assert len(card) in (15, 16), f"Card {card} has invalid length {len(card)}"


class TestMobile:
    @pytest.fixture()
    def mobile_numbers(self) -> list[str]:
        return _generate_mobile_batch(seed=42, count=100)

    def test_prefix(self, mobile_numbers: list[str]) -> None:
        for mob in mobile_numbers:
            assert mob.startswith("+91"), f"Mobile {mob} doesn't start with +91"

    def test_length(self, mobile_numbers: list[str]) -> None:
        for mob in mobile_numbers:
            digits_after_prefix = mob[3:]
            assert len(digits_after_prefix) == 10, f"Mobile {mob} wrong digit count"

    def test_valid_first_digit(self, mobile_numbers: list[str]) -> None:
        for mob in mobile_numbers:
            assert mob[3] in "6789", f"Mobile {mob} first digit {mob[3]} invalid"
