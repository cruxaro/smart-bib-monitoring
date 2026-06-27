import { NavLink } from 'react-router-dom'
import {
  HiOutlineLocationMarker,
  HiOutlineViewGrid,
  HiOutlineBell,
  HiOutlineDocumentReport,
  HiOutlineCog,
  HiOutlineChip,
  HiOutlineX,
} from 'react-icons/hi'
import { APP_NAME } from '../../theme/constants'
import { useAppStore } from '../../store/useAppStore'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-accent-light text-accent'
      : 'text-text-secondary hover:bg-surface hover:text-text-primary',
  ].join(' ')

interface MobileNavDrawerProps {
  open: boolean
  onClose: () => void
}

export function MobileNavDrawer({ open, onClose }: MobileNavDrawerProps) {
  const locationName = useAppStore((s) => s.getSelectedLocationName())

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Close menu"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
              BiB
            </div>
            <p className="text-sm font-bold text-text-primary">{APP_NAME}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-text-muted hover:bg-surface"
          >
            <HiOutlineX className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" onClick={onClose}>
          <NavLink to="/" end className={navLinkClass}>
            <HiOutlineLocationMarker className="h-5 w-5" />
            Locations
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass}>
            <HiOutlineViewGrid className="h-5 w-5" />
            Dashboard
          </NavLink>
          <NavLink to="/alerts" className={navLinkClass}>
            <HiOutlineBell className="h-5 w-5" />
            Alerts
          </NavLink>
          <NavLink to="/reports" className={navLinkClass}>
            <HiOutlineDocumentReport className="h-5 w-5" />
            Reports
          </NavLink>
          <NavLink to="/hardware-flow" className={navLinkClass}>
            <HiOutlineChip className="h-5 w-5" />
            Hardware Flow
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            <HiOutlineCog className="h-5 w-5" />
            Settings
          </NavLink>
        </nav>

        {locationName && (
          <div className="border-t border-border p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
              Active Location
            </p>
            <p className="mt-1 text-sm font-semibold text-text-primary">{locationName}</p>
          </div>
        )}
      </aside>
    </div>
  )
}
