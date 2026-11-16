import { useState } from 'react'
import type { Asset } from '../domain/dataset'
import { useFullscreen } from '../hooks/useFullscreen'
import { Button, Status } from './ui'

export function PhotoViewport({ asset, specimenId, large = false }: {
  asset: Asset; specimenId: string; large?: boolean
}) {
  const [imageError, setImageError] = useState(false)
  const { target, fullscreen, toggle, error } = useFullscreen<HTMLDivElement>()

  return (
    <>
      <div ref={target} className={'photo-viewport relative bg-subtle ' + (large ? 'h-gallery-preview' : 'h-preview')}>
        {imageError ? <Status>The source photograph could not load.</Status> : (
          <button type="button" aria-label={fullscreen ? 'Exit photo fullscreen' : 'Open photo fullscreen'}
            className="absolute inset-0 cursor-zoom-in focus-visible:-outline-offset-2"
            onClick={toggle}>
            <img src={asset.url} alt={`Source photograph for ${specimenId}`}
              onError={() => setImageError(true)} className="h-full w-full object-contain" />
          </button>
        )}
        {fullscreen && <Button className="absolute top-md right-md" onClick={toggle}>Exit fullscreen</Button>}
      </div>
      {error && <Status>{error}</Status>}
    </>
  )
}

