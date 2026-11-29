import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { HiOutlineRefresh } from 'react-icons/hi'
import { TabletLayout } from '../layouts/TabletLayout'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useSettingsStore } from '../store/useSettingsStore'
import type { SimulationSpeed } from '../types'
import { MAX_LOW_THRESHOLD, MIN_LOW_THRESHOLD } from '../utils/bibCalculations'

const SPEED_OPTIONS: { value: SimulationSpeed; label: string; description: string }[] = [
  { value: 'slow', label: 'Slow', description: '5–10 seconds between ticks' },
  { value: 'normal', label: 'Normal', description: '2–5 seconds between ticks' },
  { value: 'fast', label: 'Fast', description: '0.8–2 seconds between ticks' },
]

export function SettingsPage() {
  const lowStockThreshold = useSettingsStore((s) => s.lowStockThreshold)
  const criticalThreshold = useSettingsStore((s) => s.criticalThreshold)
  const simulationSpeed = useSettingsStore((s) => s.simulationSpeed)
  const disturbanceSimulationEnabled = useSettingsStore((s) => s.disturbanceSimulationEnabled)
  const presentationModeEnabled = useSettingsStore((s) => s.presentationModeEnabled)
  const setPresentationModeEnabled = useSettingsStore((s) => s.setPresentationModeEnabled)
  const setLowStockThreshold = useSettingsStore((s) => s.setLowStockThreshold)
  const setCriticalThreshold = useSettingsStore((s) => s.setCriticalThreshold)
  const setSimulationSpeed = useSettingsStore((s) => s.setSimulationSpeed)
  const setDisturbanceSimulationEnabled = useSettingsStore((s) => s.setDisturbanceSimulationEnabled)
  const resetSettings = useSettingsStore((s) => s.resetSettings)
  const resetDemoData = useSettingsStore((s) => s.resetDemoData)
  const handlePresentationToggle = (enabled: boolean) => {
    setPresentationModeEnabled(enabled)
    toast.success(enabled ? 'Presentation mode enabled' : 'Presentation mode disabled')
  }

  const handleResetDemo = () => {
    resetDemoData()
    toast.success('Demo data reset to defaults')
  }

  const handleResetSettings = () => {
    resetSettings()
    toast.success('Settings restored to defaults')
  }

  return (
    <TabletLayout
      title="Settings"
      subtitle="Configure thresholds, simulation behavior, and demo data"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto max-w-2xl space-y-6"
      >
        <Card padding="lg">
          <h2 className="text-base font-semibold text-text-primary">Stock Thresholds</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Adjust when BiBs are flagged as low or critical based on remaining percentage.
          </p>

          <div className="mt-5 space-y-5">
            <div>
              <label htmlFor="low-threshold" className="mb-1.5 flex justify-between text-sm font-medium text-text-primary">
                <span>Low Stock Threshold</span>
                <span className="text-accent">{lowStockThreshold}%</span>
              </label>
              <input
                id="low-threshold"
                type="range"
                min={MIN_LOW_THRESHOLD}
                max={MAX_LOW_THRESHOLD}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
            <div>
              <label htmlFor="critical-threshold" className="mb-1.5 flex justify-between text-sm font-medium text-text-primary">
                <span>Critical Threshold</span>
                <span className="text-accent">{criticalThreshold}%</span>
              </label>
              <input
                id="critical-threshold"
                type="range"
                min={1}
                max={lowStockThreshold - 1}
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <h2 className="text-base font-semibold text-text-primary">Presentation Mode</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Optimizes the demo for live presentations — faster simulation, visible alerts, and
            pre-staged low/critical BiBs.
          </p>

          <label className="mt-5 flex cursor-pointer items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
            <div>
              <p className="text-sm font-medium text-text-primary">Presentation Mode</p>
              <p className="text-xs text-text-secondary">
                Enables fast simulation and demo-ready inventory states
              </p>
            </div>
            <input
              type="checkbox"
              checked={presentationModeEnabled}
              onChange={(e) => handlePresentationToggle(e.target.checked)}
              className="h-4 w-4 rounded accent-accent"
            />
          </label>
        </Card>

        <Card padding="lg">
          <h2 className="text-base font-semibold text-text-primary">Simulation</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Control live weight simulation speed and sensor disturbance behavior.
          </p>

          <div className="mt-5 space-y-3">
            {SPEED_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={[
                  'flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 transition-colors',
                  simulationSpeed === option.value
                    ? 'border-accent bg-accent-light'
                    : 'border-border bg-surface hover:bg-surface-card',
                ].join(' ')}
              >
                <div>
                  <p className="text-sm font-medium text-text-primary">{option.label}</p>
                  <p className="text-xs text-text-secondary">{option.description}</p>
                </div>
                <input
                  type="radio"
                  name="simulation-speed"
                  value={option.value}
                  checked={simulationSpeed === option.value}
                  onChange={() => setSimulationSpeed(option.value)}
                  className="accent-accent"
                />
              </label>
            ))}
          </div>

          <label className="mt-5 flex cursor-pointer items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
            <div>
              <p className="text-sm font-medium text-text-primary">Disturbance Simulation</p>
              <p className="text-xs text-text-secondary">
                Enable live weight depletion and sensor disturbance alerts
              </p>
            </div>
            <input
              type="checkbox"
              checked={disturbanceSimulationEnabled}
              onChange={(e) => setDisturbanceSimulationEnabled(e.target.checked)}
              className="h-4 w-4 rounded accent-accent"
            />
          </label>
        </Card>

        <Card padding="lg">
          <h2 className="text-base font-semibold text-text-primary">Demo Data</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Reset inventory, replacement history, sensor warnings, and settings to defaults.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={handleResetSettings}>
              Reset Settings
            </Button>
            <Button onClick={handleResetDemo}>
              <HiOutlineRefresh className="h-4 w-4" />
              Reset Demo Data
            </Button>
          </div>
        </Card>
      </motion.div>
    </TabletLayout>
  )
}
