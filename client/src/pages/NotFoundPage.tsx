import { Link } from 'react-router'
import { Topbar } from '../components/shell/Topbar'
import { PageBody } from '../components/shell/PageBody'

export function NotFoundPage() {
  return (
    <>
      <Topbar title="Page not found" />
      <PageBody>
        <div className="rounded-card border border-line bg-surface p-10 text-center">
          <p className="m-0 text-[15px]">We couldn't find that page.</p>
          <Link to="/" className="mt-3 inline-block text-[14px]">Back to the dashboard</Link>
        </div>
      </PageBody>
    </>
  )
}
