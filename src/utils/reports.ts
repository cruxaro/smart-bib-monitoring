import type { BiBWithMetrics, Rack, ReplacementRecord, ReportCardData, ThresholdSettings } from '../types/index.ts'
import { enrichBiB } from './bibCalculations.ts'
import { getSensorHealthLabel } from './sensorReadings.ts'

const SYRUP_COST_PER_LB = 1.85
const LB_TO_GAL = 1 / 8.6

export function estimateDailyUsageLb(bibs: BiBWithMetrics[]): number {
  return bibs.reduce((sum, bib) => {
    if (bib.status === 'unavailable') return sum
    return sum + Math.max(0, bib.startingNetSyrupWeight - bib.netSyrupWeight) * 0.12
  }, 0)
}

export function generateReports(
  racks: Rack[],
  thresholds: ThresholdSettings,
  replacementHistory: ReplacementRecord[],
  sensorWarningBibIds: string[],
): ReportCardData[] {
  const bibs = racks.flatMap((rack) => rack.bibs.map((bib) => enrichBiB(bib, thresholds)))
  const measured = bibs.filter((bib) => bib.status !== 'unavailable')
  const dailyUsageLb = estimateDailyUsageLb(bibs)
  const dailyUsageGal = dailyUsageLb * LB_TO_GAL
  const totalCurrentNet = measured.reduce(
    (sum, bib) => sum + Math.min(bib.netSyrupWeight, bib.startingNetSyrupWeight),
    0,
  )

  const criticalCount = bibs.filter((bib) => bib.status === 'critical').length
  const lowCount = bibs.filter((bib) => bib.status === 'low').length
  const emptyCount = bibs.filter((bib) => bib.status === 'empty').length
  const lowStockCount = criticalCount + lowCount + emptyCount

  const flaggedSensors = bibs.filter(
    (bib) => getSensorHealthLabel(bib, sensorWarningBibIds).status !== 'healthy',
  ).length
  const sensorHealthPct = bibs.length > 0
    ? Math.round(((bibs.length - flaggedSensors) / bibs.length) * 100)
    : null

  const weeklyCost = dailyUsageLb * 7 * SYRUP_COST_PER_LB
  const forecastDays = dailyUsageLb > 0 ? Math.round(totalCurrentNet / dailyUsageLb) : null

  const today = new Date().toDateString()
  const todayReplacements = replacementHistory.filter((r) => {
    const d = new Date(r.timestamp)
    return d.toDateString() === today
  }).length

  return [
    {
      id: 'daily-usage',
      title: 'Daily Syrup Usage',
      value: measured.length ? `${dailyUsageGal.toFixed(1)} gal` : '—',
      detail: measured.length
        ? `Estimated ${dailyUsageLb.toFixed(1)} lb/day from fill levels across ${measured.length} bases.`
        : 'No usable inventory readings.',
    },
    {
      id: 'low-stock',
      title: 'Low Stock Report',
      value: measured.length ? `${lowStockCount} BiBs` : '—',
      detail: measured.length ? `${criticalCount} critical, ${lowCount} low, ${emptyCount} empty.` : 'No usable inventory readings.',
      trend: measured.length ? (lowStockCount > 5 ? 'Needs attention' : 'Manageable') : undefined,
    },
    {
      id: 'replacement-history',
      title: 'Replacement History',
      value: `${replacementHistory.length} total`,
      detail: `${todayReplacements} replacement${todayReplacements === 1 ? '' : 's'} logged today · ${replacementHistory.slice(0, 3).map((r) => r.flavor).join(', ') || 'No recent entries'}`,
      trend: todayReplacements > 0 ? 'Active maintenance' : 'Quiet period',
    },
    {
      id: 'sensor-health',
      title: 'Sensor Health',
      value: sensorHealthPct === null ? '—' : `${sensorHealthPct}%`,
      detail: bibs.length ? `${bibs.length} sensor bases monitored · ${flaggedSensors} flagged.` : 'No sensor bases to monitor.',
      trend: sensorHealthPct === null ? undefined : flaggedSensors === 0 ? 'Healthy' : 'Review recommended',
    },
    {
      id: 'cost-estimate',
      title: 'Cost Estimate',
      value: measured.length ? `$${weeklyCost.toFixed(0)}/wk` : '—',
      detail: measured.length
        ? `Based on ${dailyUsageLb.toFixed(1)} lb/day at $${SYRUP_COST_PER_LB}/lb syrup cost.`
        : 'No daily usage estimate available.',
    },
    {
      id: 'forecast',
      title: 'Forecast Summary',
      value: forecastDays === null ? '—' : `${forecastDays} ${forecastDays === 1 ? 'day' : 'days'}`,
      detail: forecastDays === null
        ? 'A positive usage estimate is needed to forecast depletion.'
        : 'Estimated time until total inventory depletes at the estimated usage rate.',
      trend: forecastDays === null ? undefined : forecastDays < 7 ? 'Reorder soon' : 'Stable supply',
    },
  ]
}
