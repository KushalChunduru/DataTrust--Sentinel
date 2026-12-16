import { useCallback, useMemo } from 'react'
import { ReactFlow, Controls, Background, MiniMap, type Node, type Edge, Position, MarkerType } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { lineageNodes, lineageEdges, getTrustScoreBg } from '../../data/mockData'

const nodeColorMap: Record<string, string> = {
  source: '#0065FF',
  transform: '#FFAB00',
  table: '#00875A',
  view: '#9333EA',
  dashboard: '#E4002B',
}

export default function LineageExplorer() {
  const nodes: Node[] = useMemo(() => lineageNodes.map((n, i) => ({
    id: n.id,
    position: {
      x: (i % 5) * 250 + 50,
      y: Math.floor(i / 5) * 150 + 50,
    },
    data: {
      label: (
        <div className="text-center">
          <div className="text-xs font-medium">{n.label.split('\n')[0]}</div>
          {n.label.includes('\n') && <div className="text-[10px] text-gray-500">{n.label.split('\n')[1]}</div>}
          <div className={`mt-1 inline-block px-1.5 py-0.5 rounded text-[10px] text-white font-bold ${getTrustScoreBg(n.trustScore)}`}>
            {n.trustScore}
          </div>
        </div>
      ),
    },
    style: {
      background: 'white',
      border: `2px solid ${nodeColorMap[n.type] || '#999'}`,
      borderRadius: '6px',
      padding: '8px 12px',
      fontSize: '12px',
      minWidth: '140px',
    },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  })), [])

  const edges: Edge[] = useMemo(() => lineageEdges.map(e => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.jobName,
    labelStyle: { fontSize: 9, fill: '#999' },
    style: { stroke: '#ccc', strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#ccc', width: 15, height: 15 },
    type: 'smoothstep',
  })), [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Lineage Explorer</h1>
        <div className="flex gap-3 text-xs">
          {Object.entries(nodeColorMap).map(([type, color]) => (
            <span key={type} className="flex items-center gap-1">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </span>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-card shadow-sm border border-gray-100" style={{ height: '600px' }}>
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Controls />
          <Background gap={20} size={1} color="#f0f0f0" />
          <MiniMap nodeStrokeWidth={3} />
        </ReactFlow>
      </div>
    </div>
  )
}
