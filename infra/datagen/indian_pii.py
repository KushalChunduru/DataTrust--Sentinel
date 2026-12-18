"""Custom generators for Indian PII: Aadhaar, PAN, GSTIN, IFSC, UPI, mobile, card numbers."""

from __future__ import annotations

import random
import string

# ---------------------------------------------------------------------------
# Verhoeff algorithm tables (used by Aadhaar)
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


def _verhoeff_checksum(number_str: str) -> int:
    c = 0
    for i, ch in enumerate(reversed(number_str)):
        c = _VERHOEFF_D[c][_VERHOEFF_P[(i + 1) % 8][int(ch)]]
    return _VERHOEFF_INV[c]


def generate_aadhaar(rng: random.Random) -> str:
    """12-digit Aadhaar: first digit 2-9, Verhoeff check digit."""
    first = rng.randint(2, 9)
    middle = "".join(str(rng.randint(0, 9)) for _ in range(10))
    partial = str(first) + middle
    check = _verhoeff_checksum(partial)
    return partial + str(check)


# ---------------------------------------------------------------------------
# Luhn algorithm (used by card numbers)
# ---------------------------------------------------------------------------
def _luhn_checksum(number_str: str) -> int:
    digits = [int(d) for d in number_str]
    odd_digits = digits[-1::-2]
    even_digits = digits[-2::-2]
    total = sum(odd_digits)
    for d in even_digits:
        total += sum(divmod(d * 2, 10))
    return total % 10


def _luhn_check_digit(partial: str) -> str:
    check = _luhn_checksum(partial + "0")
    return str((10 - check) % 10)


# ---------------------------------------------------------------------------
# PAN: AAAAA9999A
# ---------------------------------------------------------------------------
# 4th character encodes holder type
_PAN_HOLDER_TYPES = "ABCFGHLJPT"


def generate_pan(rng: random.Random) -> str:
    first_three = "".join(rng.choice(string.ascii_uppercase) for _ in range(3))
    fourth = rng.choice(_PAN_HOLDER_TYPES)
    fifth = rng.choice(string.ascii_uppercase)
    digits = "".join(str(rng.randint(0, 9)) for _ in range(4))
    last = rng.choice(string.ascii_uppercase)
    return first_three + fourth + fifth + digits + last


