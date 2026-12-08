import { AVATAR_TINTS, DEPARTMENTS, type DeptId, type EmploymentType, type Employee, type PayrollMonth, TAX_SHARE, EMPLOYEES } from '../data/data'

export const pad2 = (n: number) => String(n).padStart(2, '0')

/** 2410 → "40h 10m" */
export const hm = (min: number) => `${Math.floor(min / 60)}h ${pad2(min % 60)}m`

export const eur = (n: number) => '€' + n.toLocaleString('en-US')

export const pct = (part: number, whole: number) => Math.round((part / whole) * 100)

export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Stable tint per name. Returns CSS variables so avatars follow light/dark mode;
 *  the light values in theme.css are the AVATAR_TINTS from data.ts. */
export function avatarTint(name: string): [bg: string, fg: string] {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 997
  const i = h % AVATAR_TINTS.length
  return [`var(--color-avatar-${i}-bg)`, `var(--color-avatar-${i}-fg)`]
}

export const deptById = (id: DeptId) => DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0]

export const employeeById = (id: string): Employee => EMPLOYEES.find((e) => e.id === id) ?? EMPLOYEES[0]

export const TYPE_LABEL: Record<EmploymentType, string> = {
  ft: 'Full-time',
  ct: 'Contract',
  pt: 'Part-time',
  in: 'Intern',
}

export const firstName = (name: string) => name.split(' ')[0]

/** Payroll split: taxes and bonuses rounded to €10, salaries are the rest. */
export function payrollSplit(m: PayrollMonth) {
  const taxes = Math.round((m.total * TAX_SHARE) / 10) * 10
  const bonuses = Math.round((m.total * m.bonusShare) / 10) * 10
  return { salaries: m.total - taxes - bonuses, bonuses, taxes }
}
