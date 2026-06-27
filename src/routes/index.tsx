import { Routes, Route, Navigate } from 'react-router-dom'
import { LocationSelectionPage } from '../pages/LocationSelectionPage'
import { DashboardPage } from '../pages/DashboardPage'
import { RackDetailPage } from '../pages/RackDetailPage'
import { BiBDetailPage } from '../pages/BiBDetailPage'
import { AlertsPage } from '../pages/AlertsPage'
import { ReportsPage } from '../pages/ReportsPage'
import { HardwareFlowPage } from '../pages/HardwareFlowPage'
import { SettingsPage } from '../pages/SettingsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LocationSelectionPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/rack/:rackId" element={<RackDetailPage />} />
      <Route path="/bib/:bibId" element={<BiBDetailPage />} />
      <Route path="/alerts" element={<AlertsPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/hardware-flow" element={<HardwareFlowPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