# ---------------------------------------------------------------------------
# GSTIN: 2-digit state code + PAN + 1 entity + Z + check
# ---------------------------------------------------------------------------
_GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def _gstin_check_digit(gstin_14: str) -> str:
    total = 0
    for i, ch in enumerate(gstin_14):
        val = _GSTIN_CHARS.index(ch)
        factor = 1 if i % 2 == 0 else 2
        product = val * factor
        total += (product // len(_GSTIN_CHARS)) + (product % len(_GSTIN_CHARS))
    remainder = total % len(_GSTIN_CHARS)
    check_val = (len(_GSTIN_CHARS) - remainder) % len(_GSTIN_CHARS)
    return _GSTIN_CHARS[check_val]


# Indian state codes for GSTIN (selected real ones)
INDIAN_STATE_CODES = [
    "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
    "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
    "21", "22", "23", "24", "25", "26", "27", "29", "30", "32",
    "33", "34", "35", "36", "37",
]


def generate_gstin(rng: random.Random, pan: str | None = None) -> str:
    """15-char GSTIN with state code, embedded PAN, entity number, and check digit."""
    state = rng.choice(INDIAN_STATE_CODES)
    if pan is None:
        pan = generate_pan(rng)
    entity = str(rng.randint(1, 9))
    partial = state + pan + entity + "Z"
    check = _gstin_check_digit(partial)
    return partial + check


# ---------------------------------------------------------------------------
# IFSC: AAAA0XXXXXX (4 alpha + 0 + 6 alphanumeric)
# ---------------------------------------------------------------------------
_BANK_CODES = [
    "SBIN", "HDFC", "ICIC", "PUNB", "BARB", "UBIN", "CNRB", "IOBA",
    "BKID", "ALLA", "CORP", "VIJB", "UTIB", "KKBK", "YESB", "IDIB",
    "MAHB", "CBIN", "UCBA", "PSIB", "KARB", "DBSS", "INDB", "FDRL",
]


def generate_ifsc(rng: random.Random) -> str:
    bank = rng.choice(_BANK_CODES)
    branch = "".join(str(rng.randint(0, 9)) for _ in range(6))
    return bank + "0" + branch


# ---------------------------------------------------------------------------
# Indian mobile: +91 followed by 10 digits (first digit 6-9)
# ---------------------------------------------------------------------------
def generate_mobile(rng: random.Random) -> str:
    first = rng.randint(6, 9)
    rest = "".join(str(rng.randint(0, 9)) for _ in range(9))
    return f"+91{first}{rest}"


# ---------------------------------------------------------------------------
# UPI ID: <mobile or name>@<bank handle>
# ---------------------------------------------------------------------------
_UPI_HANDLES = ["okaxis", "okhdfcbank", "oksbi", "ybl", "paytm", "ibl", "apl", "upi"]


def generate_upi(rng: random.Random, name: str | None = None) -> str:
    if name:
        local = name.lower().replace(" ", ".")
    else:
        local = str(rng.randint(6, 9)) + "".join(str(rng.randint(0, 9)) for _ in range(9))
    handle = rng.choice(_UPI_HANDLES)
    return f"{local}@{handle}"


# ---------------------------------------------------------------------------
# Luhn-valid card numbers (Visa/Mastercard/RuPay prefixes)
# ---------------------------------------------------------------------------
_CARD_PREFIXES = ["4", "51", "52", "53", "54", "55", "60", "65", "81", "82"]


def generate_card_number(rng: random.Random) -> str:
    prefix = rng.choice(_CARD_PREFIXES)
    length = 16
    remaining = length - len(prefix) - 1  # -1 for check digit
    body = "".join(str(rng.randint(0, 9)) for _ in range(remaining))
    partial = prefix + body
    check = _luhn_check_digit(partial)
    return partial + check


# ---------------------------------------------------------------------------
# Indian addresses
# ---------------------------------------------------------------------------
INDIAN_STATES = [
    ("Andhra Pradesh", "AP"), ("Arunachal Pradesh", "AR"), ("Assam", "AS"),
    ("Bihar", "BR"), ("Chhattisgarh", "CG"), ("Delhi", "DL"),
    ("Goa", "GA"), ("Gujarat", "GJ"), ("Haryana", "HR"),
    ("Himachal Pradesh", "HP"), ("Jharkhand", "JH"), ("Karnataka", "KA"),
    ("Kerala", "KL"), ("Madhya Pradesh", "MP"), ("Maharashtra", "MH"),
    ("Manipur", "MN"), ("Meghalaya", "ML"), ("Mizoram", "MZ"),
    ("Nagaland", "NL"), ("Odisha", "OD"), ("Punjab", "PB"),
    ("Rajasthan", "RJ"), ("Sikkim", "SK"), ("Tamil Nadu", "TN"),
    ("Telangana", "TS"), ("Tripura", "TR"), ("Uttar Pradesh", "UP"),
    ("Uttarakhand", "UK"), ("West Bengal", "WB"),
]

# Map state to (cities, pin_code_prefix)
STATE_CITIES: dict[str, list[tuple[str, str]]] = {
    "Maharashtra": [("Mumbai", "400"), ("Pune", "411"), ("Nagpur", "440"), ("Nashik", "422")],
    "Karnataka": [("Bengaluru", "560"), ("Mysuru", "570"), ("Hubli", "580")],
    "Tamil Nadu": [("Chennai", "600"), ("Coimbatore", "641"), ("Madurai", "625")],
    "Delhi": [("New Delhi", "110")],
    "Gujarat": [("Ahmedabad", "380"), ("Surat", "395"), ("Vadodara", "390")],
    "Telangana": [("Hyderabad", "500"), ("Warangal", "506")],
    "West Bengal": [("Kolkata", "700"), ("Howrah", "711")],
    "Uttar Pradesh": [("Lucknow", "226"), ("Noida", "201"), ("Varanasi", "221")],
    "Rajasthan": [("Jaipur", "302"), ("Udaipur", "313"), ("Jodhpur", "342")],
    "Kerala": [("Kochi", "682"), ("Thiruvananthapuram", "695")],
    "Punjab": [("Chandigarh", "160"), ("Amritsar", "143"), ("Ludhiana", "141")],
    "Madhya Pradesh": [("Bhopal", "462"), ("Indore", "452")],
    "Haryana": [("Gurugram", "122"), ("Faridabad", "121")],
    "Bihar": [("Patna", "800")],
    "Andhra Pradesh": [("Visakhapatnam", "530"), ("Vijayawada", "520")],
    "Odisha": [("Bhubaneswar", "751")],
    "Goa": [("Panaji", "403")],
    "Jharkhand": [("Ranchi", "834")],
    "Chhattisgarh": [("Raipur", "492")],
    "Assam": [("Guwahati", "781")],
}

_STREET_TYPES = [
    "Road", "Street", "Nagar", "Colony", "Layout", "Extension", "Marg",
    "Lane", "Chowk", "Gali", "Vihar", "Enclave", "Sector",
]


def generate_address(rng: random.Random) -> dict[str, str]:
    state_name, _code = rng.choice(INDIAN_STATES)
    cities = STATE_CITIES.get(state_name)
    if cities:
        city, pin_prefix = rng.choice(cities)
    else:
        city = state_name + " City"
        pin_prefix = str(rng.randint(100, 999))

    pin_suffix = str(rng.randint(0, 999)).zfill(3)
    pin_code = pin_prefix + pin_suffix

    house = str(rng.randint(1, 999))
    street_num = rng.randint(1, 20)
    street_type = rng.choice(_STREET_TYPES)
    address = f"{house}, {street_num}th {street_type}"

    return {
        "address": address,
        "city": city,
        "state": state_name,
        "pin_code": pin_code,
    }


# ---------------------------------------------------------------------------
# Indian DOB generator
# ---------------------------------------------------------------------------
def generate_dob(rng: random.Random, min_age: int = 18, max_age: int = 80) -> str:
    """Generate a date of birth as YYYY-MM-DD string."""
    import datetime

    today = datetime.date(2027, 1, 1)
    age = rng.randint(min_age, max_age)
    year = today.year - age
    month = rng.randint(1, 12)
    day = rng.randint(1, 28)  # safe for all months
    return f"{year:04d}-{month:02d}-{day:02d}"
