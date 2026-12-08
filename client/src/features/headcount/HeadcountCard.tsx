import { ChevronDown } from 'lucide-react'
import { COMPANY, DEPARTMENTS, type DeptId } from '../../data/data'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { Button } from '../../components/ui/Button'
import { Dot } from '../../components/ui/Chip'
import { pct } from '../../lib/format'
import { cx } from '../../lib/cx'

const largest = DEPARTMENTS.reduce((a, b) => (b.headcount > a.headcount ? b : a))
const stripes = DEPARTMENTS.flatMap((d) => Array.from({ length: d.stripes }, () => d.color))

interface Props {
  dept: DeptId | null
  onToggleDept: (id: DeptId) => void
  className?: string
}

export function HeadcountCard({ dept, onToggleDept, className }: Props) {
  return (
    <Card labelledBy="h-dept" className={className}>
      <CardHeader
        id="h-dept"
        title="Headcount by department"
        subtitle={`Where your ${COMPANY.headcount} people work. Pick a team to filter the directory.`}
        control={
          <Button size="sm" iconEnd={<ChevronDown size={16} strokeWidth={2} aria-hidden="true" />}>
            This month
          </Button>
        }
      />

      <div className="mt-7 flex items-end justify-between gap-3">
        <div>
          <div className="text-[13px] whitespace-nowrap text-muted">Largest team</div>
          <div className="mt-1.5 text-[46px] leading-none tracking-[-0.05em] tabular-nums">{pct(largest.headcount, COMPANY.headcount)}%</div>
          <div className="mt-2 text-[14px]">{largest.name}</div>
        </div>
        <div className="text-right">
          <div className="text-[13px] whitespace-nowrap text-muted">Total headcount</div>
          <div className="flex items-baseline justify-end gap-1.5">
            <span className="mt-1.5 text-[46px] leading-none tracking-[-0.05em] tabular-nums">{COMPANY.headcount}</span>
            <span className="text-[14px] text-muted">people</span>
          </div>
          <div className="mt-2 text-[14px] whitespace-nowrap">+{COMPANY.netChangeSinceLastMonth} since 1 November</div>
        </div>
      </div>

      <div aria-hidden="true" className="mt-6 flex h-[30px] gap-[3px]">
        {stripes.map((c, i) => (
          <span key={i} className="flex-1 rounded-stripe" style={{ background: c }} />
        ))}
      </div>

      <div className="mt-[22px] flex flex-col gap-1">
        {DEPARTMENTS.map((d) => {
          const on = dept === d.id
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggleDept(d.id)}
              className={cx(
                'grid h-[42px] w-full grid-cols-[8px_minmax(0,1fr)_auto_40px] items-center gap-3 rounded-[9px] border-0 px-2.5 text-left text-[14px] whitespace-nowrap transition-colors duration-100',
                on ? 'bg-accent-tint shadow-[inset_0_0_0_1px_var(--color-accent-ring)]' : 'bg-transparent hover:bg-tile',
              )}
            >
              <Dot color={d.color} />
              <span className="truncate">{d.name}</span>
              <span className="tabular-nums">{d.headcount} people</span>
              <span className="text-right text-muted tabular-nums">{pct(d.headcount, COMPANY.headcount)}%</span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
