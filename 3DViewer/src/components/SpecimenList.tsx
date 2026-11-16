import { useId, useRef, useState } from 'react'
import { modelSource } from '../domain/dataset'
import type { Specimen } from '../domain/dataset'
import { Button, FilterSelect, Panel, SearchField, Status } from './ui'

const noRating = 'no-rating'
const modelOptions = [
  { value: 'with', label: 'With 3D models' },
  { value: 'without', label: 'Without 3D models' },
]
const photoOptions = [
  { value: 'with', label: 'With source photo' },
  { value: 'without', label: 'Without source photo' },
]

export function SpecimenList({ specimens, selected, onSelect, ratings }: {
  specimens: Specimen[]; selected: string | undefined; onSelect: (id: string) => void
  ratings: Map<string, Set<string>> | undefined
}) {
  const filtersId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [model, setModel] = useState('')
  const [photo, setPhoto] = useState('')
  const [provider, setProvider] = useState('')
  const [rating, setRating] = useState('')
  const providers = [...new Set(specimens.flatMap(({ models }) => models.map(modelSource)))].sort()
  const ratingOptions = [...new Set([...ratings?.values() ?? []].flatMap((values) => [...values]))].sort()
    .map((label) => ({ value: 'rating:' + label, label }))
  const activeRating = ratings && (rating === noRating || ratingOptions.some(({ value }) => value === rating)) ? rating : ''
  const selectedFilters = [
    { key: 'query', label: query.trim(), clear: () => setQuery('') },
    { key: 'model', label: modelOptions.find(({ value }) => value === model)?.label, clear: () => setModel('') },
    { key: 'photo', label: photoOptions.find(({ value }) => value === photo)?.label, clear: () => setPhoto('') },
    { key: 'provider', label: provider, clear: () => setProvider('') },
    { key: 'rating', label: activeRating === noRating ? 'Unrated' : ratingOptions.find(({ value }) => value === activeRating)?.label, clear: () => setRating('') },
  ]
  const term = query.trim().toLowerCase()
  const filtered = specimens.filter(({ id, image, models }) => {
    const key = id.toLowerCase()
    const specimenRatings = ratings?.get(key)
    return key.includes(term)
      && (!model || (model === 'with') === (models.length > 0))
      && (!photo || (photo === 'with') === Boolean(image))
      && (!provider || models.some((asset) => modelSource(asset) === provider))
      && (!activeRating || (activeRating === noRating ? !specimenRatings : specimenRatings?.has(activeRating.slice('rating:'.length))))
  })
  const selectedIndex = filtered.findIndex(({ id }) => id === selected)
  const previousIndex = selectedIndex - 1
  const nextIndex = selectedIndex + 1

  function navigateTo(index: number) {
    onSelect(filtered[index].id)
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' })
  }

  function clearFilters() {
    setQuery('')
    setModel('')
    setPhoto('')
    setProvider('')
    setRating('')
  }

  return (
    <Panel title="Specimens" action={<span className="text-xs tabular-nums text-muted">{filtered.length} / {specimens.length}</span>}>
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
            {ratings && <FilterSelect label="Acceptance rating" all="All ratings" value={activeRating} onChange={setRating}
              options={[...ratingOptions, { value: noRating, label: 'Unrated' }]} />}
          </div>
        </div>
        {(query || model || photo || provider || activeRating) && (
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
        <Button aria-label="Previous specimen" title="Previous specimen" disabled={previousIndex < 0}
          onClick={() => navigateTo(previousIndex)}><span aria-hidden="true">←</span></Button>
        <Button aria-label="Next specimen" title="Next specimen" disabled={nextIndex >= filtered.length}
          onClick={() => navigateTo(nextIndex)}><span aria-hidden="true">→</span></Button>
      </div>
    </Panel>
  )
}

