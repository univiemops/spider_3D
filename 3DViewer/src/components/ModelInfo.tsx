import { useId, useState } from 'react'
import type { ModelStats } from '../domain/ModelAppearance'
import { Button } from './ui'

export function ModelInfo({ stats }: { stats: ModelStats }) {
  const id = useId()
  const [open, setOpen] = useState(false)

  return (
    <div className="group pointer-events-auto" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        event.stopPropagation()
      }
    }}>
      <Button compact aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        Model info
      </Button>
      <div id={id} className={`absolute top-full right-0 z-10 w-model-info max-w-[80vw] rounded-panel border border-line bg-surface p-sm text-xs shadow-sm ${open ? '' : 'hidden group-hover:block group-focus-within:block'}`}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-sm gap-y-xs">
          <dt className="text-muted">Vertices</dt><dd>{stats.vertices.toLocaleString()}</dd>
          <dt className="text-muted">Texture sizes</dt><dd>{stats.textureResolutions.join(', ') || 'None'}</dd>
          <dt className="text-muted">PBR material</dt><dd>{stats.pbr ? 'Yes' : 'No'}</dd>
        </dl>
      </div>
    </div>
  )
}

