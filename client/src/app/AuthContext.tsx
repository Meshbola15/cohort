import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { PROFILE } from '../data/workspace'

/** Front-end only demo auth: no credentials leave the browser. Any valid email signs in as the demo user. */
const KEY = 'cohort.session'

interface AuthValue {
  signedIn: boolean
  /** True right after an explicit sign-out, so the guard doesn't offer a "return to" page. */
  signedOutByUser: boolean
  email: string
  signIn: (email: string, remember: boolean) => void
  signOut: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

const readSession = () => localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(readSession)
  const [signedOutByUser, setSignedOutByUser] = useState(false)

  const signIn = useCallback((address: string, remember: boolean) => {
    // "Remember me" keeps the session across browser restarts; otherwise it ends with the tab.
    ;(remember ? localStorage : sessionStorage).setItem(KEY, address)
    setEmail(address)
    setSignedOutByUser(false)
  }, [])
  const signOut = useCallback(() => {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
    setEmail(null)
    setSignedOutByUser(true)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({ signedIn: email !== null, signedOutByUser, email: email ?? PROFILE.email, signIn, signOut }),
    [email, signedOutByUser, signIn, signOut],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const v = useContext(AuthContext)
  if (!v) throw new Error('useAuth must be used inside AuthProvider')
  return v
}

/** Sends signed-out visitors to /login and remembers where they were going. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { signedIn, signedOutByUser } = useAuth()
  const location = useLocation()
  if (!signedIn) return <Navigate to="/login" replace state={signedOutByUser ? undefined : { from: location.pathname + location.search }} />
  return children
}
