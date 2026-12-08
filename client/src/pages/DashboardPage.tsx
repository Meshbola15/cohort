import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Banknote, ChevronRight, Folder } from 'lucide-react'
import { CONTRACTS_ENDING, EMPLOYEES, LATE_TODAY_IDS, MY_TIME, PAYROLL_REMINDER, TODAY } from '../data/data'
import { EVENTS, EVENT_KINDS, NOW_MINUTES, PROJECT_DETAILS, TODAY_INDEX } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Card } from '../components/ui/Card'
import { CardHeader } from '../components/ui/CardHeader'
import { TextButton } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { AvatarStack } from '../components/ui/AvatarStack'
import { Chip, Dot } from '../components/ui/Chip'
import { ProgressBar } from '../components/ui/ProgressBar'
import { useInbox } from '../app/InboxContext'
import { ATTENDANCE, OPEN_TASKS, projectStats, toMin } from '../lib/stats'
import { employeeById, firstName, pct } from '../lib/format'
import { cx } from '../lib/cx'

function Stat({ to, label, value, unit, meta }: { to: string; label: string; value: ReactNode; unit?: string; meta: ReactNode }) {
  return (
    <Link
      to={to}
      className="group flex min-w-0 flex-col rounded-card border border-line bg-surface p-5 text-ink transition-colors duration-150 hover:border-accent-ring hover:text-ink md:p-6"
    >
      <span className="flex items-center justify-between text-[13px] whitespace-nowrap text-muted">
        {label}
        <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" className="text-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent-fg" />
      </span>
      <span className="mt-3 flex items-baseline gap-1.5">
        <span className="text-[36px] leading-none tracking-[-0.045em] tabular-nums">{value}</span>
        {unit && <span className="text-[14px] text-muted">{unit}</span>}
      </span>
      <span className="mt-2.5 truncate text-[13.5px] text-muted">{meta}</span>
    </Link>
  )
}

const ATTENTION_SHOWN = 5

/** Pinned to the bottom of a card; keeps paired cards' last lines aligned. */
const CardFooter = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 flex min-h-[52px] items-center justify-between gap-3 border-t border-line-row pt-4 text-[13px] text-muted">
    {children}
  </div>
)

const CardLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="inline-flex h-9 items-center gap-1 text-[13.5px] whitespace-nowrap">
    {children}
    <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" />
  </Link>
)

