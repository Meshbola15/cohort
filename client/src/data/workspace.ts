// Cohort — mock data for the pages around the Employees screen.
// People ids refer to EMPLOYEES in data.ts. All companies and people are invented.
// checks: open tasks per project = PROJECTS[].count in data.ts (10, 10, 6, 8) · unread messages = INBOX_UNREAD (5)

export type ProjectId = 'harbor' | 'ledger' | 'fieldkit' | 'atlas'
export type TaskStatus = 'todo' | 'doing' | 'review' | 'done'
export type Priority = 'high' | 'normal' | 'low'

export interface Task {
  id: string
  title: string
  status: TaskStatus
  assignee: string // employee id
  due: string
  priority: Priority
}

export interface ProjectDetail {
  id: ProjectId
  name: string
  color: string // matches PROJECTS[].color
  summary: string
  client: string
  lead: string
  members: string[]
  started: string
  due: string
  tasks: Task[]
}

const t = (p: string) => {
  let n = 0
  return (title: string, status: TaskStatus, assignee: string, due: string, priority: Priority = 'normal'): Task => ({
    id: `${p}-${++n}`, title, status, assignee, due, priority,
  })
}

const h = t('h')
const l = t('l')
const f = t('f')
const a = t('a')

export const PROJECT_DETAILS: ProjectDetail[] = [
  {
    id: 'harbor', name: 'Harbor App', color: '#307FF2',
    summary: 'Mobile app for warehouse check-ins, shift swaps and time-off requests.',
    client: 'Internal · Operations', lead: 'ao', members: ['ao', 'cn', 'hk', 'ek', 'jw', 'bc'],
    started: 'Mon, 5 Oct', due: 'Fri, 29 Jan',
    tasks: [
      h('Offline mode for check-in screen', 'doing', 'ek', 'Fri, 11 Dec', 'high'),
      h('Shift swap request flow', 'doing', 'jw', 'Mon, 14 Dec'),
      h('Push notifications for late check-ins', 'todo', 'cn', 'Wed, 16 Dec', 'high'),
      h('Geofence radius settings', 'todo', 'hk', 'Fri, 18 Dec'),
      h('Time-off balance widget', 'todo', 'bc', 'Fri, 18 Dec', 'low'),
      h('Accessibility pass on onboarding', 'review', 'hk', 'Wed, 9 Dec'),
      h('Check-in API rate limits', 'review', 'cn', 'Thu, 10 Dec', 'high'),
      h('Crash on Android 13 camera permission', 'doing', 'ek', 'Wed, 9 Dec', 'high'),
      h('Empty states for team view', 'todo', 'jw', 'Tue, 22 Dec', 'low'),
      h('Release notes for 1.4', 'doing', 'ao', 'Fri, 11 Dec'),
      h('Badge scanner prototype', 'done', 'ek', 'Fri, 27 Nov'),
      h('Login with work email', 'done', 'cn', 'Wed, 25 Nov'),
      h('Design system tokens in app', 'done', 'jw', 'Fri, 20 Nov'),
      h('Beta group in Lagos office', 'done', 'ao', 'Mon, 30 Nov'),
    ],
  },
  {
    id: 'ledger', name: 'Ledger Revamp', color: '#F7D66F',
    summary: 'Rebuild of the payroll ledger with approval steps and audit history.',
    client: 'Internal · People & Finance', lead: 'ml', members: ['ml', 'yb', 'ls', 'fw', 'cn'],
    started: 'Mon, 2 Nov', due: 'Thu, 18 Feb',
    tasks: [
      l('Approval step for salary changes', 'doing', 'fw', 'Fri, 11 Dec', 'high'),
      l('Import November payroll history', 'doing', 'yb', 'Thu, 10 Dec'),
      l('Audit log export to CSV', 'todo', 'cn', 'Wed, 16 Dec'),
      l('Bonus rules for interns', 'todo', 'ls', 'Fri, 18 Dec', 'low'),
      l('Tax table update for 2027', 'todo', 'ml', 'Wed, 23 Dec', 'high'),
      l('Reconcile October variance', 'review', 'yb', 'Wed, 9 Dec', 'high'),
      l('Role permissions for payroll admins', 'todo', 'fw', 'Mon, 4 Jan'),
      l('Payslip PDF template', 'doing', 'ls', 'Mon, 14 Dec'),
      l('Currency rounding rules', 'review', 'cn', 'Thu, 10 Dec'),
      l('December close checklist', 'todo', 'ml', 'Fri, 18 Dec', 'high'),
      l('Ledger data model', 'done', 'fw', 'Fri, 20 Nov'),
      l('Vendor comparison', 'done', 'ml', 'Fri, 13 Nov'),
      l('Historic data cleanup', 'done', 'yb', 'Fri, 27 Nov'),
    ],
  },
  {
    id: 'fieldkit', name: 'Fieldkit', color: '#8BE1AB',
    summary: 'Checklists, incident reports and stock counts for the Operations team.',
    client: 'Internal · Operations', lead: 'lb', members: ['lb', 'ka', 'rd', 'so', 'mr'],
    started: 'Mon, 19 Oct', due: 'Fri, 15 Jan',
    tasks: [
      f('Incident report form v2', 'doing', 'rd', 'Thu, 10 Dec', 'high'),
      f('Stock count sync with warehouse system', 'doing', 'so', 'Mon, 14 Dec'),
      f('Daily checklist templates', 'todo', 'ka', 'Wed, 16 Dec'),
      f('Supervisor sign-off', 'review', 'lb', 'Wed, 9 Dec'),
      f('Photo attachments on reports', 'todo', 'rd', 'Fri, 18 Dec', 'low'),
      f('Pilot feedback summary', 'todo', 'mr', 'Fri, 11 Dec', 'high'),
      f('Pilot in Lagos warehouse', 'done', 'so', 'Fri, 27 Nov'),
      f('Requirements workshop', 'done', 'lb', 'Fri, 23 Oct'),
      f('Wireframes', 'done', 'mr', 'Fri, 6 Nov'),
    ],
  },
  {
    id: 'atlas', name: 'Atlas CMS', color: '#B9A4F4',
    summary: 'Content system for the careers site and the marketing pages.',
    client: 'Internal · Marketing', lead: 'cj', members: ['cj', 'nf', 'zm', 'sm', 'ae', 'im'],
    started: 'Mon, 16 Nov', due: 'Wed, 3 Mar',
    tasks: [
      a('Careers page content model', 'doing', 'zm', 'Fri, 11 Dec'),
      a('Job post template', 'doing', 'ae', 'Mon, 14 Dec'),
      a('Editor roles and publishing rights', 'todo', 'cj', 'Wed, 16 Dec', 'high'),
      a('Image cropping presets', 'todo', 'sm', 'Fri, 18 Dec', 'low'),
      a('SEO fields for landing pages', 'todo', 'nf', 'Mon, 21 Dec'),
      a('Interview: editors on current workflow', 'review', 'im', 'Wed, 9 Dec'),
      a('Migration plan for 140 pages', 'todo', 'cj', 'Wed, 6 Jan', 'high'),
      a('Preview links for drafts', 'doing', 'nf', 'Thu, 17 Dec'),
      a('Kick-off', 'done', 'cj', 'Mon, 16 Nov'),
      a('Audit of current site', 'done', 'zm', 'Fri, 27 Nov'),
    ],
  },
]

