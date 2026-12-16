import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import { domainHealth } from '../../data/mockData'

const colors = ['#E4002B', '#0065FF', '#00875A', '#FFAB00', '#DE350B', '#9333EA', '#06B6D4', '#F97316']

const trendData = Array.from({ length: 30 }, (_, i) => {
  const point: Record<string, number | string> = { day: `Dec ${i + 1}` }
  domainHealth.forEach((d, di) => {
    point[d.name] = Math.round(d.trustScore + Math.sin(i / 5 + di) * 5 + (Math.random() - 0.5) * 3)
  })
  return point
})

export default function TrustTrends() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-charcoal">Trust Score Trends</h1>
      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4} />
            <YAxis domain={[50, 100]} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend />
            {domainHealth.map((d, i) => (
              <Line key={d.id} type="monotone" dataKey={d.name} stroke={colors[i]} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
