import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import {
  Banknote, CalendarDays, CircleHelp, Contact, Ellipsis, Folder, LayoutGrid, Mail, Moon, PanelLeft, PanelLeftOpen, Settings, Users, X,
} from 'lucide-react'
import { PAYROLL_REMINDER, PROJECTS } from '../../data/data'
import { PROJECT_DETAILS } from '../../data/workspace'
import { IconButton } from '../ui/IconButton'
import { LinkButton } from '../ui/Button'
import { useInbox } from '../../app/InboxContext'
import { useTheme } from '../../app/ThemeContext'
import { Switch } from '../ui/Switch'
import { cx } from '../../lib/cx'

const ICON = { size: 20, strokeWidth: 1.7, 'aria-hidden': true } as const

function BrandMark() {
  return (
    <div className="flex size-[38px] flex-none items-center justify-center rounded-[11px] bg-accent shadow-mark">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-white">
        <circle cx="9" cy="10" r="4.2" />
        <circle cx="15" cy="10" r="4.2" />
        <path d="M6 18h12" />
      </svg>
    </div>
  )
}

function SectionLabel({ children, action, rail }: { children: ReactNode; action?: ReactNode; rail?: boolean }) {
  if (rail) return <div aria-hidden="true" className="mx-3 mt-6 mb-4 h-px bg-line" />
  return (
    <div className="mt-[30px] mb-2.5 flex min-h-7 items-center justify-between px-3 text-[13px] text-muted">
      {children}
      {action}
    </div>
  )
}

interface NavItemProps {
  to: string
  icon: ReactNode
  label: string
  trailing?: ReactNode
  rail?: boolean
  end?: boolean
}

function NavItem({ to, icon, label, trailing, rail, end }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      title={rail ? label : undefined}
      aria-label={rail ? label : undefined}
      className={({ isActive }) =>
        cx(
          'relative flex h-[46px] items-center gap-3.5 rounded-control text-[15px] whitespace-nowrap transition-colors duration-150 [&>svg]:flex-none',
          rail ? 'justify-center px-0' : 'px-3',
          isActive
            ? 'bg-accent-tint font-medium text-ink hover:text-ink [&>svg]:text-accent-fg ' +
                "before:absolute before:top-[7px] before:bottom-[7px] before:-left-5 before:w-[3px] before:rounded-r-[3px] before:bg-accent-mark before:content-['']"
            : 'text-ink-2 hover:bg-tile hover:text-ink [&>svg]:text-faint',
        )
      }
    >
      {icon}
      {!rail && label}
      {trailing}
    </NavLink>
  )
}

interface SidebarProps {
  /** Desktop icon rail. */
  collapsed?: boolean
  onToggleCollapsed?: () => void
  /** Mobile drawer mode: shows a close button instead of the collapse toggle. */
  onClose?: () => void
}

