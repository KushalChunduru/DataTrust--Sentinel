export type SensitivityLabel = 'Public' | 'Internal' | 'Confidential' | 'Restricted'
export type UserRole = 'Admin' | 'Engineer' | 'Steward' | 'Analyst' | 'Compliance Officer'
export type IncidentStatus = 'Open' | 'Investigating' | 'Resolved'
export type AnomalyFeedback = 'TP' | 'FP' | 'FN' | null
export type RuleSeverity = 'Critical' | 'High' | 'Medium' | 'Low'
export type RuleStatus = 'Pass' | 'Fail' | 'Error' | 'Warning'
export type ConnectorType = 'PostgreSQL' | 'Fujitsu Enterprise Postgres' | 'Snowflake' | 'BigQuery' | 'S3' | 'MongoDB' | 'Kafka' | 'Oracle' | 'MySQL' | 'Databricks'

export interface DataSource {
  id: string
  name: string
  type: ConnectorType
  host: string
  status: 'Connected' | 'Error' | 'Disconnected'
  lastSync: string
  assetCount: number
  environment: 'Production' | 'Staging' | 'Development'
}

export interface Asset {
  id: string
  name: string
  fullName: string
  sourceId: string
  sourceName: string
  sourceType: ConnectorType
  database: string
  schema: string
  type: 'table' | 'view' | 'file'
  domain: string
  trustScore: number
  trustScoreTrend: number[]
  rowCount: number
  columnCount: number
  sensitivityLabel: SensitivityLabel
  lastProfiled: string
  owner: string
  tags: string[]
}

export interface ColumnProfile {
  id: string
  assetId: string
  name: string
  dataType: string
  nullPercent: number
  distinctCount: number
  min: string | number | null
  max: string | number | null
  mean: number | null
  stddev: number | null
  topValues: { value: string; count: number }[]
  histogram: number[]
  sensitivityLabel: SensitivityLabel
  piiType: string | null
  piiConfidence: number | null
}

export interface QualityRule {
  id: string
  name: string
  type: 'built-in' | 'custom' | 'ai-suggested'
  category: string
  dimension: string
  severity: RuleSeverity
  definition: string
  assetId: string
  assetName: string
  columnName: string | null
  lastResult: RuleStatus
  lastRun: string
  passRate: number
  isActive: boolean
}

export interface Anomaly {
  id: string
  assetId: string
  assetName: string
  columnName: string | null
  metricName: string
  severity: 'Critical' | 'High' | 'Medium' | 'Low'
  detectedAt: string
  expectedValue: number
  actualValue: number
  explanation: string | null
  feedback: AnomalyFeedback
  status: 'Active' | 'Resolved' | 'Suppressed'
  rootCauses: string[]
}

export interface TimeSeriesPoint {
  date: string
  value: number
  expected: number
  upperBound: number
  lowerBound: number
  isAnomaly: boolean
}

export interface LineageNode {
  id: string
  label: string
  type: 'source' | 'transform' | 'table' | 'view' | 'dashboard'
  sourceType?: ConnectorType
  trustScore: number
  sensitivityLabel: SensitivityLabel
}

export interface LineageEdge {
  id: string
  source: string
  target: string
  jobName: string
}

export interface ClassificationResult {
  id: string
  assetId: string
  assetName: string
  columnName: string
  detectedType: string
  confidence: number
  sensitivityLabel: SensitivityLabel
  regulations: string[]
  maskedSample: string
}

export interface Incident {
  id: string
  title: string
  severity: 'Critical' | 'High' | 'Medium' | 'Low'
  status: IncidentStatus
  assignee: string
  createdAt: string
  resolvedAt: string | null
  linkedAnomalyIds: string[]
  assetName: string
  description: string
  notes: string[]
  sloImpact: boolean
}

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar: string
  lastLogin: string
  department: string
}

export interface AuditLogEntry {
  id: string
  userId: string
  userName: string
  action: string
  resourceType: string
  resourceId: string
  details: string
  ipAddress: string
  timestamp: string
}

export interface DomainHealth {
  id: string
  name: string
  trustScore: number
  assetCount: number
  alertCount: number
  dimensions: {
    accuracy: number
    completeness: number
    consistency: number
    timeliness: number
    validity: number
    uniqueness: number
  }
  owner: string
}

export interface DriftMetric {
  columnName: string
  psi: number
  ksStatistic: number
  ksPValue: number
  jsDivergence: number
  status: 'No Drift' | 'Warning' | 'Drift Detected'
}
