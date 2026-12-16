export default function AdminSettings() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-charcoal">Platform Settings</h1>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-charcoal">General</h2>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Platform Name</label>
            <input type="text" defaultValue="DataTrust Sentinel" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Default Environment</label>
            <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
              <option>Production</option>
              <option>Staging</option>
              <option>Development</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Time Zone</label>
            <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
              <option>UTC</option>
              <option>Asia/Kolkata (IST)</option>
              <option>America/New_York (EST)</option>
              <option>Europe/London (GMT)</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-charcoal">Security</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-charcoal">Zero-Sample Mode</p>
              <p className="text-xs text-medium-grey">Store no sample rows — only statistical summaries</p>
            </div>
            <div className="w-10 h-5 bg-success rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-charcoal">PII Masking</p>
              <p className="text-xs text-medium-grey">Always mask sensitive data in the UI</p>
            </div>
            <div className="w-10 h-5 bg-success rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-charcoal">Audit Logging</p>
              <p className="text-xs text-medium-grey">Immutable audit log of all actions</p>
            </div>
            <div className="w-10 h-5 bg-success rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-charcoal">Scheduler</h2>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Default Profiling Schedule</label>
            <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
              <option>Every hour</option>
              <option>Every 6 hours</option>
              <option>Daily at midnight</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Max Concurrent Jobs</label>
            <input type="number" defaultValue={10} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Query Timeout (seconds)</label>
            <input type="number" defaultValue={300} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input" />
          </div>
        </div>

        <div className="bg-white rounded-card p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-charcoal">LLM Configuration</h2>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">LLM Provider</label>
            <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input bg-white">
              <option>Anthropic Claude</option>
              <option>OpenAI GPT-4</option>
              <option>Self-hosted (Ollama)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Max Prompt Tokens</label>
            <input type="number" defaultValue={4000} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-input" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-charcoal">LLM Guardrails</p>
              <p className="text-xs text-medium-grey">Strip sensitive values from prompts</p>
            </div>
            <div className="w-10 h-5 bg-success rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="px-6 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">Save Settings</button>
      </div>
    </div>
  )
}
