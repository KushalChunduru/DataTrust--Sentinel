# Synthetic Enterprise Dataset Generator

Generates a realistic retail/banking dataset for testing DataTrust Sentinel's data quality and observability capabilities.

## Usage

```bash
python -m datagen generate --scale 100k --seed 42 --target postgres --connection-string "postgresql://..."
python -m datagen generate --scale 1m --seed 42 --target parquet --output-dir ./output
python -m datagen generate --scale 100k --seed 42 --target csv --output-dir ./output
```

## Schema (12 Tables)

```mermaid
erDiagram
    customers ||--o{ accounts : has
    customers ||--o{ orders : places
    branches ||--o{ employees : employs
    products ||--o{ orders : "ordered in"
    products ||--o{ order_items : "line item"
    orders ||--o{ order_items : contains
    orders ||--o{ payments : "paid by"
    orders ||--o{ shipments : "shipped via"
    accounts ||--o{ payments : "pays from"
    accounts ||--o{ transactions : records
    suppliers ||--o{ shipments : fulfills

    customers {
        int id PK
        string name
        string email
        string phone
        string aadhaar
        string pan
        date dob
        string address
        string city
        string state
        string pin_code
    }

    accounts {
        int id PK
        int customer_id FK
        string account_number
        string account_type
        decimal balance
        string ifsc
        string upi_id
        string status
    }

    branches {
        int id PK
        string name
        string ifsc_code
        string city
        string state
        int manager_id FK
    }

    products {
        int id PK
        string name
        string category
        decimal price
        string gstin
        string sku
        boolean is_active
    }

    orders {
        int id PK
        int customer_id FK
        int product_id FK
        int quantity
        decimal total_amount
        string status
        date order_date
    }

    order_items {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
        decimal line_total
    }

    payments {
        int id PK
        int order_id FK
        int account_id FK
        decimal amount
        string payment_method
        string card_number
        string status
    }

    transactions {
        int id PK
        int account_id FK
        decimal amount
        string txn_type
        string description
        decimal balance_after
        date txn_date
    }

    employees {
        int id PK
        string name
        string email
        int branch_id FK
        string role
        decimal salary
        date hire_date
    }

    suppliers {
        int id PK
        string name
        string contact_email
        string gstin
        string city
        string state
    }

    shipments {
        int id PK
        int order_id FK
        int supplier_id FK
        string tracking_number
        string status
    }

    audit_log {
        int id PK
        string table_name
        int record_id
        string action
        json old_values
        json new_values
        int user_id
    }
```

## Scale Ratios

| Scale | orders | transactions | customers | accounts | products | branches |
|-------|--------|-------------|-----------|----------|----------|----------|
| 100k  | 100K   | 100K        | 10K       | 15K      | 1K       | 50       |
| 1m    | 1M     | 1M          | 100K      | 150K     | 5K       | 200      |
| 10m   | 10M    | 10M         | 500K      | 750K     | 10K      | 500      |
| 50m   | 50M    | 50M         | 2M        | 3M       | 50K      | 1K       |

## Indian PII Generators

All PII is **fake but checksum-valid**:
- **Aadhaar**: 12 digits, first digit 2-9, Verhoeff check digit
- **PAN**: AAAAA9999A pattern with valid holder-type codes
- **GSTIN**: 15 chars with real state code (01-37), embedded PAN, check digit
- **IFSC**: AAAA0XXXXXX pattern with real bank codes
- **Mobile**: +91 followed by 10 digits (first digit 6-9)
- **UPI ID**: name@bankhandle
- **Card Numbers**: Luhn-valid with Visa/Mastercard/RuPay prefixes

## Partitioned Tables

`orders` and `transactions` use PostgreSQL declarative partitioning by month. Parquet output uses Hive-style `dt=YYYY-MM-DD` folders.

## PII Canary Set

The first 50 customers are "canaries" — their Aadhaar, PAN, and email SHA-256 hashes are stored in `canaries.sha256`. Used by the PII leak test (4.8/4.11) to verify raw PII never appears in API responses.

## Ground Truth Labels

`ground_truth_labels.csv` maps every column to its sensitivity label for evaluating the classification engine (4.8/4.9).
