import { DEPARTMENTS } from '../data/data'
import { PROJECT_DETAILS, type ProjectDetail, type TaskStatus } from '../data/workspace'
import { employeeById } from './format'

const sum = (k: keyof (typeof DEPARTMENTS)[number]['today']) => DEPARTMENTS.reduce((n, d) => n + d.today[k], 0)

export const ATTENDANCE = {
  expected: sum('expected'),
  onTime: sum('onTime'),
  late: sum('late'),
  notIn: sum('notIn'),
  onLeave: sum('onLeave'),
  get checkedIn() {
    return this.onTime + this.late
  },
}

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'In progress',
  review: 'In review',
  done: 'Done',
}

export function projectStats(p: ProjectDetail) {
  const count = (s: TaskStatus) => p.tasks.filter((t) => t.status === s).length
  const done = count('done')
  return {
    total: p.tasks.length,
    done,
    open: p.tasks.length - done,
    review: count('review'),
    doing: count('doing'),
    progress: Math.round((done / p.tasks.length) * 100),
    memberNames: p.members.map((id) => employeeById(id).name),
  }
}

export const OPEN_TASKS = PROJECT_DETAILS.reduce((n, p) => n + projectStats(p).open, 0)

/** 'HH:MM' → minutes since midnight */
export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