/* ---------------- Schedule: the signed-in user's week, Mon 7 – Fri 11 Dec ---------------- */

export type EventKind = 'meeting' | 'interview' | 'review' | 'social' | 'leave'

export interface CalendarEvent {
  id: string
  day: number // 0 = Mon 7 Dec … 4 = Fri 11 Dec
  start: string // 'HH:MM'
  end: string
  title: string
  kind: EventKind
  where: string
  people: string[] // employee ids
  allDay?: boolean
}

export const WEEK_DAYS = [
  { short: 'Mon', day: '7', full: 'Monday, 7 December' },
  { short: 'Tue', day: '8', full: 'Tuesday, 8 December', isToday: true },
  { short: 'Wed', day: '9', full: 'Wednesday, 9 December' },
  { short: 'Thu', day: '10', full: 'Thursday, 10 December' },
  { short: 'Fri', day: '11', full: 'Friday, 11 December' },
]
export const TODAY_INDEX = 1
export const NOW_MINUTES = 9 * 60 + 42 // 09:42

export const EVENT_KINDS: Record<EventKind, { label: string; color: string }> = {
  meeting: { label: 'Meeting', color: 'var(--color-cat-blue)' },
  interview: { label: 'Interview', color: 'var(--color-cat-lavender)' },
  review: { label: 'Review', color: 'var(--color-cat-yellow)' },
  social: { label: 'Team', color: 'var(--color-cat-green)' },
  leave: { label: 'Leave', color: 'var(--color-cat-slate)' },
}

