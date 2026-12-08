import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, MailCheck, Moon, Sun } from 'lucide-react'
import { DEPARTMENTS, EMPLOYEES, LATE_TODAY_IDS, TODAY } from '../data/data'
import { PROFILE } from '../data/workspace'
import { useAuth } from '../app/AuthContext'
import { useTheme } from '../app/ThemeContext'
import { Avatar } from '../components/ui/Avatar'
import { Chip, Dot } from '../components/ui/Chip'
import { IconButton } from '../components/ui/IconButton'
import { ATTENDANCE } from '../lib/stats'
import { deptById, employeeById, pct } from '../lib/format'
import { cx } from '../lib/cx'

const DEMO_PASSWORD = 'cohort-demo'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

type View = 'signin' | 'sso' | 'reset' | 'reset-sent'

/* ------------------------------------------------------------------ */
/* Form building blocks                                                */
/* ------------------------------------------------------------------ */

const inputClass =
  'h-11 w-full min-w-0 rounded-control border border-line-control bg-surface px-3.5 text-[15px] text-ink shadow-control outline-none transition-[border-color,box-shadow] duration-150 ' +
  'placeholder:text-placeholder focus:border-accent focus:shadow-[0_0_0_3px_var(--color-accent-focus)] focus-visible:outline-none ' +
  'aria-[invalid=true]:border-bad-fg aria-[invalid=true]:focus:shadow-[0_0_0_3px_var(--color-bad-bg)]'

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="m-0 mt-1.5 text-[13px] text-bad-fg">
      {children}
    </p>
  )
}

function EmailField({ value, onChange, error, inputRef, autoFocus }: { value: string; onChange: (v: string) => void; error?: string; inputRef?: Ref<HTMLInputElement>; autoFocus?: boolean }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium">Work email</label>
      <input
        ref={inputRef}
        id={id}
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus={autoFocus}
        placeholder="you@company.com"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-err' : undefined}
        className={inputClass}
      />
      <FieldError id={id + '-err'}>{error}</FieldError>
    </div>
  )
}

function SubmitButton({ busy, children, busyLabel }: { busy: boolean; children: ReactNode; busyLabel: string }) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control border-0 bg-accent text-[15px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover disabled:cursor-progress disabled:hover:bg-accent"
    >
      {busy && <Loader2 size={17} strokeWidth={2} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
      {busy ? busyLabel : children}
    </button>
  )
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-6 inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[14px] text-accent-fg hover:underline">
      <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
      Back to sign in
    </button>
  )
}

