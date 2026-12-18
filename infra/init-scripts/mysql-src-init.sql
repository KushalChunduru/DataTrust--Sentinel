-- MySQL source database initialization
-- Creates read-only user for DataTrust Sentinel connectors (privacy-by-design)

CREATE USER IF NOT EXISTS 'src_readonly'@'%' IDENTIFIED BY 'src_readonly_dev';

GRANT SELECT ON enterprise_data.* TO 'src_readonly'@'%';

FLUSH PRIVILEGES;
