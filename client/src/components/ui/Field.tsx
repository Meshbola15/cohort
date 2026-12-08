import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { useId } from 'react'
import { cx } from '../../lib/cx'

export const controlClass =
  'h-10 w-full min-w-0 rounded-control border border-line-control bg-surface px-3 text-[14px] text-ink shadow-control outline-none ' +
  'placeholder:text-placeholder focus:border-accent focus:shadow-[0_0_0_3px_var(--color-accent-focus)] focus-visible:outline-none'

interface FieldProps {
  label: string
  hint?: ReactNode
  children: (id: string) => ReactNode
  className?: string
}

export function Field({ label, hint, children, className }: FieldProps) {
  const id = useId()
  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      {children(id)}
      {hint && <p className="m-0 text-[12.5px] text-muted">{hint}</p>}
    </div>
  )
}

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(controlClass, className)} {...rest} />
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(controlClass, 'pr-8', className)} {...rest}>
      {children}
    </select>
  )
}
