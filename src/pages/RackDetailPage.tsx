import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineArrowLeft } from 'react-icons/hi'
import { TabletLayout } from '../layouts/TabletLayout'
import { ButtonLink } from '../components/ui/Button'
import { BiBCard } from '../components/rack/BiBCard'
import { ReplaceBiBModal } from '../components/rack/ReplaceBiBModal'
import { useAppStore } from '../store/useAppStore'
import { useInventoryStore } from '../store/useInventoryStore'
import { enrichBiB } from '../utils/bibCalculations'
import type { BiBWithMetrics } from '../types'
import { useThresholds } from '../hooks/useThresholds'

export function RackDetailPage() {
  const { rackId } = useParams<{ rackId: string }>()
  const navigate = useNavigate()
  const selectedLocationId = useAppStore((s) => s.selectedLocationId)
  const locationName = useAppStore((s) => s.getSelectedLocationName())
  const racks = useInventoryStore((s) => s.racks)
  const thresholds = useThresholds()

  const [replaceTarget, setReplaceTarget] = useState<BiBWithMetrics | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!selectedLocationId) {
      navigate('/', { replace: true })
    }
  }, [selectedLocationId, navigate])

  const rack = racks.find((r) => r.id === rackId)

  useEffect(() => {
    if (selectedLocationId && rackId && !rack) {
      navigate('/dashboard', { replace: true })
    }
  }, [selectedLocationId, rackId, rack, navigate])

  if (!selectedLocationId || !rack) {
    return null
  }

  const bibs = rack.bibs.map((bib) => enrichBiB(bib, thresholds))
  const criticalCount = bibs.filter((b) => b.status === 'critical').length
  const lowCount = bibs.filter((b) => b.status === 'low').length

  const handleReplace = (bib: BiBWithMetrics) => {
    setReplaceTarget(bib)
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setReplaceTarget(null)
  }

  return (
    <TabletLayout
      title={rack.name}
      subtitle={
        locationName
          ? `${locationName} · ${bibs.length} sensor bases · ${criticalCount} critical · ${lowCount} low`
          : undefined
      }
      headerAction={
        <ButtonLink to="/dashboard">
          <HiOutlineArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </ButtonLink>
      }
    >
      {bibs.length === 0 && <p className="text-sm text-text-secondary">No BiBs in this rack.</p>}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {bibs.map((bib, index) => (
          <motion.div
            key={bib.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.03 }}
          >
            <BiBCard bib={bib} onReplace={handleReplace} />
          </motion.div>
        ))}
      </motion.div>

      <ReplaceBiBModal bib={replaceTarget} open={modalOpen} onClose={handleCloseModal} />
    </TabletLayout>
  )
}
