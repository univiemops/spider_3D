import { useEffect, useState } from 'react'
import { Dataset } from '../domain/dataset'

export function useDataset() {
  const [state, setState] = useState<{ dataset?: Dataset; error?: string }>({})
  useEffect(() => {
    const controller = new AbortController()
    Dataset.load(controller.signal)
      .then((dataset) => { if (!controller.signal.aborted) setState({ dataset }) })
      .catch((error: Error) => { if (!controller.signal.aborted) setState({ error: error.message }) })
    return () => controller.abort()
  }, [])
  return state
}

