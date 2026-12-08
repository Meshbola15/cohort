import { cx } from '../../lib/cx'

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-6 w-10 flex-none items-center rounded-full border-0 p-0 transition-colors duration-150',
        checked ? 'bg-accent' : 'bg-gap',
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'absolute top-[3px] left-[3px] size-[18px] rounded-full bg-surface shadow-control transition-transform duration-150 motion-reduce:transition-none',
          checked && 'translate-x-4',
        )}
      />
    </button>
  )
}
