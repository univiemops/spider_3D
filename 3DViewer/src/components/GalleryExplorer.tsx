import { useEffect, useRef, useState } from 'react'
import { getCachedThumbnail, loadModelThumbnail } from '../domain/ModelThumbnailRenderer'
import { fileName, modelLabel, modelSource, versionTag } from '../domain/dataset'
import type { Asset, Specimen } from '../domain/dataset'
import type { SpecimenRatings } from '../domain/ratings'
import type { SortField } from '../hooks/useSpecimenFilters'
import { Button, Panel, Status } from './ui'

type DisplayMode = 'photo' | 'model' | 'both'
type TileSize = 's' | 'm' | 'l' | 'xl'

const sizeConfig: Record<TileSize, { label: string; gridClass: string; bothGridClass: string; thumbHeight: string }> = {
  s: {
    label: 'S',
    gridClass: 'grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]',
    bothGridClass: 'grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]',
    thumbHeight: 'h-28',
  },
  m: {
    label: 'M',
    gridClass: 'grid-cols-[repeat(auto-fill,minmax(13rem,1fr))]',
    bothGridClass: 'grid-cols-[repeat(auto-fill,minmax(20rem,1fr))]',
    thumbHeight: 'h-40',
  },
  l: {
    label: 'L',
    gridClass: 'grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]',
    bothGridClass: 'grid-cols-[repeat(auto-fill,minmax(26rem,1fr))]',
    thumbHeight: 'h-52',
  },
  xl: {
    label: 'XL',
    gridClass: 'grid-cols-[repeat(auto-fill,minmax(22rem,1fr))]',
    bothGridClass: 'grid-cols-[repeat(auto-fill,minmax(32rem,1fr))]',
    thumbHeight: 'h-68',
  },
}

function ModelThumbnail({ asset, alt }: { asset: Asset; alt: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<{ url: string; dataUrl?: string; error?: boolean }>(() => {
    const cached = getCachedThumbnail(asset.url)
    return { url: asset.url, dataUrl: cached }
  })

  const currentDataUrl = state.url === asset.url ? state.dataUrl : getCachedThumbnail(asset.url)
  const hasError = state.url === asset.url ? state.error : false

  useEffect(() => {
    if (getCachedThumbnail(asset.url)) return
    const element = hostRef.current
    if (!element) return

    let cancelled = false
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        loadModelThumbnail(asset.url)
          .then((dataUrl) => {
            if (!cancelled) setState({ url: asset.url, dataUrl })
          })
          .catch(() => {
            if (!cancelled) setState({ url: asset.url, error: true })
          })
      },
      { rootMargin: '160px' },
    )
    observer.observe(element)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [asset.url])

  return (
    <div ref={hostRef} className="relative flex h-full w-full items-center justify-center bg-subtle">
      {currentDataUrl ? (
        <img src={currentDataUrl} alt={alt} className="h-full w-full object-contain" />
      ) : hasError ? (
        <span className="px-xs text-center text-xs text-muted">3D preview failed</span>
      ) : (
        <span className="px-xs text-center text-xs text-muted">Loading 3D…</span>
      )}
    </div>
  )
}

