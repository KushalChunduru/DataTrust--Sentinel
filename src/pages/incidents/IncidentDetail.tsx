import { useParams, Link } from 'react-router-dom'
import { incidents, anomalies } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'
import { Clock, User, LinkIcon, MessageSquare } from 'lucide-react'

export default function IncidentDetail() {
  const { id } = useParams()
  const incident = incidents.find(i => i.id === id)

  if (!incident) return <div className="p-8 text-center text-medium-grey">Incident not found</div>

  const linkedAnomalies = anomalies.filter(a => incident.linkedAnomalyIds.includes(a.id))

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-sm text-medium-grey">{incident.id}</span>
              <StatusBadge status={incident.severity} variant="pill" />
              <StatusBadge status={incident.status} variant="pill" />
              {incident.sloImpact && <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">SLO Breach</span>}
            </div>
            <h1 className="text-xl font-semibold text-charcoal">{incident.title}</h1>
            <p className="text-sm text-dark-grey mt-2">{incident.description}</p>
          </div>
          <div className="flex gap-2">
            <select className="text-sm border border-gray-200 rounded-input px-3 py-2 bg-white" defaultValue={incident.status}>
              <option>Open</option>
              <option>Investigating</option>
              <option>Resolved</option>
            </select>
          </div>
        </div>
        <div className="flex gap-6 mt-4 text-sm text-dark-grey">
          <span className="flex items-center gap-1"><User size={14} /> {incident.assignee}</span>
          <span className="flex items-center gap-1"><Clock size={14} /> Created: {new Date(incident.createdAt).toLocaleString()}</span>
          {incident.resolvedAt && <span className="flex items-center gap-1"><Clock size={14} /> Resolved: {new Date(incident.resolvedAt).toLocaleString()}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-charcoal flex items-center gap-2 mb-3">
            <LinkIcon size={16} /> Linked Anomalies
          </h2>
          {linkedAnomalies.map(a => (
            <Link key={a.id} to={`/anomalies/${a.id}`} className="block p-3 border border-gray-100 rounded mb-2 hover:bg-light-grey/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-charcoal">{a.assetName}.{a.columnName || '*'}</p>
                  <p className="text-xs text-medium-grey">{a.metricName} — {new Date(a.detectedAt).toLocaleString()}</p>
                </div>
                <StatusBadge status={a.severity} variant="pill" />
              </div>
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-charcoal flex items-center gap-2 mb-3">
            <MessageSquare size={16} /> Notes & Timeline
          </h2>
          <div className="space-y-3">
            {incident.notes.map((note, i) => (
              <div key={i} className="bg-light-grey rounded-input p-3">
                <p className="text-sm text-dark-grey">{note}</p>
                <p className="text-xs text-medium-grey mt-1">{incident.assignee} · {new Date(new Date(incident.createdAt).getTime() + i * 3600000).toLocaleString()}</p>
              </div>
            ))}
            <textarea
              placeholder="Add a note..."
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input focus:outline-none focus:ring-2 focus:ring-fujitsu-red/20"
            />
            <button className="px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">Add Note</button>
          </div>
        </div>
      </div>
    </div>
  )
}
