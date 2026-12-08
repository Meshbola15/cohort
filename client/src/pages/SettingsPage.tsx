import { useState, type FormEvent, type ReactNode } from 'react'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemeMode } from '../app/ThemeContext'
import { NOTIFICATION_SETTINGS, PROFILE, WORKSPACE } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Card } from '../components/ui/Card'
import { CardHeader } from '../components/ui/CardHeader'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { Field, Select, TextInput } from '../components/ui/Field'
import { Switch } from '../components/ui/Switch'
import { cx } from '../lib/cx'

type Section = 'profile' | 'appearance' | 'workspace' | 'notifications'
const SECTIONS: { id: Section; label: string; body: string }[] = [
  { id: 'profile', label: 'Profile', body: 'Your name, email and time zone' },
  { id: 'appearance', label: 'Appearance', body: 'Light, dark or match your system' },
  { id: 'workspace', label: 'Workspace', body: 'Work hours and punctuality target' },
  { id: 'notifications', label: 'Notifications', body: 'What you hear about, and where' },
]

/** A settings form with a Save button that is only enabled when something changed. */
function useForm<T extends object>(initial: T) {
  const [saved, setSaved] = useState(initial)
  const [value, setValue] = useState(initial)
  const [justSaved, setJustSaved] = useState(false)
  const dirty = JSON.stringify(saved) !== JSON.stringify(value)
  return {
    value,
    dirty,
    justSaved,
    set: <K extends keyof T>(k: K, v: T[K]) => {
      setValue((s) => ({ ...s, [k]: v }))
      setJustSaved(false)
    },
    save: (e?: FormEvent) => {
      e?.preventDefault()
      setSaved(value)
      setJustSaved(true)
    },
    reset: () => setValue(saved),
  }
}

function FormFooter({ dirty, justSaved, onReset }: { dirty: boolean; justSaved: boolean; onReset: () => void }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
      <span className="mr-auto inline-flex items-center gap-1.5 text-[13px] text-ok-fg" aria-live="polite">
        {justSaved && !dirty && (
          <>
            <Check size={15} strokeWidth={2} aria-hidden="true" /> Changes saved
          </>
        )}
      </span>
      <Button disabled={!dirty} onClick={onReset} className="disabled:border-line-control disabled:bg-disabled-bg disabled:text-disabled-fg">
        Cancel
      </Button>
      <Button type="submit" variant="primary" disabled={!dirty} className="disabled:opacity-50">
        Save changes
      </Button>
    </div>
  )
}

function Panel({ id, title, subtitle, children }: { id: string; title: string; subtitle: string; children: ReactNode }) {
  return (
    <Card labelledBy={id}>
      <CardHeader id={id} title={title} subtitle={subtitle} />
      {children}
    </Card>
  )
}

function ProfileForm() {
  const f = useForm(PROFILE)
  return (
    <Panel id="h-profile" title="Profile" subtitle="How you appear to people across Avenor.">
      <form onSubmit={f.save}>
        <div className="mt-6 flex items-center gap-4">
          <Avatar name={f.value.name || PROFILE.name} imageName={PROFILE.name} size={44} />
          <Button size="sm">Upload photo</Button>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field label="Full name">{(id) => <TextInput id={id} value={f.value.name} onChange={(e) => f.set('name', e.target.value)} required />}</Field>
          <Field label="Work email">{(id) => <TextInput id={id} type="email" value={f.value.email} onChange={(e) => f.set('email', e.target.value)} required />}</Field>
          <Field label="Job title">{(id) => <TextInput id={id} value={f.value.role} onChange={(e) => f.set('role', e.target.value)} />}</Field>
          <Field label="Office">
            {(id) => (
              <Select id={id} value={f.value.office} onChange={(e) => f.set('office', e.target.value)}>
                <option>Berlin</option>
                <option>Lagos</option>
                <option>Remote</option>
              </Select>
            )}
          </Field>
          <Field label="Time zone" hint="Used for check-in times and your schedule." className="md:col-span-2">
            {(id) => (
              <Select id={id} value={f.value.timezone} onChange={(e) => f.set('timezone', e.target.value)}>
                <option value="Europe/Berlin">Berlin (CET, UTC+1)</option>
                <option value="Africa/Lagos">Lagos (WAT, UTC+1)</option>
                <option value="Europe/London">London (GMT, UTC+0)</option>
                <option value="Europe/Lisbon">Lisbon (WET, UTC+0)</option>
              </Select>
            )}
          </Field>
        </div>
        <FormFooter dirty={f.dirty} justSaved={f.justSaved} onReset={f.reset} />
      </form>
    </Panel>
  )
}

function WorkspaceForm() {
  const f = useForm(WORKSPACE)
  return (
    <Panel id="h-workspace" title="Workspace" subtitle="Applies to everyone at Avenor. Changes take effect tomorrow.">
      <form onSubmit={f.save}>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field label="Company name" className="md:col-span-2">{(id) => <TextInput id={id} value={f.value.company} onChange={(e) => f.set('company', e.target.value)} required />}</Field>
          <Field label="Work starts at">{(id) => <TextInput id={id} type="time" value={f.value.workStarts} onChange={(e) => f.set('workStarts', e.target.value)} />}</Field>
          <Field label="On-time cutoff" hint="Check-ins after this time count as late.">
            {(id) => <TextInput id={id} type="time" value={f.value.onTimeCutoff} onChange={(e) => f.set('onTimeCutoff', e.target.value)} />}
          </Field>
          <Field label="Punctuality target (%)" hint="Days under this target show a number in the punctuality grid.">
            {(id) => <TextInput id={id} type="number" min={50} max={100} value={f.value.target} onChange={(e) => f.set('target', Number(e.target.value))} />}
          </Field>
          <Field label="Week starts on">
            {(id) => (
              <Select id={id} value={f.value.weekStarts} onChange={(e) => f.set('weekStarts', e.target.value)}>
                <option>Monday</option>
                <option>Sunday</option>
              </Select>
            )}
          </Field>
          <Field label="Payroll currency">
            {(id) => (
              <Select id={id} value={f.value.currency} onChange={(e) => f.set('currency', e.target.value)}>
                <option value="EUR">Euro (€)</option>
                <option value="NGN">Naira (₦)</option>
                <option value="GBP">Pound (£)</option>
              </Select>
            )}
          </Field>
        </div>
        <FormFooter dirty={f.dirty} justSaved={f.justSaved} onReset={f.reset} />
      </form>
    </Panel>
  )
}

