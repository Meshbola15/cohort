import { useState } from 'react'
import { MapPin, Plus, Video } from 'lucide-react'
import { EVENTS, EVENT_KINDS, NOW_MINUTES, TODAY_INDEX, WEEK_DAYS, type CalendarEvent } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { CardHeader } from '../components/ui/CardHeader'
import { Avatar } from '../components/ui/Avatar'
import { Chip } from '../components/ui/Chip'
import { Segmented } from '../components/ui/Segmented'
import { deptById, employeeById } from '../lib/format'
import { toMin } from '../lib/stats'
import { cx } from '../lib/cx'

const START = 8 * 60
const END = 18 * 60
const HOUR_PX = 64
const HOURS = Array.from({ length: (END - START) / 60 }, (_, i) => START / 60 + i)
const y = (min: number) => ((min - START) / 60) * HOUR_PX
const timed = EVENTS.filter((e) => !e.allDay)
const allDay = EVENTS.filter((e) => e.allDay)
const byStart = (a: CalendarEvent, b: CalendarEvent) => toMin(a.start) - toMin(b.start)

function KindBar({ e }: { e: CalendarEvent }) {
  return <span aria-hidden="true" className="absolute inset-y-1 left-1 w-[3px] rounded-full" style={{ background: EVENT_KINDS[e.kind].color }} />
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ink-2">
      {Object.entries(EVENT_KINDS).map(([k, v]) => (
        <span key={k} className="inline-flex items-center gap-2 whitespace-nowrap">
          <i className="inline-block h-3 w-[18px] rounded-[4px]" style={{ background: v.color }} />
          {v.label}
        </span>
      ))}
    </div>
  )
}

