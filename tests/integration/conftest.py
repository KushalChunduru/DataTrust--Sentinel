"""Testcontainers fixtures for integration tests.

Provides Postgres, MySQL, MinIO, and Redis containers that start once
per test session and are torn down automatically.
"""

from __future__ import annotations

from typing import Any, Generator

import pytest

try:
    from testcontainers.postgres import PostgresContainer
except ImportError:
    PostgresContainer = None  # type: ignore[assignment,misc]

try:
    from testcontainers.mysql import MySqlContainer
except ImportError:
    MySqlContainer = None  # type: ignore[assignment,misc]

try:
    from testcontainers.redis import RedisContainer
except ImportError:
    RedisContainer = None  # type: ignore[assignment,misc]

try:
    from testcontainers.minio import MinioContainer
except ImportError:
    MinioContainer = None  # type: ignore[assignment,misc]


@pytest.fixture(scope="session")
def pg_container() -> Generator[Any, None, None]:
    if PostgresContainer is None:
        pytest.skip("testcontainers[postgres] not installed")
    with PostgresContainer("postgres:17", username="test", password="test", dbname="sentinel_test") as pg:
        yield pg


@pytest.fixture(scope="session")
def pg_url(pg_container: Any) -> str:
    return pg_container.get_connection_url()


@pytest.fixture(scope="session")
def mysql_container() -> Generator[Any, None, None]:
    if MySqlContainer is None:
        pytest.skip("testcontainers[mysql] not installed")
    with MySqlContainer("mysql:8.4", username="test", password="test", dbname="sentinel_test") as mysql:
        yield mysql


@pytest.fixture(scope="session")
def mysql_url(mysql_container: Any) -> str:
    return mysql_container.get_connection_url()


@pytest.fixture(scope="session")
def redis_container() -> Generator[Any, None, None]:
    if RedisContainer is None:
        pytest.skip("testcontainers[redis] not installed")
    with RedisContainer("redis:7") as redis:
        yield redis


@pytest.fixture(scope="session")
def redis_url(redis_container: Any) -> str:
    host = redis_container.get_container_host_ip()
    port = redis_container.get_exposed_port(6379)
    return f"redis://{host}:{port}/0"


@pytest.fixture(scope="session")
def minio_container() -> Generator[Any, None, None]:
    if MinioContainer is None:
        pytest.skip("testcontainers[minio] not installed")
    with MinioContainer("minio/minio:latest") as minio:
        yield minio
