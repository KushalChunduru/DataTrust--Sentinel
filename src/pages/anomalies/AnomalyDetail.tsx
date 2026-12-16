import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceDot } from 'recharts'
import { anomalies, anomalyTimeSeries, driftMetrics } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'
import { MessageSquare, ThumbsUp, ThumbsDown, AlertTriangle, Lightbulb, GitBranch } from 'lucide-react'

export default function AnomalyDetail() {
  const { id } = useParams()
  const [showExplanation, setShowExplanation] = useState(false)
  const anomaly = anomalies.find(a => a.id === id)

  if (!anomaly) return <div className="p-8 text-center text-medium-grey">Anomaly not found</div>

  const timeSeries = anomalyTimeSeries['null_rate_customer_id'] || []
  const anomalyPoint = timeSeries.find(p => p.isAnomaly)

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-charcoal">
              {anomaly.metricName} Anomaly — {anomaly.assetName}{anomaly.columnName ? `.${anomaly.columnName}` : ''}
            </h1>
            <div className="flex items-center gap-4 mt-2">
              <StatusBadge status={anomaly.severity} variant="pill" />
              <StatusBadge status={anomaly.status} variant="pill" />
              <span className="text-sm text-medium-grey">Detected: {new Date(anomaly.detectedAt).toLocaleString()}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm border border-success text-success rounded-input hover:bg-success/10">
              <ThumbsUp size={14} /> TP
            </button>
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm border border-error text-error rounded-input hover:bg-error/10">
              <ThumbsDown size={14} /> FP
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <h2 className="text-sm font-semibold text-charcoal mb-3">Metric Time Series (90 Days)</h2>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={timeSeries}>
            <defs>
              <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E4002B" stopOpacity={0.08} />
                <stop offset="95%" stopColor="#E4002B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 9 }} interval={9} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="upperBound" stroke="none" fill="#fef2f2" fillOpacity={0.8} />
            <Area type="monotone" dataKey="lowerBound" stroke="none" fill="#ffffff" />
            <Area type="monotone" dataKey="expected" stroke="#999999" strokeDasharray="5 5" fill="none" strokeWidth={1} />
            <Area type="monotone" dataKey="value" stroke="#E4002B" fill="url(#bandGrad)" strokeWidth={2} />
            {anomalyPoint && (
              <ReferenceDot x={anomalyPoint.date} y={anomalyPoint.value} r={6} fill="#DE350B" stroke="#fff" strokeWidth={2} />
            )}
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-6 mt-2 text-xs text-dark-grey">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#E4002B] inline-block" /> Actual</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#999999] inline-block border-dashed" /> Expected</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-50 inline-block rounded" /> Expected Band</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-charcoal flex items-center gap-2">
              <Lightbulb size={16} className="text-warning" /> AI Explanation
            </h2>
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="px-3 py-1.5 text-sm bg-fujitsu-red text-white rounded-input hover:bg-fujitsu-red-hover"
            >
              {showExplanation ? 'Hide' : 'Why?'}
            </button>
          </div>
          {showExplanation && anomaly.explanation ? (
            <div className="bg-light-grey p-4 rounded-input">
              <p className="text-sm text-charcoal leading-relaxed">{anomaly.explanation}</p>
            </div>
          ) : showExplanation && !anomaly.explanation ? (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-input">
              <p className="text-sm text-dark-grey">Generating explanation... The LLM is analyzing lineage, schema changes, and correlated events.</p>
              <div className="mt-2 h-1 bg-yellow-200 rounded overflow-hidden">
                <div className="h-full bg-warning rounded animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          ) : (
            <p className="text-sm text-medium-grey">Click "Why?" to generate an AI explanation.</p>
          )}
        </div>

        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-charcoal flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-error" /> Root Cause Candidates
          </h2>
          {anomaly.rootCauses.length > 0 ? (
            <ol className="space-y-2">
              {anomaly.rootCauses.map((rc, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full bg-error/10 text-error text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-dark-grey">{rc}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-medium-grey">No root causes identified yet.</p>
          )}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <Link to="/lineage" className="text-sm text-fujitsu-red hover:underline flex items-center gap-1">
              <GitBranch size={14} /> View in Lineage Explorer
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <h2 className="text-sm font-semibold text-charcoal mb-3">Drift Metrics</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey">
              <th className="text-left px-3 py-2 font-medium text-dark-grey">Column</th>
              <th className="text-right px-3 py-2 font-medium text-dark-grey">PSI</th>
              <th className="text-right px-3 py-2 font-medium text-dark-grey">KS Statistic</th>
              <th className="text-right px-3 py-2 font-medium text-dark-grey">KS p-value</th>
              <th className="text-right px-3 py-2 font-medium text-dark-grey">JS Divergence</th>
              <th className="text-left px-3 py-2 font-medium text-dark-grey">Status</th>
            </tr>
          </thead>
          <tbody>
            {driftMetrics.map(d => (
              <tr key={d.columnName} className="border-b border-gray-50">
                <td className="px-3 py-2 font-medium text-charcoal">{d.columnName}</td>
                <td className="px-3 py-2 text-right font-mono">{d.psi.toFixed(2)}</td>
                <td className="px-3 py-2 text-right font-mono">{d.ksStatistic.toFixed(2)}</td>
                <td className="px-3 py-2 text-right font-mono">{d.ksPValue.toFixed(3)}</td>
                <td className="px-3 py-2 text-right font-mono">{d.jsDivergence.toFixed(2)}</td>
                <td className="px-3 py-2"><StatusBadge status={d.status} variant="pill" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
