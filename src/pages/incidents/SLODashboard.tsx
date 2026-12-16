import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'

const sloData = [
  { asset: 'orders', slo: 'Trust Score ≥ 85', target: 85, actual: 92, compliance: 98.5, status: 'Met' },
  { asset: 'customers', slo: 'Trust Score ≥ 85', target: 85, actual: 87, compliance: 95.2, status: 'Met' },
  { asset: 'transactions', slo: 'Trust Score ≥ 85', target: 85, actual: 61, compliance: 72.0, status: 'Breached' },
  { asset: 'orders_daily', slo: 'Freshness ≤ 1h', target: 60, actual: 180, compliance: 68.5, status: 'Breached' },
  { asset: 'products', slo: 'Trust Score ≥ 90', target: 90, actual: 95, compliance: 99.8, status: 'Met' },
  { asset: 'user_events', slo: 'Volume variance ≤ 20%', target: 20, actual: 15, compliance: 88.0, status: 'Met' },
]

export default function SLODashboard() {
  const complianceChart = sloData.map(s => ({ name: s.asset, compliance: s.compliance }))

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">SLO Dashboard</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-card p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-success">4</p>
          <p className="text-sm text-dark-grey">SLOs Met</p>
        </div>
        <div className="bg-white rounded-card p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-error">2</p>
          <p className="text-sm text-dark-grey">SLOs Breached</p>
        </div>
        <div className="bg-white rounded-card p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-charcoal">87.0%</p>
          <p className="text-sm text-dark-grey">Avg Compliance</p>
        </div>
      </div>

      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <h2 className="text-sm font-semibold text-charcoal mb-3">SLO Compliance (%)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={complianceChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="compliance" radius={[4, 4, 0, 0]}>
              {complianceChart.map((entry, i) => (
                <Cell key={i} fill={entry.compliance >= 90 ? '#00875A' : entry.compliance >= 80 ? '#FFAB00' : '#DE350B'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Asset</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">SLO Definition</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Target</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Current</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Compliance</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Status</th>
            </tr>
          </thead>
          <tbody>
            {sloData.map(s => (
              <tr key={s.asset} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium text-charcoal">{s.asset}</td>
                <td className="px-4 py-3 text-dark-grey">{s.slo}</td>
                <td className="px-4 py-3 text-right font-mono">{s.target}</td>
                <td className="px-4 py-3 text-right font-mono">{s.actual}</td>
                <td className="px-4 py-3 text-right font-mono">{s.compliance}%</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded ${s.status === 'Met' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
