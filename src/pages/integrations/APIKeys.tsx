import { Key, Copy, Trash2 } from 'lucide-react'

const apiKeys = [
  { id: 'key-1', name: 'Airflow Operator', prefix: 'dts_ak_...3f8a', created: '2026-11-01', lastUsed: '2026-12-16T08:00:00Z', scopes: ['read', 'write'] },
  { id: 'key-2', name: 'dbt Integration', prefix: 'dts_ak_...9b2c', created: '2026-11-15', lastUsed: '2026-12-16T06:30:00Z', scopes: ['read', 'write'] },
  { id: 'key-3', name: 'Grafana Dashboard', prefix: 'dts_ak_...1d4e', created: '2026-12-01', lastUsed: '2026-12-16T07:00:00Z', scopes: ['read'] },
  { id: 'key-4', name: 'CI/CD Pipeline', prefix: 'dts_ak_...7f6a', created: '2026-10-20', lastUsed: '2026-12-15T23:00:00Z', scopes: ['read', 'write', 'admin'] },
]

export default function APIKeys() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">API Keys</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">
          <Key size={16} /> Generate New Key
        </button>
      </div>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Name</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Key</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Scopes</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Created</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Last Used</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Actions</th>
            </tr>
          </thead>
          <tbody>
            {apiKeys.map(k => (
              <tr key={k.id} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium text-charcoal">{k.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-dark-grey">{k.prefix}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {k.scopes.map(s => (
                      <span key={s} className="text-xs bg-light-grey px-1.5 py-0.5 rounded">{s}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-medium-grey">{k.created}</td>
                <td className="px-4 py-3 text-medium-grey">{new Date(k.lastUsed).toLocaleString()}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button className="p-1.5 hover:bg-light-grey rounded" title="Copy"><Copy size={14} /></button>
                  <button className="p-1.5 hover:bg-red-50 rounded text-error" title="Revoke"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
