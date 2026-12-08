// Avenor — mock data for the employees dashboard.
// Every figure on the page comes from here or is computed from it. The numbers are
// internally consistent (see the "checks" notes); keep them that way if you edit them.

export type DeptId = 'eng' | 'des' | 'pro' | 'mkt' | 'ops' | 'pf';
export type EmploymentType = 'ft' | 'ct' | 'pt' | 'in';
/** late = checked in after 09:05 · out = no check-in yet · later = shift starts later today · leave = approved leave · on = checked in on time */
export type TodayStatus = 'late' | 'out' | 'later' | 'leave' | 'on';

export const TODAY = {
  dateLabel: 'Tuesday, 8 December 2026',
  shortDate: 'Tue, 8 Dec',
  asOf: '09:42',
  workStarts: '09:00',
  onTimeCutoff: '09:05',
  punctualityTarget: 90, // percent
};

export const COMPANY = {
  headcount: 218,
  netChangeSinceLastMonth: 6, // "+6 since 1 November"
};

export interface Department {
  id: DeptId;
  name: string;
  headcount: number;
  color: string; // matches theme.css --color-cat-*
  /** Number of stripes in the 50-stripe headcount bar (≈ share × 50, sums to 50). */
  stripes: number;
  /** On-time check-in rate (%) for the last 10 working days, oldest first. Last value = today so far. */
  punctuality: number[];
  today: { expected: number; onTime: number; late: number; notIn: number; onLeave: number };
}

// checks: headcounts sum to 218 · stripes sum to 50 · today.* sums: expected 207, onTime 191, late 7, notIn 9, onLeave 11
// today's punctuality value = round(onTime / expected × 100)
export const DEPARTMENTS: Department[] = [
  { id: 'eng', name: 'Engineering', headcount: 65, color: '#307FF2', stripes: 15, punctuality: [96, 95, 97, 94, 86, 95, 96, 97, 95, 97], today: { expected: 61, onTime: 59, late: 1, notIn: 1, onLeave: 4 } },
  { id: 'des', name: 'Design', headcount: 33, color: '#7DD3EC', stripes: 8, punctuality: [97, 96, 95, 98, 96, 95, 84, 82, 94, 97], today: { expected: 31, onTime: 30, late: 1, notIn: 0, onLeave: 2 } },
  { id: 'pro', name: 'Product', headcount: 30, color: '#8BE1AB', stripes: 7, punctuality: [98, 97, 96, 99, 97, 96, 98, 95, 97, 97], today: { expected: 29, onTime: 28, late: 0, notIn: 1, onLeave: 1 } },
  { id: 'mkt', name: 'Marketing', headcount: 35, color: '#F7D66F', stripes: 8, punctuality: [88, 94, 95, 96, 93, 95, 94, 96, 92, 94], today: { expected: 33, onTime: 31, late: 1, notIn: 1, onLeave: 2 } },
  { id: 'ops', name: 'Operations', headcount: 33, color: '#B9A4F4', stripes: 7, punctuality: [93, 92, 91, 95, 90, 94, 93, 92, 89, 78], today: { expected: 32, onTime: 25, late: 3, notIn: 4, onLeave: 1 } },
  { id: 'pf', name: 'People & Finance', headcount: 22, color: '#A3B1C6', stripes: 5, punctuality: [96, 97, 95, 94, 96, 98, 95, 93, 96, 86], today: { expected: 21, onTime: 18, late: 1, notIn: 2, onLeave: 1 } },
];

/** Column headers for the punctuality grid. The last one is today. */
export const PUNCTUALITY_DAYS = [
  { weekday: 'Wed', day: '25', full: 'Wed 25 Nov' },
  { weekday: 'Thu', day: '26', full: 'Thu 26 Nov' },
  { weekday: 'Fri', day: '27', full: 'Fri 27 Nov' },
  { weekday: 'Mon', day: '30', full: 'Mon 30 Nov' },
  { weekday: 'Tue', day: '1', full: 'Tue 1 Dec' },
  { weekday: 'Wed', day: '2', full: 'Wed 2 Dec' },
  { weekday: 'Thu', day: '3', full: 'Thu 3 Dec' },
  { weekday: 'Fri', day: '4', full: 'Fri 4 Dec' },
  { weekday: 'Mon', day: '7', full: 'Mon 7 Dec' },
  { weekday: 'Today', day: '8', full: 'Today so far', isToday: true },
];

