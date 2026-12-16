import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

const labelMap: Record<string, string> = {
  dashboard: 'Dashboard',
  assets: 'Assets',
  profiling: 'Profiling',
  rules: 'Quality Rules',
  anomalies: 'Anomalies',
  lineage: 'Lineage',
  classification: 'Classification',
  incidents: 'Incidents',
  integrations: 'Integrations',
  admin: 'Administration',
  overview: 'Overview',
  'domain-health': 'Domain Health',
  'trust-trends': 'Trust Score Trends',
  library: 'Rule Library',
  'custom-rules': 'Custom Rules',
  'ai-suggestions': 'AI Suggestions',
  'gx-export': 'GX Export',
  active: 'Active',
  history: 'History',
  feedback: 'Feedback',
  explorer: 'Explorer',
  'impact-analysis': 'Impact Analysis',
  'scan-results': 'Scan Results',
  'sensitivity-labels': 'Sensitivity Labels',
  'compliance-report': 'Compliance Report',
  resolved: 'Resolved',
  'slo-dashboard': 'SLO Dashboard',
  connectors: 'Connectors',
  alerting: 'Alerting',
  pipeline: 'Pipeline',
  'api-keys': 'API Keys',
  users: 'Users & Roles',
  domains: 'Domains',
  settings: 'Settings',
  'audit-log': 'Audit Log',
  'platform-health': 'Platform Health',
  'run-history': 'Run History',
  'column-profiles': 'Column Profiles',
  'schema-changes': 'Schema Changes',
}

export default function Breadcrumbs({ path }: { path: string }) {
  const segments = path.split('/').filter(Boolean)
  if (segments.length === 0) return null

  return (
    <nav className="flex items-center gap-1 text-sm text-medium-grey" aria-label="Breadcrumb">
      <Link to="/dashboard" className="hover:text-charcoal flex items-center gap-1">
        <Home size={14} />
      </Link>
      {segments.map((seg, i) => {
        const href = '/' + segments.slice(0, i + 1).join('/')
        const label = labelMap[seg] || seg.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
        const isLast = i === segments.length - 1
        return (
          <span key={href} className="flex items-center gap-1">
            <ChevronRight size={12} />
            {isLast ? (
              <span className="text-charcoal font-medium">{label}</span>
            ) : (
              <Link to={href} className="hover:text-charcoal">{label}</Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
