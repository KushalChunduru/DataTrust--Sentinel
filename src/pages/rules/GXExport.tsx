import { qualityRules } from '../../data/mockData'
import { Download } from 'lucide-react'

const exportableRules = qualityRules.filter(r => r.isActive && r.type !== 'custom')

const gxJson = JSON.stringify({
  expectation_suite_name: 'datatrust_sentinel_export',
  expectations: exportableRules.map(r => ({
    expectation_type: r.definition.split('(')[0],
    kwargs: { column: r.columnName },
    meta: { dimension: r.dimension, severity: r.severity },
  })),
  meta: { great_expectations_version: '0.18.0' },
}, null, 2)

export default function GXExport() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Great Expectations Export</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">
          <Download size={16} /> Export Suite
        </button>
      </div>
      <p className="text-sm text-dark-grey">{exportableRules.length} rules will be exported as a GX ExpectationSuite.</p>
      <div className="bg-white rounded-card p-4 shadow-sm border border-gray-100">
        <pre className="text-xs font-mono text-dark-grey overflow-auto max-h-96 bg-light-grey p-4 rounded-input">{gxJson}</pre>
      </div>
    </div>
  )
}
