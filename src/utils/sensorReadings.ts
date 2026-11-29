import type { BiBWithMetrics } from '../types/index.ts'

function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export function formatWeight(weight: number, digits = 2): string {
  return Number.isFinite(weight) && weight >= 0 ? `${weight.toFixed(digits)} lb` : 'Unavailable'
}

export function getFilteredReading(bibId: string, grossSensorWeight: number): number {
  const noise = (hashString(bibId) % 20) / 200
  return grossSensorWeight >= 0 && Number.isFinite(grossSensorWeight)
    ? Math.max(0, grossSensorWeight - noise)
    : NaN
}

export function getSensorHealthLabel(
  bib: BiBWithMetrics,
  sensorWarningBibIds: string[],
): { label: string; status: 'healthy' | 'warning' | 'critical' } {
  if (bib.status === 'unavailable') {
    return { label: 'Invalid sensor reading or calibration', status: 'critical' }
  }

  if (sensorWarningBibIds.includes(bib.id)) {
    return { label: 'Unstable readings detected', status: 'warning' }
  }

  const drift = hashString(bib.id) % 100
  if (drift > 92) {
    return { label: 'Minor calibration drift', status: 'warning' }
  }

  return { label: 'Sensor operating normally', status: 'healthy' }
}
