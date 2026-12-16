import { Link } from 'react-router-dom'
import { incidents } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'

export default function IncidentList({ filter }: { filter?: 'active' | 'resolved' }) {
  let list = incidents
  if (filter === 'active') list = incidents.filter(i => i.status !== 'Resolved')
  if (filter === 'resolved') list = incidents.filter(i => i.status === 'Resolved')
  const title = filter === 'resolved' ? 'Resolved Incidents' : 'Active Incidents'

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">{title} ({list.length})</h1>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">ID</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Title</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Severity</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Status</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Assignee</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Asset</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">SLO Impact</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Created</th>
            </tr>
          </thead>
          <tbody>
            {list.map(inc => (
              <tr key={inc.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3">
                  <Link to={`/incidents/${inc.id}`} className="font-mono text-fujitsu-red hover:underline">{inc.id}</Link>
                </td>
                <td className="px-4 py-3 font-medium text-charcoal max-w-xs truncate">{inc.title}</td>
                <td className="px-4 py-3"><StatusBadge status={inc.severity} variant="pill" /></td>
                <td className="px-4 py-3"><StatusBadge status={inc.status} variant="pill" /></td>
                <td className="px-4 py-3 text-dark-grey">{inc.assignee}</td>
                <td className="px-4 py-3 text-dark-grey">{inc.assetName}</td>
                <td className="px-4 py-3">{inc.sloImpact ? <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">SLO Breach</span> : <span className="text-medium-grey">—</span>}</td>
                <td className="px-4 py-3 text-medium-grey">{new Date(inc.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
