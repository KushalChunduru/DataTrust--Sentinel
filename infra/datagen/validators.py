"""Checksum validators for Indian identity documents and financial instruments."""

from __future__ import annotations

VERHOEFF_D = [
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

VERHOEFF_P = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9]


def verhoeff_checksum(number: str) -> int:
    c = 0
    for i, digit in enumerate(reversed(number)):
        c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][int(digit)]]
    return VERHOEFF_INV[c]


def validate_verhoeff(number: str) -> bool:
    c = 0
    for i, digit in enumerate(reversed(number)):
        c = VERHOEFF_D[c][VERHOEFF_P[i % 8][int(digit)]]
    return c == 0


def luhn_checksum(number: str) -> int:
    digits = [int(d) for d in number]
    odd_digits = digits[-1::-2]
    even_digits = digits[-2::-2]
    total = sum(odd_digits)
    for d in even_digits:
        total += sum(divmod(d * 2, 10))
    return total % 10


def validate_luhn(number: str) -> bool:
    return luhn_checksum(number) == 0


def luhn_check_digit(partial: str) -> str:
    check = luhn_checksum(partial + "0")
    return str((10 - check) % 10)


GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def gstin_check_digit(gstin_14: str) -> str:
    total = 0
    for i, ch in enumerate(gstin_14):
        val = GSTIN_CHARS.index(ch.upper())
        factor = 1 if i % 2 == 0 else 2
        product = val * factor
        total += product // len(GSTIN_CHARS) + product % len(GSTIN_CHARS)
    remainder = total % len(GSTIN_CHARS)
    return GSTIN_CHARS[(len(GSTIN_CHARS) - remainder) % len(GSTIN_CHARS)]


def validate_gstin(gstin: str) -> bool:
    if len(gstin) != 15:
        return False
    return gstin_check_digit(gstin[:14]) == gstin[14]


def validate_pan(pan: str) -> bool:
    if len(pan) != 10:
        return False
    return (
        pan[:5].isalpha()
        and pan[:5].isupper()
        and pan[5:9].isdigit()
        and pan[9].isalpha()
        and pan[9].isupper()
    )


def validate_ifsc(ifsc: str) -> bool:
    if len(ifsc) != 11:
        return False
    return ifsc[:4].isalpha() and ifsc[4] == "0" and ifsc[5:].isalnum()


def validate_aadhaar(aadhaar: str) -> bool:
    if len(aadhaar) != 12 or not aadhaar.isdigit():
        return False
    if aadhaar[0] not in "23456789":
        return False
    return validate_verhoeff(aadhaar)
