import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import StatusBadge from '../../components/StatusBadge'
import { Activity, Cpu, HardDrive, Clock } from 'lucide-react'

const metrics = [
  { label: 'API p95 Latency', value: '180ms', icon: Clock, status: 'Healthy', color: 'text-success' },
  { label: 'Worker Utilization', value: '67%', icon: Cpu, status: 'Normal', color: 'text-info' },
  { label: 'Job Queue Depth', value: '12', icon: Activity, status: 'Normal', color: 'text-info' },
  { label: 'Disk Usage', value: '42%', icon: HardDrive, status: 'Normal', color: 'text-info' },
]

const latencyData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  p50: 80 + Math.random() * 40,
  p95: 150 + Math.random() * 60,
  p99: 300 + Math.random() * 200,
}))

const connectorHealth = [
  { name: 'Production Postgres', status: 'Connected', latency: '12ms', lastCheck: '30s ago' },
  { name: 'Fujitsu Enterprise PG', status: 'Connected', latency: '15ms', lastCheck: '30s ago' },
  { name: 'Analytics Snowflake', status: 'Connected', latency: '89ms', lastCheck: '1m ago' },
  { name: 'Marketing BigQuery', status: 'Connected', latency: '125ms', lastCheck: '1m ago' },
  { name: 'Data Lake S3', status: 'Connected', latency: '45ms', lastCheck: '30s ago' },
  { name: 'User Activity MongoDB', status: 'Connected', latency: '23ms', lastCheck: '30s ago' },
  { name: 'Event Stream Kafka', status: 'Connected', latency: '8ms', lastCheck: '15s ago' },
  { name: 'Legacy Oracle', status: 'Error', latency: 'N/A', lastCheck: '17h ago' },
]

export default function PlatformHealth() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Platform Health</h1>

      <div className="grid grid-cols-4 gap-4">
        {metrics.map(m => (
          <div key={m.label} className="bg-white rounded-card p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-dark-grey">{m.label}</span>
              <m.icon size={18} className={m.color} />
            </div>
            <p className="text-2xl font-bold text-charcoal">{m.value}</p>
            <p className="text-xs text-success mt-1">{m.status}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <h2 className="text-sm font-semibold text-charcoal mb-3">API Latency (24h)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={latencyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={3} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="p50" fill="#00875A" radius={[2, 2, 0, 0]} name="p50" />
            <Bar dataKey="p95" fill="#FFAB00" radius={[2, 2, 0, 0]} name="p95" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-charcoal">Connector Health</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey">
              <th className="text-left px-4 py-2 font-medium text-dark-grey">Connector</th>
              <th className="text-left px-4 py-2 font-medium text-dark-grey">Status</th>
              <th className="text-left px-4 py-2 font-medium text-dark-grey">Latency</th>
              <th className="text-left px-4 py-2 font-medium text-dark-grey">Last Check</th>
            </tr>
          </thead>
          <tbody>
            {connectorHealth.map(c => (
              <tr key={c.name} className="border-b border-gray-50">
                <td className="px-4 py-2 font-medium text-charcoal">{c.name}</td>
                <td className="px-4 py-2"><StatusBadge status={c.status} /></td>
                <td className="px-4 py-2 font-mono text-dark-grey">{c.latency}</td>
                <td className="px-4 py-2 text-medium-grey">{c.lastCheck}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
