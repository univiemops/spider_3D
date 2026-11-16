import { useId, useRef, useState } from 'react'
import { modelOptions, notesOptions, noValue, photoOptions, useSpecimenFilters } from '../hooks/useSpecimenFilters'
import { Button, FilterSelect, Panel, SearchField, Status } from './ui'

export function SpecimenList({
  totalCount,
  selected,
  onSelect,
  filters,
  onCollapse,
}: {
  totalCount: number
  selected: string | undefined
  onSelect: (id: string) => void
  filters: ReturnType<typeof useSpecimenFilters>
  onCollapse?: () => void
}) {
  const filtersId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const {
    query,
    setQuery,
    model,
    setModel,
    photo,
    setPhoto,
    provider,
    setProvider,
    ratingFilter,
    setRating,
    processingFilter,
    setProcessing,
    qualityFilter,
    setQuality,
    notesAvailable,
    activeNotes,
    setNotes,
    providers,
    selectedFilters,
    hasActiveFilters,
    clearFilters,
    filtered,
    selectedIndex,
    previousSpecimen,
    nextSpecimen,
  } = filters

  function navigateTo(index: number) {
    const target = filtered[index]
    if (!target) return
    onSelect(target.id)
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <Panel title="Specimens" action={(
      <div className="flex items-center gap-xs">
        <span className="text-xs tabular-nums text-muted">{filtered.length} / {totalCount}</span>
        {onCollapse && (
          <Button compact aria-label="Collapse specimens sidebar" title="Collapse specimens sidebar" onClick={onCollapse}>
            <span aria-hidden="true">«</span>
          </Button>
        )}
      </div>
    )}>
      <div className="grid gap-xs border-b border-line p-sm">
        <div className="flex items-center gap-xs">
          <SearchField label="Search specimen ID" placeholder="Search ID" value={query} onChange={setQuery} />
          <Button compact aria-expanded={filtersOpen} aria-controls={filtersId} onClick={() => setFiltersOpen(!filtersOpen)}>
            Filters <span aria-hidden="true">{filtersOpen ? '▴' : '▾'}</span>
          </Button>
        </div>
        <div id={filtersId} hidden={!filtersOpen}>
          <div className="grid gap-xs sm:grid-cols-2 lg:grid-cols-1">
            <FilterSelect label="3D models" all="Any model availability" value={model} onChange={setModel} options={modelOptions} />
            <FilterSelect label="Source photo" all="Any photo availability" value={photo} onChange={setPhoto} options={photoOptions} />
            {providers.length > 0 && <FilterSelect label="Model provider" all="All providers" value={provider} onChange={setProvider}
              options={providers.map((name) => ({ value: name, label: name }))} />}
            {ratingFilter.available && <FilterSelect label="Acceptance rating" all="All ratings" value={ratingFilter.active} onChange={setRating}
              options={[...ratingFilter.options, { value: noValue, label: 'Unrated' }]} />}
            {processingFilter.available && <FilterSelect label="Image processing" all="All processing statuses" value={processingFilter.active} onChange={setProcessing}
              options={[...processingFilter.options, { value: noValue, label: 'Unset' }]} />}
            {qualityFilter.available && <FilterSelect label="3D model quality" all="All quality ratings" value={qualityFilter.active} onChange={setQuality}
              options={[...qualityFilter.options, { value: noValue, label: 'Unrated' }]} />}
            {notesAvailable && <FilterSelect label="Notes" all="Any notes status" value={activeNotes} onChange={setNotes}
              options={notesOptions} />}
          </div>
        </div>
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-xs">
            {selectedFilters.map(({ key, label, clear }) => label && (
              <button key={key} type="button" aria-label={`Remove filter: ${label}`} onClick={clear}
                className="inline-flex max-w-full items-center gap-xs rounded-control border border-line bg-subtle px-xs py-2xs text-xs hover:bg-selected">
                <span className="truncate">{label}</span><span aria-hidden="true">×</span>
              </button>
            ))}
            <button type="button" aria-label="Reset filters" onClick={clearFilters}
              className="rounded-control px-xs py-2xs text-xs text-accent hover:underline">Reset</button>
          </div>
        )}
      </div>
      <ul ref={listRef} className="max-h-mobile-list overflow-y-auto p-xs lg:max-h-specimen-list">
        {filtered.map(({ id, models }) => (
          <li key={id}>
            <button type="button" aria-pressed={selected === id} onClick={() => onSelect(id)}
              className="flex w-full items-center justify-between gap-sm rounded-control px-sm py-xs text-left hover:bg-subtle aria-pressed:bg-selected aria-pressed:text-accent">
              <span className="font-mono text-sm">{id}</span>
              <span className="text-xs text-muted">{models.length ? `${models.length} GLB` : 'Photo'}</span>
            </button>
          </li>
        ))}
      </ul>
      {!filtered.length && <Status>No specimens match your filters.</Status>}
      <div className="flex justify-between gap-xs border-t border-line p-sm" role="group" aria-label="Specimen navigation">
        <Button aria-label="Previous specimen" title="Previous specimen" disabled={!previousSpecimen}
          onClick={() => navigateTo(selectedIndex - 1)}><span aria-hidden="true">←</span></Button>
        <Button aria-label="Next specimen" title="Next specimen" disabled={!nextSpecimen}
          onClick={() => navigateTo(selectedIndex + 1)}><span aria-hidden="true">→</span></Button>
      </div>
    </Panel>
  )
}

