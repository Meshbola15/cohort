import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { PAYROLL } from '../../data/data'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { Button } from '../../components/ui/Button'
import { Chip, Dot } from '../../components/ui/Chip'
import { eur, payrollSplit, pct } from '../../lib/format'
import { cx } from '../../lib/cx'

const COLORS = { salaries: 'var(--color-cat-blue)', bonuses: 'var(--color-cat-green)', taxes: 'var(--color-cat-yellow)' }
const STRIPES = 40
const CHART_MAX = 800000
const CHART_PX = 190

export function PayrollCard() {
  const [selected, setSelected] = useState(PAYROLL.length - 1)
  const m = PAYROLL[selected]
  const split = payrollSplit(m)
  const change = ((m.total - m.previousTotal) / m.previousTotal) * 100

  const sal40 = Math.round((split.salaries / m.total) * STRIPES)
  const bon40 = Math.round((split.bonuses / m.total) * STRIPES)
  const stripes = Array.from({ length: STRIPES }, (_, i) =>
    i < sal40 ? COLORS.salaries : i < sal40 + bon40 ? COLORS.bonuses : COLORS.taxes,
  )
  const rows = [
    { label: 'Salaries', value: split.salaries, color: COLORS.salaries },
    { label: 'Bonuses', value: split.bonuses, color: COLORS.bonuses },
    { label: 'Taxes', value: split.taxes, color: COLORS.taxes },
  ]

  return (
    <Card labelledBy="h-pay">
      <CardHeader
        id="h-pay"
        title="Payroll summary"
        subtitle="Monthly gross payroll. Select a month to see its breakdown."
        control={
          <Button size="sm" iconEnd={<ChevronDown size={16} strokeWidth={2} aria-hidden="true" />}>
            Last {PAYROLL.length} months
          </Button>
        }
      />

      <div className="mt-7 grid flex-1 grid-cols-[260px_minmax(0,1fr)] gap-6 max-[640px]:grid-cols-[minmax(0,1fr)]">
        <div className="flex flex-col rounded-inset border border-line p-5" aria-live="polite">
          <div className="text-[13px] whitespace-nowrap text-muted">
            {m.full} payroll · paid {m.paid}
          </div>
          <div className="mt-2 text-[32px] tracking-[-0.04em] tabular-nums">{eur(m.total)}</div>
          <div className="mt-2">
            <Chip variant="neutral">
              {change >= 0 ? '+' : ''}
              {change.toFixed(1)}% vs {m.previousName}
            </Chip>
          </div>
          <div aria-hidden="true" className="mt-5 flex h-[22px] gap-0.5">
            {stripes.map((c, i) => (
              <span key={i} className="flex-1 rounded-[2px]" style={{ background: c }} />
            ))}
          </div>
          <div className="mt-3">
            {rows.map((r) => (
              <div key={r.label} className="grid h-[34px] grid-cols-[8px_minmax(0,1fr)_auto_36px] items-center gap-2.5 text-[13.5px] whitespace-nowrap">
                <Dot color={r.color} />
                <span>{r.label}</span>
                <span className="tabular-nums">{eur(r.value)}</span>
                <span className="text-right text-muted tabular-nums">{pct(r.value, m.total)}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid min-h-[300px] grid-cols-5 items-end gap-2 rounded-inset border border-line p-4">
          {PAYROLL.map((p, i) => {
            const on = i === selected
            const s = payrollSplit(p)
            return (
              <button
                key={p.short}
                type="button"
                aria-pressed={on}
                aria-label={`${p.full}: ${eur(p.total)}`}
                onClick={() => setSelected(i)}
                className={cx(
                  'flex h-full flex-col items-center justify-end gap-2 rounded-control border-0 px-0.5 pt-2.5 pb-2 transition-colors duration-100',
                  on ? 'bg-selected' : 'bg-transparent hover:bg-page',
                )}
              >
                <span className={cx('text-[12.5px] whitespace-nowrap tabular-nums', on ? 'font-medium text-ink' : 'text-muted')}>
                  €{Math.round(p.total / 1000)}k
                </span>
                <span
                  className="flex w-10 max-w-full flex-col gap-0.5 overflow-hidden rounded-control"
                  style={{ height: Math.round((p.total / CHART_MAX) * CHART_PX) }}
                >
                  <span style={{ flex: `${s.taxes} 1 0`, background: COLORS.taxes }} />
                  <span style={{ flex: `${s.bonuses} 1 0`, background: COLORS.bonuses }} />
                  <span style={{ flex: `${s.salaries} 1 0`, background: COLORS.salaries }} />
                </span>
                <span className={cx('text-[13px]', on ? 'font-semibold text-accent-fg' : 'text-ink-2')}>{p.short}</span>
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
