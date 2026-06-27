import type { BiB, BiBStatus, BiBWithMetrics, DashboardSummary, Rack, ThresholdSettings } from '../types'

const DEFAULT_THRESHOLDS: ThresholdSettings = {
  lowStockThreshold: 35,
  criticalThreshold: 15,
}

export function computeNetSyrupWeight(
  grossSensorWeight: number,
  tareWeight: number,
  hoseOffset: number,
): number {
  return Math.max(0, grossSensorWeight - tareWeight - hoseOffset)
}

export function computeRemainingPercent(
  netSyrupWeight: number,
  startingNetSyrupWeight: number,
): number {
  if (startingNetSyrupWeight <= 0) return 0
  return Math.round((netSyrupWeight / startingNetSyrupWeight) * 100)
}

export function computeStatus(
  remainingPercent: number,
  netSyrupWeight: number,
  thresholds: ThresholdSettings = DEFAULT_THRESHOLDS,
): BiBStatus {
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
  const remainingPercent = computeRemainingPercent(netSyrupWeight, bib.startingNetSyrupWeight)
  const status = computeStatus(remainingPercent, netSyrupWeight, thresholds)

  return { ...bib, netSyrupWeight, remainingPercent, status }
}

export function getFullGrossWeight(bib: BiB): number {
  return bib.tareWeight + bib.hoseOffset + bib.startingNetSyrupWeight
}

export function getSizeDefaults(size: BiB['size']): {
  tareWeight: number
  startingNetSyrupWeight: number
} {
  if (size === '5 gal') {
    return { tareWeight: 8.2, startingNetSyrupWeight: 45 }
  }
  return { tareWeight: 6.1, startingNetSyrupWeight: 22 }
}

export function computeDashboardSummary(
  racks: Rack[],
  thresholds: ThresholdSettings = DEFAULT_THRESHOLDS,
): DashboardSummary {
  const allBibs = racks.flatMap((rack) => rack.bibs.map((bib) => enrichBiB(bib, thresholds)))
  const active = allBibs.filter((b) => b.status !== 'empty')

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
  }
}
