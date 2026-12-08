import { useEffect, type ReactNode } from 'react'
import { Bell, Mail, Menu, Moon, Sun } from 'lucide-react'
import { IconButton } from '../ui/IconButton'
import { IconLink } from '../ui/IconLink'
import { AccountMenu } from './AccountMenu'
import { useInbox } from '../../app/InboxContext'
import { useShell } from '../../app/ShellContext'
import { useTheme } from '../../app/ThemeContext'

interface TopbarProps {
  title: string
  subtitle?: ReactNode
  /** Page-specific actions, shown before the global icons. */
  actions?: ReactNode
}

export function Topbar({ title, subtitle, actions }: TopbarProps) {
  useEffect(() => { document.title = `${title} · Avenor` }, [title])
  const { unread } = useInbox()
  const { openNav } = useShell()
  const { resolved, toggle } = useTheme()
  return (
    <header className="flex min-h-[72px] flex-wrap items-center gap-x-4 gap-y-3 border-b border-line bg-surface px-5 py-3 sm:px-6 md:px-8 lg:min-h-[84px] xl:px-10 xl:py-3.5">
      <IconButton label="Open navigation" onClick={openNav} className="lg:hidden">
        <Menu size={19} strokeWidth={1.7} aria-hidden="true" />
      </IconButton>
      <div className="min-w-0 flex-1">
        <h1 className="m-0 truncate text-[20px] leading-[26px] font-medium tracking-[-0.03em] sm:text-[22px] sm:leading-[28px]">{title}</h1>
        {subtitle && <div className="mt-0.5 truncate text-[13.5px] text-muted">{subtitle}</div>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 max-sm:order-last max-sm:w-full">
          {actions}
          <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-line sm:block" />
        </div>
      )}
      <div className="flex items-center gap-2 sm:gap-2.5">
          <IconLink to="/inbox" label={unread ? `Messages, ${unread} unread` : 'Messages'} unread={unread > 0}>
            <Mail size={19} strokeWidth={1.7} aria-hidden="true" />
          </IconLink>
          <IconButton label={resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle} className="max-sm:hidden">
            {resolved === 'dark' ? <Sun size={19} strokeWidth={1.7} aria-hidden="true" /> : <Moon size={19} strokeWidth={1.7} aria-hidden="true" />}
          </IconButton>
          <IconButton label="Notifications">
            <Bell size={19} strokeWidth={1.7} aria-hidden="true" />
          </IconButton>
          <AccountMenu />
      </div>
    </header>
  )
}
