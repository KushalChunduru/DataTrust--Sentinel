import { Link } from 'react-router-dom'
import { anomalies } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'

export default function AnomalyList({ filter }: { filter?: 'active' | 'history' | 'feedback' }) {
  let list = anomalies
  if (filter === 'active') list = anomalies.filter(a => a.status === 'Active')
  if (filter === 'history') list = anomalies
  if (filter === 'feedback') list = anomalies.filter(a => a.feedback !== null)

  const title = filter === 'active' ? 'Active Anomalies' : filter === 'feedback' ? 'Feedback' : 'Anomaly History'

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">{title} ({list.length})</h1>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Asset</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Metric</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Severity</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Expected</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Actual</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Status</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Feedback</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Detected</th>
            </tr>
          </thead>
          <tbody>
            {list.map(a => (
              <tr key={a.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3">
                  <Link to={`/anomalies/${a.id}`} className="font-medium text-charcoal hover:text-fujitsu-red">
                    {a.assetName}{a.columnName ? `.${a.columnName}` : ''}
                  </Link>
                </td>
                <td className="px-4 py-3 text-dark-grey">{a.metricName}</td>
                <td className="px-4 py-3"><StatusBadge status={a.severity} variant="pill" /></td>
                <td className="px-4 py-3 font-mono text-dark-grey">{a.expectedValue}</td>
                <td className="px-4 py-3 font-mono text-error font-medium">{a.actualValue}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} variant="pill" /></td>
                <td className="px-4 py-3">{a.feedback ? <StatusBadge status={a.feedback} variant="pill" /> : <span className="text-medium-grey">—</span>}</td>
                <td className="px-4 py-3 text-medium-grey">{new Date(a.detectedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
