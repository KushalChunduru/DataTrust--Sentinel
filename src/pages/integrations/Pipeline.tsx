import StatusBadge from '../../components/StatusBadge'

const pipelines = [
  { name: 'etl_orders', type: 'Airflow', status: 'Pass', lastRun: '2026-12-16T08:00:00Z', duration: '4m 32s', checksRun: 12, checksFailed: 0 },
  { name: 'etl_customers', type: 'Airflow', status: 'Pass', lastRun: '2026-12-16T08:00:00Z', duration: '2m 15s', checksRun: 8, checksFailed: 0 },
  { name: 'etl_events', type: 'Airflow', status: 'Warning', lastRun: '2026-12-16T06:00:00Z', duration: '12m 48s', checksRun: 15, checksFailed: 2 },
  { name: 'dbt_fact_orders', type: 'dbt', status: 'Fail', lastRun: '2026-12-16T06:30:00Z', duration: '1m 05s', checksRun: 6, checksFailed: 3 },
  { name: 'dbt_dim_customers', type: 'dbt', status: 'Pass', lastRun: '2026-12-16T06:30:00Z', duration: '0m 45s', checksRun: 5, checksFailed: 0 },
  { name: 'ml_fraud_scoring', type: 'Spark', status: 'Pass', lastRun: '2026-12-16T07:00:00Z', duration: '8m 20s', checksRun: 4, checksFailed: 0 },
  { name: 'ml_feature_eng', type: 'Spark', status: 'Pass', lastRun: '2026-12-16T07:00:00Z', duration: '15m 10s', checksRun: 10, checksFailed: 0 },
]

export default function Pipeline() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Pipeline Integration Status</h1>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Pipeline</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Type</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Status</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Last Run</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Duration</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Checks</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Failed</th>
            </tr>
          </thead>
          <tbody>
            {pipelines.map(p => (
              <tr key={p.name} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium text-charcoal">{p.name}</td>
                <td className="px-4 py-3"><StatusBadge status={p.type} variant="pill" /></td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3 text-medium-grey">{new Date(p.lastRun).toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-dark-grey">{p.duration}</td>
                <td className="px-4 py-3 text-right font-mono">{p.checksRun}</td>
                <td className="px-4 py-3 text-right font-mono">{p.checksFailed > 0 ? <span className="text-error font-medium">{p.checksFailed}</span> : '0'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