function Heading({ title, body }: { title: string; body: ReactNode }) {
  return (
    <>
      <h1 className="m-0 text-[28px] leading-[34px] font-semibold tracking-[-0.035em]">{title}</h1>
      <p className="mt-2 mb-0 text-[15px] leading-[22px] text-muted">{body}</p>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Brand panel: a static preview of the product, built from real data */
/* ------------------------------------------------------------------ */

function PreviewAttendance() {
  const { onTime, late, notIn, checkedIn, expected } = ATTENDANCE
  return (
    <div className="w-[300px] rounded-[18px] border border-line bg-surface p-5 text-ink shadow-menu">
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-muted">Checked in</span>
        <Chip variant="ok"><Dot color="var(--color-ok-dot)" />Live</Chip>
      </div>
      <div className="mt-1 text-[44px] leading-none tracking-[-0.05em] tabular-nums">{pct(checkedIn, expected)}%</div>
      <div className="mt-2 text-[13.5px]">{checkedIn} of {expected} people expected</div>
      <div className="mt-4 flex h-2 gap-[3px]">
        <span className="rounded-[4px] bg-sky" style={{ flex: `${onTime} 1 0` }} />
        <span className="min-w-2 rounded-[4px] bg-bad-bar" style={{ flex: `${late} 1 0` }} />
        <span className="min-w-2 rounded-[4px] bg-gap" style={{ flex: `${notIn} 1 0` }} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-[12.5px] text-muted">
        <span>On time<b className="block text-[15px] font-medium text-ink tabular-nums">{onTime}</b></span>
        <span>Late<b className="block text-[15px] font-medium text-bad-fg tabular-nums">{late}</b></span>
        <span>Not in<b className="block text-[15px] font-medium text-ink tabular-nums">{notIn}</b></span>
      </div>
    </div>
  )
}

function PreviewLate() {
  return (
    <div className="w-[300px] overflow-hidden rounded-[18px] border border-line bg-surface text-ink shadow-menu">
      <div className="flex items-center justify-between border-b border-line bg-inset px-4 py-3 text-[13.5px]">
        <span className="font-medium">Late today</span>
        <span className="text-accent-fg">See all {ATTENDANCE.late}</span>
      </div>
      {LATE_TODAY_IDS.map(employeeById).map((p) => (
        <div key={p.id} className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line-row px-4 py-3 last:border-b-0">
          <Avatar name={p.name} size={32} />
          <span className="min-w-0">
            <span className="block truncate text-[13.5px]">{p.name}</span>
            <span className="block truncate text-[12px] text-muted">{deptById(p.dept).name}</span>
          </span>
          <span className="text-right tabular-nums">
            <span className="block text-[13.5px]">{p.at}</span>
            <span className="block text-[12px] text-bad-fg">{p.lateBy} min late</span>
          </span>
        </div>
      ))}
    </div>
  )
}

function PreviewPunctuality() {
  const ops = DEPARTMENTS.find((d) => d.id === 'ops') ?? DEPARTMENTS[0]
  const under = ops.punctuality.filter((r) => r < TODAY.punctualityTarget).length
  return (
    <div className="w-[236px] rounded-[18px] border border-line bg-surface p-4 text-ink shadow-menu">
      <div className="flex items-center gap-2 text-[13.5px]">
        <Dot color={ops.color} />
        <span className="flex-1">{ops.name}</span>
        <Chip variant="bad">{under} days under</Chip>
      </div>
      <div className="mt-3.5 flex gap-1">
        {ops.punctuality.map((r, i) => (
          <span
            key={i}
            className={cx('h-7 flex-1 rounded-[6px]', r < TODAY.punctualityTarget ? 'bg-bad-bg' : i === ops.punctuality.length - 1 ? 'bg-accent-today' : 'bg-accent-soft')}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11.5px] text-muted">
        <span>Last 10 days</span>
        <span>Today</span>
      </div>
    </div>
  )
}

function BrandPanel() {
  const faces = EMPLOYEES.slice(7, 12).map((e) => e.name)
  return (
    <aside aria-label="About Cohort" className="relative hidden flex-col overflow-hidden rounded-[28px] bg-accent p-10 text-white lg:sticky lg:top-4 lg:flex lg:h-[calc(100dvh-2rem)] lg:min-h-[640px] xl:p-14 [@media(max-height:820px)]:py-9">
      <p className="m-0 text-[14px] text-white/75">People operations for teams in Berlin, Lagos and remote.</p>
      <h2 className="mt-4 mb-0 max-w-[520px] text-[34px] leading-[40px] font-medium tracking-[-0.04em] xl:text-[44px] xl:leading-[50px] [@media(max-height:820px)]:text-[34px] [@media(max-height:820px)]:leading-[40px]">
        Know who's in before the morning stand-up.
      </h2>
      <p className="mt-4 mb-0 max-w-[460px] text-[15.5px] leading-[24px] text-white/80">
        Attendance, punctuality, contracts and payroll in one calm place, so you can spend the morning on people, not spreadsheets.
      </p>

      {/* Decorative product preview; the summary above carries the meaning for screen readers. */}
      <div aria-hidden="true" className="relative my-6 flex min-h-[280px] flex-1 items-center justify-center">
        <div className="relative h-[400px] w-[580px] flex-none scale-[0.74] xl:scale-90 2xl:scale-100 [@media(max-height:820px)]:scale-[0.68]">
          <div className="absolute top-8 left-0 -rotate-2">
            <PreviewAttendance />
          </div>
          <div className="absolute top-0 right-0 rotate-2">
            <PreviewPunctuality />
          </div>
          <div className="absolute right-6 bottom-0">
            <PreviewLate />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/20 pt-6">
        <div className="flex items-center">
          {faces.map((n) => (
            <Avatar key={n} name={n} size={32} className="-ml-2 ring-2 ring-accent first:ml-0" />
          ))}
        </div>
        <dl className="m-0 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-white/75">
          <div><dt className="sr-only">People</dt><dd className="m-0"><b className="text-[18px] font-medium text-white tabular-nums">218</b> people</dd></div>
          <div><dt className="sr-only">Teams</dt><dd className="m-0"><b className="text-[18px] font-medium text-white tabular-nums">6</b> teams</dd></div>
          <div><dt className="sr-only">Offices</dt><dd className="m-0"><b className="text-[18px] font-medium text-white tabular-nums">2</b> offices and remote</dd></div>
        </dl>
      </div>
    </aside>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function LoginPage() {
  const { signedIn, signIn } = useAuth()
  const { resolved, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [view, setView] = useState<View>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [capsLock, setCapsLock] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const pwId = useId()

  useEffect(() => {
    const prev = document.title
    document.title = 'Sign in · Cohort'
    return () => {
      document.title = prev
    }
  }, [])

  if (signedIn) return <Navigate to={from} replace />

  // Errors appear after the first submit, then update as the person types.
  const emailError = !submitted ? undefined : !email.trim() ? 'Enter your work email.' : !EMAIL_RE.test(email.trim()) ? "That doesn't look like an email address." : undefined
  const passwordError = !submitted || view !== 'signin' ? undefined : !password ? 'Enter your password.' : password.length < 8 ? 'Passwords are at least 8 characters.' : undefined

  const go = (v: View) => {
    setView(v)
    setSubmitted(false)
    setBusy(false)
    setResent(false)
  }

  const finishSignIn = async (address: string) => {
    setBusy(true)
    await wait(700)
    signIn(address.trim(), remember)
    navigate(from, { replace: true })
  }

  const onSignIn = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const emailBad = !EMAIL_RE.test(email.trim())
    const pwBad = password.length < 8
    if (emailBad) return emailRef.current?.focus()
    if (pwBad) return passwordRef.current?.focus()
    void finishSignIn(email)
  }

  const submitEmailOnly = (e: FormEvent, next: () => void) => {
    e.preventDefault()
    setSubmitted(true)
    if (!EMAIL_RE.test(email.trim())) return emailRef.current?.focus()
    next()
  }

  const signInDemo = () => {
    setEmail(PROFILE.email)
    setPassword(DEMO_PASSWORD)
    setSubmitted(false)
    void finishSignIn(PROFILE.email)
  }

  const onPasswordKey = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState('CapsLock'))

  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-4 lg:p-4">
      <div className="flex min-h-dvh flex-col px-6 py-6 sm:px-10 lg:min-h-[calc(100dvh-2rem)] lg:px-12 lg:py-4">
        <header className="flex items-center justify-between">
          <Link to="/login" className="flex items-center gap-3 text-ink hover:text-ink" aria-label="Cohort">
            <span className="flex size-[38px] items-center justify-center rounded-[11px] bg-accent shadow-mark">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-white">
                <circle cx="9" cy="10" r="4.2" />
                <circle cx="15" cy="10" r="4.2" />
                <path d="M6 18h12" />
              </svg>
            </span>
            <span className="text-[22px] font-semibold tracking-[-0.035em]">Cohort</span>
          </Link>
          <IconButton ghost label={resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle} className="size-10">
            {resolved === 'dark' ? <Sun size={19} strokeWidth={1.7} aria-hidden="true" /> : <Moon size={19} strokeWidth={1.7} aria-hidden="true" />}
          </IconButton>
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[400px]">
            {view === 'signin' && (
              <>
                <Heading title="Welcome back" body="Sign in to see who's in today and what needs your attention." />

                <button
                  type="button"
                  onClick={() => go('sso')}
                  className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-control border border-line-control bg-surface text-[15px] text-ink shadow-control transition-colors duration-150 hover:bg-page [&>svg]:text-muted"
                >
                  <KeyRound size={18} strokeWidth={1.7} aria-hidden="true" />
                  Continue with single sign-on
                </button>

                <div className="my-6 flex items-center gap-3 text-[13px] text-muted" role="separator" aria-label="or">
                  <span className="h-px flex-1 bg-line" />
                  or sign in with email
                  <span className="h-px flex-1 bg-line" />
                </div>

                <form noValidate onSubmit={onSignIn} className="flex flex-col gap-5">
                  <EmailField inputRef={emailRef} value={email} onChange={setEmail} error={emailError} />

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor={pwId} className="text-[13.5px] font-medium">Password</label>
                      <button type="button" onClick={() => go('reset')} className="border-0 bg-transparent p-0 text-[13.5px] text-accent-fg hover:underline">
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        ref={passwordRef}
                        id={pwId}
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyUp={onPasswordKey}
                        onKeyDown={onPasswordKey}
                        onBlur={() => setCapsLock(false)}
                        aria-invalid={passwordError ? true : undefined}
                        aria-describedby={[passwordError && pwId + '-err', capsLock && pwId + '-caps'].filter(Boolean).join(' ') || undefined}
                        className={cx(inputClass, 'pr-12')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-[8px] border-0 bg-transparent text-muted hover:bg-tile hover:text-ink"
                      >
                        {showPassword ? <EyeOff size={18} strokeWidth={1.7} aria-hidden="true" /> : <Eye size={18} strokeWidth={1.7} aria-hidden="true" />}
                      </button>
                    </div>
                    <FieldError id={pwId + '-err'}>{passwordError}</FieldError>
                    {capsLock && (
                      <p id={pwId + '-caps'} className="m-0 mt-1.5 text-[13px] text-muted">Caps Lock is on.</p>
                    )}
                  </div>

                  <label className="flex w-fit cursor-pointer items-center gap-2.5 text-[14px] text-ink-2">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 cursor-pointer accent-accent" />
                    Keep me signed in for 30 days
                  </label>

                  <SubmitButton busy={busy} busyLabel="Signing in…">Sign in</SubmitButton>
                </form>

                <div className="mt-6 flex items-center gap-3 rounded-inset border border-line bg-inset p-3.5">
                  <Avatar name={PROFILE.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[14px] font-medium">Exploring the demo?</p>
                    <p className="m-0 truncate text-[13px] text-muted">One click, no account needed.</p>
                  </div>
                  <button
                    type="button"
                    onClick={signInDemo}
                    disabled={busy}
                    className="inline-flex h-9 flex-none items-center rounded-control-sm border border-line-control bg-surface px-3.5 text-[13.5px] font-medium text-ink shadow-control transition-colors duration-150 hover:bg-page disabled:cursor-progress"
                  >
                    Use demo
                  </button>
                </div>

                <p className="mt-6 mb-0 text-center text-[14px] text-muted">
                  New to Cohort? <a href="#">Request access</a>
                </p>
              </>
            )}

            {view === 'sso' && (
              <>
                <Heading title="Sign in with SSO" body="Enter your work email and we'll send you to your company's sign-in page." />
                <form noValidate onSubmit={(e) => submitEmailOnly(e, () => void finishSignIn(email))} className="mt-8 flex flex-col gap-5">
                  <EmailField inputRef={emailRef} value={email} onChange={setEmail} error={emailError} autoFocus />
                  <SubmitButton busy={busy} busyLabel="Redirecting…">Continue</SubmitButton>
                </form>
                <BackLink onClick={() => go('signin')} />
              </>
            )}

            {view === 'reset' && (
              <>
                <Heading title="Reset your password" body="Enter the email you use for Cohort and we'll send you a link to choose a new password." />
                <form
                  noValidate
                  onSubmit={(e) =>
                    submitEmailOnly(e, async () => {
                      setBusy(true)
                      await wait(600)
                      go('reset-sent')
                    })
                  }
                  className="mt-8 flex flex-col gap-5"
                >
                  <EmailField inputRef={emailRef} value={email} onChange={setEmail} error={emailError} autoFocus />
                  <SubmitButton busy={busy} busyLabel="Sending…">Send reset link</SubmitButton>
                </form>
                <BackLink onClick={() => go('signin')} />
              </>
            )}

            {view === 'reset-sent' && (
              <div role="status">
                <span className="mb-6 flex size-12 items-center justify-center rounded-full bg-ok-bg text-ok-fg">
                  <MailCheck size={22} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <Heading
                  title="Check your inbox"
                  body={
                    <>
                      If there's an account for <span className="font-medium text-ink">{email.trim()}</span>, a reset link is on its way. It works for the next 30 minutes.
                    </>
                  }
                />
                <button
                  type="button"
                  onClick={() => go('signin')}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-control border-0 bg-accent text-[15px] font-medium text-white hover:bg-accent-hover hover:text-white"
                >
                  Back to sign in
                </button>
                <p className="mt-5 mb-0 text-center text-[14px] text-muted" aria-live="polite">
                  {resent ? (
                    'Sent again. Check your spam folder too.'
                  ) : (
                    <>
                      Didn't get it?{' '}
                      <button type="button" onClick={() => setResent(true)} className="border-0 bg-transparent p-0 text-accent-fg hover:underline">
                        Resend the link
                      </button>
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
          <span>© 2026 Cohort</span>
          <nav aria-label="Legal" className="flex gap-5">
            <a href="#" className="text-muted hover:text-ink">Privacy</a>
            <a href="#" className="text-muted hover:text-ink">Terms</a>
            <a href="#" className="text-muted hover:text-ink">Help</a>
          </nav>
        </footer>
      </div>

      <BrandPanel />
    </div>
  )
}