function NotificationsForm() {
  const initial = Object.fromEntries(NOTIFICATION_SETTINGS.map((n) => [n.id, { email: n.email, push: n.push }]))
  const f = useForm(initial)
  return (
    <Panel id="h-notif" title="Notifications" subtitle="Choose what you hear about, by email or on your phone.">
      <form onSubmit={f.save}>
        <div className="mt-6 overflow-hidden rounded-inset border border-line">
          <div className="grid grid-cols-[minmax(0,1fr)_56px_56px] items-center gap-4 border-b border-line bg-inset px-4 py-3 text-[13px] text-muted sm:px-5">
            <span>Event</span>
            <span className="text-center">Email</span>
            <span className="text-center">Push</span>
          </div>
          {NOTIFICATION_SETTINGS.map((n) => (
            <div key={n.id} className="grid grid-cols-[minmax(0,1fr)_56px_56px] items-center gap-4 border-b border-line-row px-4 py-4 last:border-b-0 sm:px-5">
              <span className="min-w-0">
                <span className="block text-[14px]">{n.label}</span>
                <span className="mt-0.5 block text-[12.5px] leading-[18px] text-muted">{n.body}</span>
              </span>
              <span className="flex justify-center">
                <Switch label={`${n.label} by email`} checked={f.value[n.id].email} onChange={(v) => f.set(n.id, { ...f.value[n.id], email: v })} />
              </span>
              <span className="flex justify-center">
                <Switch label={`${n.label} as push notification`} checked={f.value[n.id].push} onChange={(v) => f.set(n.id, { ...f.value[n.id], push: v })} />
              </span>
            </div>
          ))}
        </div>
        <FormFooter dirty={f.dirty} justSaved={f.justSaved} onReset={f.reset} />
      </form>
    </Panel>
  )
}

const THEMES: { id: ThemeMode; label: string; body: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', body: 'Bright surfaces, best in daylight.', icon: Sun },
  { id: 'dark', label: 'Dark', body: 'Dim surfaces, easier on the eyes at night.', icon: Moon },
  { id: 'system', label: 'System', body: 'Follows your device setting.', icon: Monitor },
]

function AppearanceForm() {
  const { mode, resolved, setMode } = useTheme()
  return (
    <Panel id="h-appearance" title="Appearance" subtitle="Applies right away on this device.">
      <div role="radiogroup" aria-labelledby="h-appearance" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {THEMES.map((t) => {
          const on = mode === t.id
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setMode(t.id)}
              className={cx(
                'flex flex-col items-start gap-3 rounded-inset border bg-surface p-4 text-left transition-colors duration-150',
                on ? 'border-accent shadow-[0_0_0_3px_var(--color-accent-focus)]' : 'border-line-control hover:bg-hover',
              )}
            >
              <span className={cx('flex size-10 items-center justify-center rounded-control', on ? 'bg-accent text-white' : 'bg-tile text-ink-2')}>
                <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[14px] font-medium">{t.label}</span>
                <span className="mt-0.5 block text-[12.5px] leading-[18px] text-muted">{t.body}</span>
              </span>
            </button>
          )
        })}
      </div>
      {mode === 'system' && <p className="mt-4 mb-0 text-[13px] text-muted">Your device is using {resolved} mode right now.</p>}
    </Panel>
  )
}

export function SettingsPage() {
  const [section, setSection] = useState<Section>('profile')
  return (
    <>
      <Topbar title="Settings" subtitle="Your account and the Avenor workspace" />
      <PageBody>
        <div className="grid grid-cols-1 gap-5 md:gap-7 lg:grid-cols-[240px_minmax(0,1fr)] 2xl:grid-cols-[260px_minmax(0,960px)]">
          <nav aria-label="Settings sections" className="lg:sticky lg:top-6 lg:self-start">
            <ul role="tablist" aria-orientation="vertical" className="m-0 flex list-none gap-1 overflow-x-auto p-0 lg:flex-col">
              {SECTIONS.map((s) => {
                const on = s.id === section
                return (
                  <li key={s.id} className="flex-none">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setSection(s.id)}
                      className={cx(
                        'w-full rounded-control border-0 px-3.5 py-2.5 text-left transition-colors duration-150',
                        on ? 'bg-surface shadow-seg' : 'bg-transparent hover:bg-tile',
                      )}
                    >
                      <span className={cx('block text-[14px] whitespace-nowrap', on ? 'font-medium text-ink' : 'text-ink-2')}>{s.label}</span>
                      <span className="mt-0.5 hidden text-[12.5px] text-muted lg:block">{s.body}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div role="tabpanel" aria-label={SECTIONS.find((s) => s.id === section)?.label}>
            {section === 'profile' && <ProfileForm />}
            {section === 'appearance' && <AppearanceForm />}
            {section === 'workspace' && <WorkspaceForm />}
            {section === 'notifications' && <NotificationsForm />}
          </div>
        </div>
      </PageBody>
    </>
  )
}
