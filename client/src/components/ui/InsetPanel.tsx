import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface InsetPanelProps {
  title: string
  meta?: ReactNode
  /** "md" = 14/18 header padding (attendance), "lg" = 16/20 (contracts) */
  size?: 'md' | 'lg'
  className?: string
  children: ReactNode
}

export function InsetPanel({ title, meta, size = 'md', className, children }: InsetPanelProps) {
  return (
    <div className={cx('overflow-hidden rounded-inset border border-line', className)}>
      <div
        className={cx(
          'flex items-center justify-between gap-3 border-b border-line bg-inset text-[14px] whitespace-nowrap',
          size === 'md' ? 'px-[18px] py-3.5' : 'px-5 py-4',
        )}
      >
        <span className="font-medium">{title}</span>
        {meta}
      </div>
      <div className="[&>*]:border-b [&>*]:border-line-row [&>*:last-child]:border-b-0">{children}</div>
    </div>
  )
}
