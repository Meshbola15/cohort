import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** Full-width page content with padding and gaps that scale with the viewport. */
export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      id="content"
      className={cx(
        'flex w-full min-w-0 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6 md:gap-7 md:px-8 md:py-8 xl:px-10 xl:pt-9 xl:pb-14',
        className,
      )}
    >
      {children}
    </main>
  )
}
