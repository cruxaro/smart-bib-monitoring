import { HiOutlineLightBulb } from 'react-icons/hi'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import type { Recommendation } from '../../types'

interface SmartRecommendationsProps {
  recommendations: Recommendation[]
}

const priorityVariant: Record<Recommendation['priority'], 'critical' | 'low' | 'healthy'> = {
  high: 'critical',
  medium: 'low',
  low: 'healthy',
}

export function SmartRecommendations({ recommendations }: SmartRecommendationsProps) {
  return (
    <Card padding="md">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-accent">
          <HiOutlineLightBulb className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-text-primary">Smart Recommendations</h2>
          <p className="text-sm text-text-secondary">Generated from current inventory levels</p>
        </div>
      </div>

      {recommendations.length === 0 && (
        <p className="text-sm text-text-secondary">No recommendations from the current readings.</p>
      )}
      <ul className="space-y-3">
        {recommendations.map((rec) => (
          <li
            key={rec.id}
            className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3"
          >
            <p className="text-sm text-text-primary">{rec.message}</p>
            <Badge variant={priorityVariant[rec.priority]}>{rec.priority}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  )
}
