import { ChevronLeft, ChevronRight, ListFilter, X } from 'lucide-react'
import { PAGE_SIZE, TABS, type DirectoryState } from '../../hooks/useDirectoryState'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { Button } from '../../components/ui/Button'
import { Segmented } from '../../components/ui/Segmented'
import { SearchField } from '../../components/ui/SearchField'
import { deptById } from '../../lib/format'
import { DirectoryTable } from './DirectoryTable'
import { EmployeeDetail } from './EmployeeDetail'

const pagerBtn =
  'inline-flex h-[34px] items-center gap-1.5 rounded-control-sm border border-line-control bg-surface px-3 text-[13.5px] text-ink hover:bg-page disabled:bg-disabled-bg disabled:text-disabled-fg'

export function DirectoryCard({ dir }: { dir: DirectoryState }) {
  const n = dir.filtered.length
  const from = dir.page * PAGE_SIZE + 1
  const to = Math.min(n, dir.page * PAGE_SIZE + PAGE_SIZE)
  const footer =
    n === 0
      ? 'No results'
      : dir.isFiltered
        ? `${n} ${n === 1 ? 'person matches' : 'people match'} · showing ${from}–${to}`
        : `Showing ${from}–${to} of ${dir.tabCount}`
  const deptName = dir.dept ? deptById(dir.dept).name : null

  return (
    <Card labelledBy="h-dir">
      <CardHeader
        id="h-dir"
        title="Employee directory"
        subtitle="Sorted with today's exceptions first. Select a person to see their details."
        titleMinWidth="min-w-[min(260px,100%)]"
        align="center"
        control={
          <div className="flex flex-wrap items-center gap-2.5">
            {deptName && (
              <button
                type="button"
                onClick={() => dir.setDept(null)}
                aria-label={`Remove filter ${deptName}`}
                className="inline-flex h-9 items-center gap-2 rounded-control-sm border border-accent-ring bg-accent-tint pr-2 pl-3 text-[13.5px] whitespace-nowrap text-accent-ink hover:bg-accent-tint-hover"
              >
                {deptName}
                <X size={14} strokeWidth={2.2} aria-hidden="true" />
              </button>
            )}
            <SearchField value={dir.q} onChange={dir.setQuery} label="Search employees" />
          </div>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Employment type" options={TABS} value={dir.tab} onChange={dir.setTab} />
        <Button size="sm" icon={<ListFilter size={16} strokeWidth={1.8} aria-hidden="true" />}>
          Filter
        </Button>
      </div>

      <DirectoryTable dir={dir} />

      <div className="mt-[18px] flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13.5px] text-muted tabular-nums" aria-live="polite">
          {footer}
        </span>
        <div className="flex gap-2">
          <button type="button" className={pagerBtn} disabled={dir.page === 0} onClick={() => dir.setPage(dir.page - 1)}>
            <ChevronLeft size={14} strokeWidth={2} aria-hidden="true" />
            Prev
          </button>
          <button type="button" className={pagerBtn} disabled={dir.page >= dir.pageCount - 1} onClick={() => dir.setPage(dir.page + 1)}>
            Next
            <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <EmployeeDetail dir={dir} />
    </Card>
  )
}
