import { useEffect, useState } from 'react'
import { CsvDocument } from '../domain/csv'
import { fetchText } from '../domain/dataset'
import type { Asset } from '../domain/dataset'

function draftKey(path: string) {
  return 'scientific-viewer/csv/' + path
}

function readDraft(key: string, source: string, original: string[][], columnCount: number) {
  try {
    const stored = localStorage.getItem(key)
    if (stored) {
      const draft = JSON.parse(stored) as { source: string; rows: string[][] }
      if (draft.source === source && Array.isArray(draft.rows) && draft.rows.length >= original.length &&
          draft.rows.every((row) => Array.isArray(row) && row.length === columnCount &&
            row.every((cell) => typeof cell === 'string'))) return draft.rows
    }
  } catch {
    // A blocked storage API or invalid draft should not prevent opening the CSV.
  }
  return original
}

export function useCsv(file: Asset | undefined) {
  const [state, setState] = useState<{
    path: string; source?: string; document?: CsvDocument; rows?: string[][]; error?: string
  }>()
  const [storageError, setStorageError] = useState(false)
  const path = file?.path
  const url = file?.url

  useEffect(() => {
    if (!path || !url) return
    const controller = new AbortController()
    fetchText(url, controller.signal).then((source) => {
      const document = new CsvDocument(source)
      if (!controller.signal.aborted) {
        setState({ path, source, document, rows: readDraft(draftKey(path), source, document.rows, document.headers.length) })
      }
    }).catch((error: Error) => {
      if (!controller.signal.aborted) setState({ path, error: error.message })
    })
    return () => controller.abort()
  }, [path, url])

  const current = state?.path === path ? state : undefined
  const { document, rows, source, error } = current ?? {}
  const dirty = Boolean(rows && document && (
    rows.length !== document.rows.length ||
    rows.some((row, index) => row.some((cell, column) => cell !== document.rows[index]?.[column]))
  ))

  function save(next: string[][]) {
    if (!current || !path || !document) return
    setState({ ...current, rows: next })
    try {
      const key = draftKey(path)
      if (next === document.rows) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify({ source, rows: next }))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function edit(row: number, column: number, value: string) {
    if (rows) save(rows.map((cells, index) => index === row
      ? cells.map((cell, position) => position === column ? value : cell)
      : cells))
  }

  function addVersionRow(specimen: string, version: string) {
    if (!rows || !document) return
    if (document.matchingRowIndices(rows, specimen, version).size > 0) return
    const { afterIndex, row } = document.createVersionRow(rows, specimen, version)
    const next = [...rows]
    next.splice(afterIndex + 1, 0, row)
    save(next)
  }

  return {
    document,
    rows,
    error,
    dirty,
    storageError,
    edit,
    addVersionRow,
    reset: () => document && save(document.rows),
  }
}

