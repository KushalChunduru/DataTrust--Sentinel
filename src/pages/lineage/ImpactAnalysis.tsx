import { useState } from 'react'
import { lineageNodes, lineageEdges } from '../../data/mockData'
import TrustScoreBadge from '../../components/TrustScoreBadge'
import SensitivityBadge from '../../components/SensitivityBadge'

function getDownstream(nodeId: string, visited = new Set<string>()): string[] {
  const result: string[] = []
  lineageEdges.filter(e => e.source === nodeId).forEach(e => {
    if (!visited.has(e.target)) {
      visited.add(e.target)
      result.push(e.target)
      result.push(...getDownstream(e.target, visited))
    }
  })
  return result
}

export default function ImpactAnalysis() {
  const [selectedNode, setSelectedNode] = useState<string>('')
  const downstream = selectedNode ? getDownstream(selectedNode) : []
  const impactedNodes = lineageNodes.filter(n => downstream.includes(n.id))

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Impact Analysis</h1>
      <p className="text-sm text-dark-grey">Select a node to see all downstream dependents (blast radius).</p>

      <div className="flex gap-4">
        <select
          value={selectedNode}
          onChange={e => setSelectedNode(e.target.value)}
          className="text-sm border border-gray-200 rounded-input px-3 py-2 bg-white"
        >
          <option value="">Select a source node...</option>
          {lineageNodes.filter(n => n.type === 'source').map(n => (
            <option key={n.id} value={n.id}>{n.label.replace('\n', ' — ')}</option>
          ))}
        </select>
        {selectedNode && (
          <span className="text-sm text-dark-grey self-center">{impactedNodes.length} downstream dependents</span>
        )}
      </div>

      {impactedNodes.length > 0 && (
        <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-light-grey border-b border-gray-200">
                <th className="text-left px-4 py-3 font-medium text-dark-grey">Node</th>
                <th className="text-left px-4 py-3 font-medium text-dark-grey">Type</th>
                <th className="text-left px-4 py-3 font-medium text-dark-grey">Trust Score</th>
                <th className="text-left px-4 py-3 font-medium text-dark-grey">Sensitivity</th>
              </tr>
            </thead>
            <tbody>
              {impactedNodes.map(n => (
                <tr key={n.id} className="border-b border-gray-50">
                  <td className="px-4 py-3 font-medium text-charcoal">{n.label.replace('\n', ' — ')}</td>
                  <td className="px-4 py-3 text-dark-grey capitalize">{n.type}</td>
                  <td className="px-4 py-3"><TrustScoreBadge score={n.trustScore} size="sm" /></td>
                  <td className="px-4 py-3"><SensitivityBadge label={n.sensitivityLabel} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
