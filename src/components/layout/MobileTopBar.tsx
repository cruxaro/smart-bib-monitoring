import { HiOutlineMenu } from 'react-icons/hi'
import { APP_NAME } from '../../theme/constants'

interface MobileTopBarProps {
  menuOpen: boolean
  onMenuOpen: () => void
}

export function MobileTopBar({ menuOpen, onMenuOpen }: MobileTopBarProps) {
  return (
    <div className="flex min-h-[52px] items-center justify-between border-b border-border bg-white px-4 py-3 lg:hidden">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
          BiB
        </div>
        <span className="text-sm font-bold text-text-primary">{APP_NAME}</span>
      </div>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        aria-haspopup="dialog"
        onClick={onMenuOpen}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-text-primary hover:bg-surface"
      >
        <HiOutlineMenu className="h-6 w-6" />
      </button>
    </div>
  )
}
