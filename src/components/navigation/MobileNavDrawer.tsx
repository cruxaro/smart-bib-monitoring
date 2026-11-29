import { useEffect, useRef } from 'react'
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

  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    const desktop = window.matchMedia('(min-width: 64rem)')
    if (desktop.matches) {
      onClose()
      return
    }

    dialog.showModal()
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) onClose()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      dialog.close()
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [open, onClose])

  return (
    <dialog
      id="mobile-navigation"
      ref={dialogRef}
      aria-label="Navigation menu"
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-hidden bg-white shadow-xl backdrop:bg-black/40"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="flex h-full flex-col">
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
            aria-label="Close menu"
            className="rounded-lg p-2 text-text-muted hover:bg-surface"
          >
            <HiOutlineX className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass} onClick={onClose}>
            <HiOutlineLocationMarker className="h-5 w-5" />
            Locations
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass} onClick={onClose}>
            <HiOutlineViewGrid className="h-5 w-5" />
            Dashboard
          </NavLink>
          <NavLink to="/alerts" className={navLinkClass} onClick={onClose}>
            <HiOutlineBell className="h-5 w-5" />
            Alerts
          </NavLink>
          <NavLink to="/reports" className={navLinkClass} onClick={onClose}>
            <HiOutlineDocumentReport className="h-5 w-5" />
            Reports
          </NavLink>
          <NavLink to="/hardware-flow" className={navLinkClass} onClick={onClose}>
            <HiOutlineChip className="h-5 w-5" />
            Hardware Flow
          </NavLink>
          <NavLink to="/settings" className={navLinkClass} onClick={onClose}>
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
      </div>
    </dialog>
  )
}
