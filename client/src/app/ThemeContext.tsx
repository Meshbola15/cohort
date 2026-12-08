import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'

export type ThemeMode = 'light' | 'dark' | 'system'
const KEY = 'cohort.theme'

interface ThemeValue {
  mode: ThemeMode
  resolved: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
  toggle: () => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

const read = (): ThemeMode => {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : 'system'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(read)
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  // Keep <html class="dark"> in sync (index.html sets it before first paint too).
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }, [resolved])

  const setMode = useCallback((m: ThemeMode) => {
    if (m === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, m)
    setModeState(m)
  }, [])

  const value = useMemo<ThemeValue>(
    () => ({ mode, resolved, setMode, toggle: () => setMode(resolved === 'dark' ? 'light' : 'dark') }),
    [mode, resolved, setMode],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const v = useContext(ThemeContext)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}