export function Sidebar({ collapsed = false, onToggleCollapsed, onClose }: SidebarProps) {
  const { unread } = useInbox()
  const { resolved, setMode } = useTheme()
  const rail = collapsed && !onClose

  const badge = (n: number) =>
    rail ? (
      <span aria-label={`${n} unread`} className="absolute top-2 right-2 size-2 rounded-full bg-accent-mark" />
    ) : (
      <span aria-label={`${n} unread`} className="ml-auto inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[6px] bg-accent px-1.5 text-[12px] font-semibold text-white">
        {n}
      </span>
    )

  return (
    <div className={cx('flex h-full flex-col px-5 pb-9', rail && 'items-stretch')}>
      <div className={cx('flex h-[84px] flex-none items-center gap-3', rail ? 'justify-center' : 'px-1')}>
        <Link to="/" aria-label="Cohort home" className="flex items-center gap-3 text-ink hover:text-ink">
          <BrandMark />
          {!rail && <span className="text-[22px] font-semibold tracking-[-0.035em]">Cohort</span>}
        </Link>
        {onClose ? (
          <IconButton ghost label="Close navigation" className="ml-auto" onClick={onClose}>
            <X {...ICON} />
          </IconButton>
        ) : (
          !rail && (
            <IconButton ghost label="Collapse sidebar" className="ml-auto" onClick={onToggleCollapsed}>
              <PanelLeft {...ICON} />
            </IconButton>
          )
        )}
      </div>

      <SectionLabel rail={rail}>Menu</SectionLabel>
      <nav aria-label="Menu" className="flex flex-col gap-1">
        <NavItem rail={rail} to="/" end label="Dashboard" icon={<LayoutGrid {...ICON} />} />
        <NavItem rail={rail} to="/projects" end label="Projects" icon={<Folder {...ICON} />} />
        <NavItem rail={rail} to="/employees" label="Employees" icon={<Users {...ICON} />} />
        <NavItem rail={rail} to="/schedule" label="Schedule" icon={<CalendarDays {...ICON} />} />
        <NavItem rail={rail} to="/contacts" label="Contacts" icon={<Contact {...ICON} />} />
        <NavItem rail={rail} to="/inbox" label="Inbox" icon={<Mail {...ICON} />} trailing={unread > 0 ? badge(unread) : undefined} />
      </nav>

      <SectionLabel
        rail={rail}
        action={
          <IconButton ghost label="Project options" className="size-7">
            <Ellipsis size={18} strokeWidth={1.7} aria-hidden="true" />
          </IconButton>
        }
      >
        Projects
      </SectionLabel>
      <nav aria-label="Projects" className="flex flex-col gap-1">
        {PROJECTS.map((p, i) => (
          <NavItem
            key={p.name}
            rail={rail}
            to={`/projects/${PROJECT_DETAILS[i].id}`}
            label={p.name}
            icon={<Folder size={20} strokeWidth={1.7} aria-hidden="true" style={{ color: p.color, fill: p.color }} />}
            trailing={
              rail ? undefined : (
                <span className="ml-auto inline-flex h-6 min-w-7 items-center justify-center rounded-[7px] border border-line-control px-1.5 text-[12.5px] font-normal text-ink-2 tabular-nums">
                  {p.count}
                </span>
              )
            }
          />
        ))}
      </nav>

      <SectionLabel rail={rail}>Other</SectionLabel>
      <nav aria-label="Other" className="flex flex-col gap-1">
        <NavItem rail={rail} to="/help" label="Help center" icon={<CircleHelp {...ICON} />} />
        <NavItem rail={rail} to="/settings" label="Settings" icon={<Settings {...ICON} />} />
        {/* Phones: the top bar has no room for the theme button, so it lives in the drawer. */}
        {onClose && (
          <div className="flex h-[46px] items-center gap-3.5 px-3 text-[15px] text-ink-2 sm:hidden">
            <Moon {...ICON} className="flex-none text-faint" />
            <span className="flex-1">Dark mode</span>
            <Switch label="Dark mode" checked={resolved === 'dark'} onChange={(v) => setMode(v ? 'dark' : 'light')} />
          </div>
        )}
      </nav>

      {rail ? (
        <div className="mt-auto flex justify-center pt-8">
          <IconButton ghost label="Expand sidebar" onClick={onToggleCollapsed}>
            <PanelLeftOpen {...ICON} />
          </IconButton>
        </div>
      ) : (
        <div className="relative mt-[52px] rounded-inset border border-line bg-tile px-[18px] pt-[38px] pb-[18px]">
          <div className="absolute -top-[22px] left-1/2 flex size-11 -translate-x-1/2 items-center justify-center rounded-full border-4 border-surface bg-accent text-white">
            <Banknote size={20} strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="text-center text-[16px] font-semibold tracking-[-0.02em]">{PAYROLL_REMINDER.title}</div>
          <p className="mt-2 mb-4 text-center text-[13px] leading-[19px] text-muted">{PAYROLL_REMINDER.body}</p>
          <LinkButton href="#" className="w-full">
            {PAYROLL_REMINDER.cta}
          </LinkButton>
        </div>
      )}
    </div>
  )
}
