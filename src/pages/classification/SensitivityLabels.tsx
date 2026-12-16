import SensitivityBadge from '../../components/SensitivityBadge'

const labels = [
  { level: 0, label: 'Public', description: 'No restrictions — open access', count: 12, handling: 'Open access' },
  { level: 1, label: 'Internal', description: 'Organization-internal data', count: 85, handling: 'Authenticated access; no external sharing' },
  { level: 2, label: 'Confidential', description: 'PII, business-sensitive data', count: 34, handling: 'Need-to-know access; masking in UI; audit logging' },
  { level: 3, label: 'Restricted', description: 'PHI, PCI, credentials, Aadhaar', count: 18, handling: 'Strict access control; always masked; encrypted at rest; compliance controls' },
]

export default function SensitivityLabels() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Sensitivity Labels</h1>
      <div className="grid grid-cols-2 gap-4">
        {labels.map(l => (
          <div key={l.label} className="bg-white rounded-card p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-charcoal">L{l.level}</span>
                <SensitivityBadge label={l.label} />
              </div>
              <span className="text-2xl font-bold text-charcoal">{l.count}</span>
            </div>
            <p className="text-sm text-dark-grey mb-2">{l.description}</p>
            <div className="text-xs bg-light-grey rounded-input p-3">
              <span className="font-medium text-charcoal">Handling: </span>
              <span className="text-dark-grey">{l.handling}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
