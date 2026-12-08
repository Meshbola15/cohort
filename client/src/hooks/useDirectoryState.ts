import { useCallback, useMemo, useState } from 'react'
import { EMPLOYEES, EMPLOYMENT_TYPES, COMPANY, type DeptId, type Employee, type EmploymentType } from '../data/data'
import { deptById, TYPE_LABEL } from '../lib/format'

export type Tab = 'all' | EmploymentType
export type SortKey = 'name' | 'dept' | 'type' | 'today' | 'week' | 'tasks'
export type SortDir = 1 | -1

export const PAGE_SIZE = 8

const TODAY_RANK = { late: 0, out: 1, later: 2, leave: 3, on: 4 } as const

/** Late: most minutes late first. On: earliest check-in first. */
function todayKey(p: Employee) {
  const base = TODAY_RANK[p.today] * 10000
  if (p.today === 'late') return base + (100 - (p.lateBy ?? 0))
  if (p.today === 'on') return base + parseInt((p.at ?? '0').replace(':', ''), 10)
  return base
}

const SORT_KEYS: Record<SortKey, (p: Employee) => string | number> = {
  name: (p) => p.name.toLowerCase(),
  dept: (p) => deptById(p.dept).name,
  type: (p) => TYPE_LABEL[p.type],
  today: todayKey,
  week: (p) => p.lastWeekMin,
  tasks: (p) => p.tasksDone / p.tasksTotal,
}

export const TABS: { id: Tab; label: string; count: number }[] = [
  { id: 'all', label: 'All', count: COMPANY.headcount },
  ...EMPLOYMENT_TYPES.map((t) => ({ id: t.id as Tab, label: t.tabLabel, count: t.count })),
]

export function useDirectoryState() {
  const [dept, setDeptState] = useState<DeptId | null>(null)
  const [tab, setTabState] = useState<Tab>('all')
  const [q, setQ] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('today')
  const [sortDir, setSortDir] = useState<SortDir>(1)
  const [page, setPageState] = useState(0)
  const [selectedId, setSelectedId] = useState('ka')
  const [reminded, setReminded] = useState<Set<string>>(() => new Set())

  const setDept = useCallback((id: DeptId | null) => {
    setDeptState(id)
    setPageState(0)
  }, [])
  const toggleDept = useCallback((id: DeptId) => {
    setDeptState((cur) => (cur === id ? null : id))
    setPageState(0)
  }, [])
  const setTab = useCallback((t: Tab) => {
    setTabState(t)
    setPageState(0)
  }, [])
  const setQuery = useCallback((v: string) => {
    setQ(v)
    setPageState(0)
  }, [])
  const sortBy = useCallback(
    (key: SortKey) => {
      setSortDir(key === sortKey ? (sortDir === 1 ? -1 : 1) : 1)
      setSortKey(key)
      setPageState(0)
    },
    [sortKey, sortDir],
  )
  const setSort = useCallback((key: SortKey, d: SortDir) => {
    setSortKey(key)
    setSortDir(d)
    setPageState(0)
  }, [])
  const resetFilters = useCallback(() => {
    setQ('')
    setDeptState(null)
    setTabState('all')
    setPageState(0)
  }, [])
  /** "See all 7" and the Late-today rows: back to the default view, exceptions first. */
  const showLate = useCallback(
    (id?: string) => {
      resetFilters()
      setSortKey('today')
      setSortDir(1)
      if (id) setSelectedId(id)
    },
    [resetFilters],
  )
  const remind = useCallback((id: string) => {
    setReminded((prev) => new Set(prev).add(id))
  }, [])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const key = SORT_KEYS[sortKey]
    return EMPLOYEES.filter((p) => {
      if (tab !== 'all' && p.type !== tab) return false
      if (dept && p.dept !== dept) return false
      if (needle && !`${p.name} ${p.role} ${deptById(p.dept).name}`.toLowerCase().includes(needle)) return false
      return true
    }).sort((a, b) => {
      const x = key(a)
      const y = key(b)
      return (x < y ? -1 : x > y ? 1 : 0) * sortDir
    })
  }, [q, tab, dept, sortKey, sortDir])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const rows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  return {
    dept, tab, q, sortKey, sortDir, page: safePage, pageCount, selectedId, reminded,
    filtered, rows,
    isFiltered: Boolean(q.trim() || dept),
    tabCount: TABS.find((t) => t.id === tab)?.count ?? COMPANY.headcount,
    setDept, toggleDept, setTab, setQuery, sortBy, setSort,
    setPage: (p: number) => setPageState(Math.max(0, Math.min(pageCount - 1, p))),
    select: setSelectedId,
    showLate, resetFilters, remind,
  }
}

export type DirectoryState = ReturnType<typeof useDirectoryState>
