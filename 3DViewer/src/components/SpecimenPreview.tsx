import { lazy, Suspense, useState } from 'react'
import { fileName, modelSource } from '../domain/dataset'
import type { Specimen } from '../domain/dataset'
import { PhotoViewport } from './PhotoViewport'
import { Panel, Status } from './ui'

const ModelViewport = lazy(() => import('./ModelViewport'))

export function SpecimenPreview({ specimen, showGrid, onGridChange, large = false }: {
  specimen: Specimen; showGrid: boolean; onGridChange: (visible: boolean) => void; large?: boolean
}) {
  const [modelPath, setModelPath] = useState(specimen.models[0]?.path)
  const model = specimen.models.find(({ path }) => path === modelPath)
  const heightClass = large ? 'h-gallery-preview' : 'h-preview'
  return (
    <div className="grid gap-md md:grid-cols-2">
      <Panel title="Source photograph" action={specimen.image &&
        <a href={specimen.image.url} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">Open original</a>}>
        {specimen.image
          ? <PhotoViewport asset={specimen.image} specimenId={specimen.id} large={large} />
          : <div className={'grid place-items-center bg-subtle ' + heightClass}><Status>No source photograph found.</Status></div>}
        {specimen.image && <p className="break-all px-md py-sm font-mono text-xs text-muted">{fileName(specimen.image.path)}</p>}
      </Panel>
      <Panel title="3D model" action={model && (
        <select aria-label="Model source" className="control max-w-full px-xs py-xs text-sm" value={modelPath}
          onChange={(event) => setModelPath(event.target.value)}>
          {specimen.models.map((asset) => <option value={asset.path} key={asset.path}>{modelSource(asset)}</option>)}
        </select>
      )}>
        {model ? (
          <Suspense fallback={<div className={'bg-subtle ' + heightClass}><Status>Loading 3D viewer…</Status></div>}>
            <ModelViewport key={model.url} asset={model} showGrid={showGrid} onGridChange={onGridChange} large={large} />
          </Suspense>
        ) : <div className={'relative grid place-items-center bg-subtle ' + heightClass}><Status>No GLB model for this specimen.</Status></div>}
      </Panel>
    </div>
  )
}

