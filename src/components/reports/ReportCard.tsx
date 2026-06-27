import { Card } from '../ui/Card'
import type { ReportCardData } from '../../types'

interface ReportCardProps {
  report: ReportCardData
}

export function ReportCard({ report }: ReportCardProps) {
  return (
    <Card padding="md" hover className="h-full">
      <p className="text-sm font-medium text-text-secondary">{report.title}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">{report.value}</p>
      <p className="mt-2 text-sm text-text-secondary">{report.detail}</p>
      {report.trend && (
        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-accent">
          {report.trend}
        </p>
      )}
    </Card>
  )
}
