import { dataSources } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'
import { Plus, Database, RefreshCw } from 'lucide-react'

const connectorIcons: Record<string, string> = {
  PostgreSQL: '🐘', 'Fujitsu Enterprise Postgres': '🏢', Snowflake: '❄️', BigQuery: '📊',
  S3: '📦', MongoDB: '🍃', Kafka: '📡', Oracle: '🔶', MySQL: '🐬', Databricks: '⚡',
}

export default function Connectors() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Connectors ({dataSources.length})</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">
          <Plus size={16} /> Add Connector
        </button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        {dataSources.map(ds => (
          <div key={ds.id} className="bg-white rounded-card p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{connectorIcons[ds.type] || '🔗'}</span>
                <div>
                  <h3 className="font-medium text-charcoal">{ds.name}</h3>
                  <p className="text-xs text-medium-grey">{ds.type}</p>
                </div>
              </div>
              <StatusBadge status={ds.status} />
            </div>
            <div className="text-sm text-dark-grey space-y-1">
              <p className="font-mono text-xs truncate">{ds.host}</p>
              <div className="flex justify-between">
                <span>{ds.assetCount} assets</span>
                <span>{ds.environment}</span>
              </div>
              <p className="text-xs text-medium-grey">Last sync: {new Date(ds.lastSync).toLocaleString()}</p>
            </div>
            <div className="flex gap-2 mt-3">
              <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs border border-gray-200 rounded-input hover:bg-light-grey">
                <RefreshCw size={12} /> Sync
              </button>
              <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs border border-gray-200 rounded-input hover:bg-light-grey">
                <Database size={12} /> Configure
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
