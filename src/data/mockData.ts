import type {
  DataSource, Asset, ColumnProfile, QualityRule, Anomaly, TimeSeriesPoint,
  LineageNode, LineageEdge, ClassificationResult, Incident, User,
  AuditLogEntry, DomainHealth, DriftMetric,
} from './types'

export const dataSources: DataSource[] = [
  { id: 'ds-1', name: 'Production Postgres', type: 'PostgreSQL', host: 'prod-db.internal:5432', status: 'Connected', lastSync: '2026-12-16T08:30:00Z', assetCount: 142, environment: 'Production' },
  { id: 'ds-2', name: 'Fujitsu Enterprise PG', type: 'Fujitsu Enterprise Postgres', host: 'fujitsu-ep.internal:5432', status: 'Connected', lastSync: '2026-12-16T08:25:00Z', assetCount: 89, environment: 'Production' },
  { id: 'ds-3', name: 'Analytics Snowflake', type: 'Snowflake', host: 'org.snowflakecomputing.com', status: 'Connected', lastSync: '2026-12-16T07:00:00Z', assetCount: 234, environment: 'Production' },
  { id: 'ds-4', name: 'Marketing BigQuery', type: 'BigQuery', host: 'project-id.bigquery', status: 'Connected', lastSync: '2026-12-16T06:45:00Z', assetCount: 67, environment: 'Production' },
  { id: 'ds-5', name: 'Data Lake S3', type: 'S3', host: 's3://company-data-lake', status: 'Connected', lastSync: '2026-12-16T05:00:00Z', assetCount: 312, environment: 'Production' },
  { id: 'ds-6', name: 'User Activity MongoDB', type: 'MongoDB', host: 'mongo-cluster.internal:27017', status: 'Connected', lastSync: '2026-12-16T08:15:00Z', assetCount: 45, environment: 'Production' },
  { id: 'ds-7', name: 'Event Stream Kafka', type: 'Kafka', host: 'kafka-broker.internal:9092', status: 'Connected', lastSync: '2026-12-16T08:30:00Z', assetCount: 28, environment: 'Production' },
  { id: 'ds-8', name: 'Legacy Oracle', type: 'Oracle', host: 'oracle-db.internal:1521', status: 'Error', lastSync: '2026-12-15T23:00:00Z', assetCount: 56, environment: 'Production' },
  { id: 'ds-9', name: 'Staging MySQL', type: 'MySQL', host: 'staging-mysql.internal:3306', status: 'Connected', lastSync: '2026-12-16T08:00:00Z', assetCount: 93, environment: 'Staging' },
  { id: 'ds-10', name: 'ML Feature Store', type: 'Databricks', host: 'workspace.cloud.databricks.com', status: 'Connected', lastSync: '2026-12-16T07:30:00Z', assetCount: 78, environment: 'Production' },
]

const trendUp = [72, 74, 76, 78, 80, 82, 84, 85, 86, 87, 88, 89, 90, 91, 92]
const trendDown = [95, 94, 92, 90, 88, 85, 82, 78, 75, 72, 70, 68, 65, 63, 61]
const trendStable = [88, 87, 89, 88, 90, 89, 88, 90, 89, 88, 89, 90, 88, 89, 88]
const trendVolatile = [85, 78, 90, 72, 88, 65, 92, 70, 85, 60, 88, 75, 82, 68, 79]

