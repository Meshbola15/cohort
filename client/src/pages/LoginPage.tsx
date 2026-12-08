import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, MailCheck, Moon, Sun } from 'lucide-react'
import { COMPANY, DEPARTMENTS, EMPLOYEES, LATE_TODAY_IDS, TODAY } from '../data/data'
import { PROFILE } from '../data/workspace'
import { useAuth } from '../app/AuthContext'
import { useTheme } from '../app/ThemeContext'
import { Avatar } from '../components/ui/Avatar'
import { Chip } from '../components/ui/Chip'
import { IconButton } from '../components/ui/IconButton'
import { ATTENDANCE, toMin } from '../lib/stats'
import { employeeById, pct } from '../lib/format'
import { cx } from '../lib/cx'

const DEMO_PASSWORD = 'cohort-demo'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

type View = 'signin' | 'sso' | 'reset' | 'reset-sent'

/* ------------------------------------------------------------------ */
/* Form building blocks                                                */
/* ------------------------------------------------------------------ */

const inputClass =
  'h-11 w-full min-w-0 rounded-control border border-line-control bg-surface px-4 text-[15px] text-ink shadow-control outline-none transition-[border-color,box-shadow] duration-150 ' +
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
      <h1 className="m-0 text-[28px] leading-[36px] font-medium tracking-[-0.03em]">{title}</h1>
      <p className="mt-2 mb-0 text-[15px] leading-[22px] text-muted">{body}</p>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Brand panel: this morning's check-ins on a time axis               */
/* ------------------------------------------------------------------ */

const AXIS_START = 8 * 60
const AXIS_END = 10 * 60
const CUTOFF = toMin(TODAY.onTimeCutoff) // 09:05
const NOW = toMin(TODAY.asOf) // 09:42
const x = (min: number) => `${((min - AXIS_START) / (AXIS_END - AXIS_START)) * 100}%`

// On-time check-ins stack in 5-minute columns; late ones are shown as people.
const onTime = EMPLOYEES.filter((e) => e.today === 'on' && e.at)
const bins = new Map<number, number>()
for (const e of onTime) {
  const b = Math.floor(toMin(e.at as string) / 5) * 5
  bins.set(b, (bins.get(b) ?? 0) + 1)
}
const lateToday = LATE_TODAY_IDS.map(employeeById)
const missing = EMPLOYEES.find((e) => e.today === 'out')

