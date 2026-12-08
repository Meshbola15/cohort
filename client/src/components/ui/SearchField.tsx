import { Search } from 'lucide-react'

interface SearchFieldProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  label: string
}

export function SearchField({ value, onChange, placeholder = 'Search name or role', label }: SearchFieldProps) {
  return (
    <label className="flex h-10 w-[280px] max-w-full items-center gap-2 rounded-control border border-line-control bg-surface px-3 text-muted focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--color-accent-focus)]">
      <Search size={17} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-placeholder focus-visible:outline-none"
      />
    </label>
  )
}
