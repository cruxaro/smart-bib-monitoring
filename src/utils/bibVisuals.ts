import type { BiBStatus } from '../types'

export function getBiBCardClasses(status: BiBStatus): string {
  switch (status) {
    case 'critical':
      return 'border-2 border-critical bg-critical-bg/30 shadow-sm'
    case 'low':
      return 'border border-low/40 bg-low-bg/20'
    case 'empty':
      return 'border-2 border-dashed border-text-muted bg-surface'
    default:
      return ''
  }
}

export function getSuggestedAction(status: BiBStatus, flavor: string): string | null {
  switch (status) {
    case 'critical':
      return `Replace ${flavor} immediately — critical stock level reached.`
    case 'low':
      return `Schedule ${flavor} replacement during the next service window.`
    case 'unavailable':
      return 'Check the sensor reading and calibration.'
    case 'empty':
      return `Slot is empty. Install a new ${flavor} BiB to restore dispensing.`
    default:
      return null
  }
}

export function getProgressBarClass(status: BiBStatus): string {
  switch (status) {
    case 'healthy':
      return 'bg-healthy'
    case 'low':
      return 'bg-low'
    case 'critical':
      return 'bg-critical'
    case 'empty':
    case 'unavailable':
      return 'bg-text-muted'
  }
}
