import type { BiB, BiBStatus, BiBWithMetrics, DashboardSummary, Rack, ThresholdSettings } from '../types/index.ts'

export const DEFAULT_THRESHOLDS: ThresholdSettings = {
  lowStockThreshold: 35,
  criticalThreshold: 15,
}

export const MIN_LOW_THRESHOLD = 10
export const MAX_LOW_THRESHOLD = 80

export function normalizeThresholds(thresholds: ThresholdSettings): ThresholdSettings {
  const low = Number.isFinite(thresholds.lowStockThreshold)
    ? Math.round(thresholds.lowStockThreshold)
    : DEFAULT_THRESHOLDS.lowStockThreshold
  const critical = Number.isFinite(thresholds.criticalThreshold)
    ? Math.round(thresholds.criticalThreshold)
    : DEFAULT_THRESHOLDS.criticalThreshold
  const lowStockThreshold = Math.max(MIN_LOW_THRESHOLD, Math.min(MAX_LOW_THRESHOLD, low))

  return {
    lowStockThreshold,
    criticalThreshold: Math.max(1, Math.min(lowStockThreshold - 1, critical)),
  }
}

export function computeNetSyrupWeight(
  grossSensorWeight: number,
  tareWeight: number,
  hoseOffset: number,
): number {
  const emptyGrossWeight = tareWeight + hoseOffset
  if (![grossSensorWeight, tareWeight, hoseOffset, emptyGrossWeight].every(
    (weight) => Number.isFinite(weight) && weight >= 0,
  )) return NaN

  return Math.max(0, grossSensorWeight - emptyGrossWeight)
}

export function computeRemainingPercent(
  netSyrupWeight: number,
  startingNetSyrupWeight: number,
): number {
  if (!Number.isFinite(netSyrupWeight) ||
      !Number.isFinite(startingNetSyrupWeight) || startingNetSyrupWeight <= 0) return NaN
  const ratio = Math.max(0, Math.min(startingNetSyrupWeight, netSyrupWeight)) / startingNetSyrupWeight
  const percent = ratio * 100
  // Remove floating-point noise at exact threshold boundaries.
  return Math.round(percent * 1e10) / 1e10
}

export function computeStatus(
  remainingPercent: number,
  netSyrupWeight: number,
  thresholds: ThresholdSettings = DEFAULT_THRESHOLDS,
): BiBStatus {
  if (!Number.isFinite(remainingPercent) || !Number.isFinite(netSyrupWeight)) return 'unavailable'
  if (netSyrupWeight <= 0) return 'empty'
  if (remainingPercent <= thresholds.criticalThreshold) return 'critical'
  if (remainingPercent <= thresholds.lowStockThreshold) return 'low'
  return 'healthy'
}

export function enrichBiB(
  bib: BiB,
  thresholds: ThresholdSettings = DEFAULT_THRESHOLDS,
): BiBWithMetrics {
  const netSyrupWeight = computeNetSyrupWeight(
    bib.grossSensorWeight,
    bib.tareWeight,
    bib.hoseOffset,
  )
  const percent = computeRemainingPercent(netSyrupWeight, bib.startingNetSyrupWeight)
  const status = computeStatus(percent, netSyrupWeight, thresholds)
  const remainingPercent = status === 'unavailable' ? null : Math.round(percent)

  return { ...bib, netSyrupWeight, remainingPercent, status }
}

export function getFullGrossWeight(bib: BiB): number {
  return bib.tareWeight + bib.hoseOffset + bib.startingNetSyrupWeight
}

export function getSizeDefaults(size: BiB['size']): {
  tareWeight: number
  startingNetSyrupWeight: number
  hoseOffset: number
} {
  if (size === '5 gal') {
    return { tareWeight: 8.2, startingNetSyrupWeight: 45, hoseOffset: 0.5 }
  }
  return { tareWeight: 6.1, startingNetSyrupWeight: 22, hoseOffset: 0.3 }
}

export function computeDashboardSummary(
  racks: Rack[],
  thresholds: ThresholdSettings = DEFAULT_THRESHOLDS,
): DashboardSummary {
  const allBibs = racks.flatMap((rack) => rack.bibs.map((bib) => enrichBiB(bib, thresholds)))
  const active = allBibs.filter((b) => b.status !== 'empty' && b.status !== 'unavailable')

  return {
    totalActive: active.length,
    healthy: active.filter((b) => b.status === 'healthy').length,
    low: active.filter((b) => b.status === 'low').length,
    critical: active.filter((b) => b.status === 'critical').length,
  }
}

export function statusLabel(status: BiBStatus): string {
  switch (status) {
    case 'healthy':
      return 'Healthy'
    case 'low':
      return 'Low'
    case 'critical':
      return 'Critical'
    case 'empty':
      return 'Empty'
    case 'unavailable':
      return 'Unavailable'
  }
}
