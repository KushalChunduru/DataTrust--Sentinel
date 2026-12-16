import { domainHealth } from '../../data/mockData'
import TrustScoreBadge from '../../components/TrustScoreBadge'

export default function Domains() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Domain Management</h1>
        <button className="px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">+ Add Domain</button>
      </div>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Domain</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Owner</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Trust Score</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Assets</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Alerts</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Dimension Weights</th>
            </tr>
          </thead>
          <tbody>
            {domainHealth.map(d => (
              <tr key={d.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3 font-medium text-charcoal">{d.name}</td>
                <td className="px-4 py-3 text-dark-grey">{d.owner}</td>
                <td className="px-4 py-3"><TrustScoreBadge score={d.trustScore} size="sm" /></td>
                <td className="px-4 py-3 text-right font-mono">{d.assetCount}</td>
                <td className="px-4 py-3 text-right font-mono">{d.alertCount}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {Object.entries(d.dimensions).map(([k, v]) => (
                      <span key={k} className="text-[10px] bg-light-grey px-1 py-0.5 rounded" title={`${k}: ${v}`}>{k.slice(0, 3)}:{v}</span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
