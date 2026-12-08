import { useRef, useState } from 'react'
import { Mail, Phone, Plus, Star } from 'lucide-react'
import { CONTACTS, type ContactTag } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Avatar } from '../components/ui/Avatar'
import { Chip, type ChipVariant } from '../components/ui/Chip'
import { Segmented } from '../components/ui/Segmented'
import { SearchField } from '../components/ui/SearchField'
import { employeeById } from '../lib/format'
import { cx } from '../lib/cx'

type Tab = 'all' | 'starred' | ContactTag
const TAGS: ContactTag[] = ['Client', 'Vendor', 'Partner', 'Candidate']
const TAG_CHIP: Record<ContactTag, ChipVariant> = { Client: 'ok', Vendor: 'neutral', Partner: 'outline', Candidate: 'neutral' }

export function ContactsPage() {
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [selectedId, setSelectedId] = useState(CONTACTS[0].id)
  const [starred, setStarred] = useState<Set<string>>(() => new Set(['c3', 'c7']))
  const detailRef = useRef<HTMLDivElement>(null)

  const needle = q.trim().toLowerCase()
  const list = CONTACTS.filter((c) => {
    if (tab === 'starred' && !starred.has(c.id)) return false
    if (tab !== 'all' && tab !== 'starred' && c.tag !== tab) return false
    return !needle || `${c.name} ${c.company} ${c.role} ${c.city}`.toLowerCase().includes(needle)
  })
  const c = CONTACTS.find((x) => x.id === selectedId) ?? CONTACTS[0]
  const isStarred = starred.has(c.id)
  const toggleStar = (id: string) =>
    setStarred((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const select = (id: string) => {
    setSelectedId(id)
    // On stacked layouts the detail panel sits below the list: bring it into view.
    if (window.matchMedia('(max-width: 1279px)').matches) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <Topbar
        title="Contacts"
        subtitle={`${CONTACTS.length} people outside Cohort`}
        actions={<Button variant="primary" icon={<Plus size={18} strokeWidth={2} aria-hidden="true" />}>Add contact</Button>}
      />
      <PageBody>
        <div className="grid grid-cols-1 gap-5 md:gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Card labelledBy="h-contacts">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="h-contacts" className="m-0 text-[17px] font-semibold tracking-[-0.02em]">All contacts</h2>
              <SearchField value={q} onChange={setQ} label="Search contacts" placeholder="Search name, company or city" />
            </div>
            <div className="mt-5">
              <Segmented
                label="Contact type"
                value={tab}
                onChange={setTab}
                options={[
                  { id: 'all', label: 'All', count: CONTACTS.length },
                  { id: 'starred', label: 'Starred', count: starred.size },
                  ...TAGS.map((t) => ({ id: t, label: `${t}s`, count: CONTACTS.filter((x) => x.tag === t).length })),
                ]}
              />
            </div>

            <div className="mt-5 hidden h-11 grid-cols-[minmax(180px,1.6fr)_minmax(120px,1fr)_96px_minmax(80px,0.7fr)_96px] items-center gap-x-4 rounded-[10px] bg-inset px-4 text-[13px] text-muted 2xl:grid">
              <span>Name</span><span>Company</span><span>Type</span><span>City</span><span>Last contact</span>
            </div>
            <div className="mt-2 max-2xl:mt-4 max-2xl:overflow-hidden max-2xl:rounded-inset max-2xl:border max-2xl:border-line">
              {list.map((x) => {
                const on = x.id === c.id
                return (
                  <button
                    key={x.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => select(x.id)}
                    className={cx(
                      'grid w-full grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-x-3 border-0 border-b border-line-row px-4 py-3.5 text-left text-[14px] last:border-b-0',
                      '2xl:h-[68px] 2xl:grid-cols-[minmax(180px,1.6fr)_minmax(120px,1fr)_96px_minmax(80px,0.7fr)_96px] 2xl:gap-x-4 2xl:py-0',
                      on ? 'bg-selected shadow-[inset_3px_0_0_var(--color-accent)]' : 'bg-surface hover:bg-hover',
                    )}
                  >
                    <span className="contents 2xl:flex 2xl:min-w-0 2xl:items-center 2xl:gap-3">
                      <Avatar name={x.name} size={34} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 truncate">
                          <span className="truncate">{x.name}</span>
                          {starred.has(x.id) && <Star size={13} aria-label="Starred" className="flex-none fill-warn-dot text-warn-dot" />}
                        </span>
                        <span className="block truncate text-[12.5px] text-muted">
                          {x.role}
                          <span className="2xl:hidden"> · {x.company}</span>
                        </span>
                      </span>
                    </span>
                    <span className="hidden truncate 2xl:block">{x.company}</span>
                    <span><Chip variant={TAG_CHIP[x.tag]}>{x.tag}</Chip></span>
                    <span className="hidden truncate 2xl:block">{x.city}</span>
                    <span className="hidden text-[13px] whitespace-nowrap text-muted tabular-nums 2xl:block">{x.lastContact}</span>
                  </button>
                )
              })}
              {list.length === 0 && (
                <p className="m-0 py-10 text-center text-[14px] text-muted">
                  No contacts match.{' '}
                  <button type="button" className="border-0 bg-transparent p-0 text-accent-fg hover:underline" onClick={() => { setQ(''); setTab('all') }}>
                    Clear filters
                  </button>
                </p>
              )}
            </div>
          </Card>

          <div ref={detailRef} className="scroll-mt-6 xl:sticky xl:top-6 xl:self-start">
            <Card labelledBy="h-contact">
              <div aria-live="polite">
                <div className="flex items-start gap-3.5">
                  <Avatar name={c.name} size={44} />
                  <div className="min-w-0 flex-1">
                    <h2 id="h-contact" className="m-0 truncate text-[17px] font-semibold tracking-[-0.02em]">{c.name}</h2>
                    <p className="mt-0.5 mb-0 truncate text-[13.5px] text-muted">{c.role} · {c.company}</p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={isStarred}
                    aria-label={isStarred ? `Unstar ${c.name}` : `Star ${c.name}`}
                    onClick={() => toggleStar(c.id)}
                    className="inline-flex size-9 flex-none items-center justify-center rounded-control-sm border border-line-control bg-surface text-faint hover:bg-page"
                  >
                    <Star size={17} strokeWidth={1.8} aria-hidden="true" className={cx(isStarred && 'fill-warn-dot text-warn-dot')} />
                  </button>
                </div>
                <div className="mt-5 flex gap-2">
                  <LinkButton href={`mailto:${c.email}`} size="sm" className="flex-1 px-3" icon={<Mail size={16} strokeWidth={1.8} aria-hidden="true" />}>Email</LinkButton>
                  <LinkButton href={`tel:${c.phone.replace(/\s/g, '')}`} variant="default" size="sm" className="flex-1" icon={<Phone size={16} strokeWidth={1.8} aria-hidden="true" />}>Call</LinkButton>
                </div>
                <dl className="m-0 mt-6">
                  {[
                    ['Type', <Chip key="t" variant={TAG_CHIP[c.tag]}>{c.tag}</Chip>],
                    ['Email', <a key="e" href={`mailto:${c.email}`} className="truncate">{c.email}</a>],
                    ['Phone', c.phone],
                    ['City', c.city],
                    ['Owner at Cohort', employeeById(c.owner).name],
                    ['Last contact', c.lastContact],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex min-h-[44px] items-center justify-between gap-4 border-b border-line-row text-[13.5px] last:border-b-0">
                      <dt className="whitespace-nowrap text-muted">{k}</dt>
                      <dd className="m-0 min-w-0 truncate text-right tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 rounded-[12px] bg-inset px-[18px] py-3.5 text-[13.5px] leading-[20px] text-ink-2">{c.note}</div>
              </div>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  )
}
