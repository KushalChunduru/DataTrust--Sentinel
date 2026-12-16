import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { columnProfiles } from '../../data/mockData'
import SensitivityBadge from '../../components/SensitivityBadge'

export default function ColumnProfiles() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Column Profiles</h1>
      <div className="grid gap-4">
        {columnProfiles.slice(0, 8).map(col => (
          <div key={col.id} className="bg-white rounded-card p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-medium text-charcoal">{col.name}</h3>
                <p className="text-xs text-medium-grey">{col.dataType} · Null: {col.nullPercent}% · Distinct: {col.distinctCount.toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                {col.piiType && <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded">{col.piiType}</span>}
                <SensitivityBadge label={col.sensitivityLabel} />
              </div>
            </div>
            {col.histogram.length > 0 && (
              <ResponsiveContainer width="100%" height={80}>
                <BarChart data={col.histogram.map((v, i) => ({ bin: i, count: v }))}>
                  <XAxis dataKey="bin" hide />
                  <YAxis hide />
                  <Tooltip />
                  <Bar dataKey="count" fill="#E4002B" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
            {col.topValues.length > 0 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {col.topValues.map((v, i) => (
                  <span key={i} className="text-xs bg-light-grey px-2 py-0.5 rounded font-mono">{v.value} ({v.count.toLocaleString()})</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
