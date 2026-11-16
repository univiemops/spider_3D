import { useEffect, useRef, useState } from 'react'
import type { Asset } from '../domain/dataset'
import type { ModelStats, Shading } from '../domain/ModelAppearance'
import { ModelScene } from '../domain/ModelScene'
import { useFullscreen } from '../hooks/useFullscreen'
import { ModelInfo } from './ModelInfo'
import { Button, Status } from './ui'

const shadingModes = [
  { value: 'lit', label: 'Lit' },
  { value: 'unlit', label: 'Unlit' },
  { value: 'grey', label: 'Grey' },
  { value: 'wireframe', label: 'Wireframe' },
] as const

export default function ModelViewport({ asset, showGrid, onGridChange, large = false }: {
  asset: Asset; showGrid: boolean; onGridChange: (visible: boolean) => void; large?: boolean
}) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ModelScene>(null)
  const [status, setStatus] = useState<{ stats?: ModelStats; error?: string }>({})
  const [shading, setShading] = useState<Shading>('lit')
  const { target, fullscreen, toggle, error } = useFullscreen<HTMLDivElement>()
  const ready = Boolean(status.stats)

  useEffect(() => {
    let active = true
    let viewer: ModelScene | undefined
    try {
      viewer = new ModelScene(host.current!)
      scene.current = viewer
      viewer.load(asset.url).then((stats) => {
        if (active && stats) setStatus({ stats })
      }).catch((error: Error) => {
        if (active) setStatus({ error: error.message })
      })
    } catch {
      queueMicrotask(() => {
        if (active) setStatus({ error: 'WebGL is unavailable in this browser.' })
      })
    }
    return () => {
      active = false
      viewer?.dispose()
      scene.current = null
    }
  }, [asset.url])

  useEffect(() => {
    scene.current?.setGridVisible(showGrid)
  }, [asset.url, showGrid])

  function changeShading(value: Shading) {
    scene.current?.setShading(value)
    setShading(value)
  }

  return (
    <div ref={target} className="model-viewport">
      <div className={'model-stage relative bg-subtle ' + (large ? 'h-gallery-preview' : 'h-preview')}>
        <div ref={host} className="model-canvas absolute inset-0" />
        {!ready && <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <Status>{status.error ?? 'Loading model…'}</Status>
        </div>}
        <div className="pointer-events-none absolute top-sm right-sm left-sm flex flex-wrap items-center justify-end gap-xs">
          {status.stats && <ModelInfo stats={status.stats} />}
          <Button compact className="pointer-events-auto" onClick={toggle}>{fullscreen ? 'Exit fullscreen' : 'Fullscreen 3D'}</Button>
        </div>
      </div>
      {error && <Status>{error}</Status>}
      <div className="flex flex-wrap items-center justify-between gap-sm px-md py-xs">
        <p className="text-xs text-muted">Drag to rotate · Scroll or pinch to zoom</p>
        <div className="flex flex-wrap items-center gap-sm">
          <label className="flex items-center gap-xs text-sm text-muted">
            Shading
            <select className="control px-xs py-xs text-sm text-ink" value={shading} disabled={!ready}
              onChange={(event) => {
                const mode = shadingModes.find(({ value }) => value === event.target.value)
                if (mode) changeShading(mode.value)
              }}>
              {shadingModes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-xs text-sm text-muted">
            <input type="checkbox" checked={showGrid} disabled={!ready}
              onChange={(event) => onGridChange(event.target.checked)} />
            Show grid
          </label>
          <a href={asset.url} download className="text-sm text-accent hover:underline">Download GLB</a>
          <Button disabled={!ready} onClick={() => scene.current?.reset()}>Reset view</Button>
        </div>
      </div>
    </div>
  )
}

