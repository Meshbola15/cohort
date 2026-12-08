import { Plus, Upload } from 'lucide-react'
import { COMPANY, TODAY } from '../data/data'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'
import { Button } from '../components/ui/Button'
import { useDirectoryState } from '../hooks/useDirectoryState'
import { HeadcountCard } from '../features/headcount/HeadcountCard'
import { AttendanceCard } from '../features/attendance/AttendanceCard'
import { TimeTrackerCard } from '../features/time/TimeTrackerCard'
import { PunctualityCard } from '../features/punctuality/PunctualityCard'
import { DirectoryCard } from '../features/directory/DirectoryCard'
import { EmploymentTypeCard } from '../features/employment/EmploymentTypeCard'
import { PayrollCard } from '../features/payroll/PayrollCard'

export function EmployeesPage() {
  const dir = useDirectoryState()

  return (
    <>
      <Topbar
        title="Employees"
        subtitle={`${COMPANY.headcount} people · ${TODAY.dateLabel}`}
        actions={
          <>
            <Button icon={<Upload size={18} strokeWidth={1.7} aria-hidden="true" />} aria-label="Export">
              <span className="max-sm:hidden">Export</span>
            </Button>
            <Button variant="primary" icon={<Plus size={18} strokeWidth={2} aria-hidden="true" />}>
              Add employee
            </Button>
          </>
        }
      />
      <PageBody>
        {/* 1 column on phones · 2 (headcount on top) on tablets · 3 from 1280px */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-7 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <HeadcountCard dept={dir.dept} onToggleDept={dir.toggleDept} className="md:col-span-2 xl:col-span-1" />
          <AttendanceCard onShowLate={dir.showLate} />
          <TimeTrackerCard />
        </div>

        <PunctualityCard dept={dir.dept} onToggleDept={dir.toggleDept} />
        <DirectoryCard dir={dir} />

        <div className="grid grid-cols-1 gap-5 md:gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <EmploymentTypeCard />
          <PayrollCard />
        </div>
      </PageBody>
    </>
  )
}
