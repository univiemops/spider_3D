import { useState } from 'react'
import { acceptanceRatingOptions } from '../domain/csv'
import { modelSource } from '../domain/dataset'
import type { Specimen } from '../domain/dataset'

export const noRating = 'no-rating'

export const modelOptions = [
  { value: 'with', label: 'With 3D models' },
  { value: 'without', label: 'Without 3D models' },
]

export const photoOptions = [
  { value: 'with', label: 'With source photo' },
  { value: 'without', label: 'Without source photo' },
]

export function useSpecimenFilters(
  specimens: Specimen[],
  selected: string | undefined,
  ratings: Map<string, Set<string>> | undefined,
) {
  const [query, setQuery] = useState('')
  const [model, setModel] = useState('')
  const [photo, setPhoto] = useState('')
  const [provider, setProvider] = useState('')
  const [rating, setRating] = useState('')

  const providers = [...new Set(specimens.flatMap(({ models }) => models.map(modelSource)))].sort()
  const ratingLabels = [...new Set([
    ...acceptanceRatingOptions,
    ...[...ratings?.values() ?? []].flatMap((values) => [...values]),
  ])]
  const ratingOptions = ratingLabels.map((label) => ({ value: 'rating:' + label, label }))
  const activeRating = ratings && (rating === noRating || ratingOptions.some(({ value }) => value === rating)) ? rating : ''

  const selectedFilters = [
    { key: 'query', label: query.trim(), clear: () => setQuery('') },
    { key: 'model', label: modelOptions.find(({ value }) => value === model)?.label, clear: () => setModel('') },
    { key: 'photo', label: photoOptions.find(({ value }) => value === photo)?.label, clear: () => setPhoto('') },
    { key: 'provider', label: provider, clear: () => setProvider('') },
    {
      key: 'rating',
      label: activeRating === noRating ? 'Unrated' : ratingOptions.find(({ value }) => value === activeRating)?.label,
      clear: () => setRating(''),
    },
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
  const previousSpecimen = selectedIndex > 0 ? filtered[selectedIndex - 1] : undefined
  const nextSpecimen = selectedIndex >= 0 && selectedIndex + 1 < filtered.length ? filtered[selectedIndex + 1] : undefined

  function clearFilters() {
    setQuery('')
    setModel('')
    setPhoto('')
    setProvider('')
    setRating('')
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
    activeRating,
    setRating,
    providers,
    ratingsAvailable: Boolean(ratings),
    ratingOptions,
    selectedFilters,
    hasActiveFilters: Boolean(query || model || photo || provider || activeRating),
    clearFilters,
    filtered,
    selectedIndex,
    previousSpecimen,
    nextSpecimen,
  }
}
