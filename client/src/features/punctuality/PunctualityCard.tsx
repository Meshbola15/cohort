import { DEPARTMENTS, PUNCTUALITY_DAYS, TODAY, type DeptId } from '../../data/data'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { Chip, Dot, type ChipVariant } from '../../components/ui/Chip'
import { cx } from '../../lib/cx'

const GRID = 'grid min-w-[900px] grid-cols-[minmax(170px,220px)_repeat(10,minmax(48px,1fr))_132px] items-center gap-x-2'
const TARGET = TODAY.punctualityTarget
const LAST = PUNCTUALITY_DAYS.length - 1

function status(under: number): { variant: ChipVariant; text: string } {
  if (under === 0) return { variant: 'ok', text: 'On target' }
  if (under === 1) return { variant: 'neutral', text: '1 day under' }
  return { variant: 'bad', text: `${under} days under` }
}

function Legend() {
  const sw = 'inline-block h-3 w-[18px] rounded-[4px]'
  return (
    <div className="flex flex-wrap items-center gap-4 text-[13px] text-ink-2">
      <span className="inline-flex items-center gap-2 whitespace-nowrap"><i className={cx(sw, 'bg-accent-soft')} />On target</span>
      <span className="inline-flex items-center gap-2 whitespace-nowrap"><i className={cx(sw, 'bg-bad-bg')} />Under {TARGET}%</span>
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <i className={cx(sw, 'bg-accent-today shadow-[0_0_0_3px_var(--color-accent-tint)]')} />Today, so far
      </span>
    </div>
  )
}

interface Props {
  dept: DeptId | null
  onToggleDept: (id: DeptId) => void
}

export function PunctualityCard({ dept, onToggleDept }: Props) {
  return (
    <Card labelledBy="h-punct">
      <CardHeader
        id="h-punct"
        title="Punctuality by department"
        subtitle={`Share of people checked in by ${TODAY.onTimeCutoff} over the last 10 working days. Only days under the ${TARGET}% target show a number.`}
        titleMinWidth="min-w-[min(280px,100%)]"
        control={<Legend />}
      />

      <div className="relative -mx-1 mt-6 overflow-x-auto px-1 pb-1">
        <div className={cx(GRID, 'h-11')}>
          <div className="sticky left-0 z-10 self-stretch bg-surface text-[12.5px] whitespace-nowrap text-muted flex items-center">Department</div>
          {PUNCTUALITY_DAYS.map((d, i) => (
            <div
              key={d.full}
              className={cx(
                'text-center text-[12.5px] whitespace-nowrap',
                i === LAST
                  ? '-mx-1 flex flex-col items-center justify-center self-stretch rounded-t-[12px] bg-accent-tint font-medium text-accent-fg'
                  : 'text-muted',
              )}
            >
              {d.weekday}
              <b className={cx('block text-[13px] font-medium tabular-nums', i === LAST ? 'text-accent-fg' : 'text-ink')}>{d.day}</b>
            </div>
          ))}
          <div className="text-right text-[12.5px] whitespace-nowrap text-muted">Last 10 days</div>
        </div>

        {DEPARTMENTS.map((d, row) => {
          const on = dept === d.id
          const under = d.punctuality.filter((r) => r < TARGET).length
          const s = status(under)
          const lastRow = row === DEPARTMENTS.length - 1
          return (
            <div key={d.id} className={cx(GRID, 'h-[60px]')}>
              <span className="sticky left-0 z-10 flex h-full items-center bg-surface pl-2.5">
              <button
                type="button"
                aria-pressed={on}
                title={`Filter the directory by ${d.name}`}
                onClick={() => onToggleDept(d.id)}
                className={cx(
                  '-ml-2.5 flex h-10 min-w-0 items-center gap-2.5 rounded-[9px] border-0 px-2.5 text-left whitespace-nowrap transition-colors duration-100',
                  on ? 'bg-accent-tint' : 'bg-transparent hover:bg-tile',
                )}
              >
                <Dot color={d.color} />
                <span className="truncate text-[14px]">{d.name}</span>
                <span className="text-[12.5px] text-muted tabular-nums">{d.headcount}</span>
              </button>
              </span>
              {d.punctuality.map((rate, i) => {
                const bad = rate < TARGET
                const today = i === LAST
                const day = PUNCTUALITY_DAYS[i]
                return (
                  <span
                    key={day.full}
                    className={cx(
                      'relative flex min-w-0 items-center self-stretch',
                      today && '-mx-1 bg-accent-tint px-1',
                      today && lastRow && 'rounded-b-[12px]',
                    )}
                  >
                    <span
                      title={`${d.name} · ${day.full} · ${rate}% on time${bad ? ` (target ${TARGET}%)` : ''}`}
                      className={cx(
                        'flex h-11 flex-1 items-center justify-center rounded-control text-[13px] font-semibold tabular-nums',
                        bad ? 'bg-bad-bg text-bad-fg' : today ? 'bg-accent-today' : 'bg-accent-soft',
                      )}
                    >
                      {bad ? `${rate}%` : <span className="sr-only">{rate}%</span>}
                    </span>
                  </span>
                )
              })}
              <span className="text-right">
                <Chip variant={s.variant}>{s.text}</Chip>
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
