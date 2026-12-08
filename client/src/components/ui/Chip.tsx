import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

export type ChipVariant = 'bad' | 'ok' | 'neutral' | 'outline'

const variants: Record<ChipVariant, string> = {
  bad: 'bg-bad-bg text-bad-fg',
  ok: 'bg-ok-bg text-ok-fg',
  neutral: 'bg-neu-bg text-neu-fg',
  outline: 'bg-surface text-neu-fg shadow-[inset_0_0_0_1px_var(--color-gap)]',
}

export function Chip({ variant, children, className }: { variant: ChipVariant; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex h-[26px] items-center gap-1.5 rounded-chip px-[9px] text-[12.5px] font-medium whitespace-nowrap tabular-nums',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Dot({ color, className }: { color: string; className?: string }) {
  return <span aria-hidden="true" className={cx('inline-block size-2 flex-none rounded-full', className)} style={{ background: color }} />
}
