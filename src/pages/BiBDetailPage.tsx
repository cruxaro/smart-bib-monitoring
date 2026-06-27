import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineArrowLeft, HiOutlineSwitchHorizontal } from 'react-icons/hi'
import { TabletLayout } from '../layouts/TabletLayout'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ReplaceBiBModal } from '../components/rack/ReplaceBiBModal'
import { useAppStore } from '../store/useAppStore'
import { useInventoryStore } from '../store/useInventoryStore'
import { enrichBiB, statusLabel } from '../utils/bibCalculations'
import { getFilteredReading, getRawReading, getSensorHealthLabel } from '../utils/sensorReadings'
import { getBiBCardClasses, getProgressBarClass, getSuggestedAction } from '../utils/bibVisuals'
import { useThresholds } from '../hooks/useThresholds'
import type { BiBWithMetrics } from '../types'

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <span className="text-sm text-text-secondary">{label}</span>
      <span className="text-right text-sm font-medium tabular-nums text-text-primary">{value}</span>
    </div>
  )
}

export function BiBDetailPage() {
  const { bibId } = useParams<{ bibId: string }>()
  const navigate = useNavigate()
  const selectedLocationId = useAppStore((s) => s.selectedLocationId)
  const racks = useInventoryStore((s) => s.racks)
  const replacementHistory = useInventoryStore((s) => s.replacementHistory)
  const sensorWarningBibIds = useInventoryStore((s) => s.sensorWarningBibIds)
  const thresholds = useThresholds()

  const [replaceTarget, setReplaceTarget] = useState<BiBWithMetrics | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!selectedLocationId) {
      navigate('/', { replace: true })
    }
  }, [selectedLocationId, navigate])

  let bib: BiBWithMetrics | null = null
  let rackName = ''

  for (const rack of racks) {
    const found = rack.bibs.find((b) => b.id === bibId)
    if (found) {
      bib = enrichBiB(found, thresholds)
      rackName = rack.name
      break
    }
  }

  useEffect(() => {
    if (selectedLocationId && bibId && !bib) {
      navigate('/dashboard', { replace: true })
    }
  }, [selectedLocationId, bibId, bib, navigate])

  if (!selectedLocationId || !bib) return null

  const rawReading = getRawReading(bib.grossSensorWeight)
  const filteredReading = getFilteredReading(bib.id, bib.grossSensorWeight)
  const sensorHealth = getSensorHealthLabel(bib.id, sensorWarningBibIds)
  const bibHistory = replacementHistory.filter((r) => r.bibId === bib.id)
  const suggestedAction = getSuggestedAction(bib.status, bib.flavor)

  const handleReplace = () => {
    setReplaceTarget(bib)
    setModalOpen(true)
  }

  return (
    <TabletLayout
      title={bib.flavor}
      subtitle={`${rackName} · Slot ${bib.slot} · ${bib.size}`}
      headerAction={
        <Link to={`/rack/${bib.rackId}`}>
          <Button variant="secondary" size="sm">
            <HiOutlineArrowLeft className="h-4 w-4" />
            Back to Rack
          </Button>
        </Link>
      }
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto max-w-2xl space-y-4"
      >
        <Card padding="lg" className={getBiBCardClasses(bib.status)}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Status
              </p>
              <Badge variant={bib.status} className="mt-2">
                {statusLabel(bib.status)}
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold tabular-nums text-text-primary">
                {bib.remainingPercent}%
              </p>
              <p className="text-sm text-text-secondary">remaining</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-3 overflow-hidden rounded-full bg-surface">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getProgressBarClass(bib.status)}`}
                style={{ width: `${bib.remainingPercent}%` }}
              />
            </div>
          </div>

          {suggestedAction && (
            <div className="mt-4 rounded-lg border border-critical/20 bg-critical-bg px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-critical">
                Suggested Action
              </p>
              <p className="mt-1 text-sm text-text-primary">{suggestedAction}</p>
            </div>
          )}
        </Card>

        <Card padding="lg">
          <h2 className="mb-2 text-base font-semibold text-text-primary">Weight Readings</h2>
          <DetailRow label="Gross Sensor Weight" value={`${bib.grossSensorWeight.toFixed(2)} lb`} />
          <DetailRow label="Tare Weight" value={`${bib.tareWeight.toFixed(2)} lb`} />
          <DetailRow label="Hose Offset" value={`${bib.hoseOffset.toFixed(2)} lb`} />
          <DetailRow label="Net Syrup Weight" value={`${bib.netSyrupWeight.toFixed(2)} lb`} />
          <DetailRow label="Raw Reading" value={`${rawReading.toFixed(2)} lb`} />
          <DetailRow label="Filtered Reading" value={`${filteredReading.toFixed(2)} lb`} />
        </Card>

        <Card padding="lg">
          <h2 className="mb-2 text-base font-semibold text-text-primary">Sensor Health</h2>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-text-secondary">{sensorHealth.label}</p>
            <Badge
              variant={
                sensorHealth.status === 'healthy'
                  ? 'healthy'
                  : sensorHealth.status === 'warning'
                    ? 'low'
                    : 'critical'
              }
            >
              {sensorHealth.status}
            </Badge>
          </div>
        </Card>

        <Card padding="lg">
          <h2 className="mb-3 text-base font-semibold text-text-primary">Replacement History</h2>
          {bibHistory.length === 0 ? (
            <p className="text-sm text-text-secondary">No replacements recorded for this slot.</p>
          ) : (
            <ul className="divide-y divide-border">
              {bibHistory.map((record) => (
                <li key={record.id} className="py-3">
                  <p className="text-sm font-medium text-text-primary">
                    {record.flavor} · {record.size}
                  </p>
                  <p className="text-xs text-text-muted">
                    {new Date(record.timestamp).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Button size="lg" fullWidth onClick={handleReplace}>
          <HiOutlineSwitchHorizontal className="h-5 w-5" />
          Replace BiB
        </Button>
      </motion.div>

      <ReplaceBiBModal bib={replaceTarget} open={modalOpen} onClose={() => setModalOpen(false)} />
    </TabletLayout>
  )
}
