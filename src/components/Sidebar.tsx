import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Database, BarChart3, ShieldCheck, AlertTriangle,
  GitBranch, Tag, AlertCircle, Plug, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react'
import type { UserRole } from '../data/types'

interface Props {
  collapsed: boolean
  onToggle: () => void
  currentRole: UserRole
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['Admin', 'Engineer', 'Steward', 'Analyst', 'Compliance Officer'] },
  { label: 'Assets', icon: Database, path: '/assets', roles: ['Admin', 'Engineer', 'Steward', 'Analyst', 'Compliance Officer'] },
  { label: 'Profiling', icon: BarChart3, path: '/profiling', roles: ['Admin', 'Engineer', 'Steward'] },
  { label: 'Quality Rules', icon: ShieldCheck, path: '/rules', roles: ['Admin', 'Engineer', 'Steward'] },
  { label: 'Anomalies', icon: AlertTriangle, path: '/anomalies', roles: ['Admin', 'Engineer', 'Steward', 'Analyst'] },
  { label: 'Lineage', icon: GitBranch, path: '/lineage', roles: ['Admin', 'Engineer', 'Steward', 'Analyst'] },
  { label: 'Classification', icon: Tag, path: '/classification', roles: ['Admin', 'Steward', 'Compliance Officer'] },
  { label: 'Incidents', icon: AlertCircle, path: '/incidents', roles: ['Admin', 'Engineer', 'Steward'] },
  { label: 'Integrations', icon: Plug, path: '/integrations', roles: ['Admin', 'Engineer'] },
  { label: 'Administration', icon: Settings, path: '/admin', roles: ['Admin'] },
]

export default function Sidebar({ collapsed, onToggle, currentRole }: Props) {
  const visibleItems = navItems.filter(item => item.roles.includes(currentRole))

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-56'} bg-charcoal text-white flex flex-col transition-all duration-200 flex-shrink-0`}>
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-white/20 px-1.5 py-0.5 rounded">[Logo]</span>
            <span className="font-semibold text-sm">DataTrust Sentinel</span>
          </div>
        )}
        <button onClick={onToggle} className="p-1 rounded hover:bg-white/10" aria-label="Toggle sidebar">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      <nav className="flex-1 py-2 overflow-y-auto">
        {visibleItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-fujitsu-red text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              } ${collapsed ? 'justify-center' : ''}`
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon size={18} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-white/10 text-xs text-white/40 text-center">
        {!collapsed && 'v0.1.0-prototype'}
      </div>
    </aside>
  )
}