export function GalleryExplorer({
  specimens,
  providers,
  selectedId,
  selectedVersion,
  ratings,
  sortBy,
  onSelect,
  onOpenDefault,
}: {
  specimens: Specimen[]
  providers: string[]
  selectedId: string | undefined
  selectedVersion: string
  ratings?: Map<string, SpecimenRatings>
  sortBy?: SortField
  onSelect: (id: string, version?: string) => void
  onOpenDefault: (id: string, version?: string) => void
}) {
  const [display, setDisplay] = useState<DisplayMode>('photo')
  const [size, setSize] = useState<TileSize>('m')
  const [providerPref, setProviderPref] = useState('')

  const config = sizeConfig[size]
  const gridClass = display === 'both' ? config.bothGridClass : config.gridClass

  function pickModel(specimen: Specimen, targetVersion?: string): Asset | undefined {
    const { models } = specimen
    if (!models.length) return undefined
    if (targetVersion) {
      const byVerAndProv = providerPref
        ? models.find((m) => versionTag(m.path) === targetVersion && modelSource(m) === providerPref)
        : undefined
      if (byVerAndProv) return byVerAndProv
      const byVer = models.find((m) => versionTag(m.path) === targetVersion)
      if (byVer) return byVer
    }
    if (providerPref) {
      const byProv = models.find((m) => modelSource(m) === providerPref)
      if (byProv) return byProv
    }
    return models[0]
  }

  return (
    <Panel
      title="Gallery explorer"
      action={
        <div className="flex flex-wrap items-center gap-sm">
          <div className="flex items-center gap-2xs" role="group" aria-label="Gallery content mode">
            <Button compact aria-pressed={display === 'photo'} onClick={() => setDisplay('photo')}>
              Photo
            </Button>
            <Button compact aria-pressed={display === 'model'} onClick={() => setDisplay('model')}>
              3D Model
            </Button>
            <Button compact aria-pressed={display === 'both'} onClick={() => setDisplay('both')}>
              Photo + 3D
            </Button>
          </div>
          {display !== 'photo' && providers.length > 1 && (
            <label className="flex items-center gap-2xs text-xs text-muted">
              Provider
              <select
                aria-label="Preferred 3D provider"
                className="control px-xs py-2xs text-xs text-ink"
                value={providerPref}
                onChange={(event) => setProviderPref(event.target.value)}
              >
                <option value="">Default</option>
                {providers.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>
          )}
          <div className="flex items-center gap-2xs" role="group" aria-label="Thumbnail size">
            <span className="mr-2xs text-xs text-muted">Size</span>
            {(Object.keys(sizeConfig) as TileSize[]).map((key) => (
              <Button key={key} compact aria-pressed={size === key} onClick={() => setSize(key)}>
                {sizeConfig[key].label}
              </Button>
            ))}
          </div>
        </div>
      }
    >
      {specimens.length === 0 ? (
        <Status>No specimens match your filters.</Status>
      ) : (
        <div className={`grid gap-md p-md ${gridClass}`}>
          {specimens.map((specimen) => {
            const isSelected = specimen.id === selectedId
            const activeVer = isSelected ? selectedVersion : undefined
            const model = pickModel(specimen, activeVer)
            const modelVer = model ? versionTag(model.path) : 'v1'
            const photo = specimen.images.find((img) => versionTag(img.path) === modelVer) ?? specimen.image
            const modelVersions = [...new Set(specimen.models.map((m) => versionTag(m.path)))]
            const caption = display === 'model' && model
              ? fileName(model.path)
              : photo
                ? fileName(photo.path)
                : specimen.id

            return (
              <div
                key={specimen.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onClick={() => onSelect(specimen.id, isSelected ? selectedVersion : undefined)}
                onDoubleClick={() => onOpenDefault(specimen.id, isSelected ? selectedVersion : undefined)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(specimen.id, isSelected ? selectedVersion : undefined)
                  }
                }}
                title="Click to select · Double-click to open in Default view"
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-panel border transition-colors ${
                  isSelected
                    ? 'border-accent bg-selected ring-1 ring-accent'
                    : 'border-line bg-surface hover:border-accent'
                }`}
              >
                <div className={`relative w-full overflow-hidden bg-subtle ${config.thumbHeight}`}>
                  {display === 'photo' && (
                    photo ? (
                      <img
                        src={photo.url}
                        alt={`Source photograph for ${specimen.id}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                        No photo
                      </div>
                    )
                  )}

                  {display === 'model' && (
                    model ? (
                      <>
                        <ModelThumbnail asset={model} alt={`3D model for ${specimen.id}`} />
                        <span className="pointer-events-none absolute top-xs right-xs rounded-control border border-line bg-surface/90 px-xs py-2xs font-mono text-xs text-muted">
                          {modelLabel(model, specimen.models)}
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                        No 3D model
                      </div>
                    )
                  )}

                  {display === 'both' && (
                    <div className="grid h-full w-full grid-cols-2 divide-x divide-line">
                      <div className="relative h-full w-full overflow-hidden">
                        {photo ? (
                          <img
                            src={photo.url}
                            alt={`Source photograph for ${specimen.id}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                            No photo
                          </div>
                        )}
                      </div>
                      <div className="relative h-full w-full overflow-hidden">
                        {model ? (
                          <>
                            <ModelThumbnail asset={model} alt={`3D model for ${specimen.id}`} />
                            <span className="pointer-events-none absolute top-xs right-xs rounded-control border border-line bg-surface/90 px-xs py-2xs font-mono text-xs text-muted">
                              {modelLabel(model, specimen.models)}
                            </span>
                          </>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                            No 3D model
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-xs px-sm py-xs">
                  <span className="truncate font-mono text-xs text-ink">{caption}</span>
                  {modelVersions.length > 1 ? (
                    <div
                      className="flex items-center gap-2xs"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {modelVersions.map((ver) => (
                        <button
                          key={ver}
                          type="button"
                          onClick={() => onSelect(specimen.id, ver)}
                          className={`rounded-control px-xs py-2xs font-mono text-xs ${
                            isSelected && selectedVersion === ver
                              ? 'bg-accent text-surface'
                              : 'bg-subtle text-muted hover:text-ink'
                          }`}
                        >
                          {ver}
                        </button>
                      ))}
                    </div>
                  ) : (
                    sortBy ? (
                      <span className="font-mono text-xs tabular-nums text-muted">
                        {(() => {
                          const stat = ratings?.get(specimen.id.toLowerCase())?.[sortBy]
                          return stat ? `M ${stat.mean.toFixed(1)}` : '—'
                        })()}
                      </span>
                    ) : (
                      specimen.models.length > 0 && display === 'photo' && (
                        <span className="font-mono text-xs text-muted">{specimen.models.length} GLB</span>
                      )
                    )
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Panel>
  )
}
