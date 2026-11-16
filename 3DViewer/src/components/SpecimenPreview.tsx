import { lazy, Suspense, useState } from 'react'
import { fileName, modelLabel, versionTag } from '../domain/dataset'
import type { Specimen } from '../domain/dataset'
import { PhotoViewport } from './PhotoViewport'
import { Panel, Status } from './ui'

const ModelViewport = lazy(() => import('./ModelViewport'))

export function SpecimenPreview({
  specimen,
  version,
  onVersionChange,
  showGrid,
  onGridChange,
  large = false,
}: {
  specimen: Specimen
  version: string
  onVersionChange: (version: string) => void
  showGrid: boolean
  onGridChange: (visible: boolean) => void
  large?: boolean
}) {
  const [preferredModelPath, setPreferredModelPath] = useState(specimen.models[0]?.path)
  const model = specimen.models.find(({ path }) => path === preferredModelPath && versionTag(path) === version)
    ?? specimen.models.find(({ path }) => versionTag(path) === version)
    ?? specimen.models.find(({ path }) => path === preferredModelPath)
    ?? specimen.models[0]
  const photo = specimen.images.find(({ path }) => versionTag(path) === version) ?? specimen.image
  const heightClass = large ? 'h-gallery-preview' : 'h-preview'

  return (
    <div className="grid gap-md md:grid-cols-2">
      <Panel title="Source photograph" action={photo &&
        <a href={photo.url} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">Open original</a>}>
        {photo
          ? <PhotoViewport asset={photo} specimenId={specimen.id} large={large} />
          : <div className={'grid place-items-center bg-subtle ' + heightClass}><Status>No source photograph found.</Status></div>}
        {photo && <p className="break-all px-md py-sm font-mono text-xs text-muted">{fileName(photo.path)}</p>}
      </Panel>
      <Panel title="3D model" action={model && (
        <select aria-label="Model source" className="control max-w-full px-xs py-xs text-sm" value={model.path}
          onChange={(event) => {
            const nextPath = event.target.value
            setPreferredModelPath(nextPath)
            onVersionChange(versionTag(nextPath))
          }}>
          {specimen.models.map((asset) => (
            <option value={asset.path} key={asset.path}>{modelLabel(asset, specimen.models)}</option>
          ))}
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

