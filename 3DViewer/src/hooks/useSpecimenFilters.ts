import { useState } from 'react'
import { imageProcessingOptions } from '../domain/csv'
import type { CsvDocument } from '../domain/csv'
import { modelSource } from '../domain/dataset'
import type { Specimen } from '../domain/dataset'
import { ratingVariables } from '../domain/ratings'
import type { RatingVariable, SpecimenRatings } from '../domain/ratings'

export const noValue = 'no-value'

export const notesOptions = [
  { value: 'with', label: 'With notes' },
  { value: 'without', label: 'Without notes' },
]

export type SortField = '' | RatingVariable
export type SortDirection = 'asc' | 'desc'

function buildColumnFilter(
  map: Map<string, Set<string>> | undefined,
  defaults: readonly string[],
  current: string,
) {
  const labels = [...new Set([
    ...defaults,
    ...[...map?.values() ?? []].flatMap((values) => [...values]),
  ])]
  const options = labels.map((label) => ({ value: 'val:' + label, label }))
  const active = map && (current === noValue || options.some(({ value }) => value === current)) ? current : ''
  return { available: Boolean(map), options, active }
}

function matchesColumnFilter(
  map: Map<string, Set<string>> | undefined,
  specimenKey: string,
  active: string,
) {
  if (!active) return true
  const values = map?.get(specimenKey)
  if (active === noValue) return !values || values.size === 0
  return Boolean(values?.has(active.slice('val:'.length)))
}

export function useSpecimenFilters(
  specimens: Specimen[],
  selected: string | undefined,
  csvDocument?: CsvDocument,
  csvRows?: string[][],
  ratings?: Map<string, SpecimenRatings>,
) {
  const [query, setQuery] = useState('')
  const [provider, setProvider] = useState('')
  const [processing, setProcessing] = useState('')
  const [notes, setNotes] = useState('')
  const [sortBy, setSortBy] = useState<SortField>('')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const processingMap = csvDocument && csvRows ? csvDocument.columnValues(csvRows, 'image processing', 'image optimization') : undefined
  const notesMap = csvDocument && csvRows ? csvDocument.columnValues(csvRows, 'notes', 'documentation', 'report notes') : undefined

  const providers = [...new Set(specimens.flatMap(({ models }) => models.map(modelSource)))].sort()
  const processingFilter = buildColumnFilter(processingMap, imageProcessingOptions, processing)
  const notesAvailable = Boolean(notesMap)
  const activeNotes = notesAvailable ? notes : ''
  const ratingsAvailable = Boolean(ratings && ratings.size > 0)
  const activeSortBy: SortField = ratingsAvailable ? sortBy : ''

  const selectedFilters = [
    { key: 'query', label: query.trim(), clear: () => setQuery('') },
    { key: 'provider', label: provider, clear: () => setProvider('') },
    {
      key: 'processing',
      label: processingFilter.active === noValue
        ? 'Processing: Unset'
        : processingFilter.options.find(({ value }) => value === processingFilter.active)?.label,
      clear: () => setProcessing(''),
    },
    {
      key: 'notes',
      label: notesOptions.find(({ value }) => value === activeNotes)?.label,
      clear: () => setNotes(''),
    },
  ]

  const term = query.trim().toLowerCase()
  const matched = specimens.filter(({ id, models }) => {
    const key = id.toLowerCase()
    const hasNotes = Boolean(notesMap?.get(key)?.size)
    return key.includes(term)
      && (!provider || models.some((asset) => modelSource(asset) === provider))
      && matchesColumnFilter(processingMap, key, processingFilter.active)
      && (!activeNotes || (activeNotes === 'with') === hasNotes)
  })

  const filtered = activeSortBy
    ? [...matched].sort((a, b) => {
        const aVal = ratings?.get(a.id.toLowerCase())?.[activeSortBy]?.mean
        const bVal = ratings?.get(b.id.toLowerCase())?.[activeSortBy]?.mean
        if (aVal === undefined && bVal === undefined) {
          return a.id.localeCompare(b.id, undefined, { numeric: true })
        }
        if (aVal === undefined) return 1
        if (bVal === undefined) return -1
        const diff = sortDirection === 'desc' ? bVal - aVal : aVal - bVal
        return diff !== 0 ? diff : a.id.localeCompare(b.id, undefined, { numeric: true })
      })
    : matched

  const selectedIndex = filtered.findIndex(({ id }) => id === selected)
  const previousSpecimen = selectedIndex > 0 ? filtered[selectedIndex - 1] : undefined
  const nextSpecimen = selectedIndex >= 0 && selectedIndex + 1 < filtered.length ? filtered[selectedIndex + 1] : undefined

  function clearFilters() {
    setQuery('')
    setProvider('')
    setProcessing('')
    setNotes('')
  }

  function handleSetSortBy(next: SortField) {
    setSortBy(next)
    if (next && !sortBy) {
      setSortDirection('desc')
    }
  }

  function toggleSortDirection() {
    setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))
  }

  return {
    query,
    setQuery,
    provider,
    setProvider,
    processingFilter,
    setProcessing,
    notesAvailable,
    activeNotes,
    setNotes,
    providers,
    ratingsAvailable,
    sortBy: activeSortBy,
    setSortBy: handleSetSortBy,
    sortDirection,
    toggleSortDirection,
    sortOptions: ratingVariables,
    selectedFilters,
    hasActiveFilters: Boolean(
      query || provider || processingFilter.active || activeNotes,
    ),
    clearFilters,
    filtered,
    selectedIndex,
    previousSpecimen,
    nextSpecimen,
  }
}
