import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Overview from './pages/dashboard/Overview'
import DomainHealth from './pages/dashboard/DomainHealth'
import TrustTrends from './pages/dashboard/TrustTrends'
import AssetList from './pages/assets/AssetList'
import AssetDetail from './pages/assets/AssetDetail'
import RunHistory from './pages/profiling/RunHistory'
import ColumnProfiles from './pages/profiling/ColumnProfiles'
import SchemaChanges from './pages/profiling/SchemaChanges'
import RuleLibrary from './pages/rules/RuleLibrary'
import RuleEditor from './pages/rules/RuleEditor'
import AISuggestions from './pages/rules/AISuggestions'
import GXExport from './pages/rules/GXExport'
import AnomalyList from './pages/anomalies/AnomalyList'
import AnomalyDetail from './pages/anomalies/AnomalyDetail'
import LineageExplorer from './pages/lineage/LineageExplorer'
import ImpactAnalysis from './pages/lineage/ImpactAnalysis'
import ScanResults from './pages/classification/ScanResults'
import SensitivityLabels from './pages/classification/SensitivityLabels'
import ComplianceReport from './pages/classification/ComplianceReport'
import IncidentList from './pages/incidents/IncidentList'
import IncidentDetail from './pages/incidents/IncidentDetail'
import SLODashboard from './pages/incidents/SLODashboard'
import Connectors from './pages/integrations/Connectors'
import Alerting from './pages/integrations/Alerting'
import Pipeline from './pages/integrations/Pipeline'
import APIKeys from './pages/integrations/APIKeys'
import UsersRoles from './pages/admin/UsersRoles'
import Domains from './pages/admin/Domains'
import AdminSettings from './pages/admin/Settings'
import AuditLog from './pages/admin/AuditLog'
import PlatformHealth from './pages/admin/PlatformHealth'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* Dashboard */}
        <Route path="dashboard" element={<Overview />} />
        <Route path="dashboard/overview" element={<Overview />} />
        <Route path="dashboard/domain-health" element={<DomainHealth />} />
        <Route path="dashboard/trust-trends" element={<TrustTrends />} />

        {/* Assets */}
        <Route path="assets" element={<AssetList />} />
        <Route path="assets/:id" element={<AssetDetail />} />

        {/* Profiling */}
        <Route path="profiling" element={<RunHistory />} />
        <Route path="profiling/run-history" element={<RunHistory />} />
        <Route path="profiling/column-profiles" element={<ColumnProfiles />} />
        <Route path="profiling/schema-changes" element={<SchemaChanges />} />

        {/* Quality Rules */}
        <Route path="rules" element={<RuleLibrary />} />
        <Route path="rules/library" element={<RuleLibrary />} />
        <Route path="rules/custom-rules" element={<RuleEditor />} />
        <Route path="rules/ai-suggestions" element={<AISuggestions />} />
        <Route path="rules/gx-export" element={<GXExport />} />

        {/* Anomalies */}
        <Route path="anomalies" element={<AnomalyList filter="active" />} />
        <Route path="anomalies/active" element={<AnomalyList filter="active" />} />
        <Route path="anomalies/history" element={<AnomalyList filter="history" />} />
        <Route path="anomalies/feedback" element={<AnomalyList filter="feedback" />} />
        <Route path="anomalies/:id" element={<AnomalyDetail />} />

        {/* Lineage */}
        <Route path="lineage" element={<LineageExplorer />} />
        <Route path="lineage/explorer" element={<LineageExplorer />} />
        <Route path="lineage/impact-analysis" element={<ImpactAnalysis />} />

        {/* Classification */}
        <Route path="classification" element={<ScanResults />} />
        <Route path="classification/scan-results" element={<ScanResults />} />
        <Route path="classification/sensitivity-labels" element={<SensitivityLabels />} />
        <Route path="classification/compliance-report" element={<ComplianceReport />} />

        {/* Incidents */}
        <Route path="incidents" element={<IncidentList filter="active" />} />
        <Route path="incidents/active" element={<IncidentList filter="active" />} />
        <Route path="incidents/resolved" element={<IncidentList filter="resolved" />} />
        <Route path="incidents/slo-dashboard" element={<SLODashboard />} />
        <Route path="incidents/:id" element={<IncidentDetail />} />

        {/* Integrations */}
        <Route path="integrations" element={<Connectors />} />
        <Route path="integrations/connectors" element={<Connectors />} />
        <Route path="integrations/alerting" element={<Alerting />} />
        <Route path="integrations/pipeline" element={<Pipeline />} />
        <Route path="integrations/api-keys" element={<APIKeys />} />

        {/* Administration */}
        <Route path="admin" element={<UsersRoles />} />
        <Route path="admin/users" element={<UsersRoles />} />
        <Route path="admin/domains" element={<Domains />} />
        <Route path="admin/settings" element={<AdminSettings />} />
        <Route path="admin/audit-log" element={<AuditLog />} />
        <Route path="admin/platform-health" element={<PlatformHealth />} />
      </Route>
    </Routes>
  )
}