export const EMPLOYMENT_TYPES: { id: EmploymentType; label: string; tabLabel: string; count: number; color: string }[] = [
  { id: 'ft', label: 'Full-time', tabLabel: 'Full-time', count: 128, color: '#307FF2' },
  { id: 'ct', label: 'Contract', tabLabel: 'Contract', count: 40, color: '#8BE1AB' },
  { id: 'pt', label: 'Part-time', tabLabel: 'Part-time', count: 32, color: '#F7D66F' },
  { id: 'in', label: 'Intern', tabLabel: 'Interns', count: 18, color: '#B9A4F4' },
];
// checks: 128 + 40 + 32 + 18 = 218 · shares 59 / 18 / 15 / 8 %

export interface Employee {
  id: string;
  name: string;
  role: string;
  dept: DeptId;
  type: EmploymentType;
  today: TodayStatus;
  /** Check-in time ('on' / 'late') or shift start ('later'). */
  at?: string;
  /** Minutes late, for 'late'. */
  lateBy?: number;
  /** Hours worked last week, in minutes. */
  lastWeekMin: number;
  tasksDone: number;
  tasksTotal: number;
  manager: string;
  started: string;
  office: 'Berlin' | 'Lagos' | 'Remote';
  /** On-time rate in December so far (6 working days), percent. */
  onTimeDec: number;
  employeeId: string;
  /** Shown in a pink "Why flagged:" strip, prefixed with the first name. */
  flag?: string;
  /** Neutral note shown when there is no flag. Fallback: "No flags this month." */
  note?: string;
}

