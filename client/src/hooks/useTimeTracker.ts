import { useEffect, useState } from 'react'
import { MY_TIME } from '../data/data'

export type ClockState = 'in' | 'break' | 'out'

export function useTimeTracker() {
  const [clock, setClock] = useState<ClockState>('in')
  const [worked, setWorked] = useState(MY_TIME.workedSecondsAtLoad)
  const [breakSec, setBreakSec] = useState(0)

  useEffect(() => {
    if (clock === 'out') return
    const id = window.setInterval(() => {
      if (clock === 'in') setWorked((s) => s + 1)
      else setBreakSec((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [clock])

  const weekMin = MY_TIME.mondayWorkedMin + Math.floor(worked / 60)

  return {
    clock,
    worked,
    breakMin: Math.floor(breakSec / 60),
    weekMin,
    weekPct: Math.min(100, Math.round((weekMin / MY_TIME.weeklyTargetMin) * 100)),
    takeBreak: () => setClock('break'),
    resume: () => setClock('in'),
    clockOut: () => setClock('out'),
    clockIn: () => setClock('in'),
  }
}
