import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  /** Bordered 40px button (default) or borderless ghost button. */
  ghost?: boolean
  unread?: boolean
}

export function IconButton({ label, children, ghost, unread, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cx(
        'relative inline-flex flex-none items-center justify-center p-0 transition-colors duration-150',
        ghost
          ? 'size-8 rounded-[8px] border-0 bg-transparent text-faint hover:bg-tile hover:text-ink'
          : 'size-10 rounded-control border border-line-control bg-surface text-ink-2 hover:bg-page',
        className,
      )}
      {...rest}
    >
      {children}
      {unread && (
        <span className="absolute top-[9px] right-[9px] size-[7px] rounded-full border-[1.5px] border-surface bg-accent-mark" />
      )}
    </button>
  )
}
