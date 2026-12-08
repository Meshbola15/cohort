import type { ReactNode } from 'react'

/** Bordered grid of label/value cells: 6 columns, 3 below 1280px, 2 below 860px.
 *  The 1px gap over a line-coloured background draws the dividers at any column count. */
export function FactStrip({ facts }: { facts: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="m-0 mt-5 grid grid-cols-6 gap-px overflow-hidden rounded-[12px] border border-line bg-line max-laptop:grid-cols-3 max-tablet:grid-cols-2">
      {facts.map((f) => (
        <div key={f.label} className="min-w-0 bg-surface px-[18px] py-4">
          <dt className="truncate text-[12.5px] whitespace-nowrap text-muted">{f.label}</dt>
          <dd className="m-0 mt-1.5 truncate text-[15px] tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}