export const EVENTS: CalendarEvent[] = [
  { id: 'e1', day: 0, start: '09:30', end: '10:00', title: 'Weekly people sync', kind: 'meeting', where: 'Room Elbe', people: ['ml', 'lb', 'ao'] },
  { id: 'e2', day: 0, start: '11:00', end: '12:00', title: 'Interview: Senior Backend Engineer', kind: 'interview', where: 'Video call', people: ['ao', 'cn'] },
  { id: 'e3', day: 0, start: '14:00', end: '15:00', title: 'Payroll changes review', kind: 'review', where: 'Room Spree', people: ['ml', 'yb'] },
  { id: 'e4', day: 0, start: '16:00', end: '16:30', title: '1:1 with Sofia Marin', kind: 'meeting', where: 'Room Havel', people: ['sm'] },
  { id: 'e5', day: 1, start: '09:00', end: '09:30', title: 'Leadership stand-up', kind: 'meeting', where: 'Video call', people: ['pn', 'ao', 'sm', 'cj'] },
  { id: 'e6', day: 1, start: '10:30', end: '11:00', title: '1:1 with Lukas Brandt: Operations punctuality', kind: 'meeting', where: 'Room Elbe', people: ['lb'] },
  { id: 'e7', day: 1, start: '12:00', end: '13:00', title: 'Lunch and learn: Fieldkit demo', kind: 'social', where: 'Kitchen, 3rd floor', people: ['lb', 'rd', 'mr'] },
  { id: 'e8', day: 1, start: '14:00', end: '15:00', title: 'Interview: Product Designer', kind: 'interview', where: 'Room Spree', people: ['sm', 'jw'] },
  { id: 'e9', day: 1, start: '15:30', end: '16:00', title: 'Onboarding check-in: Ada Eze', kind: 'meeting', where: 'Video call', people: ['ae', 'sm'] },
  { id: 'e10', day: 2, start: '09:30', end: '10:30', title: 'Quarterly headcount planning', kind: 'review', where: 'Room Elbe', people: ['pn', 'ml', 'lb'] },
  { id: 'e11', day: 2, start: '13:00', end: '14:00', title: 'Contract renewals: Hannah and Yusuf', kind: 'review', where: 'Room Havel', people: ['ao', 'ml'] },
  { id: 'e12', day: 2, start: '15:00', end: '15:30', title: '1:1 with Amara Okafor', kind: 'meeting', where: 'Room Havel', people: ['ao'] },
  { id: 'e13', day: 3, start: '10:00', end: '11:30', title: 'Benefits provider call', kind: 'meeting', where: 'Video call', people: ['ml'] },
  { id: 'e14', day: 3, start: '14:00', end: '14:45', title: 'Interview: QA Engineer', kind: 'interview', where: 'Video call', people: ['ao', 'fw'] },
  { id: 'e15', day: 3, start: '16:00', end: '17:00', title: 'Culture committee', kind: 'social', where: 'Kitchen, 3rd floor', people: ['cj', 'zm', 'im'] },
  { id: 'e16', day: 4, start: '09:00', end: '17:00', title: 'Tobi Akande on leave', kind: 'leave', where: 'Annual leave', people: ['ta'], allDay: true },
  { id: 'e17', day: 4, start: '11:00', end: '12:00', title: 'December payroll draft review', kind: 'review', where: 'Room Spree', people: ['ml', 'yb', 'ls'] },
  { id: 'e18', day: 4, start: '15:00', end: '15:30', title: 'Weekly wrap-up', kind: 'meeting', where: 'Video call', people: ['pn', 'lb'] },
]

/* ---------------- Contacts: people outside the company ---------------- */

export type ContactTag = 'Client' | 'Vendor' | 'Partner' | 'Candidate'

export interface Contact {
  id: string
  name: string
  company: string
  role: string
  tag: ContactTag
  email: string
  phone: string
  city: string
  owner: string // employee id
  lastContact: string
  note: string
}

