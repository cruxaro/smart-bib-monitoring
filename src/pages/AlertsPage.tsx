import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TabletLayout } from '../layouts/TabletLayout'
import { AlertCard } from '../components/alerts/AlertCard'
import { useAppStore } from '../store/useAppStore'
import { useInventoryStore } from '../store/useInventoryStore'
import { generateAlerts } from '../utils/alerts'
import { useThresholds } from '../hooks/useThresholds'

export function AlertsPage() {
  const navigate = useNavigate()
  const selectedLocationId = useAppStore((s) => s.selectedLocationId)
  const locationName = useAppStore((s) => s.getSelectedLocationName())
  const racks = useInventoryStore((s) => s.racks)
  const sensorWarningBibIds = useInventoryStore((s) => s.sensorWarningBibIds)
  const thresholds = useThresholds()

  useEffect(() => {
    if (!selectedLocationId) {
      navigate('/', { replace: true })
    }
  }, [selectedLocationId, navigate])

  const alerts = useMemo(
    () => generateAlerts(racks, thresholds, sensorWarningBibIds),
    [racks, thresholds, sensorWarningBibIds],
  )

  if (!selectedLocationId) return null

  const criticalCount = alerts.filter((a) => a.severity === 'critical').length

  return (
    <TabletLayout
      title="Alerts"
      subtitle={
        locationName
          ? `${locationName} · ${alerts.length} active alert${alerts.length === 1 ? '' : 's'} · ${criticalCount} critical`
          : undefined
      }
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="mx-auto max-w-3xl space-y-4"
      >
        {alerts.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface-card px-6 py-10 text-center text-sm text-text-secondary">
            {racks.some((rack) => rack.bibs.length) ? 'No active alerts.' : 'No sensor bases to monitor.'}
          </p>
        ) : (
          alerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, delay: index * 0.03 }}
            >
              <AlertCard alert={alert} />
            </motion.div>
          ))
        )}
      </motion.div>
    </TabletLayout>
  )
}