function WeekGrid({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="relative -mx-1 mt-6 hidden overflow-x-auto px-1 pb-1 md:block">
      <div className="min-w-[760px]">
        {/* Day headers */}
        <div className="grid grid-cols-[56px_repeat(5,minmax(0,1fr))] gap-x-2">
          <span />
          {WEEK_DAYS.map((d, i) => (
            <div key={d.day} className={cx('rounded-t-[12px] py-2.5 text-center text-[12.5px]', i === TODAY_INDEX ? 'bg-accent-tint font-medium text-accent-fg' : 'text-muted')}>
              {d.isToday ? 'Today' : d.short}
              <b className={cx('block text-[15px] font-medium tabular-nums', i === TODAY_INDEX ? 'text-accent-fg' : 'text-ink')}>{d.day}</b>
            </div>
          ))}
        </div>
        {/* All-day row */}
        <div className="grid grid-cols-[56px_repeat(5,minmax(0,1fr))] gap-x-2 border-y border-line-row">
          <span className="self-center text-[12px] text-muted">All day</span>
          {WEEK_DAYS.map((_, i) => (
            <div key={i} className={cx('min-h-10 p-1', i === TODAY_INDEX && 'bg-accent-tint')}>
              {allDay.filter((e) => e.day === i).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={selected === e.id}
                  onClick={() => onSelect(e.id)}
                  className={cx('relative w-full truncate rounded-[8px] border-0 bg-neu-bg py-1.5 pr-2 pl-3.5 text-left text-[12.5px] text-neu-fg', selected === e.id && 'ring-2 ring-accent')}
                >
                  <KindBar e={e} />
                  {e.title}
                </button>
              ))}
            </div>
          ))}
        </div>
        {/* Timed grid */}
        <div className="grid grid-cols-[56px_repeat(5,minmax(0,1fr))] gap-x-2">
          <div className="relative" style={{ height: y(END) }}>
            {HOURS.map((h) => (
              <span key={h} className="absolute -translate-y-1/2 text-[12px] text-muted tabular-nums" style={{ top: y(h * 60) }}>
                {String(h).padStart(2, '0')}:00
              </span>
            ))}
          </div>
          {WEEK_DAYS.map((d, i) => (
            <div key={d.day} className={cx('relative', i === TODAY_INDEX && 'rounded-b-[12px] bg-accent-tint')} style={{ height: y(END) }}>
              {HOURS.map((h) => (
                <span key={h} aria-hidden="true" className="absolute inset-x-0 border-t border-line-row" style={{ top: y(h * 60) }} />
              ))}
              {timed.filter((e) => e.day === i).sort(byStart).map((e) => {
                const top = y(toMin(e.start))
                const height = y(toMin(e.end)) - top - 3
                const short = height < 44
                const on = selected === e.id
                const past = i < TODAY_INDEX || (i === TODAY_INDEX && toMin(e.end) <= NOW_MINUTES)
                return (
                  <button
                    key={e.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${e.title}, ${d.full}, ${e.start} to ${e.end}`}
                    onClick={() => onSelect(e.id)}
                    className={cx(
                      'absolute inset-x-1 overflow-hidden rounded-[8px] border bg-surface pr-2 pl-3.5 text-left transition-shadow duration-100',
                      short ? 'flex items-center gap-1.5 py-0' : 'py-1.5',
                      on ? 'z-[1] border-accent shadow-[0_0_0_3px_var(--color-accent-focus)]' : 'border-line hover:border-accent-ring',
                      past && !on && 'opacity-60',
                    )}
                    style={{ top: top + 1, height }}
                  >
                    <KindBar e={e} />
                    <span className="block truncate text-[12.5px] leading-[17px] font-medium">{e.title}</span>
                    <span className={cx('truncate text-[12px] text-muted tabular-nums', short ? 'flex-none' : 'block')}>{e.start}</span>
                  </button>
                )
              })}
              {i === TODAY_INDEX && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-accent-mark" style={{ top: y(NOW_MINUTES) }}>
                  <span className="absolute -top-[3px] -left-1 size-2 rounded-full bg-accent-mark" />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Agenda({ day, selected, onSelect }: { day: number; selected: string; onSelect: (id: string) => void }) {
  const items = EVENTS.filter((e) => e.day === day).sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || byStart(a, b))
  return (
    <div className="mt-4 overflow-hidden rounded-inset border border-line md:hidden">
      {items.length === 0 && <p className="m-0 p-6 text-center text-[13.5px] text-muted">Nothing scheduled.</p>}
      {items.map((e) => (
        <button
          key={e.id}
          type="button"
          aria-pressed={selected === e.id}
          onClick={() => onSelect(e.id)}
          className={cx(
            'relative grid w-full grid-cols-[52px_minmax(0,1fr)] gap-3 border-0 border-b border-line-row py-3.5 pr-4 pl-5 text-left last:border-b-0',
            selected === e.id ? 'bg-selected' : 'bg-surface hover:bg-hover',
          )}
        >
          <KindBar e={e} />
          <span className="text-[13px] tabular-nums">{e.allDay ? 'All day' : e.start}</span>
          <span className="min-w-0">
            <span className="block truncate text-[14px]">{e.title}</span>
            <span className="block truncate text-[12.5px] text-muted">{e.allDay ? e.where : `${e.start}–${e.end} · ${e.where}`}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

function EventDetail({ e }: { e: CalendarEvent }) {
  const kind = EVENT_KINDS[e.kind]
  const isCall = e.where === 'Video call'
  return (
    <Card labelledBy="h-event" className="2xl:sticky 2xl:top-6 2xl:self-start">
      <div className="flex items-center gap-2">
        <Chip variant="neutral">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ background: kind.color }} />
          {kind.label}
        </Chip>
        {e.day === TODAY_INDEX && <Chip variant="ok">Today</Chip>}
      </div>
      <h2 id="h-event" className="mt-4 mb-0 text-[19px] leading-[25px] font-semibold tracking-[-0.02em]">{e.title}</h2>
      <p className="mt-1.5 mb-0 text-[13.5px] text-muted">
        {WEEK_DAYS[e.day].full} · {e.allDay ? 'All day' : `${e.start}–${e.end}`}
      </p>
      <div className="mt-5 flex items-center gap-2.5 rounded-inset border border-line px-4 py-3 text-[13.5px]">
        {isCall ? <Video size={17} strokeWidth={1.7} aria-hidden="true" className="text-muted" /> : <MapPin size={17} strokeWidth={1.7} aria-hidden="true" className="text-muted" />}
        {e.where}
      </div>
      <h3 className="mt-6 mb-2 text-[13px] font-normal text-muted">With</h3>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {e.people.map((id) => {
          const p = employeeById(id)
          return (
            <li key={id} className="flex items-center gap-3 py-1.5">
              <Avatar name={p.name} size={32} />
              <span className="min-w-0">
                <span className="block truncate text-[14px]">{p.name}</span>
                <span className="block truncate text-[12.5px] text-muted">{p.role} · {deptById(p.dept).name}</span>
              </span>
            </li>
          )
        })}
      </ul>
      {!e.allDay && (
        <div className="mt-6 flex flex-wrap gap-2">
          {isCall && <Button variant="primary" size="sm">Join call</Button>}
          <Button size="sm">Reschedule</Button>
        </div>
      )}
    </Card>
  )
}

export function SchedulePage() {
  const [selected, setSelected] = useState('e6')
  const [day, setDay] = useState(TODAY_INDEX)
  const event = EVENTS.find((e) => e.id === selected) ?? EVENTS[0]
  const counts = WEEK_DAYS.map((_, i) => EVENTS.filter((e) => e.day === i).length)

  return (
    <>
      <Topbar
        title="Schedule"
        subtitle={`Week of 7 December 2026 · ${EVENTS.length} events`}
        actions={<Button variant="primary" icon={<Plus size={18} strokeWidth={2} aria-hidden="true" />}>New event</Button>}
      />
      <PageBody>
        <div className="grid grid-cols-1 gap-5 md:gap-7 2xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card labelledBy="h-week">
            <CardHeader id="h-week" title="7 – 11 December 2026" subtitle="Your meetings, interviews and reviews this week." control={<Legend />} />
            <div className="mt-5 md:hidden">
              <Segmented
                label="Day"
                value={String(day)}
                onChange={(v) => setDay(Number(v))}
                options={WEEK_DAYS.map((d, i) => ({ id: String(i), label: d.isToday ? 'Today' : `${d.short} ${d.day}`, count: counts[i] }))}
              />
            </div>
            <Agenda day={day} selected={selected} onSelect={setSelected} />
            <WeekGrid selected={selected} onSelect={setSelected} />
          </Card>
          <EventDetail e={event} />
        </div>
      </PageBody>
    </>
  )
}
