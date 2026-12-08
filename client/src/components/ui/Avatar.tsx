import type { CSSProperties } from 'react'
import { avatarTint, initials } from '../../lib/format'
import { cx } from '../../lib/cx'
import { PROFILE_IMAGES } from '../../data/profileImages'

const SIZES = {
  28: 'size-7 text-[11px]',
  32: 'size-8 text-[11.5px]',
  34: 'size-[34px] text-[12px]',
  36: 'size-9 text-[12px]',
  44: 'size-11 text-[15px]',
} as const

export function Avatar({ name, imageName = name, size = 28, className, style }: { name: string; imageName?: string; size?: keyof typeof SIZES; className?: string; style?: CSSProperties }) {
  const [bg, fg] = avatarTint(name)
  const image = PROFILE_IMAGES[imageName.trim()]
  return (
    <span
      aria-hidden="true"
      className={cx('relative inline-flex flex-none items-center justify-center rounded-full font-semibold tracking-normal', SIZES[size], className)}
      style={{ background: bg, color: fg, ...style }}
    >
      {initials(name)}
      {image && (
        <img
          key={image}
          src={`${import.meta.env.BASE_URL}${image.replace(/^\//, '')}`}
          alt=""
          className="absolute inset-0 size-full rounded-full object-cover"
          onError={(event) => { event.currentTarget.style.display = 'none' }}
        />
      )}
    </span>
  )
}
