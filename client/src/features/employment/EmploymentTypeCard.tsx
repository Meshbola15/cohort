import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { COMPANY, CONTRACTS_ENDING, EMPLOYMENT_TYPES } from '../../data/data'
import { Card } from '../../components/ui/Card'
import { CardHeader } from '../../components/ui/CardHeader'
import { Button } from '../../components/ui/Button'
import { Dot } from '../../components/ui/Chip'
import { InsetPanel } from '../../components/ui/InsetPanel'
import { Avatar } from '../../components/ui/Avatar'
import { employeeById, pct } from '../../lib/format'

const ending = CONTRACTS_ENDING.map((c) => ({ ...c, person: employeeById(c.employeeId) }))
const barLabel = EMPLOYMENT_TYPES.map((t) => `${t.count} ${t.tabLabel.toLowerCase()}`).join(', ')

export function EmploymentTypeCard() {
  const [extended, setExtended] = useState<Set<string>>(() => new Set())

  return (
    <Card labelledBy="h-emp">
      <CardHeader
        id="h-emp"
        title="Employment type"
        subtitle={`How the ${COMPANY.headcount} people are contracted.`}
        control={
          <Button size="sm" iconEnd={<ChevronDown size={16} strokeWidth={2} aria-hidden="true" />}>
            This month
          </Button>
        }
      />

      <div role="img" aria-label={barLabel} className="mt-7 flex h-11 gap-1.5">
        {EMPLOYMENT_TYPES.map((t) => (
          <span key={t.id} className="min-w-3 rounded-control" style={{ flex: `${t.count} 1 0`, background: t.color }} />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-4 gap-3 max-tablet:grid-cols-2">
        {EMPLOYMENT_TYPES.map((t) => (
          <div key={t.id} className="min-w-0">
            <div className="flex items-center gap-2">
              <Dot color={t.color} />
              <span className="text-[24px] tracking-[-0.03em] tabular-nums">{t.count}</span>
            </div>
            <div className="mt-1 truncate text-[12.5px] text-muted">
              {t.tabLabel} · {pct(t.count, COMPANY.headcount)}%
            </div>
          </div>
        ))}
      </div>

      <InsetPanel
        size="lg"
        className="mt-8"
        title="Contracts ending soon"
        meta={<span className="truncate text-[12.5px] text-muted">Next 30 days · {ending.length} people</span>}
      >
        {ending.map(({ employeeId, kind, ends, person }) => {
          const done = extended.has(employeeId)
          return (
            <div key={employeeId} className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-x-3.5 px-4 py-4 sm:grid-cols-[36px_minmax(0,1fr)_auto_auto] sm:gap-x-[18px] sm:px-5 sm:py-[18px]">
              <Avatar name={person.name} size={36} />
              <span className="min-w-0">
                <span className="block truncate text-[14px]">{person.name}</span>
                <span className="mt-[3px] block truncate text-[12.5px] text-muted">
                  {kind} · {person.role}
                </span>
                <span className="mt-[3px] block text-[12.5px] text-ink sm:hidden">Ends {ends}</span>
              </span>
              <span className="hidden text-right whitespace-nowrap tabular-nums sm:block">
                <span className="block text-[12.5px] text-muted">Ends</span>
                <span className="mt-[3px] block text-[14px]">{ends}</span>
              </span>
              <Button
                size="inset"
                className="shadow-none"
                disabled={done}
                onClick={() => setExtended((s) => new Set(s).add(employeeId))}
              >
                {done ? 'Request sent' : 'Extend'}
              </Button>
            </div>
          )
        })}
      </InsetPanel>
    </Card>
  )
}
