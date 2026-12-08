import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface CardHeaderProps {
  id: string
  title: string
  subtitle: string
  control?: ReactNode
  /** Minimum width of the title block before the control wraps below it. */
  titleMinWidth?: string
  align?: 'start' | 'center'
}

export function CardHeader({ id, title, subtitle, control, titleMinWidth = 'min-w-[min(200px,100%)]', align = 'start' }: CardHeaderProps) {
  return (
    <div className={cx('flex flex-wrap justify-between gap-4', align === 'center' ? 'items-center' : 'items-start')}>
      <div className={cx('flex-1', titleMinWidth)}>
        <h2 id={id} className="m-0 text-[17px] leading-[22px] font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        <p className="mt-1.5 mb-0 text-[13.5px] leading-[19px] text-muted">{subtitle}</p>
      </div>
      {control}
    </div>
  )
}
