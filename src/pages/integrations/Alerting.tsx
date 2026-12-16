import StatusBadge from '../../components/StatusBadge'
import { Bell, Mail, MessageSquare, AlertTriangle, Webhook } from 'lucide-react'

const channels = [
  { id: 'ch-1', name: '#data-quality-alerts', type: 'Slack', icon: MessageSquare, status: 'Connected', lastAlert: '25 minutes ago', alertCount: 142 },
  { id: 'ch-2', name: 'data-team@company.com', type: 'Email', icon: Mail, status: 'Connected', lastAlert: '2 hours ago', alertCount: 89 },
  { id: 'ch-3', name: '#critical-incidents', type: 'Slack', icon: MessageSquare, status: 'Connected', lastAlert: '25 minutes ago', alertCount: 23 },
  { id: 'ch-4', name: 'PagerDuty Service', type: 'PagerDuty', icon: AlertTriangle, status: 'Connected', lastAlert: '3 days ago', alertCount: 5 },
  { id: 'ch-5', name: 'Webhook: pipeline-monitor', type: 'Webhook', icon: Webhook, status: 'Connected', lastAlert: '1 hour ago', alertCount: 67 },
  { id: 'ch-6', name: 'Teams: Data Ops', type: 'Teams', icon: Bell, status: 'Disconnected', lastAlert: 'Never', alertCount: 0 },
]

export default function Alerting() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Alert Channels</h1>
        <button className="px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">+ Add Channel</button>
      </div>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Channel</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Type</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Status</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Last Alert</th>
              <th className="text-right px-4 py-3 font-medium text-dark-grey">Total Alerts</th>
            </tr>
          </thead>
          <tbody>
            {channels.map(ch => (
              <tr key={ch.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3 flex items-center gap-2">
                  <ch.icon size={16} className="text-dark-grey" />
                  <span className="font-medium text-charcoal">{ch.name}</span>
                </td>
                <td className="px-4 py-3 text-dark-grey">{ch.type}</td>
                <td className="px-4 py-3"><StatusBadge status={ch.status} /></td>
                <td className="px-4 py-3 text-medium-grey">{ch.lastAlert}</td>
                <td className="px-4 py-3 text-right font-mono">{ch.alertCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
