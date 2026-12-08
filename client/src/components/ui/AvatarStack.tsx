import { Avatar } from './Avatar'

/** Overlapping avatars with a "+N" overflow. Names are listed for screen readers. */
export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max)
  const rest = names.length - shown.length
  return (
    <span className="flex items-center" aria-label={names.join(', ')} role="img">
      {shown.map((n) => (
        <Avatar key={n} name={n} size={28} className="-ml-1.5 ring-2 ring-surface first:ml-0" />
      ))}
      {rest > 0 && (
        <span className="-ml-1.5 inline-flex size-7 items-center justify-center rounded-full bg-neu-bg text-[11px] font-semibold text-neu-fg ring-2 ring-surface">
          +{rest}
        </span>
      )}
    </span>
  )
}
