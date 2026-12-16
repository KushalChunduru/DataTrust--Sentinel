import { assets } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'

const runs = assets.slice(0, 15).map((a, i) => ({
  id: `run-${i + 1}`,
  assetName: a.fullName,
  startedAt: new Date(2026, 11, 16, 8 - Math.floor(i / 3), 30 - (i * 5) % 60).toISOString(),
  duration: `${Math.floor(Math.random() * 120 + 10)}s`,
  rowCount: a.rowCount,
  columnCount: a.columnCount,
  status: i === 7 ? 'Error' : 'Pass',
  schemaChanged: i === 2,
}))

export default function RunHistory() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Profiling Run History</h1>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Asset</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Started</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Duration</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Rows</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Columns</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Status</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Schema Change</th>
            </tr>
          </thead>
          <tbody>
            {runs.map(r => (
              <tr key={r.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3 font-medium text-charcoal">{r.assetName}</td>
                <td className="px-4 py-3 text-dark-grey">{new Date(r.startedAt).toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-dark-grey">{r.duration}</td>
                <td className="px-4 py-3 text-right font-mono text-dark-grey">{r.rowCount.toLocaleString()}</td>
                <td className="px-4 py-3 text-right text-dark-grey">{r.columnCount}</td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3">{r.schemaChanged ? <StatusBadge status="Warning" variant="pill" /> : <span className="text-medium-grey">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
