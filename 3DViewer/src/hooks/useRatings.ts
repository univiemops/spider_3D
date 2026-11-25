import { useEffect, useState } from 'react'
import { fetchText } from '../domain/dataset'
import type { Asset } from '../domain/dataset'
import { parseHumanRatings } from '../domain/ratings'
import type { SpecimenRatings } from '../domain/ratings'

export function useRatings(file?: Asset) {
  const [state, setState] = useState<{
    path?: string
    ratings?: Map<string, SpecimenRatings>
    error?: string
  }>({})

  useEffect(() => {
    if (!file) return
    const controller = new AbortController()
    fetchText(file.url, controller.signal)
      .then((text) => {
        if (!controller.signal.aborted) {
          setState({ path: file.path, ratings: parseHumanRatings(text) })
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setState({ path: file.path, error: error.message })
        }
      })
    return () => controller.abort()
  }, [file])

  if (!file || state.path !== file.path) {
    return { ratings: undefined, error: undefined }
  }
  return { ratings: state.ratings, error: state.error }
}
