"""
DataTrust Sentinel — Connector SDK v1.0

Frozen contract. Python 3.11+, Pydantic v2.
All connectors must subclass BaseConnector and implement every abstract method.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


# ── Budget ────────────────────────────────────────────────────────────


class QueryBudget(BaseModel):
    """Resource limits for any query a connector executes."""

    timeout_s: float = Field(gt=0, description="Max wall-clock seconds for the query")
    max_rows_scanned: int | None = Field(
        default=None, ge=0, description="Row scan cap (None = unlimited)"
    )
    max_bytes: int | None = Field(
        default=None, ge=0, description="Byte read cap (None = unlimited)"
    )
    max_concurrency: int = Field(
        default=1, ge=1, description="Max parallel sub-queries"
    )


# ── Capabilities ──────────────────────────────────────────────────────


class ConnectorCapabilities(BaseModel):
    """Declares what a connector implementation supports."""

    supports_pushdown: bool = Field(
        default=False,
        description="Can push filter/aggregate predicates to the source engine",
    )
    supports_incremental: bool = Field(
        default=False, description="Can resume from a watermark for incremental scans"
    )
    supports_sampling: bool = Field(
        default=False, description="Can return a random sample natively"
    )
    supports_watermark: bool = Field(
        default=False,
        description="Can report a high-watermark value for change detection",
    )
    supported_file_formats: list[str] | None = Field(
        default=None,
        description="File formats the connector can read (e.g. ['parquet', 'csv', 'json'])",
    )


# ── Discovery models ─────────────────────────────────────────────────


class ColumnDataType(str, Enum):
    STRING = "string"
    INTEGER = "integer"
    FLOAT = "float"
    BOOLEAN = "boolean"
    DATE = "date"
    TIMESTAMP = "timestamp"
    BINARY = "binary"
    ARRAY = "array"
    MAP = "map"
    STRUCT = "struct"
    OTHER = "other"


class DiscoveredColumn(BaseModel):
    """A column found during asset discovery."""

    name: str
    data_type: str = Field(description="Native type string from the source")
    normalized_type: ColumnDataType = Field(
        description="Canonical type for cross-source comparisons"
    )
    ordinal_position: int = Field(ge=0)
    is_nullable: bool = True
    is_primary_key: bool = False
    comment: str | None = None


class DiscoveredAsset(BaseModel):
    """An asset (table, view, file, stream) found during discovery."""

    name: str
    fully_qualified_name: str = Field(
        description="Unique path: schema.table, bucket/key, topic, etc."
    )
    asset_type: str = Field(description="table | view | file | stream | api")
    columns: list[DiscoveredColumn] = Field(default_factory=list)
    row_count: int | None = None
    size_bytes: int | None = None
    metadata: dict[str, Any] = Field(
        default_factory=dict, description="Source-specific extra metadata"
    )


# ── Security posture ─────────────────────────────────────────────────


class SecurityPosture(BaseModel):
    """Security assessment of the source connection."""

    encryption_in_transit: bool
    encryption_at_rest: bool
    auth_method: str = Field(description="e.g. password, iam, oauth, kerberos")
    ssl_version: str | None = None
    certificate_expiry: str | None = Field(
        default=None, description="ISO-8601 date of cert expiry"
    )
    warnings: list[str] = Field(default_factory=list)


# ── Profile result ────────────────────────────────────────────────────


class ColumnProfileResult(BaseModel):
    """Profile statistics for a single column."""

    column_name: str
    null_count: int = 0
    distinct_count_approx: int | None = None
    min_value: str | None = None
    max_value: str | None = None
    mean: float | None = None
    stddev: float | None = None
    quantiles: list[float] | None = Field(
        default=None, description="[p25, p50, p75, p90, p95, p99]"
    )
    top_k: list[dict[str, Any]] | None = Field(
        default=None, description="[{value, count}, ...]"
    )
    sketch_bytes: bytes | None = Field(
        default=None, description="Serialized DataSketches blob"
    )
    sketch_type: str | None = Field(
        default=None, description="hll | kll | theta | cpc | frequent_items"
    )


class ProfileResult(BaseModel):
    """Full profile result for an asset."""

    asset_name: str
    row_count: int
    columns: list[ColumnProfileResult]
    mode: str = Field(description="full | incremental | sample")
    rows_scanned: int
    duration_s: float


# ── Check result ──────────────────────────────────────────────────────


class CheckStatus(str, Enum):
    PASSED = "passed"
    FAILED = "failed"
    ERROR = "error"


class CheckResult(BaseModel):
    """Result of running a compiled quality check against the source."""

    rule_id: str
    status: CheckStatus
    observed_value: str | None = None
    expected_value: str | None = None
    details: dict[str, Any] = Field(default_factory=dict)
    rows_scanned: int | None = None
    duration_s: float | None = None


# ── Sample row ────────────────────────────────────────────────────────


class SampleRow(BaseModel):
    """A single row from a sampled result set."""

    values: dict[str, Any] = Field(
        description="Column name → value (masked if masked=True was requested)"
    )


# ── Base connector ────────────────────────────────────────────────────


class BaseConnector(ABC):
    """
    Abstract base for all DataTrust Sentinel connectors.

    Every method that touches the data source accepts a QueryBudget.
    Implementations MUST respect budget limits and raise BudgetExceededError
    if any limit would be exceeded.
    """

    @abstractmethod
    def capabilities(self) -> ConnectorCapabilities:
        """Return the capabilities of this connector."""
        ...

    @abstractmethod
    async def test_connection(self) -> bool:
        """
        Verify that the source is reachable and credentials are valid.
        Returns True on success, raises on failure.
        """
        ...

    @abstractmethod
    async def discover(
        self, scope: str | None = None, budget: QueryBudget = QueryBudget(timeout_s=60)
    ) -> list[DiscoveredAsset]:
        """
        Discover assets in the source.

        Args:
            scope: Optional filter (schema glob, bucket prefix, topic pattern).
            budget: Resource limits for the discovery queries.
        """
        ...

    @abstractmethod
    async def security_posture(self) -> SecurityPosture:
        """Assess the security posture of the current connection."""
        ...

    @abstractmethod
    async def profile(
        self,
        asset: str,
        columns: list[str] | None,
        mode: str,
        budget: QueryBudget,
    ) -> ProfileResult:
        """
        Profile an asset, computing statistics for each column.

        Args:
            asset: Fully qualified asset name.
            columns: Specific columns to profile; None means all.
            mode: 'full', 'incremental', or 'sample'.
            budget: Resource limits.
        """
        ...

    @abstractmethod
    async def run_check(
        self,
        compiled_check: dict[str, Any],
        budget: QueryBudget,
    ) -> CheckResult:
        """
        Execute a compiled quality check against the source.

        Args:
            compiled_check: Check definition compiled by the rule engine,
                containing the query/predicate to evaluate.
            budget: Resource limits.
        """
        ...

    @abstractmethod
    async def sample(
        self,
        asset: str,
        n: int,
        masked: bool = True,
        budget: QueryBudget = QueryBudget(timeout_s=30),
    ) -> list[SampleRow]:
        """
        Return n sample rows from the asset.

        Args:
            asset: Fully qualified asset name.
            n: Number of rows to sample.
            masked: If True, apply masking policies to sensitive columns.
            budget: Resource limits.
        """
        ...

    @abstractmethod
    async def watermark(
        self,
        asset: str,
        budget: QueryBudget = QueryBudget(timeout_s=10),
    ) -> dict[str, Any]:
        """
        Return the current high-watermark for incremental processing.

        Returns a dict with at least:
            - watermark_column: str
            - watermark_value: Any (timestamp or sequence number)
            - as_of: str (ISO-8601 timestamp of when the watermark was read)
        """
        ...


class BudgetExceededError(Exception):
    """Raised when a query would exceed the allocated QueryBudget."""

    def __init__(self, limit_name: str, limit_value: Any, actual_value: Any) -> None:
        self.limit_name = limit_name
        self.limit_value = limit_value
        self.actual_value = actual_value
        super().__init__(
            f"Budget exceeded: {limit_name} limit={limit_value}, actual={actual_value}"
        )
