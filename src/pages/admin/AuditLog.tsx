import { useState } from 'react'
import { auditLog } from '../../data/mockData'
import { Search, Download } from 'lucide-react'

export default function AuditLog() {
  const [search, setSearch] = useState('')

  const filtered = auditLog.filter(e =>
    !search || e.action.toLowerCase().includes(search.toLowerCase()) || e.userName.toLowerCase().includes(search.toLowerCase()) || e.details.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Audit Log ({filtered.length})</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-light-grey text-charcoal text-sm font-medium rounded-input hover:bg-gray-200">
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-medium-grey" />
        <input
          type="text"
          placeholder="Search audit log..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-input bg-white focus:outline-none focus:ring-2 focus:ring-fujitsu-red/20"
        />
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Timestamp</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">User</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Action</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Resource</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Details</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">IP Address</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 30).map(e => (
              <tr key={e.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-2 text-xs text-medium-grey font-mono">{new Date(e.timestamp).toLocaleString()}</td>
                <td className="px-4 py-2 font-medium text-charcoal">{e.userName}</td>
                <td className="px-4 py-2 text-dark-grey">{e.action}</td>
                <td className="px-4 py-2 text-dark-grey">{e.resourceType}</td>
                <td className="px-4 py-2 text-xs text-dark-grey max-w-xs truncate">{e.details}</td>
                <td className="px-4 py-2 font-mono text-xs text-medium-grey">{e.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
