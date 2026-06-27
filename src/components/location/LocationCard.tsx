import { motion } from 'framer-motion'
import { HiOutlineChevronRight, HiOutlineLocationMarker } from 'react-icons/hi'
import { Card } from '../ui/Card'
import type { Location } from '../../types'

interface LocationCardProps {
  location: Location
  onSelect: (locationId: string) => void
}

export function LocationCard({ location, onSelect }: LocationCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.15 }}
    >
      <button
        type="button"
        onClick={() => onSelect(location.id)}
        className="w-full min-h-[44px] text-left"
      >
        <Card hover padding="lg" className="group cursor-pointer">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-light text-accent">
                <HiOutlineLocationMarker className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-text-primary">{location.name}</h3>
                <p className="mt-1 text-sm text-text-secondary">{location.description}</p>
              </div>
            </div>
            <HiOutlineChevronRight className="mt-1 h-5 w-5 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </div>
        </Card>
      </button>
    </motion.div>
  )
}
