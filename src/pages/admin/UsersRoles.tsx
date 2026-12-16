import { users } from '../../data/mockData'
import StatusBadge from '../../components/StatusBadge'

const rbacMatrix = [
  { feature: 'View Dashboard', Admin: true, Engineer: true, Steward: true, Analyst: true, 'Compliance Officer': true },
  { feature: 'View Assets', Admin: true, Engineer: true, Steward: true, Analyst: true, 'Compliance Officer': true },
  { feature: 'Run Profiling', Admin: true, Engineer: true, Steward: true, Analyst: false, 'Compliance Officer': false },
  { feature: 'Create Rules', Admin: true, Engineer: true, Steward: true, Analyst: false, 'Compliance Officer': false },
  { feature: 'Manage Anomalies', Admin: true, Engineer: true, Steward: true, Analyst: true, 'Compliance Officer': false },
  { feature: 'View Lineage', Admin: true, Engineer: true, Steward: true, Analyst: true, 'Compliance Officer': false },
  { feature: 'View Classification', Admin: true, Engineer: false, Steward: true, Analyst: false, 'Compliance Officer': true },
  { feature: 'Manage Incidents', Admin: true, Engineer: true, Steward: true, Analyst: false, 'Compliance Officer': false },
  { feature: 'Manage Connectors', Admin: true, Engineer: true, Steward: false, Analyst: false, 'Compliance Officer': false },
  { feature: 'User Management', Admin: true, Engineer: false, Steward: false, Analyst: false, 'Compliance Officer': false },
  { feature: 'View Audit Log', Admin: true, Engineer: false, Steward: false, Analyst: false, 'Compliance Officer': true },
  { feature: 'View Unmasked PII', Admin: false, Engineer: false, Steward: false, Analyst: false, 'Compliance Officer': false },
]

export default function UsersRoles() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-charcoal">Users & Roles</h1>
        <button className="px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover">+ Add User</button>
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey">User</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Email</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Role</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Department</th>
              <th className="text-left px-4 py-3 font-medium text-dark-grey">Last Login</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-gray-50 hover:bg-light-grey/50">
                <td className="px-4 py-3 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-fujitsu-red text-white flex items-center justify-center text-xs font-medium">{u.avatar}</div>
                  <span className="font-medium text-charcoal">{u.name}</span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-dark-grey">{u.email}</td>
                <td className="px-4 py-3"><StatusBadge status={u.role} variant="pill" /></td>
                <td className="px-4 py-3 text-dark-grey">{u.department}</td>
                <td className="px-4 py-3 text-medium-grey">{new Date(u.lastLogin).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-lg font-semibold text-charcoal">RBAC Permission Matrix</h2>
      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-light-grey border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-dark-grey sticky left-0 bg-light-grey">Feature</th>
              {['Admin', 'Engineer', 'Steward', 'Analyst', 'Compliance Officer'].map(r => (
                <th key={r} className="text-center px-4 py-3 font-medium text-dark-grey">{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rbacMatrix.map(row => (
              <tr key={row.feature} className="border-b border-gray-50">
                <td className="px-4 py-2 font-medium text-charcoal sticky left-0 bg-white">{row.feature}</td>
                {['Admin', 'Engineer', 'Steward', 'Analyst', 'Compliance Officer'].map(role => (
                  <td key={role} className="text-center px-4 py-2">
                    {(row as unknown as Record<string, boolean>)[role] ? (
                      <span className="text-success font-bold">✓</span>
                    ) : (
                      <span className="text-medium-grey">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
