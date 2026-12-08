import { ChevronRight } from 'lucide-react'
import type { Employee } from '../../data/data'
import type { DirectoryState, SortKey } from '../../hooks/useDirectoryState'
import { Avatar } from '../../components/ui/Avatar'
import { Chip, Dot } from '../../components/ui/Chip'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { TextButton } from '../../components/ui/Button'
import { deptById, hm, pct, TYPE_LABEL } from '../../lib/format'
import { cx } from '../../lib/cx'

const GRID =
  'grid min-w-[1000px] grid-cols-[minmax(220px,1.7fr)_minmax(140px,1fr)_100px_140px_96px_minmax(160px,1.1fr)_20px] items-center gap-x-5'

const HEADS: [SortKey, string][] = [
  ['name', 'Employee'],
  ['dept', 'Department'],
  ['type', 'Type'],
  ['today', 'Today'],
  ['week', 'Last week'],
  ['tasks', 'Tasks this sprint'],
]

function Today({ p }: { p: Employee }) {
  switch (p.today) {
    case 'late':
      return <Chip variant="bad">Late · {p.at}</Chip>
    case 'out':
      return <Chip variant="outline">No check-in</Chip>
    case 'leave':
      return <Chip variant="neutral">On leave</Chip>
    case 'later':
      return <span className="tabular-nums">Starts {p.at}</span>
    default:
      return <span className="tabular-nums">In at {p.at}</span>
  }
}

const cell = 'min-w-0 truncate whitespace-nowrap'

/** Phones: one card per person, with a native sort picker in place of the column headers. */
function MobileList({ dir }: { dir: DirectoryState }) {
  return (
    <div className="mt-4 md:hidden">
      <label className="flex items-center justify-end gap-2 text-[13px] text-muted">
        Sort by
        <select
          value={`${dir.sortKey}:${dir.sortDir}`}
          onChange={(e) => {
            const [key, d] = e.target.value.split(':')
            dir.setSort(key as SortKey, d === '-1' ? -1 : 1)
          }}
          className="h-9 rounded-control-sm border border-line-control bg-surface px-2 text-[13.5px] text-ink"
        >
          {HEADS.flatMap(([key, label]) => [
            <option key={key + '1'} value={`${key}:1`}>{label} ↑</option>,
            <option key={key + '-1'} value={`${key}:-1`}>{label} ↓</option>,
          ])}
        </select>
      </label>
      <div className="mt-3 overflow-hidden rounded-inset border border-line">
        {dir.rows.map((p) => {
          const on = dir.selectedId === p.id
          const d = deptById(p.dept)
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => dir.select(p.id)}
              className={cx(
                'grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-0 border-b border-line-row px-4 py-3.5 text-left last:border-b-0',
                on ? 'bg-selected shadow-[inset_3px_0_0_var(--color-accent)]' : 'bg-surface hover:bg-hover',
              )}
            >
              <Avatar name={p.name} size={32} />
              <span className="min-w-0">
                <span className="block truncate text-[14px]">{p.name}</span>
                <span className="block truncate text-[12.5px] text-muted">{p.role}</span>
              </span>
              <Today p={p} />
              <span className="col-start-2 col-end-4 flex min-w-0 items-center gap-2 text-[12.5px] text-muted">
                <Dot color={d.color} />
                <span className="truncate">{d.name} · {TYPE_LABEL[p.type]}</span>
                <span className="ml-auto flex w-[96px] flex-none items-center gap-2">
                  <ProgressBar value={pct(p.tasksDone, p.tasksTotal)} className="flex-1" />
                  <span className="tabular-nums text-ink">{p.tasksDone}/{p.tasksTotal}</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function DirectoryTable({ dir }: { dir: DirectoryState }) {
  return (
    <>
    <MobileList dir={dir} />
    <div className="relative -mx-1 mt-5 hidden overflow-x-auto px-1 pb-1 md:block">
      <div className={cx(GRID, 'h-12 rounded-[10px] bg-inset px-5')}>
        {HEADS.map(([key, label]) => {
          const on = dir.sortKey === key
          const desc = on && dir.sortDir < 0
          return (
            <button
              key={key}
              type="button"
              onClick={() => dir.sortBy(key)}
              aria-label={`Sort by ${label}${on ? (desc ? ', sorted descending' : ', sorted ascending') : ''}`}
              className={cx(
                'inline-flex items-center gap-1.5 justify-self-start border-0 bg-transparent p-0 text-left text-[13px] whitespace-nowrap',
                on ? 'font-medium text-ink' : 'text-muted hover:text-ink',
              )}
            >
              {label}
              <span
                aria-hidden="true"
                className={cx(
                  'inline-block size-0 border-x-4 border-x-transparent',
                  desc ? 'border-b-[5px] border-b-current' : 'border-t-[5px] border-t-current',
                  on ? 'opacity-100' : 'opacity-55',
                )}
              />
            </button>
          )
        })}
        <span />
      </div>

      {dir.rows.map((p) => {
        const on = dir.selectedId === p.id
        const d = deptById(p.dept)
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            onClick={() => dir.select(p.id)}
            className={cx(
              GRID,
              'h-[72px] w-full border-0 border-b border-line-row px-5 text-left text-[14px] transition-colors duration-100',
              on ? 'bg-selected shadow-[inset_3px_0_0_var(--color-accent)]' : 'bg-transparent hover:bg-hover',
            )}
          >
            <span className={cx(cell, 'flex items-center gap-3')}>
              <Avatar name={p.name} size={32} />
              <span className="min-w-0">
                <span className="block truncate text-[14px]">{p.name}</span>
                <span className="block truncate text-[12.5px] text-muted">{p.role}</span>
              </span>
            </span>
            <span className={cx(cell, 'flex items-center gap-2.5')}>
              <Dot color={d.color} />
              <span className="truncate">{d.name}</span>
            </span>
            <span className={cell}>{TYPE_LABEL[p.type]}</span>
            <span className={cell}>
              <Today p={p} />
            </span>
            <span className={cx(cell, 'tabular-nums')}>{hm(p.lastWeekMin)}</span>
            <span className={cx(cell, 'flex items-center gap-2.5')}>
              <ProgressBar value={pct(p.tasksDone, p.tasksTotal)} className="flex-1" />
              <span className="w-11 text-right text-[13px] tabular-nums">
                {p.tasksDone}/{p.tasksTotal}
              </span>
            </span>
            <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="text-faint" />
          </button>
        )
      })}

    </div>
      {dir.filtered.length === 0 && (
        <div className="py-10 text-center text-[14px] text-muted">
          No one matches these filters.{' '}
          <TextButton onClick={dir.resetFilters} className="text-[14px]">
            Clear filters
          </TextButton>
        </div>
      )}
    </>
  )
}
