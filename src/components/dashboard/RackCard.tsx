import { Link } from 'react-router-dom'
import { HiOutlineChevronRight } from 'react-icons/hi'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import type { Rack } from '../../types'
import { enrichBiB, statusLabel } from '../../utils/bibCalculations'
import { useThresholds } from '../../hooks/useThresholds'

interface RackCardProps {
  rack: Rack
}

export function RackCard({ rack }: RackCardProps) {
  const thresholds = useThresholds()
  const bibs = rack.bibs.map((bib) => enrichBiB(bib, thresholds))
  const criticalCount = bibs.filter((b) => b.status === 'critical').length
  const lowCount = bibs.filter((b) => b.status === 'low').length

  return (
    <Link to={`/rack/${rack.id}`} className="block">
      <Card padding="none" hover className="group overflow-hidden transition-shadow">
        <div className="border-b border-border bg-surface px-5 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-text-primary group-hover:text-accent">
              {rack.name}
            </h3>
            <div className="flex items-center gap-2">
              {criticalCount > 0 && <Badge variant="critical">{criticalCount} Critical</Badge>}
              {lowCount > 0 && <Badge variant="low">{lowCount} Low</Badge>}
              <HiOutlineChevronRight className="h-5 w-5 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
            </div>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            {rack.bibs.length} active sensor bases · Tap to view details
          </p>
        </div>

        <ul className="divide-y divide-border">
          {bibs.slice(0, 4).map((bib) => (
            <li key={bib.id} className="px-5 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {bib.label} · {bib.flavor}
                  </p>
                  <p className="text-xs text-text-muted">
                    {bib.netSyrupWeight.toFixed(1)} lb net · {bib.remainingPercent}% remaining
                  </p>
                </div>
                <Badge variant={bib.status}>{statusLabel(bib.status)}</Badge>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
                <div
                  className={[
                    'h-full rounded-full transition-all duration-500',
                    bib.status === 'healthy' && 'bg-healthy',
                    bib.status === 'low' && 'bg-low',
                    bib.status === 'critical' && 'bg-critical',
                    bib.status === 'empty' && 'bg-text-muted',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{ width: `${bib.remainingPercent}%` }}
                />
              </div>
            </li>
          ))}
          {bibs.length > 4 && (
            <li className="px-5 py-2.5 text-center text-xs font-medium text-accent">
              +{bibs.length - 4} more BiBs
            </li>
          )}
        </ul>
      </Card>
    </Link>
  )
}
