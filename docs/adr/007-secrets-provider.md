# 7. Secrets Provider

Date: 2026-12-18

## Status
Accepted

## Context
Connectors need credentials for customer data sources, and NFR-SEC-06 forbids storing plaintext secrets in the database. Development needs a zero-dependency option, while production needs a managed secrets store.

## Decision
We define an abstract `SecretsProvider` interface with `get_secret(key) -> str`. Implementations are `EnvSecretsProvider` (MVP, reads environment variables), `VaultSecretsProvider` (HashiCorp Vault) and `AWSSecretsProvider` (AWS Secrets Manager). The database stores only secret references (keys), never values.

## Consequences
### Positive
- Satisfies NFR-SEC-06: no plaintext secrets in the database.
- Environment variables need no extra infrastructure for development and the MVP.
- Production can use Vault or AWS Secrets Manager without code changes outside the provider.

### Negative
- Environment variables offer no rotation, versioning or fine-grained audit.
- Three implementations must be maintained and tested.

### Risks
- Secrets could leak through logs, error messages or process environment dumps; they must be redacted.
- The env provider could be mistakenly used in production; deployment checks should flag this.