export const CONTACTS: Contact[] = [
  { id: 'c1', name: 'Grace Mensah', company: 'Brightwater Benefits', role: 'Account Manager', tag: 'Vendor', email: 'grace.mensah@brightwater.example', phone: '+49 30 5550 1182', city: 'Berlin', owner: 'ml', lastContact: 'Mon, 7 Dec', note: 'Renewal of the health plan is due in January. Call booked for Thu, 10 Dec.' },
  { id: 'c2', name: 'Henrik Olsen', company: 'Kestrel Recruiting', role: 'Senior Recruiter', tag: 'Partner', email: 'henrik@kestrel.example', phone: '+49 30 5550 2290', city: 'Hamburg', owner: 'ao', lastContact: 'Fri, 4 Dec', note: 'Sourcing two backend roles and one QA role. Fee 18% of first-year salary.' },
  { id: 'c3', name: 'Adaeze Obi', company: 'Pellam Logistics', role: 'Head of Operations', tag: 'Client', email: 'a.obi@pellam.example', phone: '+234 1 555 0144', city: 'Lagos', owner: 'lb', lastContact: 'Thu, 3 Dec', note: 'Pilot customer for Harbor App. Wants offline check-in before the January roll-out.' },
  { id: 'c4', name: 'Marco Bianchi', company: 'Orbit Payroll Services', role: 'Implementation Lead', tag: 'Vendor', email: 'marco.bianchi@orbitpay.example', phone: '+39 02 5550 7781', city: 'Milan', owner: 'ml', lastContact: 'Tue, 1 Dec', note: 'Helping with the Ledger Revamp data import. Contract ends in March.' },
  { id: 'c5', name: 'Sarah Lindgren', company: 'Lumen Insurance', role: 'Broker', tag: 'Vendor', email: 's.lindgren@lumen.example', phone: '+46 8 5550 3310', city: 'Stockholm', owner: 'ml', lastContact: 'Wed, 25 Nov', note: 'Liability cover for the Lagos warehouse. Quote expected next week.' },
  { id: 'c6', name: 'Daniel Achterberg', company: 'Greyfield Legal', role: 'Employment Lawyer', tag: 'Partner', email: 'd.achterberg@greyfield.example', phone: '+49 30 5550 4471', city: 'Berlin', owner: 'pn', lastContact: 'Mon, 30 Nov', note: 'Reviewing the new remote work policy and intern contracts.' },
  { id: 'c7', name: 'Funmi Balogun', company: 'Independent', role: 'Product Designer candidate', tag: 'Candidate', email: 'funmi.balogun@mail.example', phone: '+234 1 555 0912', city: 'Lagos', owner: 'sm', lastContact: 'Mon, 7 Dec', note: 'Final interview Tue, 8 Dec at 14:00. Strong portfolio in logistics tools.' },
  { id: 'c8', name: 'Lars Petersen', company: 'Independent', role: 'QA Engineer candidate', tag: 'Candidate', email: 'lars.p@mail.example', phone: '+45 55 50 18 22', city: 'Copenhagen', owner: 'ao', lastContact: 'Fri, 4 Dec', note: 'Interview Thu, 10 Dec at 14:00. Prefers remote.' },
  { id: 'c9', name: 'Mei Tanaka', company: 'Tessera Studio', role: 'Creative Director', tag: 'Partner', email: 'mei@tessera.example', phone: '+49 30 5550 8890', city: 'Berlin', owner: 'cj', lastContact: 'Wed, 2 Dec', note: 'Photography for the careers site. Shoot planned for January.' },
  { id: 'c10', name: 'Kwame Asante', company: 'Pellam Logistics', role: 'IT Manager', tag: 'Client', email: 'k.asante@pellam.example', phone: '+234 1 555 0178', city: 'Lagos', owner: 'cn', lastContact: 'Thu, 26 Nov', note: 'Owns the device rollout for Harbor App. Needs MDM instructions.' },
  { id: 'c11', name: 'Viktor Hale', company: 'Cohort Board', role: 'Board Chair', tag: 'Partner', email: 'viktor.hale@board.example', phone: '+43 1 5550 2201', city: 'Vienna', owner: 'pn', lastContact: 'Mon, 23 Nov', note: 'Quarterly board pack due Fri, 18 Dec.' },
  { id: 'c12', name: 'Omar Haddad', company: 'Nimbus Workspace', role: 'Office Manager', tag: 'Vendor', email: 'omar@nimbus.example', phone: '+49 30 5550 6612', city: 'Berlin', owner: 'lb', lastContact: 'Fri, 20 Nov', note: 'Desk booking and the Berlin office lease. Renewal talks in February.' },
]

