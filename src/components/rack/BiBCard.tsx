import { formatWeight } from '../../utils/sensorReadings'
import { Link } from 'react-router-dom'
import { HiOutlineSwitchHorizontal } from 'react-icons/hi'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import type { BiBWithMetrics } from '../../types'
import { statusLabel } from '../../utils/bibCalculations'
import {
  getBiBCardClasses,
  getProgressBarClass,
  getSuggestedAction,
} from '../../utils/bibVisuals'

interface BiBCardProps {
  bib: BiBWithMetrics
  onReplace: (bib: BiBWithMetrics) => void
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className="text-xs text-text-secondary">{label}</span>
      <span className="text-sm font-medium tabular-nums text-text-primary">{value}</span>
    </div>
  )
}

export function BiBCard({ bib, onReplace }: BiBCardProps) {
  const suggestedAction = getSuggestedAction(bib.status, bib.flavor)

  return (
    <Card padding="md" className={`flex flex-col ${getBiBCardClasses(bib.status)}`}>
      <Link to={`/bib/${bib.id}`} className="block flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Slot {bib.slot}
            </p>
            <h3 className="mt-1 text-base font-semibold text-text-primary">{bib.flavor}</h3>
            <p className="text-sm text-text-secondary">{bib.size}</p>
          </div>
          <Badge variant={bib.status}>{statusLabel(bib.status)}</Badge>
        </div>

        <div className="mt-4 divide-y divide-border rounded-lg bg-surface px-3">
          <MetricRow
            label="Gross Sensor Weight"
            value={formatWeight(bib.grossSensorWeight)}
          />
          <MetricRow label="Tare Weight" value={formatWeight(bib.tareWeight)} />
          <MetricRow label="Hose Offset" value={formatWeight(bib.hoseOffset)} />
          <MetricRow label="Net Syrup Weight" value={formatWeight(bib.netSyrupWeight)} />
          <MetricRow label="Remaining" value={`${bib.remainingPercent === null ? '—' : `${bib.remainingPercent}%`}`} />
        </div>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs text-text-muted">
            <span>Fill level</span>
            <span className={bib.status === 'critical' ? 'font-semibold text-critical' : ''}>
              {bib.remainingPercent === null ? '—' : `${bib.remainingPercent}%`}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getProgressBarClass(bib.status)}`}
              style={{ width: `${bib.remainingPercent ?? 0}%` }}
            />
          </div>
        </div>

        {suggestedAction && (
          <div className="mt-3 rounded-lg border border-critical/20 bg-critical-bg/80 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-critical">
              Action Required
            </p>
            <p className="mt-0.5 text-xs text-text-primary">{suggestedAction}</p>
          </div>
        )}
      </Link>

      <Button
        variant="secondary"
        size="md"
        className="mt-4 min-h-[44px]"
        fullWidth
        onClick={(e) => {
          e.preventDefault()
          onReplace(bib)
        }}
      >
        <HiOutlineSwitchHorizontal className="h-4 w-4" />
        Replace BiB
      </Button>
    </Card>
  )
}
