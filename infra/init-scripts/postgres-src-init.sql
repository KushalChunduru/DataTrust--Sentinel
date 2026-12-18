-- PostgreSQL source database initialization
-- Creates read-only user for DataTrust Sentinel connectors (privacy-by-design)

-- Create read-only role
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'src_readonly') THEN
        CREATE ROLE src_readonly WITH LOGIN PASSWORD 'src_readonly_dev';
    END IF;
END
$$;

-- Grant connect
GRANT CONNECT ON DATABASE enterprise_data TO src_readonly;

-- Grant usage on public schema
GRANT USAGE ON SCHEMA public TO src_readonly;

-- Grant SELECT on all existing tables
GRANT SELECT ON ALL TABLES IN SCHEMA public TO src_readonly;

-- Grant SELECT on future tables automatically
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO src_readonly;

-- Explicitly deny write operations
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM src_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM src_readonly;
