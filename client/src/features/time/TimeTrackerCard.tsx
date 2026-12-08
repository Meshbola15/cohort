import { CalendarDays } from 'lucide-react'
import { MY_TIME, TODAY } from '../../data/data'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { Button } from '../../components/ui/Button'
import { Chip, Dot } from '../../components/ui/Chip'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { useTimeTracker } from '../../hooks/useTimeTracker'
import { hm, pad2 } from '../../lib/format'

const STATUS = {
  in: { variant: 'ok', dot: 'var(--color-ok-dot)', text: `On time · clocked in ${MY_TIME.clockedInAt}` },
  break: { variant: 'neutral', dot: 'var(--color-warn-dot)', text: 'On a break' },
  out: { variant: 'neutral', dot: 'var(--color-faint)', text: 'Clocked out' },
} as const

function Colon() {
  return <span aria-hidden="true" className="w-3.5 flex-none pb-1 text-center text-[30px] font-medium">:</span>
}

export function TimeTrackerCard() {
  const t = useTimeTracker()
  const hh = pad2(Math.floor(t.worked / 3600))
  const mm = pad2(Math.floor(t.worked / 60) % 60)
  const ss = pad2(t.worked % 60)
  const status = STATUS[t.clock]
  const tile = 'flex h-[72px] max-w-[76px] min-w-0 flex-1 basis-0 items-center justify-center rounded-tile bg-tile text-[40px] font-medium tracking-[-0.04em] tabular-nums'
  const tlab = 'min-w-0 max-w-[76px] flex-1 basis-0 text-center text-[13px] text-muted'

  return (
    <Card labelledBy="h-time">
      <CardHeader
        id="h-time"
        title="My time"
        subtitle="Your workday, tracked live."
        control={
          <Button size="sm" icon={<CalendarDays size={16} strokeWidth={1.8} aria-hidden="true" />}>
            {TODAY.shortDate}
          </Button>
        }
      />

      <div className="mt-7 rounded-inset border border-line p-5">
        <Chip variant={status.variant}>
          <Dot color={status.dot} />
          {status.text}
        </Chip>
        <div
          role="timer"
          aria-label={`Worked today ${hh} hours ${mm} minutes`}
          className="mt-5 flex items-center justify-center gap-1.5"
        >
          <span className={tile}>{hh}</span>
          <Colon />
          <span className={tile}>{mm}</span>
          <Colon />
          <span className={tile}>{ss}</span>
        </div>
        <div aria-hidden="true" className="mt-2 flex justify-center gap-1.5">
          <span className={tlab}>Hours</span>
          <i className="w-3.5 flex-none" />
          <span className={tlab}>Minutes</span>
          <i className="w-3.5 flex-none" />
          <span className={tlab}>Seconds</span>
        </div>
      </div>

      <dl className="m-0 mt-[18px]">
        {[
          ['Clocked in', MY_TIME.clockedInAt],
          ['Breaks', `${t.breakMin} min`],
          ['This week', `${hm(t.weekMin)} of ${MY_TIME.weeklyTargetMin / 60}h`],
        ].map(([k, v]) => (
          <div key={k} className="flex h-[42px] items-center justify-between border-b border-line-row text-[13.5px] whitespace-nowrap text-muted last:border-b-0">
            <dt>{k}</dt>
            <dd className="m-0 font-medium text-ink tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <ProgressBar value={t.weekPct} className="mt-2" label="This week's hours" />

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <a href="#" className="mr-auto text-[13.5px] whitespace-nowrap">
          Timesheet
        </a>
        {t.clock === 'in' && (
          <>
            <Button onClick={t.takeBreak}>Break</Button>
            <Button variant="primary" onClick={t.clockOut}>Clock out</Button>
          </>
        )}
        {t.clock === 'break' && (
          <>
            <Button onClick={t.clockOut}>Clock out</Button>
            <Button variant="primary" onClick={t.resume}>Resume</Button>
          </>
        )}
        {t.clock === 'out' && (
          <Button variant="primary" onClick={t.clockIn}>Clock in</Button>
        )}
      </div>
    </Card>
  )
}
