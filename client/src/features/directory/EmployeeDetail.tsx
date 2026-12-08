import { employeeById, deptById, firstName } from '../../lib/format'
import type { DirectoryState } from '../../hooks/useDirectoryState'
import { Avatar } from '../../components/ui/Avatar'
import { Button, LinkButton } from '../../components/ui/Button'
import { FactStrip } from '../../components/ui/FactStrip'

export function EmployeeDetail({ dir }: { dir: DirectoryState }) {
  const p = employeeById(dir.selectedId)
  const reminded = dir.reminded.has(p.id)

  return (
    <div aria-live="polite" className="mt-7 border-t border-line pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar name={p.name} size={44} />
          <div className="min-w-0">
            <div className="text-[16px] font-semibold tracking-[-0.02em]">{p.name}</div>
            <div className="truncate text-[13.5px] text-muted">
              {p.role} · {deptById(p.dept).name}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm">Message</Button>
          <LinkButton href="#" size="sm" className="px-4">
            Open profile
          </LinkButton>
        </div>
      </div>

      <FactStrip
        facts={[
          { label: 'Employee ID', value: p.employeeId },
          { label: 'Manager', value: p.manager },
          { label: 'Started', value: p.started },
          { label: 'Office', value: p.office },
          { label: 'On time in December', value: `${p.onTimeDec}%` },
          { label: 'Tasks this sprint', value: `${p.tasksDone} of ${p.tasksTotal} done` },
        ]}
      />

      {p.flag ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[12px] bg-bad-soft px-[18px] py-3.5 text-[13.5px] text-bad-ink">
          <span>
            <b className="font-semibold">Why flagged:</b> {firstName(p.name)} {p.flag}
          </span>
          <Button size="tiny" className="shadow-none" disabled={reminded} onClick={() => dir.remind(p.id)}>
            {reminded ? 'Reminder sent' : 'Send reminder'}
          </Button>
        </div>
      ) : (
        <div className="mt-4 rounded-[12px] bg-inset px-[18px] py-3.5 text-[13.5px] text-ink-2">
          {p.note ?? 'No flags this month.'}
        </div>
      )}
    </div>
  )
}
