import {
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineExclamation,
  HiOutlineCube,
} from 'react-icons/hi'
import { StatCard } from '../ui/StatCard'
import type { DashboardSummary } from '../../types'

interface StatusSummaryProps {
  summary: DashboardSummary
}

export function StatusSummary({ summary }: StatusSummaryProps) {
  return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Total Active BiBs"
        value={summary.totalActive}
        icon={<HiOutlineCube className="h-5 w-5" />}
        accent="default"
      />
      <StatCard
        label="Healthy"
        value={summary.healthy}
        icon={<HiOutlineCheckCircle className="h-5 w-5" />}
        accent="healthy"
      />
      <StatCard
        label="Low"
        value={summary.low}
        icon={<HiOutlineExclamationCircle className="h-5 w-5" />}
        accent="low"
      />
      <StatCard
        label="Critical"
        value={summary.critical}
        icon={<HiOutlineExclamation className="h-5 w-5" />}
        accent="critical"
      />
    </div>
  )
}