export function DashboardPage() {
  const { messages, unread, markAllRead } = useInbox()
  const today = EVENTS.filter((e) => e.day === TODAY_INDEX).sort((a, b) => toMin(a.start) - toMin(b.start))
  const nextEvent = today.find((e) => toMin(e.end) > NOW_MINUTES)
  const tomorrow = EVENTS.filter((e) => e.day === TODAY_INDEX + 1).sort((a, b) => toMin(a.start) - toMin(b.start))
  const nextDue = [...PROJECT_DETAILS].sort((a, b) => Date.parse(`${a.due.split(', ')[1]} 2027`) - Date.parse(`${b.due.split(', ')[1]} 2027`))[0]
  const totals = PROJECT_DETAILS.map(projectStats).reduce(
    (t, s) => ({ open: t.open + s.open, review: t.review + s.review, done: t.done + s.done }),
    { open: 0, review: 0, done: 0 },
  )
  const missing = EMPLOYEES.filter((e) => e.today === 'out')

  // Most urgent first: late today, missing check-ins, payroll deadline, then contracts.
  const attention = [
    ...LATE_TODAY_IDS.map(employeeById).map((p) => ({
      key: p.id, name: p.name, text: `Checked in at ${p.at}, ${p.lateBy} min late`, chip: <Chip variant="bad">Late</Chip>, to: '/employees',
    })),
    ...missing.map((p) => ({ key: p.id, name: p.name, text: 'No check-in and no leave on file', chip: <Chip variant="outline">No check-in</Chip>, to: '/employees' })),
    { key: 'payroll', name: '', text: PAYROLL_REMINDER.body, title: PAYROLL_REMINDER.title, chip: <Chip variant="neutral">Payroll</Chip>, to: '/inbox?m=m2' },
    ...CONTRACTS_ENDING.map((c) => {
      const p = employeeById(c.employeeId)
      return { key: 'c' + p.id, name: p.name, text: `${c.kind} ends ${c.ends}`, chip: <Chip variant="neutral">Contract</Chip>, to: '/employees' }
    }),
  ]

  return (
    <>
      <Topbar title={`Good morning, ${firstName(MY_TIME.user.name)}`} subtitle={`${TODAY.dateLabel} · ${TODAY.asOf}`} />
      <PageBody>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 2xl:grid-cols-4">
          <Stat to="/employees" label="Checked in today" value={`${pct(ATTENDANCE.checkedIn, ATTENDANCE.expected)}%`} meta={`${ATTENDANCE.checkedIn} of ${ATTENDANCE.expected} people · ${ATTENDANCE.late} late`} />
          <Stat to="/projects" label="Open tasks" value={OPEN_TASKS} meta={`Across ${PROJECT_DETAILS.length} projects`} />
          <Stat to="/inbox" label="Unread messages" value={unread} meta={unread ? `Latest from ${messages.find((m) => m.unread)?.from}` : 'You are all caught up'} />
          <Stat to="/schedule" label="Meetings today" value={today.length} meta={nextEvent ? `Next: ${nextEvent.start} ${nextEvent.title}` : 'Nothing else today'} />
        </div>

        <div className="grid grid-cols-1 gap-5 md:gap-7 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Card labelledBy="h-today">
            <CardHeader id="h-today" title="Today's schedule" subtitle={`${today.length} events · it is ${TODAY.asOf} now`} control={<CardLink to="/schedule">Open schedule</CardLink>} />
            <ol className="m-0 mt-6 flex flex-1 list-none flex-col p-0">
              {today.map((e) => {
                const past = toMin(e.end) <= NOW_MINUTES
                const now = toMin(e.start) <= NOW_MINUTES && !past
                const next = e === nextEvent && !now
                return (
                  <li key={e.id} className="grid flex-1 grid-cols-[52px_minmax(0,1fr)] content-center gap-4 border-b border-line-row py-3.5 last:border-b-0 sm:grid-cols-[64px_minmax(0,1fr)_auto]">
                    <span className={cx('pt-0.5 text-[13.5px] tabular-nums', past ? 'text-muted' : 'text-ink')}>{e.start}</span>
                    <span className="flex min-w-0 gap-3">
                      <span aria-hidden="true" className="w-[3px] flex-none rounded-full" style={{ background: EVENT_KINDS[e.kind].color }} />
                      <span className="min-w-0">
                        <span className={cx('block truncate text-[14px]', past && 'text-muted')}>{e.title}</span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-muted">
                          {e.start}–{e.end} · {e.where}
                        </span>
                      </span>
                    </span>
                    <span className="col-start-2 flex items-center gap-3 sm:col-start-auto">
                      {now && <Chip variant="ok">Now</Chip>}
                      {next && <Chip variant="neutral">Next</Chip>}
                      <AvatarStack names={e.people.map((id) => employeeById(id).name)} max={3} />
                    </span>
                  </li>
                )
              })}
            </ol>
            {tomorrow[0] && (
              <CardFooter>
                <span className="min-w-0 truncate">
                  Tomorrow: {tomorrow.length} events, first at <span className="text-ink tabular-nums">{tomorrow[0].start}</span> {tomorrow[0].title}
                </span>
                <CardLink to="/schedule">Week</CardLink>
              </CardFooter>
            )}
          </Card>

          <Card labelledBy="h-attn">
            <CardHeader id="h-attn" title="Needs attention" subtitle="Today's exceptions and upcoming deadlines." control={<CardLink to="/employees">Employees</CardLink>} />
            <div className="mt-6 flex flex-1 flex-col overflow-hidden rounded-inset border border-line">
              {attention.slice(0, ATTENTION_SHOWN).map((a) => (
                <Link key={a.key} to={a.to} className="grid flex-1 grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-x-3.5 border-b border-line-row bg-surface px-[18px] py-3.5 text-ink last:border-b-0 hover:bg-hover hover:text-ink">
                  {'title' in a ? (
                    <span className="flex size-[34px] items-center justify-center rounded-full bg-accent-tint text-accent-fg">
                      <Banknote size={17} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  ) : (
                    <Avatar name={a.name} size={34} />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-[14px]">{'title' in a ? a.title : a.name}</span>
                    <span className="mt-[3px] block truncate text-[12.5px] text-muted">{a.text}</span>
                  </span>
                  {a.chip}
                </Link>
              ))}
            </div>
            <CardFooter>
              <span>
                Also {attention.length - ATTENTION_SHOWN} contracts ending in the next 30 days
              </span>
              <CardLink to="/employees">View all {attention.length}</CardLink>
            </CardFooter>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-5 md:gap-7 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Card labelledBy="h-proj">
            <CardHeader id="h-proj" title="Projects" subtitle="Sprint progress across the active projects." control={<CardLink to="/projects">All projects</CardLink>} />
            <dl className="m-0 mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-[12px] border border-line bg-line">
              {[
                ['Open tasks', totals.open],
                ['In review', totals.review],
                ['Done this sprint', totals.done],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0 bg-surface px-4 py-3">
                  <dt className="truncate text-[12.5px] text-muted">{k}</dt>
                  <dd className="m-0 mt-1 text-[18px] tracking-[-0.02em] tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-1 flex-col">
              {PROJECT_DETAILS.map((p) => {
                const s = projectStats(p)
                return (
                  <Link key={p.id} to={`/projects/${p.id}`} className="-mx-3 grid flex-1 content-center grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-2 rounded-control px-3 py-3.5 text-ink hover:bg-tile hover:text-ink md:grid-cols-[20px_minmax(140px,1fr)_minmax(120px,1.2fr)_auto_auto]">
                    <Folder size={20} strokeWidth={1.7} aria-hidden="true" style={{ color: p.color, fill: p.color }} />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px]">{p.name}</span>
                      <span className="block truncate text-[12.5px] text-muted">Due {p.due}</span>
                    </span>
                    <span className="col-span-full flex items-center gap-2.5 md:col-span-1">
                      <ProgressBar value={s.progress} className="flex-1" />
                      <span className="w-10 text-right text-[13px] tabular-nums">{s.progress}%</span>
                    </span>
                    <span className="row-start-1 col-start-3 text-[13px] whitespace-nowrap text-muted tabular-nums md:col-start-auto md:row-start-auto">{s.open} open</span>
                    <span className="hidden md:block">
                      <AvatarStack names={s.memberNames} max={3} />
                    </span>
                  </Link>
                )
              })}
            </div>
            <CardFooter>
              <span className="min-w-0 truncate">
                Next deadline: <span className="text-ink">{nextDue.name}</span>, {nextDue.due}
              </span>
              <CardLink to={`/projects/${nextDue.id}`}>Open board</CardLink>
            </CardFooter>
          </Card>

          <Card labelledBy="h-msg">
            <CardHeader id="h-msg" title="Recent messages" subtitle={unread ? `${unread} unread` : 'You are all caught up.'} control={<CardLink to="/inbox">Inbox</CardLink>} />
            <div className="mt-6 flex flex-1 flex-col">
              {messages.slice(0, 5).map((m) => (
                <Link key={m.id} to={`/inbox?m=${m.id}`} className="-mx-3 grid flex-1 grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-x-3.5 rounded-control px-3 py-3 text-ink hover:bg-tile hover:text-ink">
                  <Avatar name={m.from} size={34} />
                  <span className="min-w-0">
                    <span className={cx('flex items-center gap-2 truncate text-[14px]', m.unread && 'font-medium')}>
                      {m.unread && <Dot color="var(--color-accent-mark)" />}
                      <span className="truncate">{m.from}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[12.5px] text-muted">{m.subject}</span>
                  </span>
                  <span className="text-[12.5px] whitespace-nowrap text-muted tabular-nums">{m.time}</span>
                </Link>
              ))}
            </div>
            <CardFooter>
              <span>{messages.length} messages in Inbox</span>
              {unread > 0 ? <TextButton onClick={markAllRead}>Mark all as read</TextButton> : <span>All read</span>}
            </CardFooter>
          </Card>
        </div>
      </PageBody>
    </>
  )
}
