import { useState } from 'react'
import { Link } from 'react-router'
import { Folder, Plus } from 'lucide-react'
import { PROJECT_DETAILS } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Button } from '../components/ui/Button'
import { AvatarStack } from '../components/ui/AvatarStack'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Segmented } from '../components/ui/Segmented'
import { SearchField } from '../components/ui/SearchField'
import { OPEN_TASKS, projectStats } from '../lib/stats'
import { employeeById } from '../lib/format'

type Sort = 'due' | 'progress' | 'open'

/** "Fri, 29 Jan" → sortable timestamp. All project due dates fall in 2027. */
const dueKey = (due: string) => Date.parse(`${due.split(', ')[1]} 2027`)

export function ProjectsPage() {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('due')
  const needle = q.trim().toLowerCase()
  const list = PROJECT_DETAILS.map((p) => ({ p, s: projectStats(p) }))
    .filter(({ p }) => !needle || `${p.name} ${p.summary} ${p.client}`.toLowerCase().includes(needle))
    .sort((a, b) =>
      sort === 'progress' ? b.s.progress - a.s.progress : sort === 'open' ? b.s.open - a.s.open : dueKey(a.p.due) - dueKey(b.p.due),
    )

  return (
    <>
      <Topbar
        title="Projects"
        subtitle={`${PROJECT_DETAILS.length} active projects · ${OPEN_TASKS} open tasks`}
        actions={<Button variant="primary" icon={<Plus size={18} strokeWidth={2} aria-hidden="true" />}>New project</Button>}
      />
      <PageBody>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Sort projects"
            value={sort}
            onChange={setSort}
            options={[
              { id: 'due', label: 'Due date' },
              { id: 'progress', label: 'Progress' },
              { id: 'open', label: 'Open tasks' },
            ]}
          />
          <SearchField value={q} onChange={setQ} label="Search projects" placeholder="Search projects" />
        </div>

        {list.length === 0 ? (
          <p className="rounded-card border border-line bg-surface p-10 text-center text-muted">No projects match "{q}".</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-7 3xl:grid-cols-4">
            {list.map(({ p, s }) => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="group flex min-w-0 flex-col rounded-card border border-line bg-surface p-5 text-ink transition-colors duration-150 hover:border-accent-ring hover:text-ink sm:p-6 md:p-8"
              >
                <div className="flex items-start gap-3.5">
                  <span className="flex size-11 flex-none items-center justify-center rounded-control bg-tile">
                    <Folder size={22} strokeWidth={1.7} aria-hidden="true" style={{ color: p.color, fill: p.color }} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] leading-[22px] font-semibold tracking-[-0.02em]">{p.name}</span>
                    <span className="mt-0.5 block truncate text-[13px] text-muted">{p.client}</span>
                  </span>
                  <span className="text-[13px] whitespace-nowrap text-muted">Due {p.due}</span>
                </div>
                <p className="mt-4 mb-0 text-[13.5px] leading-[20px] text-ink-2">{p.summary}</p>

                <div className="mt-6 flex items-center gap-3">
                  <ProgressBar value={s.progress} className="flex-1" label={`${p.name} progress`} />
                  <span className="text-[13px] tabular-nums">{s.progress}%</span>
                </div>

                <dl className="m-0 mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-[12px] border border-line bg-line">
                  {[
                    ['Open', s.open],
                    ['In review', s.review],
                    ['Done', s.done],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-surface px-4 py-3">
                      <dt className="text-[12.5px] text-muted">{k}</dt>
                      <dd className="m-0 mt-1 text-[18px] tracking-[-0.02em] tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <span className="min-w-0 truncate text-[13px] text-muted">Lead: <span className="text-ink">{employeeById(p.lead).name}</span></span>
                  <AvatarStack names={s.memberNames} max={4} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </PageBody>
    </>
  )
}
