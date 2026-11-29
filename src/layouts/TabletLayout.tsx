import { useCallback, useState, type ReactNode } from 'react'
import { Sidebar } from '../components/navigation/Sidebar'
import { DemoModeBanner } from '../components/layout/DemoModeBanner'
import { MobileTopBar } from '../components/layout/MobileTopBar'
import { MobileNavDrawer } from '../components/navigation/MobileNavDrawer'

interface TabletLayoutProps {
  children: ReactNode
  title?: string
  subtitle?: string
  headerAction?: ReactNode
}

export function TabletLayout({ children, title, subtitle, headerAction }: TabletLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), [])

  return (
    <div className="flex min-h-dvh bg-white">
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      <MobileNavDrawer open={mobileMenuOpen} onClose={closeMobileMenu} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar menuOpen={mobileMenuOpen} onMenuOpen={() => setMobileMenuOpen(true)} />
        <DemoModeBanner />

        {(title || headerAction) && (
          <header className="flex shrink-0 flex-col gap-3 border-b border-border bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
            <div className="min-w-0">
              {title && (
                <h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-0.5 text-sm text-text-secondary">{subtitle}</p>
              )}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </header>
        )}

        <main className="flex-1 overflow-y-auto bg-surface p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
