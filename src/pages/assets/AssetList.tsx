import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter } from 'lucide-react'
import { assets, dataSources } from '../../data/mockData'
import TrustScoreBadge from '../../components/TrustScoreBadge'
import SensitivityBadge from '../../components/SensitivityBadge'

export default function AssetList() {
  const [search, setSearch] = useState('')
  const [domainFilter, setDomainFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const domains = [...new Set(assets.map(a => a.domain))]
  const sources = dataSources.map(s => s.name)

  const filtered = assets.filter(a => {
    if (search && !a.fullName.toLowerCase().includes(search.toLowerCase()) && !a.name.toLowerCase().includes(search.toLowerCase())) return false
    if (domainFilter && a.domain !== domainFilter) return false
    if (sourceFilter && a.sourceName !== sourceFilter) return false
    return true
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Assets ({filtered.length})</h1>
      </div>

      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-medium-grey" />
          <input
            type="text"
            placeholder="Search assets..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-input bg-white focus:outline-none focus:ring-2 focus:ring-fujitsu-red/20"
          />
        </div>
        <select value={domainFilter} onChange={e => setDomainFilter(e.target.value)} className="text-sm border border-gray-200 rounded-input px-3 py-2 bg-white">
          <option value="">All Domains</option>
          {domains.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} className="text-sm border border-gray-200 rounded-input px-3 py-2 bg-white">
          <option value="">All Sources</option>
          {sources.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Asset</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Source</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Domain</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Trust Score</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Sensitivity</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Rows</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Last Profiled</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 30).map(a => (
              <tr key={a.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3">
                  <Link to={`/assets/${a.id}`} className="text-sm font-medium text-charcoal hover:text-fujitsu-red">
                    {a.fullName}
                  </Link>
                  <p className="text-xs text-medium-grey">{a.type}</p>
                </td>
                <td className="px-4 py-3 text-sm text-dark-grey">{a.sourceName}</td>
                <td className="px-4 py-3 text-sm text-dark-grey">{a.domain}</td>
                <td className="px-4 py-3"><TrustScoreBadge score={a.trustScore} size="sm" /></td>
                <td className="px-4 py-3"><SensitivityBadge label={a.sensitivityLabel} /></td>
                <td className="px-4 py-3 text-right text-sm font-mono text-dark-grey">{a.rowCount.toLocaleString()}</td>
                <td className="px-4 py-3 text-sm text-medium-grey">{new Date(a.lastProfiled).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
