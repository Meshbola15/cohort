import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ChevronLeft, Plus } from 'lucide-react'
import { PROJECT_DETAILS, type ProjectDetail, type Task, type TaskStatus } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { CardHeader } from '../components/ui/CardHeader'
import { Avatar } from '../components/ui/Avatar'
import { Chip, Dot } from '../components/ui/Chip'
import { FactStrip } from '../components/ui/FactStrip'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Segmented } from '../components/ui/Segmented'
import { STATUS_LABEL } from '../lib/stats'
import { deptById, employeeById } from '../lib/format'
import { NotFoundPage } from './NotFoundPage'
import { cx } from '../lib/cx'

const COLUMNS: TaskStatus[] = ['todo', 'doing', 'review', 'done']
const COLUMN_DOT: Record<TaskStatus, string> = {
  todo: 'var(--color-faint)',
  doing: 'var(--color-accent-mark)',
  review: 'var(--color-warn-dot)',
  done: 'var(--color-ok-dot)',
}

function TaskCard({ task, onMove }: { task: Task; onMove: (s: TaskStatus) => void }) {
  const who = employeeById(task.assignee)
  return (
    <li className="rounded-inset border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <span className={cx('text-[14px] leading-[20px]', task.status === 'done' && 'text-muted line-through decoration-gap')}>{task.title}</span>
        {task.priority === 'high' && task.status !== 'done' && <Chip variant="bad">High</Chip>}
      </div>
      <div className="mt-3.5 flex items-center gap-2.5">
        <Avatar name={who.name} size={28} />
        <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted">{who.name}</span>
        <span className="text-[12.5px] whitespace-nowrap text-muted tabular-nums">{task.due}</span>
      </div>
      <label className="mt-3 flex items-center gap-2 border-t border-line-row pt-3 text-[12.5px] text-muted">
        Status
        <select
          value={task.status}
          onChange={(e) => onMove(e.target.value as TaskStatus)}
          aria-label={`Status of ${task.title}`}
          className="ml-auto h-8 rounded-[8px] border border-line-control bg-surface px-2 text-[13px] text-ink"
        >
          {COLUMNS.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
      </label>
    </li>
  )
}

export function ProjectPage() {
  const { projectId } = useParams()
  const project = PROJECT_DETAILS.find((p) => p.id === projectId)
  if (!project) return <NotFoundPage />
  // keyed so board state resets when switching projects
  return <ProjectView key={project.id} project={project} />
}

function ProjectView({ project }: { project: ProjectDetail }) {
  const [tasks, setTasks] = useState<Task[]>(project.tasks)
  const [mine, setMine] = useState<'all' | string>('all')

  const move = (id: string, status: TaskStatus) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)))
  const done = tasks.filter((t) => t.status === 'done').length
  const progress = Math.round((done / tasks.length) * 100)
  const shown = mine === 'all' ? tasks : tasks.filter((t) => t.assignee === mine)

  return (
    <>
      <Topbar
        title={project.name}
        subtitle={project.summary}
        actions={<Button variant="primary" icon={<Plus size={18} strokeWidth={2} aria-hidden="true" />}>New task</Button>}
      />
      <PageBody>
        <Link to="/projects" className="-mb-2 inline-flex items-center gap-1 self-start text-[13.5px]">
          <ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" /> All projects
        </Link>

        <Card labelledBy="h-overview">
          <CardHeader
            id="h-overview"
            title="Overview"
            subtitle={`${tasks.length - done} open tasks · ${done} done`}
            control={
              <div className="flex w-full max-w-[320px] items-center gap-3 max-sm:max-w-none">
                <ProgressBar value={progress} className="flex-1" label={`${project.name} progress`} />
                <span className="text-[13.5px] tabular-nums">{progress}% done</span>
              </div>
            }
          />
          <FactStrip
            facts={[
              { label: 'Lead', value: employeeById(project.lead).name },
              { label: 'Owner', value: project.client },
              { label: 'Started', value: project.started },
              { label: 'Due', value: project.due },
              { label: 'Team', value: `${project.members.length} people` },
              { label: 'In review', value: tasks.filter((t) => t.status === 'review').length },
            ]}
          />
        </Card>

        <section aria-labelledby="h-board">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="h-board" className="m-0 text-[17px] font-semibold tracking-[-0.02em]">Board</h2>
            <Segmented
              label="Filter tasks by person"
              value={mine}
              onChange={setMine}
              options={[{ id: 'all', label: 'Everyone' }, ...project.members.map((id) => ({ id, label: employeeById(id).name.split(' ')[0] }))]}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 2xl:grid-cols-4">
            {COLUMNS.map((col) => {
              const items = shown.filter((t) => t.status === col)
              return (
                <div key={col} className="flex min-w-0 flex-col rounded-card border border-line bg-tile p-3 sm:p-4">
                  <h3 className="m-0 flex items-center gap-2 px-1 pb-3 text-[14px] font-medium">
                    <Dot color={COLUMN_DOT[col]} />
                    {STATUS_LABEL[col]}
                    <span className="text-[12.5px] font-normal text-muted tabular-nums">{items.length}</span>
                  </h3>
                  {items.length ? (
                    <ul className="m-0 flex list-none flex-col gap-3 p-0">
                      {items.map((t) => (
                        <TaskCard key={t.id} task={t} onMove={(s) => move(t.id, s)} />
                      ))}
                    </ul>
                  ) : (
                    <p className="m-0 rounded-inset border border-dashed border-gap px-4 py-6 text-center text-[13px] text-muted">No tasks here.</p>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        <Card labelledBy="h-team">
          <CardHeader id="h-team" title="Team" subtitle="Who works on this project and how much is on their plate." />
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {project.members.map((id) => {
              const p = employeeById(id)
              const open = tasks.filter((t) => t.assignee === id && t.status !== 'done').length
              return (
                <div key={id} className="flex items-center gap-3 rounded-inset border border-line px-4 py-3.5">
                  <Avatar name={p.name} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px]">
                      {p.name}
                      {id === project.lead && <span className="text-muted"> · Lead</span>}
                    </span>
                    <span className="block truncate text-[12.5px] text-muted">{p.role} · {deptById(p.dept).name}</span>
                  </span>
                  <span className="text-[13px] whitespace-nowrap text-muted tabular-nums">{open} open</span>
                </div>
              )
            })}
          </div>
        </Card>
      </PageBody>
    </>
  )
}
