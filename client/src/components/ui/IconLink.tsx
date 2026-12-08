import type { ReactNode } from 'react'
import { Link } from 'react-router'

/** 40px bordered icon button that navigates. */
export function IconLink({ to, label, unread, children }: { to: string; label: string; unread?: boolean; children: ReactNode }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="relative inline-flex size-10 flex-none items-center justify-center rounded-control border border-line-control bg-surface text-ink-2 transition-colors duration-150 hover:bg-page hover:text-ink-2"
    >
      {children}
      {unread && <span className="absolute top-[9px] right-[9px] size-[7px] rounded-full border-[1.5px] border-surface bg-accent-mark" />}
    </Link>
  )
}
