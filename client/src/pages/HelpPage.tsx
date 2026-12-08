import { useState } from 'react'
import { BookOpen, ChevronDown, Clock, FolderKanban, LifeBuoy, Rocket, ShieldCheck, Wallet } from 'lucide-react'
import { HELP_CATEGORIES, HELP_FAQS } from '../data/workspace'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Card } from '../components/ui/Card'
import { CardHeader } from '../components/ui/CardHeader'
import { Button } from '../components/ui/Button'
import { SearchField } from '../components/ui/SearchField'
import { cx } from '../lib/cx'

const ICONS = { start: Rocket, time: Clock, payroll: Wallet, records: BookOpen, projects: FolderKanban, security: ShieldCheck } as const

export function HelpPage() {
  const [q, setQ] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [asked, setAsked] = useState(false)
  const needle = q.trim().toLowerCase()
  const cats = HELP_CATEGORIES.filter((c) => !needle || `${c.title} ${c.body}`.toLowerCase().includes(needle))
  const faqs = HELP_FAQS.map((f, i) => ({ ...f, i })).filter((f) => !needle || `${f.q} ${f.a}`.toLowerCase().includes(needle))

  return (
    <>
      <Topbar title="Help center" subtitle="Guides and answers for Cohort" />
      <PageBody>
        <section aria-labelledby="h-help" className="rounded-card border border-line bg-surface px-5 py-8 text-center sm:px-8 md:py-12">
          <h2 id="h-help" className="m-0 text-[24px] leading-[30px] font-semibold tracking-[-0.03em] md:text-[28px] md:leading-[34px]">How can we help?</h2>
          <p className="mx-auto mt-2 mb-6 max-w-[460px] text-[14px] text-muted">Search the guides, or browse by topic below.</p>
          <div className="mx-auto flex max-w-[520px] justify-center [&>label]:w-full">
            <SearchField value={q} onChange={setQ} label="Search help" placeholder="Search for check-ins, payroll, contracts…" />
          </div>
          {needle && (
            <p className="mt-4 mb-0 text-[13px] text-muted" aria-live="polite">
              {cats.length + faqs.length} results for "{q.trim()}"
            </p>
          )}
        </section>

        {cats.length > 0 && (
          <section aria-label="Topics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
            {cats.map((c) => {
              const Icon = ICONS[c.id as keyof typeof ICONS]
              return (
                <a key={c.id} href="#" className="group flex gap-4 rounded-card border border-line bg-surface p-5 text-ink transition-colors duration-150 hover:border-accent-ring hover:text-ink md:p-6">
                  <span className="flex size-11 flex-none items-center justify-center rounded-control bg-accent-tint text-accent-fg">
                    <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold tracking-[-0.01em]">{c.title}</span>
                    <span className="mt-1 block text-[13.5px] leading-[20px] text-muted">{c.body}</span>
                    <span className="mt-2.5 block text-[13px] text-accent-fg">{c.articles} articles</span>
                  </span>
                </a>
              )
            })}
          </section>
        )}

        <div className="grid grid-cols-1 gap-5 md:gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Card labelledBy="h-faq">
            <CardHeader id="h-faq" title="Frequently asked questions" subtitle="Quick answers about attendance, payroll and records." />
            <div className="mt-6 overflow-hidden rounded-inset border border-line">
              {faqs.length === 0 && <p className="m-0 p-8 text-center text-[13.5px] text-muted">No questions match your search.</p>}
              {faqs.map((f) => {
                const open = openFaq === f.i
                return (
                  <div key={f.i} className="border-b border-line-row last:border-b-0">
                    <h3 className="m-0">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`faq-${f.i}`}
                        onClick={() => setOpenFaq(open ? null : f.i)}
                        className="flex w-full items-center gap-4 border-0 bg-surface px-5 py-4 text-left text-[14.5px] font-medium hover:bg-hover"
                      >
                        <span className="flex-1">{f.q}</span>
                        <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" className={cx('flex-none text-faint transition-transform duration-150', open && 'rotate-180')} />
                      </button>
                    </h3>
                    <div id={`faq-${f.i}`} hidden={!open} className="px-5 pb-5 text-[14px] leading-[22px] text-ink-2">
                      {f.a}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card labelledBy="h-support" className="xl:self-start">
            <span className="flex size-11 items-center justify-center rounded-full bg-accent text-white">
              <LifeBuoy size={20} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h2 id="h-support" className="mt-4 mb-0 text-[17px] font-semibold tracking-[-0.02em]">Still stuck?</h2>
            <p className="mt-1.5 mb-0 text-[13.5px] leading-[20px] text-muted">Our support team replies within 2 working hours, Monday to Friday, 08:00 to 18:00 CET.</p>
            <div className="mt-5 flex flex-col gap-2">
              <Button variant="primary" disabled={asked} onClick={() => setAsked(true)} className="disabled:bg-ok-bg disabled:text-ok-fg">
                {asked ? 'Request sent, we will email you' : 'Message support'}
              </Button>
              <Button>Book a call</Button>
            </div>
          </Card>
        </div>
      </PageBody>
    </>
  )
}
