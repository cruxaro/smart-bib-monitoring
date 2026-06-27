import { useEffect } from 'react'
import { useInventoryStore } from '../store/useInventoryStore'
import { getSimulationDelayMs, useSettingsStore } from '../store/useSettingsStore'

export function useSimulation() {
  const simulationSpeed = useSettingsStore((s) => s.simulationSpeed)
  const disturbanceSimulationEnabled = useSettingsStore((s) => s.disturbanceSimulationEnabled)
  const presentationModeEnabled = useSettingsStore((s) => s.presentationModeEnabled)

  useEffect(() => {
    if (!disturbanceSimulationEnabled) return

    let timeoutId: ReturnType<typeof setTimeout>
    let cancelled = false

    const scheduleTick = () => {
      const settings = useSettingsStore.getState()
      const delayMs = getSimulationDelayMs(
        settings.simulationSpeed,
        settings.presentationModeEnabled,
      )
      timeoutId = setTimeout(() => {
        if (cancelled) return
        if (!useSettingsStore.getState().disturbanceSimulationEnabled) return
        useInventoryStore.getState().runSimulationTick()
        scheduleTick()
      }, delayMs)
    }

    scheduleTick()

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [simulationSpeed, disturbanceSimulationEnabled, presentationModeEnabled])
}
