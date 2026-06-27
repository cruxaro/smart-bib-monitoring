import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { HiOutlinePlay, HiOutlineRefresh } from 'react-icons/hi'
import toast from 'react-hot-toast'
import { Button } from '../components/ui/Button'
import { RackCard } from '../components/dashboard/RackCard'
import { StatusSummary } from '../components/dashboard/StatusSummary'
import { SmartRecommendations } from '../components/recommendations/SmartRecommendations'
import { TabletLayout } from '../layouts/TabletLayout'
import { useAppStore } from '../store/useAppStore'
import { useInventoryStore } from '../store/useInventoryStore'
import { computeDashboardSummary } from '../utils/bibCalculations'
import { generateRecommendations } from '../utils/recommendations'
import { useThresholds } from '../hooks/useThresholds'
import { useSettingsStore } from '../store/useSettingsStore'

export function DashboardPage() {
  const locationName = useAppStore((s) => s.getSelectedLocationName())
  const racks = useInventoryStore((s) => s.racks)
  const thresholds = useThresholds()
  const setPresentationModeEnabled = useSettingsStore(
    (s) => s.setPresentationModeEnabled,
  )
  const preparePresentationDemo = useInventoryStore(
    (s) => s.preparePresentationDemo,
  )
  const summary = computeDashboardSummary(racks, thresholds)
  const recommendations = useMemo(
    () => generateRecommendations(racks, thresholds),
    [racks, thresholds],
  )



  const handleRefresh = () => {
    toast.success('Dashboard refreshed')
  }

  const handleStartDemo = () => {
    setPresentationModeEnabled(true)
    preparePresentationDemo()
    toast.success('Presentation demo started')
  }

  return (
    <TabletLayout
      title="Dashboard"
      subtitle={locationName ? `${locationName} · Live BiB sensor readings` : undefined}
      headerAction={
        <div className="flex gap-2">
          <Button variant="primary" size="sm" onClick={handleStartDemo}>
            <HiOutlinePlay className="h-4 w-4" />
            Start Demo
          </Button>
      
          <Button variant="secondary" size="sm" onClick={handleRefresh}>
            <HiOutlineRefresh className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      }
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="space-y-6"
      >
        <StatusSummary summary={summary} />

        <SmartRecommendations recommendations={recommendations} />

        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-secondary">
            Rack Overview
          </h2>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {racks.map((rack, index) => (
              <motion.div
                key={rack.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.06 }}
              >
                <RackCard rack={rack} />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </TabletLayout>
  )
}
