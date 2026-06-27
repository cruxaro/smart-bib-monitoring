import type { Rack, Recommendation, ThresholdSettings } from '../types'
import { enrichBiB } from './bibCalculations'

export function generateRecommendations(
  racks: Rack[],
  thresholds: ThresholdSettings,
): Recommendation[] {
  const recommendations: Recommendation[] = []

  const allEnriched = racks.flatMap((rack) =>
    rack.bibs.map((bib) => ({ bib: enrichBiB(bib, thresholds), rack })),
  )

  const dinnerWindowFlavors = allEnriched
    .filter(
      ({ bib }) =>
        bib.status === 'low' || bib.status === 'critical' || bib.remainingPercent <= 40,
    )
    .sort((a, b) => a.bib.remainingPercent - b.bib.remainingPercent)

  if (dinnerWindowFlavors.length > 0) {
    const target = dinnerWindowFlavors[0]
    recommendations.push({
      id: 'replace-before-dinner',
      message: `Replace ${target.bib.flavor} before dinner service (${target.rack.name}, slot ${target.bib.slot})`,
      priority: target.bib.status === 'critical' ? 'high' : 'medium',
      relatedRack: target.rack.name,
    })
  }

  const cokeNeeds = allEnriched.filter(
    ({ bib }) =>
      bib.flavor.toLowerCase().includes('coca-cola') &&
      (bib.status === 'low' || bib.status === 'critical'),
  )

  if (cokeNeeds.length > 0) {
    recommendations.push({
      id: 'order-coke',
      message: `Order ${cokeNeeds.length} Coca-Cola 5-gallon BiB${cokeNeeds.length > 1 ? 's' : ''} this week`,
      priority: 'high',
    })
  }

  const rackLowCounts = racks.map((rack) => {
    const lowCount = rack.bibs.filter((bib) => {
      const m = enrichBiB(bib, thresholds)
      return m.status === 'low' || m.status === 'critical'
    }).length
    return { rack, lowCount }
  })

  const worstRack = rackLowCounts
    .filter((r) => r.lowCount >= 2)
    .sort((a, b) => b.lowCount - a.lowCount)[0]

  if (worstRack) {
    recommendations.push({
      id: `rack-${worstRack.rack.id}-low`,
      message: `${worstRack.rack.name} has multiple low-stock boxes (${worstRack.lowCount} need attention)`,
      priority: 'medium',
      relatedRack: worstRack.rack.name,
    })
  }

  const criticalCount = allEnriched.filter(({ bib }) => bib.status === 'critical').length
  if (criticalCount > 0 && recommendations.length < 3) {
    recommendations.push({
      id: 'critical-priority',
      message: `${criticalCount} BiB${criticalCount > 1 ? 's are' : ' is'} at critical level — prioritize replacements first`,
      priority: 'high',
    })
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: 'all-healthy',
      message: 'All BiBs are within healthy thresholds. No immediate action required.',
      priority: 'low',
    })
  }

  return recommendations.slice(0, 4)
}
