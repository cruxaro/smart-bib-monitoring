import { HiOutlineInformationCircle, HiOutlinePresentationChartLine } from 'react-icons/hi'
import { useSettingsStore } from '../../store/useSettingsStore'

export function DemoModeBanner() {
  const presentationModeEnabled = useSettingsStore((s) => s.presentationModeEnabled)

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-accent/20 bg-accent-light/60 px-4 py-2 text-xs text-accent sm:px-6 sm:text-sm">
      <div className="flex items-center gap-2">
        <HiOutlineInformationCircle className="h-4 w-4 shrink-0" />
        <p>
          <span className="font-semibold">Demo Mode:</span> simulated sensor data, no hardware
          connected.
        </p>
      </div>
      {presentationModeEnabled && (
        <div className="flex items-center gap-1.5 font-semibold">
          <HiOutlinePresentationChartLine className="h-4 w-4" />
          Presentation Mode active
        </div>
      )}
    </div>
  )
}
