import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Breadcrumbs from './Breadcrumbs'
import type { UserRole } from '../data/types'

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin')
  const [environment, setEnvironment] = useState<'Production' | 'Staging' | 'Development'>('Production')
  const location = useLocation()

  return (
    <div className="flex h-screen overflow-hidden bg-light-grey">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} currentRole={currentRole} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar
          currentRole={currentRole}
          onRoleChange={setCurrentRole}
          environment={environment}
          onEnvironmentChange={setEnvironment}
        />
        <div className="px-6 py-2">
          <Breadcrumbs path={location.pathname} />
        </div>
        <main className="flex-1 overflow-auto px-6 pb-6">
          <Outlet context={{ currentRole, environment }} />
        </main>
      </div>
    </div>
  )
}