/* ---------------- Inbox ---------------- */

export type MessageLabel = 'People' | 'Payroll' | 'Projects' | 'Recruiting'

export interface Message {
  id: string
  from: string
  fromRole: string
  subject: string
  preview: string
  body: string[]
  time: string
  label: MessageLabel
  unread: boolean
  starred?: boolean
}

export const MESSAGES: Message[] = [
  {
    id: 'm1', from: 'Kemi Adebayo', fromRole: 'Logistics Coordinator · Operations', subject: 'Late this morning', time: '09:33', label: 'People', unread: true,
    preview: 'Sorry about this morning, the ferry from Lekki was delayed again…',
    body: ['Hi Lena,', 'Sorry about this morning, the ferry from Lekki was delayed again and I checked in at 09:31. This is the second time this month.', 'Would it be possible to move my start time to 09:30 on Tuesdays and Thursdays? I can stay until 18:00 on those days.', 'Thanks, Kemi'],
  },
  {
    id: 'm2', from: 'Marta Lindqvist', fromRole: 'Finance Lead · People & Finance', subject: '4 salary changes waiting for approval', time: '09:12', label: 'Payroll', unread: true, starred: true,
    preview: 'December payroll closes on Fri, 18 Dec. Four changes need your sign-off…',
    body: ['Hi Lena,', 'December payroll closes on Fri, 18 Dec. Four salary changes need your sign-off before Yusuf can run the draft:', '1. Rafael Duarte, promotion to Support Lead (already in effect since 1 Dec).\n2. Hannah Keller, contract rate change from January.\n3. Ben Carter, intern stipend increase.\n4. Lea Schmidt, hours change from 20 to 25 a week.', 'Everything is in the Review changes screen.', 'Marta'],
  },
  {
    id: 'm3', from: 'Henrik Olsen', fromRole: 'Kestrel Recruiting', subject: 'Two backend profiles for this week', time: '08:47', label: 'Recruiting', unread: true,
    preview: 'Two strong backend profiles, both available from February…',
    body: ['Hi Lena,', 'I have two strong backend profiles for you, both available from February. One is based in Lagos, the other is remote from Lisbon.', 'Can Amara do 45 minutes on Thursday or Friday?', 'Best, Henrik'],
  },
  {
    id: 'm4', from: 'Amara Okafor', fromRole: 'Engineering Manager · Engineering', subject: 'Harbor App 1.4 release date', time: '08:20', label: 'Projects', unread: true,
    preview: 'We are moving the 1.4 release to Fri, 11 Dec because of the Android crash…',
    body: ['Hi Lena,', 'We are moving the Harbor App 1.4 release to Fri, 11 Dec because of the Android 13 camera crash. Elif is on it and expects a fix tomorrow.', 'Nothing changes for the Lagos beta group.', 'Amara'],
  },
  {
    id: 'm5', from: 'Sofia Marin', fromRole: 'Head of Design · Design', subject: 'Product Designer interview at 14:00', time: 'Yesterday', label: 'Recruiting', unread: true,
    preview: 'Funmi is confirmed for 14:00 today. Jonas will join me…',
    body: ['Hi Lena,', 'Funmi Balogun is confirmed for 14:00 today in Room Spree. Jonas will join me for the portfolio review, and I would like you for the last 15 minutes.', 'Sofia'],
  },
  {
    id: 'm6', from: 'Lukas Brandt', fromRole: 'Operations Manager · Operations', subject: 'Re: Operations punctuality', time: 'Yesterday', label: 'People', unread: false,
    preview: 'Agreed, let us go through the numbers tomorrow at 10:30…',
    body: ['Hi Lena,', 'Agreed, let us go through the numbers tomorrow at 10:30. Most of the late check-ins are from the Lagos warehouse shift, and I think the ferry timetable is part of it.', 'Lukas'],
  },
  {
    id: 'm7', from: 'Grace Mensah', fromRole: 'Brightwater Benefits', subject: 'Health plan renewal 2027', time: 'Mon', label: 'People', unread: false,
    preview: 'Attached is the renewal quote for 2027. Premiums go up by 3.1%…',
    body: ['Dear Lena,', 'Attached is the renewal quote for 2027. Premiums go up by 3.1%, mostly because of the larger team in Lagos.', 'I have booked a call for Thu, 10 Dec at 10:00 to go through the options.', 'Kind regards, Grace'],
  },
  {
    id: 'm8', from: 'Yusuf Bello', fromRole: 'Data Analyst · People & Finance', subject: 'October variance explained', time: 'Mon', label: 'Payroll', unread: false,
    preview: 'The €2,140 difference in October comes from two late bonus payments…',
    body: ['Hi Lena,', 'The €2,140 difference in October comes from two late bonus payments that were booked in November. I have added a note in the ledger.', 'Yusuf'],
  },
  {
    id: 'm9', from: 'Clara Jensen', fromRole: 'Marketing Lead · Marketing', subject: 'Careers page copy for review', time: 'Fri', label: 'Projects', unread: false,
    preview: 'The new careers page copy is ready. Could you check the benefits section…',
    body: ['Hi Lena,', 'The new careers page copy is ready in Atlas. Could you check the benefits section before Wednesday? I want to make sure the leave policy is described correctly.', 'Clara'],
  },
]

