import { cx } from '../../lib/cx'

export function ProgressBar({ value, className, label }: { value: number; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <span
      className={cx('block h-1.5 overflow-hidden rounded-[3px] bg-track', className)}
      {...(label ? { role: 'progressbar', 'aria-label': label, 'aria-valuenow': v, 'aria-valuemin': 0, 'aria-valuemax': 100 } : { 'aria-hidden': true })}
    >
      <span className="block h-full rounded-[3px] bg-accent-mark" style={{ width: `${v}%` }} />
    </span>
  )
}
