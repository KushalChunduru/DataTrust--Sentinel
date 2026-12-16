import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts'
import { domainHealth } from '../../data/mockData'
import TrustScoreBadge from '../../components/TrustScoreBadge'

export default function DomainHealth() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-charcoal">Domain Health</h1>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {domainHealth.map(d => {
          const radarData = [
            { dim: 'Accuracy', value: d.dimensions.accuracy },
            { dim: 'Complete', value: d.dimensions.completeness },
            { dim: 'Consist.', value: d.dimensions.consistency },
            { dim: 'Timely', value: d.dimensions.timeliness },
            { dim: 'Validity', value: d.dimensions.validity },
            { dim: 'Unique', value: d.dimensions.uniqueness },
          ]
          return (
            <div key={d.id} className="bg-white rounded-card p-4 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-charcoal">{d.name}</h3>
                <TrustScoreBadge score={d.trustScore} size="sm" showLabel={false} />
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="dim" tick={{ fontSize: 9 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                  <Radar dataKey="value" stroke="#E4002B" fill="#E4002B" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
              <div className="flex justify-between text-xs text-dark-grey mt-2">
                <span>{d.assetCount} assets</span>
                <span>{d.alertCount} alerts</span>
                <span>{d.owner}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
