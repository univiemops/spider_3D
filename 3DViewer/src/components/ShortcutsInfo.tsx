import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from './ui'

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="kbd">{children}</kbd>
}

export function ShortcutsInfo() {
  const id = useId()
  const [open, setOpen] = useState(false)

  return (
    <div
      className="group relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          event.stopPropagation()
        }
      }}
    >
      <Button aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        Shortcuts
      </Button>
      <div
        id={id}
        className={`absolute top-full left-0 z-20 pt-2xs ${open ? '' : 'hidden group-hover:block group-focus-within:block'}`}
      >
        <div className="w-shortcuts-info max-w-[90vw] rounded-panel border border-line bg-surface p-md text-xs shadow-lg">
          <p className="mb-sm font-semibold text-ink">Keyboard shortcuts</p>
          <dl className="grid grid-cols-[1fr_auto] items-center gap-x-md gap-y-xs">
            <dt className="text-muted">Toggle specimens</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>Ctrl</Kbd>
              <span className="text-muted">+</span>
              <Kbd>B</Kbd>
            </dd>

            <dt className="text-muted">Toggle CSV sidebar</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>M</Kbd>
            </dd>

            <dt className="text-muted">Prev / Next specimen</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>←</Kbd>
              <Kbd>→</Kbd>
            </dd>

            <dt className="text-muted">Switch view</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>1</Kbd>
              <Kbd>2</Kbd>
              <span className="text-muted">/</span>
              <Kbd>V</Kbd>
            </dd>

            <dt className="text-muted">Prev / Next version</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>[</Kbd>
              <Kbd>]</Kbd>
            </dd>

            <dt className="text-muted">Add version row</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>N</Kbd>
              <span className="text-muted">/</span>
              <Kbd>+</Kbd>
            </dd>

            <dt className="text-muted">Toggle 3D grid</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>G</Kbd>
            </dd>

            <dt className="text-muted">Export CSV</dt>
            <dd className="flex items-center justify-end gap-2xs">
              <Kbd>Ctrl</Kbd>
              <span className="text-muted">+</span>
              <Kbd>S</Kbd>
            </dd>
          </dl>
        </div>
      </div>
    </div>
  )
}
