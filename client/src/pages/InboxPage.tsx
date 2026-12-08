import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Archive, ChevronLeft, MailOpen, PenLine, Send, Star } from 'lucide-react'
import type { MessageLabel } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { Chip, Dot, type ChipVariant } from '../components/ui/Chip'
import { Segmented } from '../components/ui/Segmented'
import { SearchField } from '../components/ui/SearchField'
import { useInbox } from '../app/InboxContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { cx } from '../lib/cx'

type Filter = 'all' | 'unread' | 'starred'
const LABEL_CHIP: Record<MessageLabel, ChipVariant> = { People: 'neutral', Payroll: 'outline', Projects: 'neutral', Recruiting: 'outline' }

export function InboxPage() {
  const { messages, unread, markRead, toggleStar, archive } = useInbox()
  const [params, setParams] = useSearchParams()
  const fromLink = params.get('m')
  const [selectedId, setSelectedId] = useState<string | null>(fromLink ?? messages[0]?.id ?? null)
  // On phones only one pane shows at a time; a link with ?m= opens the message directly.
  const [readerOpen, setReaderOpen] = useState(Boolean(fromLink))
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const [reply, setReply] = useState('')
  const [sent, setSent] = useState<Set<string>>(() => new Set())

  const desktop = useMediaQuery('(min-width: 1024px)')
  const visible = desktop || readerOpen
  // Mark as read only once the message is actually on screen.
  useEffect(() => {
    if (selectedId && visible) markRead(selectedId)
  }, [selectedId, visible, markRead])

  const needle = q.trim().toLowerCase()
  const list = messages.filter((m) => {
    if (filter === 'unread' && !m.unread) return false
    if (filter === 'starred' && !m.starred) return false
    return !needle || `${m.from} ${m.subject} ${m.preview}`.toLowerCase().includes(needle)
  })
  const msg = messages.find((m) => m.id === selectedId) ?? null

  const open = (id: string) => {
    setSelectedId(id)
    setReaderOpen(true)
    setReply('')
    if (params.has('m')) setParams({}, { replace: true })
  }
  const doArchive = (id: string) => {
    const i = list.findIndex((m) => m.id === id)
    const next = list[i + 1] ?? list[i - 1]
    archive(id)
    setSelectedId(next?.id ?? null)
    if (!next) setReaderOpen(false)
  }
  const sendReply = () => {
    if (!msg || !reply.trim()) return
    setSent((s) => new Set(s).add(msg.id))
    setReply('')
  }

  return (
    <>
      <Topbar
        title="Inbox"
        subtitle={unread ? `${unread} unread of ${messages.length}` : `${messages.length} messages · all read`}
        actions={<Button variant="primary" icon={<PenLine size={17} strokeWidth={1.8} aria-hidden="true" />}>Compose</Button>}
      />
      <PageBody>
        <div className="grid min-h-[560px] grid-cols-1 overflow-hidden rounded-card border border-line bg-surface lg:h-[calc(100dvh-180px)] lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)]">
          {/* Message list */}
          <section aria-label="Messages" className={cx('flex min-h-0 flex-col border-line lg:border-r', readerOpen && 'max-lg:hidden')}>
            <div className="flex flex-col gap-3 border-b border-line p-4 sm:p-5">
              <SearchField value={q} onChange={setQ} label="Search messages" placeholder="Search messages" />
              <Segmented
                label="Show"
                value={filter}
                onChange={setFilter}
                options={[
                  { id: 'all', label: 'All', count: messages.length },
                  { id: 'unread', label: 'Unread', count: unread },
                  { id: 'starred', label: 'Starred', count: messages.filter((m) => m.starred).length },
                ]}
              />
            </div>
            <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
              {list.length === 0 && <li className="p-8 text-center text-[13.5px] text-muted">No messages here.</li>}
              {list.map((m) => {
                const on = m.id === selectedId
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-current={on ? 'true' : undefined}
                      onClick={() => open(m.id)}
                      className={cx(
                        'grid w-full grid-cols-[34px_minmax(0,1fr)] gap-x-3 border-0 border-b border-line-row px-4 py-3.5 text-left sm:px-5',
                        on ? 'bg-surface lg:bg-selected lg:shadow-[inset_3px_0_0_var(--color-accent)]' : 'bg-surface hover:bg-hover',
                      )}
                    >
                      <Avatar name={m.from} size={34} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          {m.unread && <Dot color="var(--color-accent-mark)" />}
                          <span className={cx('min-w-0 flex-1 truncate text-[14px]', m.unread && 'font-semibold')}>{m.from}</span>
                          {m.starred && <Star size={13} aria-label="Starred" className="flex-none fill-warn-dot text-warn-dot" />}
                          <span className="flex-none text-[12.5px] text-muted tabular-nums">{m.time}</span>
                        </span>
                        <span className={cx('mt-0.5 block truncate text-[13.5px]', m.unread ? 'font-medium text-ink' : 'text-ink-2')}>{m.subject}</span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-muted">{m.preview}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Reading pane */}
          <section aria-label="Message" className={cx('flex min-h-0 min-w-0 flex-col', !readerOpen && 'max-lg:hidden')}>
            {msg ? (
              <>
                <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 sm:px-6">
                  <Button size="sm" className="lg:hidden" onClick={() => setReaderOpen(false)} icon={<ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />}>
                    Back
                  </Button>
                  <span className="flex-1" />
                  <Button size="sm" aria-pressed={!!msg.starred} onClick={() => toggleStar(msg.id)} icon={<Star size={16} strokeWidth={1.8} aria-hidden="true" className={cx(msg.starred && 'fill-warn-dot text-warn-dot!')} />}>
                    {msg.starred ? 'Starred' : 'Star'}
                  </Button>
                  <Button size="sm" onClick={() => { markRead(msg.id, false); setReaderOpen(false) }} icon={<MailOpen size={16} strokeWidth={1.8} aria-hidden="true" />}>
                    <span className="max-sm:hidden">Mark unread</span>
                    <span className="sm:hidden">Unread</span>
                  </Button>
                  <Button size="sm" onClick={() => doArchive(msg.id)} icon={<Archive size={16} strokeWidth={1.8} aria-hidden="true" />}>
                    Archive
                  </Button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
                  <div className="mx-auto max-w-[720px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip variant={LABEL_CHIP[msg.label]}>{msg.label}</Chip>
                    </div>
                    <h2 className="mt-3 mb-0 text-[20px] leading-[27px] font-semibold tracking-[-0.02em] sm:text-[22px]">{msg.subject}</h2>
                    <div className="mt-5 flex items-center gap-3">
                      <Avatar name={msg.from} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14.5px] font-medium">{msg.from}</div>
                        <div className="truncate text-[13px] text-muted">{msg.fromRole}</div>
                      </div>
                      <span className="text-[13px] whitespace-nowrap text-muted tabular-nums">{msg.time}</span>
                    </div>
                    <div className="mt-6 flex flex-col gap-3.5 text-[14.5px] leading-[23px] text-ink-2">
                      {msg.body.map((para, i) => (
                        <p key={i} className="m-0 whitespace-pre-line">{para}</p>
                      ))}
                    </div>

                    <div className="mt-8 rounded-inset border border-line focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--color-accent-focus)]">
                      <label htmlFor="reply" className="sr-only">Reply to {msg.from}</label>
                      <textarea
                        id="reply"
                        rows={4}
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder={`Reply to ${msg.from.split(' ')[0]}…`}
                        className="block w-full resize-y rounded-t-inset border-0 bg-transparent px-4 py-3.5 text-[14px] leading-[21px] outline-none placeholder:text-placeholder focus-visible:outline-none"
                      />
                      <div className="flex items-center justify-between gap-3 border-t border-line-row px-3 py-2.5">
                        <span className="text-[12.5px] text-ok-fg" aria-live="polite">{sent.has(msg.id) ? 'Reply sent' : ''}</span>
                        <Button variant="primary" size="sm" disabled={!reply.trim()} onClick={sendReply} className="disabled:opacity-50" icon={<Send size={15} strokeWidth={1.8} aria-hidden="true" />}>
                          Send
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="m-auto p-10 text-center text-[14px] text-muted">Select a message to read it.</p>
            )}
          </section>
        </div>
      </PageBody>
    </>
  )
}
