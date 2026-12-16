import { classificationResults } from '../../data/mockData'
import SensitivityBadge from '../../components/SensitivityBadge'
import { Download, Shield } from 'lucide-react'

const regulations = [
  { name: 'India DPDP Act 2023', key: 'DPDP', description: 'Personal data of Indian data principals — purpose limitation, data minimization, right to erasure' },
  { name: 'GDPR', key: 'GDPR', description: 'Personal data of EU/EEA residents — Articles 5, 25, 30, 35' },
  { name: 'HIPAA', key: 'HIPAA', description: 'Protected Health Information — PHI columns classified as Restricted' },
  { name: 'PCI DSS', key: 'PCI', description: 'Cardholder data — PAN/CVV columns classified as Restricted' },
]

export default function ComplianceReport() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal flex items-center gap-2">
          <Shield size={20} className="text-fujitsu-red" /> Compliance Report
        </h1>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-light-grey text-charcoal text-sm font-medium rounded-input hover:bg-gray-200">
            <Download size={16} /> Export PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-light-grey text-charcoal text-sm font-medium rounded-input hover:bg-gray-200">
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {regulations.map(reg => {
        const cols = classificationResults.filter(c =>
          c.regulations.some(r => r.includes(reg.key))
        )
        return (
          <div key={reg.key} className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-light-grey">
              <h2 className="font-semibold text-charcoal">{reg.name}</h2>
              <p className="text-sm text-dark-grey mt-1">{reg.description}</p>
              <p className="text-sm font-medium mt-2 text-charcoal">{cols.length} affected columns across {new Set(cols.map(c => c.assetName)).size} assets</p>
            </div>
            {cols.length > 0 && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-white">
                    <th className="text-left px-4 py-2 font-medium text-dark-grey">Asset.Column</th>
                    <th className="text-left px-4 py-2 font-medium text-dark-grey">Type</th>
                    <th className="text-left px-4 py-2 font-medium text-dark-grey">Label</th>
                    <th className="text-left px-4 py-2 font-medium text-dark-grey">Compliance Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cols.map(c => (
                    <tr key={c.id} className="border-t border-gray-50">
                      <td className="px-4 py-2 font-mono text-xs">{c.assetName}.{c.columnName}</td>
                      <td className="px-4 py-2 text-dark-grey">{c.detectedType}</td>
                      <td className="px-4 py-2"><SensitivityBadge label={c.sensitivityLabel} /></td>
                      <td className="px-4 py-2">
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Labeled & Masked</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      })}
    </div>
  )
}
