import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Sidebar } from '../components/shell/Sidebar'
import { ShellContext } from './ShellContext'
import { cx } from '../lib/cx'

const COLLAPSE_KEY = 'cohort.sidebarCollapsed'

/**
 * ≥1024px: sticky sidebar, collapsible to an 84px icon rail (remembered).
 * <1024px: the sidebar is an off-canvas drawer opened from the top bar.
 */
export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [navOpen, setNavOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  const toggleCollapsed = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      return !c
    })
  }, [])

  // New page starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Drawer: Escape closes, focus moves inside, page behind does not scroll.
  useEffect(() => {
    if (!navOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNavOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    drawerRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [navOpen])

  const shell = useMemo(() => ({ openNav: () => setNavOpen(true) }), [])

  return (
    <ShellContext.Provider value={shell}>
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="flex min-h-screen bg-page">
        <aside
          aria-label="Main navigation"
          className={cx(
            'sticky top-0 hidden h-screen flex-none overflow-x-hidden overflow-y-auto border-r border-line bg-surface transition-[width] duration-200 lg:block',
            collapsed ? 'w-[84px]' : 'w-[264px]',
          )}
        >
          <Sidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
        </aside>

        {/* Mobile drawer */}
        <div className={cx('fixed inset-0 z-40 lg:hidden', navOpen ? 'visible' : 'invisible')} aria-hidden={!navOpen}>
          <div
            className={cx('absolute inset-0 bg-backdrop transition-opacity duration-200', navOpen ? 'opacity-100' : 'opacity-0')}
            onClick={() => setNavOpen(false)}
          />
          <aside
            ref={drawerRef}
            onClick={(e) => (e.target as HTMLElement).closest('a') && setNavOpen(false)}
            aria-label="Main navigation"
            role="dialog"
            aria-modal="true"
            className={cx(
              'absolute inset-y-0 left-0 w-[288px] max-w-[85vw] overflow-y-auto border-r border-line bg-surface transition-transform duration-200 ease-out motion-reduce:transition-none',
              navOpen ? 'translate-x-0' : '-translate-x-full',
            )}
          >
            <Sidebar onClose={() => setNavOpen(false)} />
          </aside>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
    </ShellContext.Provider>
  )
}
