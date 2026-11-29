import { useMemo } from 'react'
import { useSettingsStore } from '../store/useSettingsStore'
import type { ThresholdSettings } from '../types'

export function useThresholds(): ThresholdSettings {
  const lowStockThreshold = useSettingsStore((s) => s.lowStockThreshold)
  const criticalThreshold = useSettingsStore((s) => s.criticalThreshold)
  return useMemo(
    () => ({ lowStockThreshold, criticalThreshold }),
    [lowStockThreshold, criticalThreshold],
  )
}
