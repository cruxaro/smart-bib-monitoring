import type { Rack, ReplacementRecord, ReportCardData, ThresholdSettings } from '../types'
import { enrichBiB } from './bibCalculations'

const SYRUP_COST_PER_LB = 1.85
const LB_TO_GAL = 1 / 8.6

export function generateReports(
  racks: Rack[],
  thresholds: ThresholdSettings,
  replacementHistory: ReplacementRecord[],
): ReportCardData[] {
  const allEnriched = racks.flatMap((rack) =>
    rack.bibs.map((bib) => ({ bib: enrichBiB(bib, thresholds), rack })),
  )

  const totalStartingNet = allEnriched.reduce(
    (sum, { bib }) => sum + bib.startingNetSyrupWeight,
    0,
  )
  const totalCurrentNet = allEnriched.reduce((sum, { bib }) => sum + bib.netSyrupWeight, 0)
  const dailyUsageLb = Math.max(0, totalStartingNet - totalCurrentNet) * 0.12
  const dailyUsageGal = dailyUsageLb * LB_TO_GAL

  const lowStockCount = allEnriched.filter(
    ({ bib }) => bib.status === 'low' || bib.status === 'critical',
  ).length

  const sensorHealthPct = Math.round(
    ((allEnriched.length - Math.min(3, lowStockCount)) / allEnriched.length) * 100,
  )

  const weeklyCost = dailyUsageLb * 7 * SYRUP_COST_PER_LB
  const forecastDays = dailyUsageLb > 0 ? Math.round(totalCurrentNet / dailyUsageLb) : 30

  const todayReplacements = replacementHistory.filter((r) => {
    const d = new Date(r.timestamp)
    const now = new Date()
    return d.toDateString() === now.toDateString()
  }).length

  return [
    {
      id: 'daily-usage',
      title: 'Daily Syrup Usage',
      value: `${dailyUsageGal.toFixed(1)} gal`,
      detail: `Estimated ${dailyUsageLb.toFixed(1)} lb consumed across ${allEnriched.length} active bases today.`,
      trend: dailyUsageGal > 15 ? 'Above average' : 'Normal range',
    },
    {
      id: 'low-stock',
      title: 'Low Stock Report',
      value: `${lowStockCount} BiBs`,
      detail: `${allEnriched.filter(({ bib }) => bib.status === 'critical').length} critical, ${allEnriched.filter(({ bib }) => bib.status === 'low').length} low.`,
      trend: lowStockCount > 5 ? 'Needs attention' : 'Manageable',
    },
    {
      id: 'replacement-history',
      title: 'Replacement History',
      value: `${replacementHistory.length} total`,
      detail: `${todayReplacements} replacement${todayReplacements === 1 ? '' : 's'} logged today · ${replacementHistory.slice(-3).map((r) => r.flavor).join(', ') || 'No recent entries'}`,
      trend: todayReplacements > 0 ? 'Active maintenance' : 'Quiet period',
    },
    {
      id: 'sensor-health',
      title: 'Sensor Health',
      value: `${sensorHealthPct}%`,
      detail: `${allEnriched.length} sensor bases monitored · ${Math.min(3, lowStockCount)} disturbance flags possible.`,
      trend: sensorHealthPct >= 90 ? 'Healthy' : 'Review recommended',
    },
    {
      id: 'cost-estimate',
      title: 'Cost Estimate',
      value: `$${weeklyCost.toFixed(0)}/wk`,
      detail: `Based on ${dailyUsageLb.toFixed(1)} lb/day at $${SYRUP_COST_PER_LB}/lb syrup cost.`,
      trend: weeklyCost > 500 ? 'High usage week' : 'Within budget',
    },
    {
      id: 'forecast',
      title: 'Forecast Summary',
      value: `${forecastDays} days`,
      detail: `Estimated days until aggregate inventory depletes at current usage rate.`,
      trend: forecastDays < 7 ? 'Reorder soon' : 'Stable supply',
    },
  ]
}
