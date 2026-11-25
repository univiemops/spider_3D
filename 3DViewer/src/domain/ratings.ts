import { parse } from 'csv-parse/browser/esm/sync'

export const ratingVariables = [
  { key: 'fear', label: 'Fear' },
  { key: 'disgust', label: 'Disgust' },
  { key: 'approach_fear', label: 'Approach Fear' },
  { key: 'approach_avoidance', label: 'Approach Avoidance' },
] as const

export type RatingVariable = (typeof ratingVariables)[number]['key']

export type VariableStats = {
  mean: number
  sd: number
  n: number
}

export type SpecimenRatings = Record<RatingVariable, VariableStats | undefined>

export function formatSpecimenKeyFromImageId(imageId: number) {
  return `sp_${String(Math.round(imageId)).padStart(3, '0')}`
}

function computeStats(values: number[]): VariableStats | undefined {
  const n = values.length
  if (n === 0) return undefined
  const mean = values.reduce((sum, value) => sum + value, 0) / n
  if (n < 2) return { mean, sd: 0, n }
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1)
  return { mean, sd: Math.sqrt(variance), n }
}

export function parseHumanRatings(source: string): Map<string, SpecimenRatings> {
  const [headers = [], ...rows] = parse(source, { bom: true, skip_empty_lines: true }) as string[][]
  const normalized = headers.map((header) => header.trim().toLowerCase())
  const imageCol = normalized.indexOf('image_id')
  if (imageCol === -1) return new Map()

  const variableCols = ratingVariables.map(({ key }) => ({
    key,
    index: normalized.indexOf(key),
  }))

  const buckets = new Map<string, Record<RatingVariable, number[]>>()

  for (const row of rows) {
    const rawId = row[imageCol]?.trim()
    if (!rawId) continue
    const numericId = Number(rawId)
    if (!Number.isFinite(numericId)) continue

    const specimenKey = formatSpecimenKeyFromImageId(numericId)
    let entry = buckets.get(specimenKey)
    if (!entry) {
      entry = {
        fear: [],
        disgust: [],
        approach_fear: [],
        approach_avoidance: [],
      }
      buckets.set(specimenKey, entry)
    }

    for (const { key, index } of variableCols) {
      if (index === -1) continue
      const rawValue = row[index]?.trim()
      if (!rawValue) continue
      const value = Number(rawValue)
      if (Number.isFinite(value)) {
        entry[key].push(value)
      }
    }
  }

  const results = new Map<string, SpecimenRatings>()
  for (const [specimenKey, entry] of buckets) {
    results.set(specimenKey, {
      fear: computeStats(entry.fear),
      disgust: computeStats(entry.disgust),
      approach_fear: computeStats(entry.approach_fear),
      approach_avoidance: computeStats(entry.approach_avoidance),
    })
  }
  return results
}
