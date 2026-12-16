import StatusBadge from '../../components/StatusBadge'

const schemaChanges = [
  { id: 'sc-1', asset: 'raw_events', changeType: 'Column Renamed', column: 'cust_id → customer_identifier', severity: 'Breaking', detectedAt: '2026-12-16T02:14:00Z' },
  { id: 'sc-2', asset: 'transactions', changeType: 'Column Added', column: 'processing_fee (decimal)', severity: 'Non-breaking', detectedAt: '2026-12-15T18:00:00Z' },
  { id: 'sc-3', asset: 'customers', changeType: 'Type Changed', column: 'phone_number: varchar(15) → varchar(20)', severity: 'Non-breaking', detectedAt: '2026-12-14T10:00:00Z' },
  { id: 'sc-4', asset: 'products', changeType: 'Column Removed', column: 'legacy_sku', severity: 'Breaking', detectedAt: '2026-12-13T14:30:00Z' },
  { id: 'sc-5', asset: 'orders', changeType: 'Column Added', column: 'gift_message (text)', severity: 'Non-breaking', detectedAt: '2026-12-12T09:00:00Z' },
]

export default function SchemaChanges() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Schema Changes</h1>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Asset</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Change Type</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Details</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Severity</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Detected</th>
            </tr>
          </thead>
          <tbody>
            {schemaChanges.map(sc => (
              <tr key={sc.id} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium text-charcoal">{sc.asset}</td>
                <td className="px-4 py-3 text-dark-grey">{sc.changeType}</td>
                <td className="px-4 py-3 font-mono text-xs text-dark-grey">{sc.column}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={sc.severity === 'Breaking' ? 'Critical' : 'Low'} variant="pill" />
                </td>
                <td className="px-4 py-3 text-medium-grey">{new Date(sc.detectedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
