import type { ReactNode } from 'react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: number | string
  icon?: ReactNode
  accent?: 'default' | 'healthy' | 'low' | 'critical'
}

const accentBorder: Record<NonNullable<StatCardProps['accent']>, string> = {
  default: 'border-l-accent',
  healthy: 'border-l-healthy',
  low: 'border-l-low',
  critical: 'border-l-critical',
}

export function StatCard({ label, value, icon, accent = 'default' }: StatCardProps) {
  return (
    <Card className={`border-l-4 ${accentBorder[accent]}`} padding="md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text-secondary">{label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-text-primary">{value}</p>
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-accent">
            {icon}
          </div>
        )}
      </div>
    </Card>
  )
}
