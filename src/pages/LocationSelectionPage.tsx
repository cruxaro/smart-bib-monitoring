import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LocationCard } from '../components/location/LocationCard'
import { TabletLayout } from '../layouts/TabletLayout'
import { LOCATIONS } from '../data/locations'
import { useAppStore } from '../store/useAppStore'
import { APP_TAGLINE } from '../theme/constants'

export function LocationSelectionPage() {
  const navigate = useNavigate()
  const setSelectedLocation = useAppStore((s) => s.setSelectedLocation)

  const handleSelect = (locationId: string) => {
    const location = LOCATIONS.find((loc) => loc.id === locationId)
    setSelectedLocation(locationId)
    toast.success(`Monitoring ${location?.name ?? 'location'}`)
    navigate('/dashboard')
  }

  return (
    <TabletLayout
      title="Select Location"
      subtitle={`Choose a dining facility to monitor BiB inventory · ${APP_TAGLINE}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto max-w-3xl"
      >
        <div className="grid gap-4">
          {LOCATIONS.map((location, index) => (
            <motion.div
              key={location.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.04 }}
            >
              <LocationCard location={location} onSelect={handleSelect} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </TabletLayout>
  )
}