/* ---------------- Help center ---------------- */

export const HELP_CATEGORIES = [
  { id: 'start', title: 'Getting started', body: 'Set up your workspace, invite people and import records.', articles: 12 },
  { id: 'time', title: 'Attendance and time', body: 'Check-ins, shifts, breaks, timesheets and punctuality targets.', articles: 18 },
  { id: 'payroll', title: 'Payroll', body: 'Pay runs, approvals, bonuses, taxes and payslips.', articles: 15 },
  { id: 'records', title: 'Employee records', body: 'Profiles, contracts, documents and employment types.', articles: 21 },
  { id: 'projects', title: 'Projects and tasks', body: 'Boards, assignees, due dates and sprint progress.', articles: 9 },
  { id: 'security', title: 'Account and security', body: 'Sign-in, roles, permissions and data exports.', articles: 11 },
]

export const HELP_FAQS = [
  { q: 'How is "on time" calculated?', a: 'A check-in counts as on time if it happens before the on-time cutoff, 09:05 by default. People on approved leave and people whose shift starts later are not counted as expected for that day. You can change the cutoff in Settings, under Workspace.' },
  { q: 'Who can approve salary changes?', a: 'People with the Payroll admin role. Each change needs one approval before the monthly pay run closes. Changes that arrive after the close move to the next month automatically.' },
  { q: 'How do I extend a contract?', a: 'Open the Employees page and find the person under "Contracts ending soon", then select Extend. Their manager gets a request, and the new end date applies once they confirm.' },
  { q: 'Can people check in from their phone?', a: 'Yes. Check-ins work from the mobile app inside the office geofence, or from any location for people marked as Remote.' },
  { q: 'How do I export the employee directory?', a: 'Select Export at the top of the Employees page. The export follows your current filters and includes every column shown in the table.' },
  { q: 'What happens when someone is flagged?', a: 'A flag appears after a late check-in or a missing check-in without leave. You can send a reminder from the person\'s detail panel. Flags reset at the start of each month.' },
]

/* ---------------- Settings defaults ---------------- */

export const PROFILE = {
  name: 'Lena Fischer',
  email: 'lena.fischer@cohort.example',
  role: 'People Lead',
  office: 'Berlin',
  timezone: 'Europe/Berlin',
}

export const WORKSPACE = {
  company: 'Cohort',
  workStarts: '09:00',
  onTimeCutoff: '09:05',
  target: 90,
  weekStarts: 'Monday',
  currency: 'EUR',
}

export const NOTIFICATION_SETTINGS = [
  { id: 'late', label: 'Late check-ins', body: 'When someone in your teams checks in after the cutoff.', email: true, push: true },
  { id: 'missing', label: 'Missing check-ins', body: 'When someone has not checked in an hour after their shift starts.', email: true, push: true },
  { id: 'payroll', label: 'Payroll approvals', body: 'When salary changes are waiting for you.', email: true, push: false },
  { id: 'contracts', label: 'Contracts ending', body: 'Thirty days before a contract or internship ends.', email: true, push: false },
  { id: 'messages', label: 'New messages', body: 'When you get a message in Inbox.', email: false, push: true },
  { id: 'digest', label: 'Weekly digest', body: 'A summary of attendance and headcount every Monday at 08:00.', email: true, push: false },
]
