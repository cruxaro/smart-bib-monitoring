import type { Alert, AlertSeverity, AlertType, Rack, ThresholdSettings } from '../types'
import { enrichBiB } from './bibCalculations'
import { getSensorHealthLabel } from './sensorReadings'

function stableTimestamp(seed: string, minutesAgoMax = 90): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i)
    hash |= 0
  }
  const minutesAgo = Math.abs(hash) % minutesAgoMax
  return new Date(Date.now() - minutesAgo * 60_000).toISOString()
}

function severityForType(type: AlertType): AlertSeverity {
  switch (type) {
    case 'critical_stock':
    case 'empty':
      return 'critical'
    case 'low_stock':
    case 'replacement_needed':
      return 'warning'
    case 'sensor_warning':
      return 'info'
  }
}

function createAlert(
  type: AlertType,
  rackName: string,
  rackId: string,
  slot: number,
  flavor: string,
  message: string,
  suggestedAction: string,
  seed: string,
): Alert {
  return {
    id: `${type}-${rackId}-${slot}-${seed}`,
    type,
    severity: severityForType(type),
    rackId,
    rackName,
    slot,
    flavor,
    message,
    suggestedAction,
    timestamp: stableTimestamp(seed),
  }
}

export function generateAlerts(
  racks: Rack[],
  thresholds: ThresholdSettings,
  sensorWarningBibIds: string[],
): Alert[] {
  const alerts: Alert[] = []

  for (const rack of racks) {
    for (const bib of rack.bibs) {
      const metrics = enrichBiB(bib, thresholds)
      const sensorHealth = getSensorHealthLabel(metrics, sensorWarningBibIds)

      if (sensorHealth.status !== 'healthy') {
        alerts.push(
          createAlert(
            'sensor_warning',
            rack.name,
            rack.id,
            bib.slot,
            bib.flavor,
            `Sensor base ${bib.label}: ${sensorHealth.label}.`,
            'Inspect the sensor base and check its calibration.',
            `${bib.id}-sensor`,
          ),
        )
      }

      if (metrics.status === 'empty') {
        alerts.push(
          createAlert(
            'empty',
            rack.name,
            rack.id,
            bib.slot,
            bib.flavor,
            `${bib.flavor} in ${rack.name} slot ${bib.slot} is empty.`,
            'Replace the BiB immediately to restore dispensing.',
            `${bib.id}-empty`,
          ),
        )
        continue
      }

      if (metrics.status === 'critical') {
        alerts.push(
          createAlert(
            'critical_stock',
            rack.name,
            rack.id,
            bib.slot,
            bib.flavor,
            `${bib.flavor} is at ${metrics.remainingPercent}% — critical level.`,
            'Replace this BiB before the next service period.',
            `${bib.id}-critical`,
          ),
        )
      } else if (metrics.status === 'low') {
        alerts.push(
          createAlert(
            'low_stock',
            rack.name,
            rack.id,
            bib.slot,
            bib.flavor,
            `${bib.flavor} is at ${metrics.remainingPercent}% — low stock.`,
            'Schedule a replacement during the next walkthrough.',
            `${bib.id}-low`,
          ),
        )
      }

      if (
        metrics.status === 'healthy' && metrics.remainingPercent !== null &&
        metrics.remainingPercent <= thresholds.lowStockThreshold + 5
      ) {
        alerts.push(
          createAlert(
            'replacement_needed',
            rack.name,
            rack.id,
            bib.slot,
            bib.flavor,
            `${bib.flavor} will likely need replacement soon (${metrics.remainingPercent}% remaining).`,
            'Add to prep list for upcoming replacement window.',
            `${bib.id}-replace-soon`,
          ),
        )
      }
    }
  }

  const severityOrder: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 }
  return alerts.sort((a, b) => {
    const sev = severityOrder[a.severity] - severityOrder[b.severity]
    if (sev !== 0) return sev
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  })
}

export function formatAlertTimestamp(iso: string): string {
  const date = new Date(iso)
  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.floor(diffMs / 60_000)

  if (diffMin < 1) return 'Just now'
  if (diffMin < 60) return `${diffMin} min ago`

  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}
