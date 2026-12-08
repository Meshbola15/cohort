import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown, LogOut, Moon, Settings, Sun } from 'lucide-react'
import { MY_TIME } from '../../data/data'
import { PROFILE } from '../../data/workspace'
import { Avatar } from '../ui/Avatar'
import { useAuth } from '../../app/AuthContext'
import { useTheme } from '../../app/ThemeContext'
import { cx } from '../../lib/cx'

const item =
  'flex h-10 w-full items-center gap-3 rounded-[8px] border-0 bg-transparent px-3 text-left text-[14px] text-ink hover:bg-tile hover:text-ink focus-visible:bg-tile [&>svg]:flex-none [&>svg]:text-muted'

export function AccountMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const { email, signOut } = useAuth()
  const { resolved, toggle } = useTheme()

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector<HTMLButtonElement>('button')?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    ref.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu, ${MY_TIME.user.name}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 items-center gap-2 rounded-control border border-line-control bg-surface pr-2.5 pl-1.5 text-[14px] whitespace-nowrap text-ink shadow-control transition-colors duration-150 hover:bg-page [&>svg]:text-muted"
      >
        <Avatar name={MY_TIME.user.name} size={28} />
        <span className="hidden md:inline">{MY_TIME.user.name}</span>
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" className={cx('transition-transform duration-150', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute top-[calc(100%+8px)] right-0 z-30 w-[260px] rounded-inset border border-line bg-surface p-1.5 shadow-menu"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar name={MY_TIME.user.name} size={36} />
            <div className="min-w-0">
              <div className="truncate text-[14px] font-medium">{MY_TIME.user.name}</div>
              <div className="truncate text-[12.5px] text-muted">{email}</div>
            </div>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link to="/settings" role="menuitem" className={item} onClick={() => setOpen(false)}>
            <Settings size={17} strokeWidth={1.7} aria-hidden="true" />
            Settings
          </Link>
          <button type="button" role="menuitem" className={item} onClick={toggle}>
            {resolved === 'dark' ? <Sun size={17} strokeWidth={1.7} aria-hidden="true" /> : <Moon size={17} strokeWidth={1.7} aria-hidden="true" />}
            {resolved === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={signOut /* the sign-in guard sends us to /login */}
          >
            <LogOut size={17} strokeWidth={1.7} aria-hidden="true" />
            Sign out
          </button>
          <p className="m-0 px-3 pt-1 pb-2 text-[12px] text-muted">{PROFILE.role} · Cohort</p>
        </div>
      )}
    </div>
  )
}