function MorningCard() {
  const { checkedIn, expected, late, notIn, onTime: onTimeCount } = ATTENDANCE
  return (
    <figure className="m-0 w-[480px] max-w-full rounded-[16px] border border-line bg-surface text-ink shadow-menu">
      <figcaption className="sr-only">
        This morning: {checkedIn} of {expected} people checked in by {TODAY.asOf}. {onTimeCount} on time before the {TODAY.onTimeCutoff} cutoff, {late} late, {notIn} not in yet.
      </figcaption>
      <div aria-hidden="true">
        <div className="flex items-baseline justify-between gap-4 px-6 pt-6">
          <span className="text-[15px] font-medium">This morning</span>
          <span className="text-[13px] text-muted tabular-nums">{TODAY.shortDate} · as of {TODAY.asOf}</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-6 px-6">
          <div>
            <div className="text-[44px] leading-none tracking-[-0.05em] tabular-nums">{pct(checkedIn, expected)}%</div>
            <div className="mt-2 text-[13px] text-muted">checked in</div>
          </div>
          <dl className="m-0 flex gap-6 text-[13px] text-muted">
            <div><dt>On time</dt><dd className="m-0 mt-1 text-[16px] text-ink tabular-nums">{onTimeCount}</dd></div>
            <div><dt>Late</dt><dd className="m-0 mt-1 text-[16px] text-bad-fg tabular-nums">{late}</dd></div>
            <div><dt>Not in</dt><dd className="m-0 mt-1 text-[16px] text-ink tabular-nums">{notIn}</dd></div>
          </dl>
        </div>

        {/* Time axis 08:00–10:00 */}
        <div className="mt-6 px-6">
          <div className="relative h-[128px] border-b border-line">
            {/* After the cutoff the morning turns late */}
            <span className="absolute inset-y-0 border-l border-dashed border-bad-bar" style={{ left: x(CUTOFF) }} />
            <span className="absolute top-0 ml-2 text-[12px] whitespace-nowrap text-bad-fg tabular-nums" style={{ left: x(CUTOFF) }}>
              {TODAY.onTimeCutoff} cutoff
            </span>
            <span className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-accent-mark" style={{ left: x(NOW) }} />
            <span className="absolute top-0 ml-2 text-[12px] whitespace-nowrap text-accent-fg tabular-nums" style={{ left: x(NOW) }}>
              Now
            </span>

            {[...bins].map(([bin, n]) =>
              Array.from({ length: n }, (_, k) => (
                <span
                  key={`${bin}-${k}`}
                  className="absolute size-2.5 -translate-x-1/2 rounded-full bg-sky"
                  style={{ left: x(bin + 2.5), bottom: 6 + k * 14 }}
                />
              )),
            )}
            {lateToday.map((p) => (
              <Avatar
                key={p.id}
                name={p.name}
                size={28}
                className="absolute! bottom-1.5 -translate-x-1/2 ring-2 ring-bad-bar"
                style={{ left: x(toMin(p.at as string)) }}
              />
            ))}
          </div>
          <div className="relative mt-2 h-4 text-[12px] text-muted tabular-nums">
            {['08:00', '08:30', '09:00', '09:30', '10:00'].map((t, i, all) => (
              <span
                key={t}
                className={cx('absolute', i === 0 ? '' : i === all.length - 1 ? '-translate-x-full' : '-translate-x-1/2')}
                style={{ left: x(toMin(t)) }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {missing && (
          <div className="mt-6 flex items-center gap-3 border-t border-line-row px-6 py-4">
            <Avatar name={missing.name} size={28} />
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">
              {missing.name} and {notIn - 1} others not in yet
            </span>
            <Chip variant="outline">No check-in</Chip>
          </div>
        )}
      </div>
    </figure>
  )
}

function BrandPanel() {
  return (
    <aside
      aria-label="About Cohort"
      className="relative hidden flex-col overflow-hidden rounded-[24px] border border-line bg-tile p-12 lg:sticky lg:top-4 lg:flex lg:h-[calc(100dvh-2rem)] lg:min-h-[680px] [@media(max-height:820px)]:py-10"
    >
      <p className="m-0 text-[14px] text-muted">People operations for Berlin, Lagos and remote teams</p>
      <h2 className="mt-4 mb-0 max-w-[520px] text-[36px] leading-[44px] font-medium tracking-[-0.04em] text-ink xl:text-[44px] xl:leading-[52px] [@media(max-height:820px)]:text-[36px] [@media(max-height:820px)]:leading-[44px]">
        Know who's in before the morning stand-up
      </h2>
      <p className="mt-4 mb-0 max-w-[440px] text-[16px] leading-[24px] text-ink-2 [@media(max-height:820px)]:hidden">
        Check-ins, punctuality, contracts and payroll in one place, so the first hour goes to people, not spreadsheets
      </p>

      <div className="flex min-h-0 flex-1 items-center justify-center py-8">
        <MorningCard />
      </div>

      <p className="m-0 border-t border-line pt-6 text-[13px] text-muted tabular-nums">
        {COMPANY.headcount} people · {DEPARTMENTS.length} teams · offices in Berlin and Lagos
      </p>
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
  const emailError = !submitted ? undefined : !email.trim() ? 'Enter your work email' : !EMAIL_RE.test(email.trim()) ? "That doesn't look like an email address" : undefined
  const passwordError = !submitted || view !== 'signin' ? undefined : !password ? 'Enter your password' : password.length < 8 ? 'Passwords are at least 8 characters' : undefined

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
    <div className="min-h-dvh bg-surface tracking-normal lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-4 lg:p-4">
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

        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">
            {view === 'signin' && (
              <>
                <Heading title="Sign in to Cohort" body="See who's in today and what needs your attention" />

                <button
                  type="button"
                  onClick={() => go('sso')}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-control border border-line-control bg-surface text-[15px] text-ink shadow-control transition-colors duration-150 hover:bg-page [&>svg]:text-muted"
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
                      <p id={pwId + '-caps'} className="m-0 mt-1.5 text-[13px] text-muted">Caps Lock is on</p>
                    )}
                  </div>

                  <label className="flex w-fit cursor-pointer items-center gap-2 text-[14px] text-ink-2">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 cursor-pointer accent-accent" />
                    Keep me signed in for 30 days
                  </label>

                  <SubmitButton busy={busy} busyLabel="Signing in…">Sign in</SubmitButton>
                </form>

                <div className="mt-6 flex items-center gap-3 rounded-inset border border-line bg-inset p-4">
                  <Avatar name={PROFILE.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[14px] font-medium">Exploring the demo?</p>
                    <p className="m-0 truncate text-[13px] text-muted">One click, no account needed</p>
                  </div>
                  <button
                    type="button"
                    onClick={signInDemo}
                    disabled={busy}
                    className="inline-flex h-9 flex-none items-center rounded-control-sm border border-line-control bg-surface px-4 text-[13.5px] font-medium text-ink shadow-control transition-colors duration-150 hover:bg-page disabled:cursor-progress"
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
                <Heading title="Sign in with SSO" body="Enter your work email and we'll send you to your company's sign-in page" />
                <form noValidate onSubmit={(e) => submitEmailOnly(e, () => void finishSignIn(email))} className="mt-8 flex flex-col gap-5">
                  <EmailField inputRef={emailRef} value={email} onChange={setEmail} error={emailError} autoFocus />
                  <SubmitButton busy={busy} busyLabel="Redirecting…">Continue</SubmitButton>
                </form>
                <BackLink onClick={() => go('signin')} />
              </>
            )}

            {view === 'reset' && (
              <>
                <Heading title="Reset your password" body="Enter the email you use for Cohort and we'll send you a link to choose a new password" />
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
