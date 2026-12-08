import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from '../../lib/cx'

type Variant = 'default' | 'primary'
/** md 40px · sm 36px · inset 34px (inside inset panels) · tiny 30px (flag strip) */
type Size = 'md' | 'sm' | 'inset' | 'tiny'

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-150 [&_svg]:flex-none'

const variants: Record<Variant, string> = {
  default:
    'border border-line-control bg-surface text-ink shadow-control hover:border-gap hover:bg-page hover:text-ink [&_svg]:text-muted ' +
    'disabled:shadow-none disabled:border-done-line disabled:bg-done-bg disabled:text-ok-fg',
  primary: 'border-0 bg-accent font-medium text-white hover:bg-accent-hover hover:text-white [&_svg]:text-white',
}

const sizes: Record<Size, string> = {
  md: 'h-10 rounded-control text-[14px]',
  sm: 'h-9 rounded-control-sm px-3 text-[13.5px]',
  inset: 'h-[34px] rounded-control-sm px-3.5 text-[13.5px]',
  tiny: 'h-[30px] rounded-[8px] px-2.5 text-[13px]',
}

function classes(variant: Variant, size: Size, className?: string) {
  const pad = size === 'md' ? (variant === 'primary' ? 'px-4' : 'px-3.5') : ''
  return cx(base, variants[variant], sizes[size], pad, className)
}

interface Common {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconEnd?: ReactNode
  children?: ReactNode
}

export function Button({ variant = 'default', size = 'md', icon, iconEnd, className, children, type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variant, size, className)} {...rest}>
      {icon}
      {children}
      {iconEnd}
    </button>
  )
}

export function LinkButton({ variant = 'primary', size = 'md', icon, iconEnd, className, children, ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classes(variant, size, className)} {...rest}>
      {icon}
      {children}
      {iconEnd}
    </a>
  )
}

/** Blue text-only button, e.g. "See all 7", "Clear filters". */
export function TextButton({ className, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cx('border-0 bg-transparent p-0 text-[13.5px] whitespace-nowrap text-accent-fg hover:underline', className)}
      {...rest}
    />
  )
}