export const assets: Asset[] = [
  { id: 'a-1', name: 'orders', fullName: 'prod.public.orders', sourceId: 'ds-1', sourceName: 'Production Postgres', sourceType: 'PostgreSQL', database: 'prod', schema: 'public', type: 'table', domain: 'Finance', trustScore: 92, trustScoreTrend: trendUp, rowCount: 2450000, columnCount: 18, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T08:00:00Z', owner: 'Sarah Chen', tags: ['critical', 'finance'] },
  { id: 'a-2', name: 'customers', fullName: 'prod.public.customers', sourceId: 'ds-1', sourceName: 'Production Postgres', sourceType: 'PostgreSQL', database: 'prod', schema: 'public', type: 'table', domain: 'Customer 360', trustScore: 87, trustScoreTrend: trendStable, rowCount: 890000, columnCount: 24, sensitivityLabel: 'Restricted', lastProfiled: '2026-12-16T08:00:00Z', owner: 'Mike Johnson', tags: ['pii', 'gdpr'] },
  { id: 'a-3', name: 'transactions', fullName: 'prod.finance.transactions', sourceId: 'ds-2', sourceName: 'Fujitsu Enterprise PG', sourceType: 'Fujitsu Enterprise Postgres', database: 'prod', schema: 'finance', type: 'table', domain: 'Finance', trustScore: 61, trustScoreTrend: trendDown, rowCount: 15600000, columnCount: 22, sensitivityLabel: 'Restricted', lastProfiled: '2026-12-16T07:30:00Z', owner: 'Sarah Chen', tags: ['critical', 'pci'] },
  { id: 'a-4', name: 'products', fullName: 'prod.catalog.products', sourceId: 'ds-1', sourceName: 'Production Postgres', sourceType: 'PostgreSQL', database: 'prod', schema: 'catalog', type: 'table', domain: 'Product', trustScore: 95, trustScoreTrend: trendUp, rowCount: 45000, columnCount: 15, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T08:00:00Z', owner: 'Lisa Wang', tags: ['catalog'] },
  { id: 'a-5', name: 'user_events', fullName: 'analytics.events.user_events', sourceId: 'ds-3', sourceName: 'Analytics Snowflake', sourceType: 'Snowflake', database: 'analytics', schema: 'events', type: 'table', domain: 'Analytics', trustScore: 79, trustScoreTrend: trendVolatile, rowCount: 125000000, columnCount: 32, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T06:00:00Z', owner: 'James Lee', tags: ['high-volume'] },
  { id: 'a-6', name: 'orders_daily', fullName: 'analytics.agg.orders_daily', sourceId: 'ds-3', sourceName: 'Analytics Snowflake', sourceType: 'Snowflake', database: 'analytics', schema: 'agg', type: 'view', domain: 'Finance', trustScore: 61, trustScoreTrend: trendDown, rowCount: 365000, columnCount: 12, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T06:00:00Z', owner: 'Sarah Chen', tags: ['derived', 'finance'] },
  { id: 'a-7', name: 'campaign_metrics', fullName: 'marketing.reports.campaign_metrics', sourceId: 'ds-4', sourceName: 'Marketing BigQuery', sourceType: 'BigQuery', database: 'marketing', schema: 'reports', type: 'table', domain: 'Marketing', trustScore: 88, trustScoreTrend: trendStable, rowCount: 234000, columnCount: 20, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T06:00:00Z', owner: 'Emily Davis', tags: ['marketing'] },
  { id: 'a-8', name: 'raw_events', fullName: 's3://data-lake/raw/events/', sourceId: 'ds-5', sourceName: 'Data Lake S3', sourceType: 'S3', database: 'data-lake', schema: 'raw', type: 'file', domain: 'Analytics', trustScore: 73, trustScoreTrend: trendVolatile, rowCount: 500000000, columnCount: 28, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T04:00:00Z', owner: 'James Lee', tags: ['raw', 'high-volume'] },
  { id: 'a-9', name: 'user_sessions', fullName: 'activity.sessions', sourceId: 'ds-6', sourceName: 'User Activity MongoDB', sourceType: 'MongoDB', database: 'activity', schema: 'sessions', type: 'table', domain: 'Analytics', trustScore: 82, trustScoreTrend: trendUp, rowCount: 3200000, columnCount: 16, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T08:00:00Z', owner: 'James Lee', tags: ['nosql'] },
  { id: 'a-10', name: 'click_stream', fullName: 'events.click_stream', sourceId: 'ds-7', sourceName: 'Event Stream Kafka', sourceType: 'Kafka', database: 'events', schema: 'stream', type: 'table', domain: 'Analytics', trustScore: 76, trustScoreTrend: trendVolatile, rowCount: 0, columnCount: 14, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T08:30:00Z', owner: 'James Lee', tags: ['streaming'] },
  { id: 'a-11', name: 'employees', fullName: 'hr.public.employees', sourceId: 'ds-8', sourceName: 'Legacy Oracle', sourceType: 'Oracle', database: 'hr', schema: 'public', type: 'table', domain: 'HR', trustScore: 68, trustScoreTrend: trendDown, rowCount: 12500, columnCount: 35, sensitivityLabel: 'Restricted', lastProfiled: '2026-12-15T22:00:00Z', owner: 'HR Admin', tags: ['pii', 'hr'] },
  { id: 'a-12', name: 'inventory', fullName: 'staging.warehouse.inventory', sourceId: 'ds-9', sourceName: 'Staging MySQL', sourceType: 'MySQL', database: 'staging', schema: 'warehouse', type: 'table', domain: 'Supply Chain', trustScore: 91, trustScoreTrend: trendUp, rowCount: 78000, columnCount: 14, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T07:30:00Z', owner: 'Tom Wilson', tags: ['supply-chain'] },
  { id: 'a-13', name: 'ml_features', fullName: 'features.user_features', sourceId: 'ds-10', sourceName: 'ML Feature Store', sourceType: 'Databricks', database: 'features', schema: 'user_features', type: 'table', domain: 'ML', trustScore: 84, trustScoreTrend: trendStable, rowCount: 890000, columnCount: 48, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T07:00:00Z', owner: 'Data Science Team', tags: ['ml', 'features'] },
  { id: 'a-14', name: 'payment_methods', fullName: 'prod.payments.payment_methods', sourceId: 'ds-2', sourceName: 'Fujitsu Enterprise PG', sourceType: 'Fujitsu Enterprise Postgres', database: 'prod', schema: 'payments', type: 'table', domain: 'Finance', trustScore: 94, trustScoreTrend: trendUp, rowCount: 670000, columnCount: 10, sensitivityLabel: 'Restricted', lastProfiled: '2026-12-16T07:30:00Z', owner: 'Sarah Chen', tags: ['pci', 'critical'] },
  { id: 'a-15', name: 'customer_360_view', fullName: 'analytics.crm.customer_360_view', sourceId: 'ds-3', sourceName: 'Analytics Snowflake', sourceType: 'Snowflake', database: 'analytics', schema: 'crm', type: 'view', domain: 'Customer 360', trustScore: 85, trustScoreTrend: trendStable, rowCount: 890000, columnCount: 42, sensitivityLabel: 'Restricted', lastProfiled: '2026-12-16T06:00:00Z', owner: 'Mike Johnson', tags: ['derived', 'pii'] },
  { id: 'a-16', name: 'shipping_records', fullName: 'prod.logistics.shipping_records', sourceId: 'ds-1', sourceName: 'Production Postgres', sourceType: 'PostgreSQL', database: 'prod', schema: 'logistics', type: 'table', domain: 'Supply Chain', trustScore: 90, trustScoreTrend: trendUp, rowCount: 4500000, columnCount: 20, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T08:00:00Z', owner: 'Tom Wilson', tags: ['logistics'] },
  { id: 'a-17', name: 'support_tickets', fullName: 'prod.support.tickets', sourceId: 'ds-1', sourceName: 'Production Postgres', sourceType: 'PostgreSQL', database: 'prod', schema: 'support', type: 'table', domain: 'Customer 360', trustScore: 83, trustScoreTrend: trendStable, rowCount: 234000, columnCount: 18, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T08:00:00Z', owner: 'Support Lead', tags: ['support'] },
  { id: 'a-18', name: 'revenue_forecast', fullName: 'analytics.finance.revenue_forecast', sourceId: 'ds-3', sourceName: 'Analytics Snowflake', sourceType: 'Snowflake', database: 'analytics', schema: 'finance', type: 'view', domain: 'Finance', trustScore: 77, trustScoreTrend: trendVolatile, rowCount: 12000, columnCount: 8, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T06:00:00Z', owner: 'Sarah Chen', tags: ['forecast'] },
  { id: 'a-19', name: 'ad_impressions', fullName: 'marketing.ads.impressions', sourceId: 'ds-4', sourceName: 'Marketing BigQuery', sourceType: 'BigQuery', database: 'marketing', schema: 'ads', type: 'table', domain: 'Marketing', trustScore: 86, trustScoreTrend: trendStable, rowCount: 89000000, columnCount: 16, sensitivityLabel: 'Internal', lastProfiled: '2026-12-16T06:00:00Z', owner: 'Emily Davis', tags: ['marketing', 'high-volume'] },
  { id: 'a-20', name: 'fraud_scores', fullName: 'ml.risk.fraud_scores', sourceId: 'ds-10', sourceName: 'ML Feature Store', sourceType: 'Databricks', database: 'ml', schema: 'risk', type: 'table', domain: 'ML', trustScore: 89, trustScoreTrend: trendUp, rowCount: 2450000, columnCount: 12, sensitivityLabel: 'Confidential', lastProfiled: '2026-12-16T07:00:00Z', owner: 'Data Science Team', tags: ['ml', 'risk'] },
  ...Array.from({ length: 30 }, (_, i) => ({
    id: `a-${21 + i}`,
    name: ['dim_date', 'dim_geography', 'fact_sales', 'dim_product_category', 'stg_orders', 'stg_customers', 'rpt_daily_revenue', 'dim_currency', 'fact_inventory', 'bridge_order_product', 'dim_supplier', 'fact_web_traffic', 'rpt_customer_ltv', 'dim_channel', 'fact_returns', 'stg_transactions', 'rpt_monthly_summary', 'dim_employee', 'fact_support_resolution', 'bridge_customer_segment', 'dim_region', 'fact_campaign_response', 'rpt_pipeline_health', 'dim_time', 'fact_logins', 'stg_raw_events', 'rpt_anomaly_summary', 'dim_data_source', 'fact_quality_checks', 'rpt_compliance'][i],
    fullName: `analytics.warehouse.${['dim_date', 'dim_geography', 'fact_sales', 'dim_product_category', 'stg_orders', 'stg_customers', 'rpt_daily_revenue', 'dim_currency', 'fact_inventory', 'bridge_order_product', 'dim_supplier', 'fact_web_traffic', 'rpt_customer_ltv', 'dim_channel', 'fact_returns', 'stg_transactions', 'rpt_monthly_summary', 'dim_employee', 'fact_support_resolution', 'bridge_customer_segment', 'dim_region', 'fact_campaign_response', 'rpt_pipeline_health', 'dim_time', 'fact_logins', 'stg_raw_events', 'rpt_anomaly_summary', 'dim_data_source', 'fact_quality_checks', 'rpt_compliance'][i]}`,
    sourceId: 'ds-3',
    sourceName: 'Analytics Snowflake',
    sourceType: 'Snowflake' as const,
    database: 'analytics',
    schema: 'warehouse',
    type: 'table' as const,
    domain: ['Finance', 'Customer 360', 'Analytics', 'Product', 'Marketing', 'Supply Chain', 'HR', 'ML'][i % 8],
    trustScore: 70 + Math.floor(Math.random() * 25),
    trustScoreTrend: [trendUp, trendStable, trendDown, trendVolatile][i % 4],
    rowCount: Math.floor(Math.random() * 10000000),
    columnCount: 8 + Math.floor(Math.random() * 30),
    sensitivityLabel: (['Public', 'Internal', 'Confidential', 'Internal'] as const)[i % 4],
    lastProfiled: '2026-12-16T06:00:00Z',
    owner: ['Sarah Chen', 'Mike Johnson', 'James Lee', 'Emily Davis'][i % 4],
    tags: ['warehouse'],
  })),
]

export const columnProfiles: ColumnProfile[] = [
  { id: 'cp-1', assetId: 'a-1', name: 'order_id', dataType: 'bigint', nullPercent: 0, distinctCount: 2450000, min: 1, max: 2450000, mean: 1225000, stddev: 707106, topValues: [], histogram: [245000, 245000, 245000, 245000, 245000, 245000, 245000, 245000, 245000, 245000], sensitivityLabel: 'Internal', piiType: null, piiConfidence: null },
  { id: 'cp-2', assetId: 'a-1', name: 'customer_id', dataType: 'bigint', nullPercent: 0.1, distinctCount: 780000, min: 1, max: 890000, mean: 445000, stddev: 257000, topValues: [{ value: '10042', count: 156 }, { value: '20891', count: 143 }], histogram: [78000, 82000, 76000, 80000, 79000, 81000, 77000, 83000, 78000, 76000], sensitivityLabel: 'Internal', piiType: null, piiConfidence: null },
  { id: 'cp-3', assetId: 'a-1', name: 'customer_email', dataType: 'varchar(255)', nullPercent: 2.3, distinctCount: 785000, min: null, max: null, mean: null, stddev: null, topValues: [{ value: 'j***@***.com', count: 12 }, { value: 's***@***.com', count: 8 }], histogram: [], sensitivityLabel: 'Confidential', piiType: 'Email', piiConfidence: 0.98 },
  { id: 'cp-4', assetId: 'a-1', name: 'order_date', dataType: 'timestamp', nullPercent: 0, distinctCount: 1095, min: '2024-01-01', max: '2026-12-16', mean: null, stddev: null, topValues: [{ value: '2026-12-15', count: 8900 }, { value: '2026-12-14', count: 8750 }], histogram: [220000, 235000, 248000, 260000, 275000, 290000, 305000, 310000, 315000, 312000], sensitivityLabel: 'Public', piiType: null, piiConfidence: null },
  { id: 'cp-5', assetId: 'a-1', name: 'total_amount', dataType: 'decimal(12,2)', nullPercent: 0, distinctCount: 45000, min: 0.99, max: 24999.99, mean: 156.42, stddev: 312.5, topValues: [{ value: '49.99', count: 23400 }, { value: '99.99', count: 18900 }], histogram: [1200000, 650000, 320000, 150000, 65000, 32000, 18000, 8000, 4000, 3000], sensitivityLabel: 'Internal', piiType: null, piiConfidence: null },
  { id: 'cp-6', assetId: 'a-1', name: 'currency_code', dataType: 'varchar(3)', nullPercent: 0, distinctCount: 4, min: null, max: null, mean: null, stddev: null, topValues: [{ value: 'USD', count: 1500000 }, { value: 'EUR', count: 500000 }, { value: 'GBP', count: 300000 }, { value: 'INR', count: 150000 }], histogram: [], sensitivityLabel: 'Public', piiType: null, piiConfidence: null },
  { id: 'cp-7', assetId: 'a-1', name: 'status', dataType: 'varchar(20)', nullPercent: 0, distinctCount: 5, min: null, max: null, mean: null, stddev: null, topValues: [{ value: 'completed', count: 1800000 }, { value: 'pending', count: 350000 }, { value: 'shipped', count: 200000 }, { value: 'cancelled', count: 80000 }, { value: 'refunded', count: 20000 }], histogram: [], sensitivityLabel: 'Public', piiType: null, piiConfidence: null },
  { id: 'cp-8', assetId: 'a-1', name: 'shipping_address', dataType: 'text', nullPercent: 5.2, distinctCount: 720000, min: null, max: null, mean: null, stddev: null, topValues: [{ value: '123 M*** St, ***', count: 3 }], histogram: [], sensitivityLabel: 'Confidential', piiType: 'Address', piiConfidence: 0.95 },
  { id: 'cp-9', assetId: 'a-1', name: 'phone_number', dataType: 'varchar(20)', nullPercent: 12.4, distinctCount: 650000, min: null, max: null, mean: null, stddev: null, topValues: [{ value: '+1-***-***-1234', count: 2 }], histogram: [], sensitivityLabel: 'Confidential', piiType: 'Phone', piiConfidence: 0.96 },
  { id: 'cp-10', assetId: 'a-1', name: 'payment_method', dataType: 'varchar(30)', nullPercent: 0.3, distinctCount: 6, min: null, max: null, mean: null, stddev: null, topValues: [{ value: 'credit_card', count: 1400000 }, { value: 'debit_card', count: 600000 }, { value: 'bank_transfer', count: 250000 }, { value: 'wallet', count: 150000 }], histogram: [], sensitivityLabel: 'Internal', piiType: null, piiConfidence: null },
  { id: 'cp-11', assetId: 'a-2', name: 'customer_id', dataType: 'bigint', nullPercent: 0, distinctCount: 890000, min: 1, max: 890000, mean: 445000, stddev: 257000, topValues: [], histogram: [89000, 89000, 89000, 89000, 89000, 89000, 89000, 89000, 89000, 89000], sensitivityLabel: 'Internal', piiType: null, piiConfidence: null },
  { id: 'cp-12', assetId: 'a-2', name: 'email', dataType: 'varchar(255)', nullPercent: 0, distinctCount: 890000, min: null, max: null, mean: null, stddev: null, topValues: [{ value: 'j***@***.com', count: 1 }], histogram: [], sensitivityLabel: 'Confidential', piiType: 'Email', piiConfidence: 0.99 },
  { id: 'cp-13', assetId: 'a-2', name: 'full_name', dataType: 'varchar(200)', nullPercent: 0.5, distinctCount: 845000, min: null, max: null, mean: null, stddev: null, topValues: [{ value: 'J*** D***', count: 45 }], histogram: [], sensitivityLabel: 'Confidential', piiType: 'Person Name', piiConfidence: 0.97 },
  { id: 'cp-14', assetId: 'a-2', name: 'ssn', dataType: 'varchar(11)', nullPercent: 15.0, distinctCount: 756500, min: null, max: null, mean: null, stddev: null, topValues: [{ value: '***-**-1234', count: 1 }], histogram: [], sensitivityLabel: 'Restricted', piiType: 'SSN', piiConfidence: 0.99 },
  { id: 'cp-15', assetId: 'a-2', name: 'date_of_birth', dataType: 'date', nullPercent: 3.2, distinctCount: 25000, min: '1930-01-01', max: '2008-12-31', mean: null, stddev: null, topValues: [], histogram: [12000, 25000, 89000, 120000, 150000, 165000, 145000, 98000, 56000, 30000], sensitivityLabel: 'Confidential', piiType: 'Date of Birth', piiConfidence: 0.92 },
]

export const qualityRules: QualityRule[] = [
  { id: 'r-1', name: 'Not Null Check: order_id', type: 'built-in', category: 'Null Check', dimension: 'Completeness', severity: 'Critical', definition: 'expect_column_values_to_not_be_null(column="order_id")', assetId: 'a-1', assetName: 'orders', columnName: 'order_id', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: true },
  { id: 'r-2', name: 'Range Check: total_amount', type: 'built-in', category: 'Range Check', dimension: 'Validity', severity: 'High', definition: 'expect_column_values_to_be_between(column="total_amount", min=0, max=100000)', assetId: 'a-1', assetName: 'orders', columnName: 'total_amount', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 99.8, isActive: true },
  { id: 'r-3', name: 'Set Membership: currency_code', type: 'built-in', category: 'Set Membership', dimension: 'Validity', severity: 'High', definition: 'expect_column_values_to_be_in_set(column="currency_code", value_set=["USD","EUR","GBP","INR"])', assetId: 'a-1', assetName: 'orders', columnName: 'currency_code', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: true },
  { id: 'r-4', name: 'Uniqueness: order_id', type: 'built-in', category: 'Uniqueness', dimension: 'Uniqueness', severity: 'Critical', definition: 'expect_column_values_to_be_unique(column="order_id")', assetId: 'a-1', assetName: 'orders', columnName: 'order_id', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: true },
  { id: 'r-5', name: 'Freshness Check: orders', type: 'built-in', category: 'Recency', dimension: 'Timeliness', severity: 'High', definition: 'expect_table_row_count_to_increase(min_increase=100, period="1h")', assetId: 'a-1', assetName: 'orders', columnName: null, lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 98.5, isActive: true },
  { id: 'r-6', name: 'Volume Check: orders', type: 'built-in', category: 'Volume', dimension: 'Completeness', severity: 'Medium', definition: 'expect_table_row_count_to_be_between(min=2400000, max=2600000)', assetId: 'a-1', assetName: 'orders', columnName: null, lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 97.0, isActive: true },
  { id: 'r-7', name: 'Null Rate: customer_id ≤ 1%', type: 'built-in', category: 'Null Check', dimension: 'Completeness', severity: 'Critical', definition: 'expect_column_values_to_not_be_null(column="customer_id", mostly=0.99)', assetId: 'a-3', assetName: 'transactions', columnName: 'customer_id', lastResult: 'Fail', lastRun: '2026-12-16T07:30:00Z', passRate: 66.0, isActive: true },
  { id: 'r-8', name: 'Regex: email format', type: 'built-in', category: 'Regex Match', dimension: 'Validity', severity: 'Medium', definition: 'expect_column_values_to_match_regex(column="email", regex="^[\\w.-]+@[\\w.-]+\\.\\w+$")', assetId: 'a-2', assetName: 'customers', columnName: 'email', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 99.2, isActive: true },
  { id: 'r-9', name: 'Referential Integrity: orders.customer_id', type: 'built-in', category: 'Referential Integrity', dimension: 'Consistency', severity: 'High', definition: 'expect_column_pair_values_A_to_be_a_subset_of_B(column_A="customer_id", column_B="customers.customer_id")', assetId: 'a-1', assetName: 'orders', columnName: 'customer_id', lastResult: 'Warning', lastRun: '2026-12-16T08:00:00Z', passRate: 99.1, isActive: true },
  { id: 'r-10', name: 'Custom: Daily revenue variance ≤ 20%', type: 'custom', category: 'Custom SQL', dimension: 'Accuracy', severity: 'High', definition: 'SELECT CASE WHEN ABS(today_rev - avg_30d) / avg_30d > 0.2 THEN 1 ELSE 0 END AS failed FROM ...', assetId: 'a-6', assetName: 'orders_daily', columnName: null, lastResult: 'Fail', lastRun: '2026-12-16T06:00:00Z', passRate: 85.0, isActive: true },
  { id: 'r-11', name: 'No future dates: order_date', type: 'built-in', category: 'Range Check', dimension: 'Validity', severity: 'Medium', definition: 'expect_column_values_to_be_between(column="order_date", max="now()")', assetId: 'a-1', assetName: 'orders', columnName: 'order_date', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: true },
  { id: 'r-12', name: 'AI: amount should be > 0', type: 'ai-suggested', category: 'Range Check', dimension: 'Validity', severity: 'Medium', definition: 'expect_column_values_to_be_greater_than(column="total_amount", value=0)', assetId: 'a-3', assetName: 'transactions', columnName: 'total_amount', lastResult: 'Pass', lastRun: '2026-12-16T07:30:00Z', passRate: 99.5, isActive: true },
  { id: 'r-13', name: 'AI: status in valid set', type: 'ai-suggested', category: 'Set Membership', dimension: 'Validity', severity: 'Low', definition: 'expect_column_values_to_be_in_set(column="status", value_set=["completed","pending","shipped","cancelled","refunded"])', assetId: 'a-1', assetName: 'orders', columnName: 'status', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: false },
  { id: 'r-14', name: 'AI: age between 0 and 120', type: 'ai-suggested', category: 'Range Check', dimension: 'Validity', severity: 'Low', definition: 'expect_column_values_to_be_between(column="age", min=0, max=120)', assetId: 'a-2', assetName: 'customers', columnName: 'date_of_birth', lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: false },
  { id: 'r-15', name: 'Schema Stability: transactions', type: 'built-in', category: 'Schema Check', dimension: 'Consistency', severity: 'Critical', definition: 'expect_table_columns_to_match_set(column_set=[...22 columns])', assetId: 'a-3', assetName: 'transactions', columnName: null, lastResult: 'Fail', lastRun: '2026-12-16T07:30:00Z', passRate: 95.0, isActive: true },
  { id: 'r-16', name: 'Custom: No duplicate transactions per day', type: 'custom', category: 'Custom SQL', dimension: 'Uniqueness', severity: 'High', definition: 'SELECT COUNT(*) FROM transactions GROUP BY txn_id, txn_date HAVING COUNT(*) > 1', assetId: 'a-3', assetName: 'transactions', columnName: null, lastResult: 'Pass', lastRun: '2026-12-16T07:30:00Z', passRate: 99.9, isActive: true },
  { id: 'r-17', name: 'PII Masking Compliance', type: 'built-in', category: 'Classification', dimension: 'Accuracy', severity: 'Critical', definition: 'All PII columns must have sensitivity labels assigned', assetId: 'a-2', assetName: 'customers', columnName: null, lastResult: 'Pass', lastRun: '2026-12-16T08:00:00Z', passRate: 100, isActive: true },
]

function generateTimeSeries(days: number, baseValue: number, variance: number, anomalyDay?: number): TimeSeriesPoint[] {
  const points: TimeSeriesPoint[] = []
  const now = new Date('2026-12-16')
  for (let i = days; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const seasonal = Math.sin((i % 7) * Math.PI / 3.5) * variance * 0.3
    const trend = (days - i) * 0.01
    const noise = (Math.random() - 0.5) * variance * 0.5
    let value = baseValue + seasonal + trend + noise
    const expected = baseValue + seasonal + trend
    const isAnomaly = anomalyDay !== undefined && i === anomalyDay
    if (isAnomaly) value = expected + variance * 3
    points.push({
      date: d.toISOString().split('T')[0],
      value: Math.round(value * 100) / 100,
      expected: Math.round(expected * 100) / 100,
      upperBound: Math.round((expected + variance * 1.5) * 100) / 100,
      lowerBound: Math.round((expected - variance * 1.5) * 100) / 100,
      isAnomaly,
    })
  }
  return points
}

export const anomalyTimeSeries: Record<string, TimeSeriesPoint[]> = {
  'null_rate_customer_id': generateTimeSeries(90, 0.1, 2, 5),
  'row_count_orders': generateTimeSeries(90, 8500, 500, 12),
  'mean_total_amount': generateTimeSeries(90, 156, 20),
  'distinct_count_currency': generateTimeSeries(90, 4, 0.5),
  'freshness_orders_daily': generateTimeSeries(90, 60, 15, 3),
}

export const anomalies: Anomaly[] = [
  { id: 'an-1', assetId: 'a-3', assetName: 'transactions', columnName: 'customer_id', metricName: 'Null Rate', severity: 'Critical', detectedAt: '2026-12-16T07:35:00Z', expectedValue: 0.1, actualValue: 34.2, explanation: 'Upstream table raw_events had a schema change at 02:14 UTC — column cust_id was renamed to customer_identifier. The join in pipeline etl_orders now produces NULLs. Change was deployed in commit abc123 by user DevOps Bot.', feedback: null, status: 'Active', rootCauses: ['Schema change in raw_events (cust_id → customer_identifier)', 'Pipeline etl_orders join failure'] },
  { id: 'an-2', assetId: 'a-6', assetName: 'orders_daily', columnName: null, metricName: 'Row Count', severity: 'High', detectedAt: '2026-12-16T06:15:00Z', expectedValue: 8500, actualValue: 2100, explanation: 'The daily aggregation pipeline failed to process records from 3 AM to 6 AM due to the upstream transactions table having elevated null rates in customer_id. The WHERE clause filters out null customer_id rows, reducing output volume by 75%.', feedback: null, status: 'Active', rootCauses: ['Upstream anomaly in transactions.customer_id', 'Pipeline etl_orders_daily WHERE clause'] },
  { id: 'an-3', assetId: 'a-5', assetName: 'user_events', columnName: 'event_type', metricName: 'Distinct Count', severity: 'Medium', detectedAt: '2026-12-15T22:00:00Z', expectedValue: 45, actualValue: 78, explanation: 'A new SDK version (v3.2.0) was deployed to mobile apps, introducing 33 new event types. This is likely expected behavior from the mobile team release.', feedback: 'TP', status: 'Active', rootCauses: ['Mobile SDK v3.2.0 deployment'] },
  { id: 'an-4', assetId: 'a-8', assetName: 'raw_events', columnName: null, metricName: 'Volume', severity: 'High', detectedAt: '2026-12-15T18:00:00Z', expectedValue: 15000000, actualValue: 8200000, explanation: 'S3 ingestion pipeline experienced a 45% volume drop between 14:00 and 18:00 UTC. The Kafka consumer group lag increased to 2.3 million messages during this period, suggesting a consumer scaling issue.', feedback: null, status: 'Active', rootCauses: ['Kafka consumer group lag', 'Possible pod scaling failure'] },
  { id: 'an-5', assetId: 'a-11', assetName: 'employees', columnName: 'salary', metricName: 'Mean', severity: 'Low', detectedAt: '2026-12-15T12:00:00Z', expectedValue: 85000, actualValue: 92000, explanation: 'Year-end salary adjustments were applied in bulk, increasing the mean salary. This appears to be an expected annual event.', feedback: 'FP', status: 'Resolved', rootCauses: ['Annual salary adjustment batch'] },
  { id: 'an-6', assetId: 'a-7', assetName: 'campaign_metrics', columnName: 'impressions', metricName: 'Distribution Shift', severity: 'Medium', detectedAt: '2026-12-14T10:00:00Z', expectedValue: 50000, actualValue: 125000, explanation: 'Holiday campaign "Winter Sale 2026" launched on Dec 14, causing a 150% spike in ad impressions. The distribution shifted significantly (PSI = 0.42) but is consistent with the marketing calendar.', feedback: 'FP', status: 'Resolved', rootCauses: ['Holiday campaign launch'] },
  { id: 'an-7', assetId: 'a-18', assetName: 'revenue_forecast', columnName: 'forecast_amount', metricName: 'Drift (PSI)', severity: 'High', detectedAt: '2026-12-16T06:30:00Z', expectedValue: 0.05, actualValue: 0.38, explanation: null, feedback: null, status: 'Active', rootCauses: [] },
]

export const lineageNodes: LineageNode[] = [
  { id: 'ln-1', label: 'PostgreSQL\nprod.public.orders', type: 'source', sourceType: 'PostgreSQL', trustScore: 92, sensitivityLabel: 'Confidential' },
  { id: 'ln-2', label: 'PostgreSQL\nprod.public.customers', type: 'source', sourceType: 'PostgreSQL', trustScore: 87, sensitivityLabel: 'Restricted' },
  { id: 'ln-3', label: 'Fujitsu EP\nprod.finance.transactions', type: 'source', sourceType: 'Fujitsu Enterprise Postgres', trustScore: 61, sensitivityLabel: 'Restricted' },
  { id: 'ln-4', label: 'S3\nraw_events/', type: 'source', sourceType: 'S3', trustScore: 73, sensitivityLabel: 'Confidential' },
  { id: 'ln-5', label: 'Kafka\nclick_stream', type: 'source', sourceType: 'Kafka', trustScore: 76, sensitivityLabel: 'Internal' },
  { id: 'ln-6', label: 'etl_orders', type: 'transform', trustScore: 85, sensitivityLabel: 'Confidential' },
  { id: 'ln-7', label: 'etl_customers', type: 'transform', trustScore: 88, sensitivityLabel: 'Restricted' },
  { id: 'ln-8', label: 'etl_events', type: 'transform', trustScore: 78, sensitivityLabel: 'Confidential' },
  { id: 'ln-9', label: 'stg_orders', type: 'table', trustScore: 90, sensitivityLabel: 'Confidential' },
  { id: 'ln-10', label: 'stg_customers', type: 'table', trustScore: 86, sensitivityLabel: 'Restricted' },
  { id: 'ln-11', label: 'stg_events', type: 'table', trustScore: 75, sensitivityLabel: 'Confidential' },
  { id: 'ln-12', label: 'fact_orders', type: 'table', trustScore: 88, sensitivityLabel: 'Confidential' },
  { id: 'ln-13', label: 'dim_customers', type: 'table', trustScore: 85, sensitivityLabel: 'Restricted' },
  { id: 'ln-14', label: 'orders_daily', type: 'view', trustScore: 61, sensitivityLabel: 'Internal' },
  { id: 'ln-15', label: 'customer_360_view', type: 'view', trustScore: 85, sensitivityLabel: 'Restricted' },
  { id: 'ln-16', label: 'revenue_forecast', type: 'view', trustScore: 77, sensitivityLabel: 'Confidential' },
  { id: 'ln-17', label: 'fraud_scores', type: 'table', trustScore: 89, sensitivityLabel: 'Confidential' },
  { id: 'ln-18', label: 'ml_features', type: 'table', trustScore: 84, sensitivityLabel: 'Confidential' },
  { id: 'ln-19', label: 'Executive Dashboard', type: 'dashboard', trustScore: 82, sensitivityLabel: 'Confidential' },
  { id: 'ln-20', label: 'Finance Report', type: 'dashboard', trustScore: 79, sensitivityLabel: 'Confidential' },
  { id: 'ln-21', label: 'Customer Analytics', type: 'dashboard', trustScore: 83, sensitivityLabel: 'Restricted' },
  { id: 'ln-22', label: 'campaign_metrics', type: 'table', trustScore: 88, sensitivityLabel: 'Internal' },
]

export const lineageEdges: LineageEdge[] = [
  { id: 'le-1', source: 'ln-1', target: 'ln-6', jobName: 'etl_orders' },
  { id: 'le-2', source: 'ln-3', target: 'ln-6', jobName: 'etl_orders' },
  { id: 'le-3', source: 'ln-2', target: 'ln-7', jobName: 'etl_customers' },
  { id: 'le-4', source: 'ln-4', target: 'ln-8', jobName: 'etl_events' },
  { id: 'le-5', source: 'ln-5', target: 'ln-8', jobName: 'etl_events' },
  { id: 'le-6', source: 'ln-6', target: 'ln-9', jobName: 'etl_orders' },
  { id: 'le-7', source: 'ln-7', target: 'ln-10', jobName: 'etl_customers' },
  { id: 'le-8', source: 'ln-8', target: 'ln-11', jobName: 'etl_events' },
  { id: 'le-9', source: 'ln-9', target: 'ln-12', jobName: 'dbt_fact_orders' },
  { id: 'le-10', source: 'ln-10', target: 'ln-13', jobName: 'dbt_dim_customers' },
  { id: 'le-11', source: 'ln-12', target: 'ln-14', jobName: 'dbt_orders_daily' },
  { id: 'le-12', source: 'ln-13', target: 'ln-15', jobName: 'dbt_customer_360' },
  { id: 'le-13', source: 'ln-12', target: 'ln-15', jobName: 'dbt_customer_360' },
  { id: 'le-14', source: 'ln-14', target: 'ln-16', jobName: 'ml_revenue_forecast' },
  { id: 'le-15', source: 'ln-12', target: 'ln-17', jobName: 'ml_fraud_scoring' },
  { id: 'le-16', source: 'ln-13', target: 'ln-17', jobName: 'ml_fraud_scoring' },
  { id: 'le-17', source: 'ln-11', target: 'ln-18', jobName: 'ml_feature_eng' },
  { id: 'le-18', source: 'ln-13', target: 'ln-18', jobName: 'ml_feature_eng' },
  { id: 'le-19', source: 'ln-14', target: 'ln-19', jobName: 'bi_exec_dashboard' },
  { id: 'le-20', source: 'ln-16', target: 'ln-19', jobName: 'bi_exec_dashboard' },
  { id: 'le-21', source: 'ln-14', target: 'ln-20', jobName: 'bi_finance_report' },
  { id: 'le-22', source: 'ln-15', target: 'ln-21', jobName: 'bi_customer_analytics' },
  { id: 'le-23', source: 'ln-22', target: 'ln-19', jobName: 'bi_exec_dashboard' },
]

export const classificationResults: ClassificationResult[] = [
  { id: 'cl-1', assetId: 'a-2', assetName: 'customers', columnName: 'email', detectedType: 'Email Address', confidence: 0.99, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: 'j***@***.com' },
  { id: 'cl-2', assetId: 'a-2', assetName: 'customers', columnName: 'full_name', detectedType: 'Person Name', confidence: 0.97, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: 'J*** D***' },
  { id: 'cl-3', assetId: 'a-2', assetName: 'customers', columnName: 'ssn', detectedType: 'Social Security Number', confidence: 0.99, sensitivityLabel: 'Restricted', regulations: ['HIPAA', 'DPDP Act §4', 'GDPR Art. 9'], maskedSample: '***-**-1234' },
  { id: 'cl-4', assetId: 'a-2', assetName: 'customers', columnName: 'phone_number', detectedType: 'Phone Number', confidence: 0.96, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: '+1-***-***-5678' },
  { id: 'cl-5', assetId: 'a-2', assetName: 'customers', columnName: 'date_of_birth', detectedType: 'Date of Birth', confidence: 0.92, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: '****-**-15' },
  { id: 'cl-6', assetId: 'a-1', assetName: 'orders', columnName: 'customer_email', detectedType: 'Email Address', confidence: 0.98, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: 's***@***.com' },
  { id: 'cl-7', assetId: 'a-1', assetName: 'orders', columnName: 'shipping_address', detectedType: 'Physical Address', confidence: 0.95, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: '123 M*** St, ***' },
  { id: 'cl-8', assetId: 'a-1', assetName: 'orders', columnName: 'phone_number', detectedType: 'Phone Number', confidence: 0.96, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: '+1-***-***-1234' },
  { id: 'cl-9', assetId: 'a-14', assetName: 'payment_methods', columnName: 'card_number', detectedType: 'Credit Card Number', confidence: 0.99, sensitivityLabel: 'Restricted', regulations: ['PCI DSS', 'GDPR Art. 6'], maskedSample: '****-****-****-4242' },
  { id: 'cl-10', assetId: 'a-14', assetName: 'payment_methods', columnName: 'card_expiry', detectedType: 'Payment Card Data', confidence: 0.95, sensitivityLabel: 'Restricted', regulations: ['PCI DSS'], maskedSample: '**/**' },
  { id: 'cl-11', assetId: 'a-11', assetName: 'employees', columnName: 'aadhaar_number', detectedType: 'Aadhaar Number', confidence: 0.97, sensitivityLabel: 'Restricted', regulations: ['DPDP Act §4', 'Aadhaar Act'], maskedSample: '****-****-1234' },
  { id: 'cl-12', assetId: 'a-11', assetName: 'employees', columnName: 'salary', detectedType: 'Financial Data', confidence: 0.88, sensitivityLabel: 'Confidential', regulations: ['DPDP Act §4'], maskedSample: '***,***' },
  { id: 'cl-13', assetId: 'a-11', assetName: 'employees', columnName: 'medical_history', detectedType: 'Protected Health Information', confidence: 0.94, sensitivityLabel: 'Restricted', regulations: ['HIPAA', 'DPDP Act §4', 'GDPR Art. 9'], maskedSample: '[REDACTED]' },
  { id: 'cl-14', assetId: 'a-15', assetName: 'customer_360_view', columnName: 'email', detectedType: 'Email Address (Propagated)', confidence: 0.99, sensitivityLabel: 'Confidential', regulations: ['GDPR Art. 6', 'DPDP Act §4'], maskedSample: 'j***@***.com' },
]

export const incidents: Incident[] = [
  { id: 'INC-001', title: 'Critical null rate spike in transactions.customer_id', severity: 'Critical', status: 'Open', assignee: 'Sarah Chen', createdAt: '2026-12-16T07:40:00Z', resolvedAt: null, linkedAnomalyIds: ['an-1', 'an-2'], assetName: 'transactions', description: 'Customer_id null rate jumped from 0.1% to 34.2% after upstream schema change. Affecting orders_daily aggregation.', notes: ['Root cause identified: schema rename in raw_events', 'Pipeline fix in progress by DevOps'], sloImpact: true },
  { id: 'INC-002', title: 'Orders daily volume drop below SLO threshold', severity: 'High', status: 'Investigating', assignee: 'James Lee', createdAt: '2026-12-16T06:20:00Z', resolvedAt: null, linkedAnomalyIds: ['an-2'], assetName: 'orders_daily', description: 'Daily order aggregation showing only 2,100 rows vs expected 8,500. Downstream dashboards affected.', notes: ['Linked to INC-001 root cause'], sloImpact: true },
  { id: 'INC-003', title: 'S3 raw events ingestion volume drop', severity: 'High', status: 'Open', assignee: 'DevOps Team', createdAt: '2026-12-15T18:30:00Z', resolvedAt: null, linkedAnomalyIds: ['an-4'], assetName: 'raw_events', description: 'Kafka consumer lag causing 45% volume drop in S3 raw events landing.', notes: ['Consumer group scaling being investigated'], sloImpact: false },
  { id: 'INC-004', title: 'Revenue forecast model drift detected', severity: 'Medium', status: 'Open', assignee: 'Data Science Team', createdAt: '2026-12-16T06:35:00Z', resolvedAt: null, linkedAnomalyIds: ['an-7'], assetName: 'revenue_forecast', description: 'PSI drift metric for forecast_amount reached 0.38, well above threshold of 0.1.', notes: [], sloImpact: false },
  { id: 'INC-005', title: 'Holiday campaign impression spike (resolved)', severity: 'Low', status: 'Resolved', assignee: 'Emily Davis', createdAt: '2026-12-14T10:30:00Z', resolvedAt: '2026-12-14T14:00:00Z', linkedAnomalyIds: ['an-6'], assetName: 'campaign_metrics', description: 'Impression count spike due to Winter Sale 2026 campaign. Marked as expected.', notes: ['Confirmed with Marketing team', 'Anomaly marked as FP'], sloImpact: false },
  { id: 'INC-006', title: 'Employee salary data mean shift (resolved)', severity: 'Low', status: 'Resolved', assignee: 'HR Admin', createdAt: '2026-12-15T12:30:00Z', resolvedAt: '2026-12-15T15:00:00Z', linkedAnomalyIds: ['an-5'], assetName: 'employees', description: 'Annual year-end salary adjustments caused expected mean shift.', notes: ['Annual event - consider adding suppression rule for Dec salary adjustments'], sloImpact: false },
]

export const users: User[] = [
  { id: 'u-1', name: 'Kushal Krishna', email: 'k***@***.com', role: 'Admin', avatar: 'KK', lastLogin: '2026-12-16T08:30:00Z', department: 'Platform Engineering' },
  { id: 'u-2', name: 'Sarah Chen', email: 's***@***.com', role: 'Steward', avatar: 'SC', lastLogin: '2026-12-16T08:15:00Z', department: 'Data Engineering' },
  { id: 'u-3', name: 'James Lee', email: 'j***@***.com', role: 'Engineer', avatar: 'JL', lastLogin: '2026-12-16T07:45:00Z', department: 'Analytics' },
  { id: 'u-4', name: 'Emily Davis', email: 'e***@***.com', role: 'Analyst', avatar: 'ED', lastLogin: '2026-12-16T06:30:00Z', department: 'Marketing' },
  { id: 'u-5', name: 'Mike Johnson', email: 'm***@***.com', role: 'Steward', avatar: 'MJ', lastLogin: '2026-12-16T08:00:00Z', department: 'Customer Success' },
  { id: 'u-6', name: 'Priya Sharma', email: 'p***@***.com', role: 'Compliance Officer', avatar: 'PS', lastLogin: '2026-12-16T07:00:00Z', department: 'Legal & Compliance' },
  { id: 'u-7', name: 'Aricia Dubey', email: 'a***@***.com', role: 'Engineer', avatar: 'AD', lastLogin: '2026-12-16T08:20:00Z', department: 'Platform Engineering' },
  { id: 'u-8', name: 'Dhanshri Deshpande', email: 'd***@***.com', role: 'Engineer', avatar: 'DD', lastLogin: '2026-12-16T08:25:00Z', department: 'Platform Engineering' },
]

const actionPool = [
  'Logged in', 'Created rule', 'Modified rule', 'Deleted rule', 'Ran profiling', 'Exported GX suite',
  'Added connector', 'Updated connector', 'Viewed asset', 'Modified Trust Score weights',
  'Created incident', 'Resolved incident', 'Assigned incident', 'Marked anomaly TP',
  'Marked anomaly FP', 'Ran classification scan', 'Updated sensitivity label',
  'Added user', 'Modified user role', 'Viewed audit log', 'Exported compliance report',
  'Updated alert channel', 'Configured SLO', 'Modified domain', 'Ran impact analysis',
  'Viewed lineage', 'Suppressed anomaly', 'Scheduled profiling', 'Updated API key',
  'Modified RBAC policy',
]

export const auditLog: AuditLogEntry[] = Array.from({ length: 60 }, (_, i) => {
  const user = users[i % users.length]
  const action = actionPool[i % actionPool.length]
  const hour = Math.floor(i / 3)
  return {
    id: `audit-${i + 1}`,
    userId: user.id,
    userName: user.name,
    action,
    resourceType: ['Rule', 'Asset', 'Connector', 'Incident', 'User', 'Domain', 'Alert Channel'][i % 7],
    resourceId: `res-${100 + i}`,
    details: `${action} on ${['orders', 'customers', 'transactions', 'products', 'user_events'][i % 5]}`,
    ipAddress: `10.0.${Math.floor(i / 10)}.${(i * 7) % 256}`,
    timestamp: new Date(2026, 11, 16, 8 - hour, 60 - (i % 60)).toISOString(),
  }
})

export const domainHealth: DomainHealth[] = [
  { id: 'd-1', name: 'Finance', trustScore: 82, assetCount: 28, alertCount: 3, dimensions: { accuracy: 88, completeness: 78, consistency: 75, timeliness: 85, validity: 90, uniqueness: 92 }, owner: 'Sarah Chen' },
  { id: 'd-2', name: 'Customer 360', trustScore: 87, assetCount: 15, alertCount: 1, dimensions: { accuracy: 92, completeness: 85, consistency: 78, timeliness: 90, validity: 94, uniqueness: 88 }, owner: 'Mike Johnson' },
  { id: 'd-3', name: 'Analytics', trustScore: 78, assetCount: 42, alertCount: 4, dimensions: { accuracy: 80, completeness: 75, consistency: 72, timeliness: 82, validity: 85, uniqueness: 78 }, owner: 'James Lee' },
  { id: 'd-4', name: 'Product', trustScore: 94, assetCount: 8, alertCount: 0, dimensions: { accuracy: 96, completeness: 92, consistency: 95, timeliness: 93, validity: 97, uniqueness: 94 }, owner: 'Lisa Wang' },
  { id: 'd-5', name: 'Marketing', trustScore: 87, assetCount: 12, alertCount: 0, dimensions: { accuracy: 85, completeness: 88, consistency: 82, timeliness: 90, validity: 92, uniqueness: 86 }, owner: 'Emily Davis' },
  { id: 'd-6', name: 'Supply Chain', trustScore: 90, assetCount: 10, alertCount: 0, dimensions: { accuracy: 92, completeness: 88, consistency: 90, timeliness: 91, validity: 93, uniqueness: 89 }, owner: 'Tom Wilson' },
  { id: 'd-7', name: 'HR', trustScore: 68, assetCount: 6, alertCount: 1, dimensions: { accuracy: 72, completeness: 65, consistency: 60, timeliness: 70, validity: 78, uniqueness: 68 }, owner: 'HR Admin' },
  { id: 'd-8', name: 'ML', trustScore: 86, assetCount: 14, alertCount: 1, dimensions: { accuracy: 88, completeness: 85, consistency: 82, timeliness: 86, validity: 90, uniqueness: 85 }, owner: 'Data Science Team' },
]

export const driftMetrics: DriftMetric[] = [
  { columnName: 'total_amount', psi: 0.08, ksStatistic: 0.12, ksPValue: 0.05, jsDivergence: 0.04, status: 'No Drift' },
  { columnName: 'customer_id', psi: 0.52, ksStatistic: 0.45, ksPValue: 0.001, jsDivergence: 0.31, status: 'Drift Detected' },
  { columnName: 'order_date', psi: 0.03, ksStatistic: 0.05, ksPValue: 0.42, jsDivergence: 0.01, status: 'No Drift' },
  { columnName: 'quantity', psi: 0.15, ksStatistic: 0.18, ksPValue: 0.03, jsDivergence: 0.08, status: 'Warning' },
  { columnName: 'discount_pct', psi: 0.22, ksStatistic: 0.25, ksPValue: 0.01, jsDivergence: 0.12, status: 'Warning' },
  { columnName: 'shipping_cost', psi: 0.06, ksStatistic: 0.08, ksPValue: 0.15, jsDivergence: 0.03, status: 'No Drift' },
]

export function getTrustScoreColor(score: number): string {
  if (score >= 85) return 'text-success'
  if (score >= 70) return 'text-warning'
  return 'text-error'
}

export function getTrustScoreBg(score: number): string {
  if (score >= 85) return 'bg-success'
  if (score >= 70) return 'bg-warning'
  return 'bg-error'
}

export function getSensitivityColor(label: string): string {
  switch (label) {
    case 'Restricted': return 'bg-red-100 text-red-800 border-red-200'
    case 'Confidential': return 'bg-orange-100 text-orange-800 border-orange-200'
    case 'Internal': return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'Public': return 'bg-green-100 text-green-800 border-green-200'
    default: return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}
