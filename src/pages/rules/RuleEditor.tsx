import { useState } from 'react'

export default function RuleEditor() {
  const [mode, setMode] = useState<'no-code' | 'sql'>('no-code')

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-charcoal">Custom Rule Editor</h1>
      <div className="bg-white rounded-card p-6 shadow-sm border border-gray-100">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Rule Name</label>
              <input type="text" placeholder="e.g., Revenue variance check" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input focus:outline-none focus:ring-2 focus:ring-fujitsu-red/20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Target Asset</label>
              <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
                <option>Select asset...</option>
                <option>orders</option>
                <option>transactions</option>
                <option>customers</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Dimension</label>
              <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
                <option>Accuracy</option>
                <option>Completeness</option>
                <option>Consistency</option>
                <option>Timeliness</option>
                <option>Validity</option>
                <option>Uniqueness</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Severity</label>
              <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Schedule</label>
              <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
                <option>Every hour</option>
                <option>Every 6 hours</option>
                <option>Daily</option>
                <option>Weekly</option>
                <option>Custom cron...</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex gap-2 mb-2">
              <button onClick={() => setMode('no-code')} className={`px-3 py-1.5 text-sm rounded-input ${mode === 'no-code' ? 'bg-fujitsu-red text-white' : 'bg-light-grey text-dark-grey'}`}>No-Code</button>
              <button onClick={() => setMode('sql')} className={`px-3 py-1.5 text-sm rounded-input ${mode === 'sql' ? 'bg-fujitsu-red text-white' : 'bg-light-grey text-dark-grey'}`}>SQL</button>
            </div>

            {mode === 'no-code' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-1">Rule Type</label>
                  <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
                    <option>Null Check</option>
                    <option>Range Check</option>
                    <option>Regex Match</option>
                    <option>Set Membership</option>
                    <option>Uniqueness</option>
                    <option>Recency</option>
                    <option>Volume</option>
                    <option>Referential Integrity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-1">Column</label>
                  <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
                    <option>Select column...</option>
                    <option>customer_id</option>
                    <option>total_amount</option>
                    <option>order_date</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-1">Parameters</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="Min value" className="px-3 py-2 text-sm border border-gray-200 rounded-input" />
                    <input type="text" placeholder="Max value" className="px-3 py-2 text-sm border border-gray-200 rounded-input" />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-charcoal mb-1">SQL Definition</label>
                <textarea
                  rows={8}
                  className="w-full px-3 py-2 text-sm font-mono border border-gray-200 rounded-input focus:outline-none focus:ring-2 focus:ring-fujitsu-red/20"
                  defaultValue={`SELECT CASE\n  WHEN COUNT(*) > 0 THEN 'FAIL'\n  ELSE 'PASS'\nEND AS result\nFROM orders\nWHERE total_amount < 0`}
                />
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button className="px-4 py-2 bg-light-grey text-charcoal text-sm font-medium rounded-input hover:bg-gray-200">Preview (Dry Run)</button>
              <button className="px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">Save Rule</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
