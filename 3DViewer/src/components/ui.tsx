import type { ComponentProps, ReactNode } from 'react'

export function Panel({ title, children, action, className = '' }: {
  title: string; children: ReactNode; action?: ReactNode; className?: string
}) {
  return (
    <section className={'min-w-0 overflow-hidden rounded-panel border border-line bg-surface ' + className}>
      <div className="flex min-h-panel-header flex-wrap items-center justify-between gap-xs border-b border-line px-md py-xs">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Button({ className = '', type = 'button', primary = false, compact = false, ...props }: ComponentProps<'button'> & { primary?: boolean; compact?: boolean }) {
  return <button type={type} className={'control whitespace-nowrap px-sm py-xs font-medium ' + (compact ? 'text-xs ' : 'text-sm ') + (primary ? 'button-primary ' : 'enabled:hover:bg-subtle ') + className} {...props} />
}

export function Status({ children }: { children: ReactNode }) {
  return <p role="status" className="p-md text-sm text-muted">{children}</p>
}

export function SearchField({ label, placeholder = label, value, onChange }: { label: string; placeholder?: string; value: string; onChange: (value: string) => void }) {
  return (
    <input type="search" aria-label={label} placeholder={placeholder} value={value}
      onChange={(event) => onChange(event.target.value)} className="control w-full min-w-0 px-sm py-xs text-sm" />
  )
}


export function FilterSelect({ label, all, value, onChange, options }: {
  label: string; all: string; value: string; onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className="grid min-w-0 gap-xs text-xs text-muted">
      {label}
      <select className="control w-full px-xs py-2xs text-xs text-ink" value={value}
        onChange={(event) => onChange(event.target.value)}>
        <option value="">{all}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  )
}
