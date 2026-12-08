import { DEPARTMENTS, LATE_TODAY_IDS, TODAY } from '../../data/data'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { TextButton } from '../../components/ui/Button'
import { InsetPanel } from '../../components/ui/InsetPanel'
import { Avatar } from '../../components/ui/Avatar'
import { deptById, employeeById, pct } from '../../lib/format'

const sum = (k: 'expected' | 'onTime' | 'late' | 'notIn' | 'onLeave') => DEPARTMENTS.reduce((n, d) => n + d.today[k], 0)
const expected = sum('expected')
const onTime = sum('onTime')
const late = sum('late')
const notIn = sum('notIn')
const onLeave = sum('onLeave')
const checkedIn = onTime + late

const lateToday = LATE_TODAY_IDS.map(employeeById)

interface Props {
  onShowLate: (id?: string) => void
}

export function AttendanceCard({ onShowLate }: Props) {
  const facts = [
    { label: 'On time', value: onTime },
    { label: 'Late', value: late, bad: true },
    { label: 'Not in yet', value: notIn },
    { label: 'On leave', value: onLeave },
  ]
  return (
    <Card labelledBy="h-att">
      <CardHeader id="h-att" title="Today's attendance" subtitle={`Check-ins as of ${TODAY.asOf}. Work starts at ${TODAY.workStarts}.`} />

      <div className="mt-7">
        <div className="text-[13px] whitespace-nowrap text-muted">Checked in</div>
        <div className="mt-1.5 text-[46px] leading-none tracking-[-0.05em] tabular-nums">{pct(checkedIn, expected)}%</div>
        <div className="mt-2 text-[14px]">
          {checkedIn} of {expected} people expected today
        </div>
      </div>

      <div role="img" aria-label={`${onTime} on time, ${late} late, ${notIn} not in yet`} className="mt-6 flex h-2.5 gap-[3px]">
        <span className="h-full rounded-[4px] bg-sky" style={{ flex: `${onTime} 1 0` }} />
        <span className="h-full min-w-2 rounded-[4px] bg-bad-bar" style={{ flex: `${late} 1 0` }} />
        <span className="h-full min-w-2 rounded-[4px] bg-gap" style={{ flex: `${notIn} 1 0` }} />
      </div>

      <dl className="m-0 mt-5 grid grid-cols-2 overflow-hidden rounded-[12px] border border-line">
        {facts.map((f, i) => (
          <div
            key={f.label}
            className={
              'flex h-[46px] items-center justify-between gap-2 px-3.5 text-[13px] whitespace-nowrap text-muted ' +
              (i % 2 ? 'border-l border-line ' : '') +
              (i >= 2 ? 'border-t border-line' : '')
            }
          >
            <dt>{f.label}</dt>
            <dd className={'m-0 text-[15px] font-medium tabular-nums ' + (f.bad ? 'text-bad-fg' : 'text-ink')}>{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-7">
        <InsetPanel title="Late today" meta={<TextButton onClick={() => onShowLate()}>See all {late}</TextButton>}>
          {lateToday.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onShowLate(p.id)}
              aria-label={`Show ${p.name} in the directory`}
              className="grid w-full grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-x-3.5 border-0 bg-surface px-[18px] py-3.5 text-left transition-colors duration-100 hover:bg-hover"
            >
              <Avatar name={p.name} size={34} />
              <span className="min-w-0">
                <span className="block truncate text-[14px]">{p.name}</span>
                <span className="mt-[3px] block truncate text-[12.5px] text-muted">{deptById(p.dept).name}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block text-[14px]">{p.at}</span>
                <span className="mt-[3px] block text-[12.5px] whitespace-nowrap text-bad-fg">{p.lateBy} min late</span>
              </span>
            </button>
          ))}
        </InsetPanel>
      </div>
    </Card>
  )
}
