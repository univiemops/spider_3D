import { useState } from 'react'
import {
  acceptanceRatingOptions,
  imageProcessingOptions,
  modelQualityOptions,
} from '../domain/csv'
import type { CsvDocument } from '../domain/csv'
import { modelSource } from '../domain/dataset'
import type { Specimen } from '../domain/dataset'

export const noValue = 'no-value'

export const modelOptions = [
  { value: 'with', label: 'With 3D models' },
  { value: 'without', label: 'Without 3D models' },
]

export const photoOptions = [
  { value: 'with', label: 'With source photo' },
  { value: 'without', label: 'Without source photo' },
]

export const notesOptions = [
  { value: 'with', label: 'With notes' },
  { value: 'without', label: 'Without notes' },
]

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
) {
  const [query, setQuery] = useState('')
  const [model, setModel] = useState('')
  const [photo, setPhoto] = useState('')
  const [provider, setProvider] = useState('')
  const [rating, setRating] = useState('')
  const [processing, setProcessing] = useState('')
  const [quality, setQuality] = useState('')
  const [notes, setNotes] = useState('')

  const ratingsMap = csvDocument && csvRows ? csvDocument.columnValues(csvRows, 'acceptance rating') : undefined
  const processingMap = csvDocument && csvRows ? csvDocument.columnValues(csvRows, 'image processing', 'image optimization') : undefined
  const qualityMap = csvDocument && csvRows ? csvDocument.columnValues(csvRows, '3d model quality', '3d model qulaity') : undefined
  const notesMap = csvDocument && csvRows ? csvDocument.columnValues(csvRows, 'notes', 'documentation', 'report notes') : undefined

  const providers = [...new Set(specimens.flatMap(({ models }) => models.map(modelSource)))].sort()
  const ratingFilter = buildColumnFilter(ratingsMap, acceptanceRatingOptions, rating)
  const processingFilter = buildColumnFilter(processingMap, imageProcessingOptions, processing)
  const qualityFilter = buildColumnFilter(qualityMap, modelQualityOptions, quality)
  const notesAvailable = Boolean(notesMap)
  const activeNotes = notesAvailable ? notes : ''

  const selectedFilters = [
    { key: 'query', label: query.trim(), clear: () => setQuery('') },
    { key: 'model', label: modelOptions.find(({ value }) => value === model)?.label, clear: () => setModel('') },
    { key: 'photo', label: photoOptions.find(({ value }) => value === photo)?.label, clear: () => setPhoto('') },
    { key: 'provider', label: provider, clear: () => setProvider('') },
    {
      key: 'rating',
      label: ratingFilter.active === noValue
        ? 'Rating: Unrated'
        : ratingFilter.options.find(({ value }) => value === ratingFilter.active)?.label,
      clear: () => setRating(''),
    },
    {
      key: 'processing',
      label: processingFilter.active === noValue
        ? 'Processing: Unset'
        : processingFilter.options.find(({ value }) => value === processingFilter.active)?.label,
      clear: () => setProcessing(''),
    },
    {
      key: 'quality',
      label: qualityFilter.active === noValue
        ? '3D Quality: Unrated'
        : qualityFilter.options.find(({ value }) => value === qualityFilter.active)?.label,
      clear: () => setQuality(''),
    },
    {
      key: 'notes',
      label: notesOptions.find(({ value }) => value === activeNotes)?.label,
      clear: () => setNotes(''),
    },
  ]

  const term = query.trim().toLowerCase()
  const filtered = specimens.filter(({ id, image, models }) => {
    const key = id.toLowerCase()
    const hasNotes = Boolean(notesMap?.get(key)?.size)
    return key.includes(term)
      && (!model || (model === 'with') === (models.length > 0))
      && (!photo || (photo === 'with') === Boolean(image))
      && (!provider || models.some((asset) => modelSource(asset) === provider))
      && matchesColumnFilter(ratingsMap, key, ratingFilter.active)
      && matchesColumnFilter(processingMap, key, processingFilter.active)
      && matchesColumnFilter(qualityMap, key, qualityFilter.active)
      && (!activeNotes || (activeNotes === 'with') === hasNotes)
  })

  const selectedIndex = filtered.findIndex(({ id }) => id === selected)
  const previousSpecimen = selectedIndex > 0 ? filtered[selectedIndex - 1] : undefined
  const nextSpecimen = selectedIndex >= 0 && selectedIndex + 1 < filtered.length ? filtered[selectedIndex + 1] : undefined

  function clearFilters() {
    setQuery('')
    setModel('')
    setPhoto('')
    setProvider('')
    setRating('')
    setProcessing('')
    setQuality('')
    setNotes('')
  }

  return {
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
    hasActiveFilters: Boolean(
      query || model || photo || provider || ratingFilter.active || processingFilter.active || qualityFilter.active || activeNotes,
    ),
    clearFilters,
    filtered,
    selectedIndex,
    previousSpecimen,
    nextSpecimen,
  }
}
