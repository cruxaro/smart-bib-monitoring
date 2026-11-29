import type { ReactNode } from 'react'

type BadgeVariant = 'healthy' | 'low' | 'critical' | 'empty' | 'unavailable' | 'neutral'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  healthy: 'bg-healthy-bg text-healthy-text',
  low: 'bg-low-bg text-low-text',
  critical: 'bg-critical-bg text-critical',
  empty: 'bg-surface text-text-muted',
  unavailable: 'bg-surface text-text-secondary',
  neutral: 'bg-surface text-text-secondary',
}

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide',
        variantClasses[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}
