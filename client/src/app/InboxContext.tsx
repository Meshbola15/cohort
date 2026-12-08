import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { MESSAGES, type Message } from '../data/workspace'

interface InboxValue {
  messages: Message[]
  unread: number
  markRead: (id: string, read?: boolean) => void
  toggleStar: (id: string) => void
  archive: (id: string) => void
  markAllRead: () => void
}

const InboxContext = createContext<InboxValue | null>(null)

/** Inbox state lives above the router so the sidebar badge and top-bar dot stay in sync with the Inbox page. */
export function InboxProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState(MESSAGES)
  const update = useCallback((id: string, fn: (m: Message) => Message) => setMessages((ms) => ms.map((m) => (m.id === id ? fn(m) : m))), [])
  const markRead = useCallback((id: string, read = true) => update(id, (m) => (m.unread === !read ? m : { ...m, unread: !read })), [update])
  const toggleStar = useCallback((id: string) => update(id, (m) => ({ ...m, starred: !m.starred })), [update])
  const markAllRead = useCallback(() => setMessages((ms) => (ms.some((m) => m.unread) ? ms.map((m) => ({ ...m, unread: false })) : ms)), [])
  const archive = useCallback((id: string) => setMessages((ms) => ms.filter((m) => m.id !== id)), [])
  const value = useMemo<InboxValue>(
    () => ({ messages, unread: messages.filter((m) => m.unread).length, markRead, toggleStar, archive, markAllRead }),
    [messages, markRead, toggleStar, archive, markAllRead],
  )
  return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInbox() {
  const v = useContext(InboxContext)
  if (!v) throw new Error('useInbox must be used inside InboxProvider')
  return v
}
