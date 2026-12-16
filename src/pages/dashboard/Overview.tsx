import { Link } from 'react-router-dom'
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Area, AreaChart } from 'recharts'
import { AlertTriangle, TrendingDown, Activity, Database, ShieldCheck, Bug } from 'lucide-react'
import { assets, anomalies, domainHealth, qualityRules } from '../../data/mockData'
import TrustScoreBadge from '../../components/TrustScoreBadge'
import StatusBadge from '../../components/StatusBadge'

const globalTrustScore = Math.round(domainHealth.reduce((s, d) => s + d.trustScore, 0) / domainHealth.length)

const donutData = [
  { name: 'Healthy (≥85)', value: assets.filter(a => a.trustScore >= 85).length, color: '#00875A' },
  { name: 'Warning (70-84)', value: assets.filter(a => a.trustScore >= 70 && a.trustScore < 85).length, color: '#FFAB00' },
  { name: 'Critical (<70)', value: assets.filter(a => a.trustScore < 70).length, color: '#DE350B' },
]

const trendData = Array.from({ length: 30 }, (_, i) => ({
  day: `Dec ${i + 1}`,
  score: 82 + Math.sin(i / 5) * 3 + (i < 20 ? i * 0.15 : (20 - i) * 0.3),
}))

const topDeclining = assets
  .filter(a => a.trustScoreTrend[a.trustScoreTrend.length - 1] < a.trustScoreTrend[0])
  .sort((a, b) => (a.trustScoreTrend[a.trustScoreTrend.length - 1] - a.trustScoreTrend[0]) - (b.trustScoreTrend[b.trustScoreTrend.length - 1] - b.trustScoreTrend[0]))
  .slice(0, 10)

const recentAlerts = anomalies.filter(a => a.status === 'Active').slice(0, 5)

const stats = [
  { label: 'Total Assets', value: assets.length, icon: Database, color: 'text-info' },
  { label: 'Active Rules', value: qualityRules.filter(r => r.isActive).length, icon: ShieldCheck, color: 'text-success' },
  { label: 'Checks Today', value: '1,247', icon: Activity, color: 'text-charcoal' },
  { label: 'Active Anomalies', value: anomalies.filter(a => a.status === 'Active').length, icon: Bug, color: 'text-error' },
]

export default function Overview() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-charcoal">Dashboard Overview</h1>

      <div className="grid grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-card p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-dark-grey">{s.label}</span>
              <s.icon size={18} className={s.color} />
            </div>
            <p className="text-2xl font-bold text-charcoal">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-charcoal mb-4">Global Trust Score</h2>
          <div className="flex items-center justify-center">
            <div className="relative">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" stroke="none">
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-3xl font-bold text-charcoal">{globalTrustScore}</p>
                  <p className="text-xs text-medium-grey">/ 100</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-4 mt-3">
            {donutData.map(d => (
              <div key={d.name} className="flex items-center gap-1 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-dark-grey">{d.value} {d.name.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-2 bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-charcoal mb-4">Trust Score Trend (30 Days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E4002B" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#E4002B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4} />
              <YAxis domain={[75, 95]} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="score" stroke="#E4002B" fill="url(#scoreGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-charcoal flex items-center gap-2">
              <TrendingDown size={16} className="text-error" /> Top Declining Assets
            </h2>
            <Link to="/assets" className="text-xs text-fujitsu-red hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {topDeclining.map(a => (
              <Link key={a.id} to={`/assets/${a.id}`} className="flex items-center justify-between py-2 px-3 rounded hover:bg-light-grey">
                <div>
                  <p className="text-sm font-medium text-charcoal">{a.fullName}</p>
                  <p className="text-xs text-medium-grey">{a.domain} · {a.sourceName}</p>
                </div>
                <TrustScoreBadge score={a.trustScore} size="sm" />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-charcoal flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning" /> Recent Alerts
            </h2>
            <Link to="/anomalies" className="text-xs text-fujitsu-red hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {recentAlerts.map(a => (
              <Link key={a.id} to={`/anomalies/${a.id}`} className="flex items-center justify-between py-2 px-3 rounded hover:bg-light-grey">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-charcoal truncate">{a.assetName}.{a.columnName || '*'} — {a.metricName}</p>
                  <p className="text-xs text-medium-grey">{new Date(a.detectedAt).toLocaleString()}</p>
                </div>
                <StatusBadge status={a.severity} variant="pill" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