/** A 24-person sample of the 218. Default sort is "Today" ascending, which puts exceptions first. */
export const EMPLOYEES: Employee[] = [
  { id: 'ka', name: 'Kemi Adebayo', role: 'Logistics Coordinator', dept: 'ops', type: 'ft', today: 'late', at: '09:31', lateBy: 31, lastWeekMin: 2410, tasksDone: 22, tasksTotal: 26, manager: 'Lukas Brandt', started: 'Jun 2022', office: 'Lagos', onTimeDec: 67, employeeId: 'CH-0287', flag: 'checked in at 09:31, 31 min after start. Second late check-in in December.' },
  { id: 'rd', name: 'Rafael Duarte', role: 'Support Lead', dept: 'ops', type: 'ft', today: 'late', at: '09:24', lateBy: 24, lastWeekMin: 2525, tasksDone: 30, tasksTotal: 34, manager: 'Lukas Brandt', started: 'Sep 2020', office: 'Remote', onTimeDec: 83, employeeId: 'CH-0141', flag: 'checked in at 09:24, 24 min after start. First late check-in in December.' },
  { id: 'jw', name: 'Jonas Weber', role: 'Product Designer', dept: 'des', type: 'ft', today: 'late', at: '09:18', lateBy: 18, lastWeekMin: 2325, tasksDone: 12, tasksTotal: 16, manager: 'Sofia Marin', started: 'Jan 2023', office: 'Berlin', onTimeDec: 50, employeeId: 'CH-0362', flag: 'checked in at 09:18, 18 min after start. Third late check-in in December.' },
  { id: 'so', name: 'Samuel Osei', role: 'Warehouse Supervisor', dept: 'ops', type: 'ft', today: 'out', lastWeekMin: 2490, tasksDone: 20, tasksTotal: 24, manager: 'Lukas Brandt', started: 'Apr 2021', office: 'Lagos', onTimeDec: 83, employeeId: 'CH-0198', flag: 'has not checked in, and there is no leave request on file. Shift started at 09:00.' },
  { id: 'ls', name: 'Lea Schmidt', role: 'Payroll Specialist', dept: 'pf', type: 'pt', today: 'later', at: '10:00', lastWeekMin: 1440, tasksDone: 8, tasksTotal: 8, manager: 'Marta Lindqvist', started: 'May 2023', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0398', note: 'Part-time, works 10:00 to 15:00. No flags this month.' },
  { id: 'ta', name: 'Tobi Akande', role: 'QA Engineer', dept: 'eng', type: 'ft', today: 'leave', lastWeekMin: 2400, tasksDone: 10, tasksTotal: 12, manager: 'Amara Okafor', started: 'Jan 2024', office: 'Lagos', onTimeDec: 100, employeeId: 'CH-0441', note: 'On annual leave until Fri, 11 Dec. Approved by Amara Okafor.' },
  { id: 'nh', name: 'Nora Haddad', role: 'Product Analyst', dept: 'pro', type: 'pt', today: 'leave', lastWeekMin: 1200, tasksDone: 5, tasksTotal: 6, manager: 'Priya Nair', started: 'Mar 2025', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0507', note: 'On leave until Wed, 9 Dec. Approved by Priya Nair.' },
  { id: 'fw', name: 'Felix Wagner', role: 'DevOps Engineer', dept: 'eng', type: 'ft', today: 'on', at: '08:15', lastWeekMin: 2550, tasksDone: 19, tasksTotal: 20, manager: 'Amara Okafor', started: 'Dec 2020', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0129' },
  { id: 'lb', name: 'Lukas Brandt', role: 'Operations Manager', dept: 'ops', type: 'ft', today: 'on', at: '08:20', lastWeekMin: 2700, tasksDone: 11, tasksTotal: 12, manager: 'Elena Novak', started: 'Nov 2019', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0088' },
  { id: 'pn', name: 'Priya Nair', role: 'Head of Product', dept: 'pro', type: 'ft', today: 'on', at: '08:30', lastWeekMin: 2640, tasksDone: 7, tasksTotal: 8, manager: 'Elena Novak', started: 'Jul 2019', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0071' },
  { id: 'cn', name: 'Chidi Nwosu', role: 'Backend Engineer', dept: 'eng', type: 'ft', today: 'on', at: '08:37', lastWeekMin: 2400, tasksDone: 14, tasksTotal: 15, manager: 'Amara Okafor', started: 'Aug 2022', office: 'Lagos', onTimeDec: 100, employeeId: 'CH-0301' },
  { id: 'ao', name: 'Amara Okafor', role: 'Engineering Manager', dept: 'eng', type: 'ft', today: 'on', at: '08:41', lastWeekMin: 2480, tasksDone: 18, tasksTotal: 20, manager: 'Daniel Hoffmann', started: 'Mar 2021', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0164' },
  { id: 'cj', name: 'Clara Jensen', role: 'Marketing Lead', dept: 'mkt', type: 'ft', today: 'on', at: '08:44', lastWeekMin: 2460, tasksDone: 10, tasksTotal: 11, manager: 'Elena Novak', started: 'Mar 2021', office: 'Remote', onTimeDec: 100, employeeId: 'CH-0170' },
  { id: 'ml', name: 'Marta Lindqvist', role: 'Finance Lead', dept: 'pf', type: 'ft', today: 'on', at: '08:46', lastWeekMin: 2445, tasksDone: 12, tasksTotal: 12, manager: 'Elena Novak', started: 'Jan 2021', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0152' },
  { id: 'bc', name: 'Ben Carter', role: 'Engineering Intern', dept: 'eng', type: 'in', today: 'on', at: '08:48', lastWeekMin: 1800, tasksDone: 7, tasksTotal: 9, manager: 'Chidi Nwosu', started: 'Sep 2026', office: 'Remote', onTimeDec: 100, employeeId: 'CH-0611' },
  { id: 'mr', name: 'Mateo Rossi', role: 'Product Manager', dept: 'pro', type: 'ft', today: 'on', at: '08:49', lastWeekMin: 2590, tasksDone: 16, tasksTotal: 18, manager: 'Priya Nair', started: 'Nov 2021', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0233' },
  { id: 'ek', name: 'Elif Kaya', role: 'Mobile Engineer', dept: 'eng', type: 'ct', today: 'on', at: '08:50', lastWeekMin: 2280, tasksDone: 12, tasksTotal: 13, manager: 'Amara Okafor', started: 'Sep 2025', office: 'Remote', onTimeDec: 100, employeeId: 'CH-0559' },
  { id: 'nf', name: 'Noah Fischer', role: 'Growth Marketer', dept: 'mkt', type: 'ft', today: 'on', at: '08:52', lastWeekMin: 2370, tasksDone: 13, tasksTotal: 17, manager: 'Clara Jensen', started: 'Oct 2022', office: 'Berlin', onTimeDec: 83, employeeId: 'CH-0320', note: 'One late check-in in December (Wed 2 Dec, 09:12). Nothing today.' },
  { id: 'ae', name: 'Ada Eze', role: 'Design Intern', dept: 'des', type: 'in', today: 'on', at: '08:54', lastWeekMin: 1800, tasksDone: 5, tasksTotal: 6, manager: 'Sofia Marin', started: 'Oct 2026', office: 'Lagos', onTimeDec: 100, employeeId: 'CH-0623' },
  { id: 'sm', name: 'Sofia Marin', role: 'Head of Design', dept: 'des', type: 'ft', today: 'on', at: '08:55', lastWeekMin: 2430, tasksDone: 9, tasksTotal: 10, manager: 'Elena Novak', started: 'Feb 2020', office: 'Berlin', onTimeDec: 100, employeeId: 'CH-0102' },
  { id: 'zm', name: 'Zainab Musa', role: 'Content Writer', dept: 'mkt', type: 'pt', today: 'on', at: '08:57', lastWeekMin: 1350, tasksDone: 14, tasksTotal: 15, manager: 'Clara Jensen', started: 'Aug 2024', office: 'Lagos', onTimeDec: 100, employeeId: 'CH-0478' },
  { id: 'hk', name: 'Hannah Keller', role: 'Frontend Engineer', dept: 'eng', type: 'ct', today: 'on', at: '08:58', lastWeekMin: 1920, tasksDone: 11, tasksTotal: 14, manager: 'Amara Okafor', started: 'Apr 2025', office: 'Remote', onTimeDec: 100, employeeId: 'CH-0522', note: 'Contract ends Thu, 31 Dec. No attendance flags this month.' },
  { id: 'yb', name: 'Yusuf Bello', role: 'Data Analyst', dept: 'pf', type: 'ct', today: 'on', at: '08:59', lastWeekMin: 2175, tasksDone: 9, tasksTotal: 12, manager: 'Marta Lindqvist', started: 'Jun 2025', office: 'Lagos', onTimeDec: 100, employeeId: 'CH-0538', note: 'Contract ends Mon, 4 Jan. No attendance flags this month.' },
  { id: 'im', name: 'Ines Moreau', role: 'UX Researcher', dept: 'des', type: 'pt', today: 'on', at: '09:00', lastWeekMin: 1200, tasksDone: 6, tasksTotal: 7, manager: 'Sofia Marin', started: 'Feb 2024', office: 'Remote', onTimeDec: 100, employeeId: 'CH-0455' },
];

/** Shown in the "Late today" panel, in this order. */
export const LATE_TODAY_IDS = ['ka', 'rd', 'jw'];

/** Shown in the "Contracts ending soon" panel. */
export const CONTRACTS_ENDING = [
  { employeeId: 'ae', kind: 'Intern', ends: 'Fri, 18 Dec' },
  { employeeId: 'hk', kind: 'Contract', ends: 'Thu, 31 Dec' },
  { employeeId: 'yb', kind: 'Contract', ends: 'Mon, 4 Jan' },
];

export interface PayrollMonth {
  short: string;
  full: string;
  paid: string;
  total: number;        // EUR
  bonusShare: number;   // 0–1
  previousTotal: number;
  previousName: string;
}

/** Split for each month: taxes = round(total × 0.09 / 10) × 10, bonuses = round(total × bonusShare / 10) × 10, salaries = the rest.
 *  November → salaries €592,400 (77%), bonuses €107,710 (14%), taxes €69,240 (9%). */
export const TAX_SHARE = 0.09;
export const PAYROLL: PayrollMonth[] = [
  { short: 'Jul', full: 'July', paid: '28 Jul', total: 702400, bonusShare: 0.12, previousTotal: 695100, previousName: 'June' },
  { short: 'Aug', full: 'August', paid: '28 Aug', total: 718950, bonusShare: 0.12, previousTotal: 702400, previousName: 'July' },
  { short: 'Sep', full: 'September', paid: '28 Sep', total: 731200, bonusShare: 0.13, previousTotal: 718950, previousName: 'August' },
  { short: 'Oct', full: 'October', paid: '28 Oct', total: 748600, bonusShare: 0.13, previousTotal: 731200, previousName: 'September' },
  { short: 'Nov', full: 'November', paid: '27 Nov', total: 769350, bonusShare: 0.14, previousTotal: 748600, previousName: 'October' },
];

/** The signed-in user's own time tracker. */
export const MY_TIME = {
  user: { name: 'Lena Fischer', initials: 'LF' },
  clockedInAt: '08:31',
  workedSecondsAtLoad: 4280,   // 1:11:20 at 09:42
  mondayWorkedMin: 481,        // 8h 01m
  weeklyTargetMin: 2400,       // 40h
};

/** Sidebar */
export const PROJECTS = [
  { name: 'Harbor App', count: 10, color: '#307FF2' },
  { name: 'Ledger Revamp', count: 10, color: '#F7D66F' },
  { name: 'Fieldkit', count: 6, color: '#8BE1AB' },
  { name: 'Atlas CMS', count: 8, color: '#B9A4F4' },
];
export const INBOX_UNREAD = 5;
export const PAYROLL_REMINDER = { title: 'December payroll', body: 'Closes Fri, 18 Dec. 4 salary changes are waiting for your approval.', cta: 'Review changes' };

/** Avatar tints: pick one per person with a stable hash of the name (see SPEC.md §5). */
export const AVATAR_TINTS: [bg: string, fg: string][] = [
  ['#E1E9FB', '#1D5FC4'],
  ['#DDF4FA', '#13708A'],
  ['#E2F7EA', '#1B7442'],
  ['#FDF3D3', '#7E600A'],
  ['#EDE7FD', '#5B45B0'],
  ['#E9EDF3', '#465166'],
];
