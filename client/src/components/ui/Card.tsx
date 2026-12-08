import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface CardProps {
  labelledBy: string
  className?: string
  children: ReactNode
}

/** White rounded card. Always a flex column so grid rows can stretch cards to equal height. */
export function Card({ labelledBy, className, children }: CardProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cx('flex min-w-0 flex-col rounded-card border border-line bg-surface p-5 sm:p-6 md:p-8', className)}
    >
      {children}
    </section>
  )
}
