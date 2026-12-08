import { cx } from '../../lib/cx'

interface SegmentedProps<T extends string> {
  label: string
  options: { id: T; label: string; count?: number }[]
  value: T
  onChange: (v: T) => void
}

export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-control border border-line bg-seg-track p-[3px] [scrollbar-width:none]">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.id)}
            className={cx(
              'inline-flex h-8 flex-none items-center gap-1.5 rounded-[8px] border-0 px-3 text-[13.5px] whitespace-nowrap',
              on ? 'bg-surface font-medium text-ink shadow-seg' : 'bg-transparent text-ink-2 hover:text-ink',
            )}
          >
            {o.label}
            {o.count !== undefined && <small className="text-[12px] font-normal text-faint tabular-nums">{o.count}</small>}
          </button>
        )
      })}
    </div>
  )
}
