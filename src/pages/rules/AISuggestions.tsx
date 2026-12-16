import { qualityRules } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'
import { Sparkles, Check, X, Edit } from 'lucide-react'

const aiRules = qualityRules.filter(r => r.type === 'ai-suggested')

export default function AISuggestions() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal flex items-center gap-2">
        <Sparkles size={20} className="text-fujitsu-red" /> AI-Suggested Rules
      </h1>
      <p className="text-sm text-dark-grey">Rules automatically suggested based on profiling patterns. Review and accept or modify.</p>

      <div className="space-y-3">
        {aiRules.map(r => (
          <div key={r.id} className="bg-white rounded-card p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium text-charcoal">{r.name}</h3>
                  <StatusBadge status={r.severity} variant="pill" />
                </div>
                <p className="text-sm text-dark-grey mb-2">{r.assetName}{r.columnName ? `.${r.columnName}` : ''} · {r.dimension}</p>
                <code className="text-xs bg-light-grey px-2 py-1 rounded font-mono text-dark-grey block">{r.definition}</code>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-medium-grey">Confidence: 87%</span>
                  <span className="text-xs text-medium-grey">·</span>
                  <span className="text-xs text-medium-grey">Based on 90 days of profiling data</span>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button className="p-2 bg-success/10 text-success rounded-input hover:bg-success/20" title="Accept">
                  <Check size={16} />
                </button>
                <button className="p-2 bg-info/10 text-info rounded-input hover:bg-info/20" title="Modify">
                  <Edit size={16} />
                </button>
                <button className="p-2 bg-error/10 text-error rounded-input hover:bg-error/20" title="Reject">
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
