import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TabletLayout } from '../layouts/TabletLayout'
import { ReportCard } from '../components/reports/ReportCard'
import { SmartRecommendations } from '../components/recommendations/SmartRecommendations'
import { useAppStore } from '../store/useAppStore'
import { useInventoryStore } from '../store/useInventoryStore'
import { generateReports } from '../utils/reports'
import { generateRecommendations } from '../utils/recommendations'
import { useThresholds } from '../hooks/useThresholds'

export function ReportsPage() {
  const navigate = useNavigate()
  const selectedLocationId = useAppStore((s) => s.selectedLocationId)
  const locationName = useAppStore((s) => s.getSelectedLocationName())
  const racks = useInventoryStore((s) => s.racks)
  const replacementHistory = useInventoryStore((s) => s.replacementHistory)
  const sensorWarningBibIds = useInventoryStore((s) => s.sensorWarningBibIds)
  const thresholds = useThresholds()

  useEffect(() => {
    if (!selectedLocationId) {
      navigate('/', { replace: true })
    }
  }, [selectedLocationId, navigate])

  const reports = useMemo(
    () => generateReports(racks, thresholds, replacementHistory, sensorWarningBibIds),
    [racks, thresholds, replacementHistory, sensorWarningBibIds],
  )

  const recommendations = useMemo(
    () => generateRecommendations(racks, thresholds),
    [racks, thresholds],
  )

  if (!selectedLocationId) return null

  return (
    <TabletLayout
      title="Reports"
      subtitle={locationName ? `${locationName} · Operational analytics and forecasts` : undefined}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="space-y-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {reports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, delay: index * 0.04 }}
            >
              <ReportCard report={report} />
            </motion.div>
          ))}
        </div>

        <SmartRecommendations recommendations={recommendations} />
      </motion.div>
    </TabletLayout>
  )
}
