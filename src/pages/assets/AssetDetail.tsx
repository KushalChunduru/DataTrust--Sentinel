import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid, LineChart, Line } from 'recharts'
import { assets, columnProfiles, qualityRules, anomalies, anomalyTimeSeries, classificationResults } from '../../data/mockData'
import TrustScoreBadge from '../../components/TrustScoreBadge'
import SensitivityBadge from '../../components/SensitivityBadge'
import StatusBadge from '../../components/StatusBadge'

const tabs = ['Profile', 'Rules', 'Anomalies', 'Lineage', 'Classification', 'History']

export default function AssetDetail() {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('Profile')
  const asset = assets.find(a => a.id === id)

  if (!asset) return <div className="p-8 text-center text-medium-grey">Asset not found</div>

  const cols = columnProfiles.filter(c => c.assetId === asset.id)
  const rules = qualityRules.filter(r => r.assetId === asset.id)
  const anomalyList = anomalies.filter(a => a.assetId === asset.id)
  const classifications = classificationResults.filter(c => c.assetId === asset.id)

  const historyData = asset.trustScoreTrend.map((s, i) => ({ day: `Day ${i + 1}`, score: s }))

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-charcoal">{asset.fullName}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-dark-grey">
              <span>{asset.sourceType} · {asset.sourceName}</span>
              <span>Domain: {asset.domain}</span>
              <span>{asset.rowCount.toLocaleString()} rows · {asset.columnCount} columns</span>
              <span>Owner: {asset.owner}</span>
            </div>
            <div className="flex gap-2 mt-2">
              {asset.tags.map(t => (
                <span key={t} className="text-xs bg-light-grey px-2 py-0.5 rounded text-dark-grey">{t}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <SensitivityBadge label={asset.sensitivityLabel} />
            <TrustScoreBadge score={asset.trustScore} size="lg" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-200">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-fujitsu-red text-fujitsu-red'
                  : 'border-transparent text-dark-grey hover:text-charcoal'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === 'Profile' && (
            <div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-light-grey">
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Column</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Type</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Null%</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Distinct</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Min</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Max</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Mean</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Top Values</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Sensitivity</th>
                  </tr>
                </thead>
                <tbody>
                  {cols.map(col => (
                    <tr key={col.id} className="border-b border-gray-50">
                      <td className="px-3 py-2 font-medium text-charcoal">{col.name}</td>
                      <td className="px-3 py-2 font-mono text-xs text-dark-grey">{col.dataType}</td>
                      <td className="px-3 py-2 text-right">
                        <span className={col.nullPercent > 5 ? 'text-error font-medium' : 'text-dark-grey'}>{col.nullPercent}%</span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-dark-grey">{col.distinctCount.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right text-dark-grey">{col.min ?? '—'}</td>
                      <td className="px-3 py-2 text-right text-dark-grey">{col.max ?? '—'}</td>
                      <td className="px-3 py-2 text-right text-dark-grey">{col.mean != null ? col.mean.toLocaleString() : '—'}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1 flex-wrap">
                          {col.topValues.slice(0, 2).map((v, i) => (
                            <span key={i} className="text-xs bg-light-grey px-1.5 py-0.5 rounded">{v.value} ({v.count})</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2"><SensitivityBadge label={col.sensitivityLabel} /></td>
                    </tr>
                  ))}
                  {cols.length === 0 && (
                    <tr><td colSpan={9} className="px-3 py-8 text-center text-medium-grey">No column profiles available. Run profiling to generate data.</td></tr>
                  )}
                </tbody>
              </table>
              {cols.length > 0 && cols[0].histogram.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-charcoal mb-2">Distribution: {cols[0].name}</h3>
                  <ResponsiveContainer width="100%" height={150}>
                    <BarChart data={cols[0].histogram.map((v, i) => ({ bin: `Bin ${i + 1}`, count: v }))}>
                      <XAxis dataKey="bin" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#E4002B" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {activeTab === 'Rules' && (
            <div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-light-grey">
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Rule</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Type</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Dimension</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Severity</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Status</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Pass Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map(r => (
                    <tr key={r.id} className="border-b border-gray-50">
                      <td className="px-3 py-2 font-medium text-charcoal">{r.name}</td>
                      <td className="px-3 py-2"><StatusBadge status={r.type} variant="pill" /></td>
                      <td className="px-3 py-2 text-dark-grey">{r.dimension}</td>
                      <td className="px-3 py-2"><StatusBadge status={r.severity} variant="pill" /></td>
                      <td className="px-3 py-2"><StatusBadge status={r.lastResult} /></td>
                      <td className="px-3 py-2 text-right font-mono">{r.passRate}%</td>
                    </tr>
                  ))}
                  {rules.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-8 text-center text-medium-grey">No rules configured for this asset.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Anomalies' && (
            <div className="space-y-4">
              {anomalyList.length > 0 && (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={anomalyTimeSeries['null_rate_customer_id']?.slice(-30) || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="upperBound" stroke="none" fill="#fee2e2" />
                    <Area type="monotone" dataKey="lowerBound" stroke="none" fill="#ffffff" />
                    <Line type="monotone" dataKey="expected" stroke="#999999" strokeDasharray="5 5" strokeWidth={1} />
                    <Line type="monotone" dataKey="value" stroke="#E4002B" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
              {anomalyList.map(a => (
                <Link key={a.id} to={`/anomalies/${a.id}`} className="block p-3 border border-gray-100 rounded-card hover:bg-light-grey/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-charcoal">{a.metricName}{a.columnName ? ` (${a.columnName})` : ''}</p>
                      <p className="text-xs text-medium-grey mt-1">Expected: {a.expectedValue} → Actual: {a.actualValue}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.severity} variant="pill" />
                      <StatusBadge status={a.status} variant="pill" />
                    </div>
                  </div>
                </Link>
              ))}
              {anomalyList.length === 0 && (
                <p className="text-center text-medium-grey py-8">No anomalies detected for this asset.</p>
              )}
            </div>
          )}

          {activeTab === 'Lineage' && (
            <div className="text-center py-8">
              <p className="text-sm text-dark-grey mb-2">Mini lineage graph for {asset.name}</p>
              <Link to="/lineage" className="text-sm text-fujitsu-red hover:underline">Open full Lineage Explorer →</Link>
              <div className="mt-4 flex items-center justify-center gap-2">
                <div className="bg-blue-50 border border-blue-200 rounded px-3 py-2 text-xs">Upstream Sources</div>
                <span className="text-medium-grey">→</span>
                <div className="bg-fujitsu-red/10 border border-fujitsu-red/30 rounded px-3 py-2 text-xs font-medium text-fujitsu-red">{asset.name}</div>
                <span className="text-medium-grey">→</span>
                <div className="bg-green-50 border border-green-200 rounded px-3 py-2 text-xs">Downstream</div>
              </div>
            </div>
          )}

          {activeTab === 'Classification' && (
            <div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-light-grey">
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Column</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Detected Type</th>
                    <th className="text-right px-3 py-2 font-medium text-dark-grey">Confidence</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Label</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Regulations</th>
                    <th className="text-left px-3 py-2 font-medium text-dark-grey">Masked Sample</th>
                  </tr>
                </thead>
                <tbody>
                  {classifications.map(c => (
                    <tr key={c.id} className="border-b border-gray-50">
                      <td className="px-3 py-2 font-medium text-charcoal">{c.columnName}</td>
                      <td className="px-3 py-2 text-dark-grey">{c.detectedType}</td>
                      <td className="px-3 py-2 text-right font-mono">{(c.confidence * 100).toFixed(0)}%</td>
                      <td className="px-3 py-2"><SensitivityBadge label={c.sensitivityLabel} /></td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1 flex-wrap">
                          {c.regulations.map(r => (
                            <span key={r} className="text-xs bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded">{r}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-dark-grey">{c.maskedSample}</td>
                    </tr>
                  ))}
                  {classifications.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-8 text-center text-medium-grey">No classification results. Run a classification scan.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'History' && (
            <div>
              <h3 className="text-sm font-medium text-charcoal mb-3">Trust Score History</h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={historyData}>
                  <defs>
                    <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E4002B" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#E4002B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#E4002B" fill="url(#histGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
