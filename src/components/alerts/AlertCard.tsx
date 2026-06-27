import type { Alert, AlertSeverity } from '../../types'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { formatAlertTimestamp } from '../../utils/alerts'

interface AlertCardProps {
  alert: Alert
}

const severityBadge: Record<AlertSeverity, 'critical' | 'low' | 'neutral'> = {
  critical: 'critical',
  warning: 'low',
  info: 'neutral',
}

const severityLabel: Record<AlertSeverity, string> = {
  critical: 'Critical',
  warning: 'Warning',
  info: 'Info',
}

const typeLabel: Record<Alert['type'], string> = {
  low_stock: 'Low Stock',
  critical_stock: 'Critical Stock',
  empty: 'Empty BiB',
  sensor_warning: 'Sensor Warning',
  replacement_needed: 'Replacement Soon',
}

export function AlertCard({ alert }: AlertCardProps) {
  return (
    <Card padding="md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant={severityBadge[alert.severity]}>
            {severityLabel[alert.severity]}
          </Badge>
          <Badge variant="neutral">{typeLabel[alert.type]}</Badge>
        </div>
        <span className="text-xs text-text-muted">{formatAlertTimestamp(alert.timestamp)}</span>
      </div>

      <p className="mt-3 text-sm font-semibold text-text-primary">{alert.message}</p>

      <div className="mt-3 grid gap-1 text-sm text-text-secondary sm:grid-cols-3">
        <p>
          <span className="text-text-muted">Rack:</span> {alert.rackName}
        </p>
        <p>
          <span className="text-text-muted">Slot:</span> {alert.slot}
        </p>
        <p>
          <span className="text-text-muted">Flavor:</span> {alert.flavor}
        </p>
      </div>

      <div className="mt-4 rounded-lg bg-surface px-3 py-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Suggested Action
        </p>
        <p className="mt-1 text-sm text-text-primary">{alert.suggestedAction}</p>
      </div>
    </Card>
  )
}
