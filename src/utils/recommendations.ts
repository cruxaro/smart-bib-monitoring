import type { Rack, Recommendation, ThresholdSettings } from '../types'
import { enrichBiB } from './bibCalculations'

export function generateRecommendations(
  racks: Rack[],
  thresholds: ThresholdSettings,
): Recommendation[] {
  const recommendations: Recommendation[] = []

  const enrichedRacks = racks.map((rack) => ({
    ...rack,
    bibs: rack.bibs.map((bib) => enrichBiB(bib, thresholds)),
  }))
  const allEnriched = enrichedRacks.flatMap((rack) => rack.bibs.map((bib) => ({ bib, rack })))

  const replacementCandidates = allEnriched
    .filter(
      ({ bib }) =>
        bib.remainingPercent !== null && (bib.status !== 'healthy' || bib.remainingPercent <= 40),
    )
    .sort((a, b) => (a.bib.remainingPercent ?? 100) - (b.bib.remainingPercent ?? 100))

  if (replacementCandidates.length > 0) {
    const target = replacementCandidates[0]
    recommendations.push({
      id: 'replace-before-dinner',
      message: `Replace ${target.bib.flavor} before the next service (${target.rack.name}, slot ${target.bib.slot})`,
      priority: target.bib.status === 'critical' || target.bib.status === 'empty' ? 'high' : 'medium',
      relatedRack: target.rack.name,
    })
  }

  const cokeNeeds = allEnriched.filter(
    ({ bib }) =>
      bib.flavor.toLowerCase() === 'coca-cola' && bib.size === '5 gal' &&
      (bib.status === 'low' || bib.status === 'critical'),
  )

  if (cokeNeeds.length > 0) {
    recommendations.push({
      id: 'order-coke',
      message: `Order ${cokeNeeds.length} Coca-Cola 5-gallon BiB${cokeNeeds.length > 1 ? 's' : ''} this week`,
      priority: 'high',
    })
  }

  const rackLowCounts = enrichedRacks.map((rack) => ({
    rack,
    lowCount: rack.bibs.filter((bib) => bib.status === 'low' || bib.status === 'critical').length,
  }))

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

  if (recommendations.length === 0 && allEnriched.length > 0 &&
    allEnriched.every(({ bib }) => bib.status === 'healthy')) {
    recommendations.push({
      id: 'all-healthy',
      message: 'All BiBs are within healthy thresholds. No immediate action required.',
      priority: 'low',
    })
  }

  return recommendations.slice(0, 4)
}
