import { parse } from 'csv-parse/browser/esm/sync'
import { fileName, specimenId, versionStem, versionTag } from './dataset'

const delimiters = [';', ',', '\t'] as const

export const acceptanceRatingOptions = [
  'Suitable',
  'Conditionally Suitable',
  'Unsuitable',
] as const

export const imageProcessingOptions = [
  'Optimized',
  'Optimization Off',
  'Sorted Out',
] as const

export const modelQualityOptions = [
  'Good',
  'Acceptable',
  'Poor / Failed',
] as const

const columnDropdownOptions: Record<string, readonly string[]> = {
  'acceptance rating': acceptanceRatingOptions,
  'image processing': imageProcessingOptions,
  'image optimization': imageProcessingOptions,
  '3d model quality': modelQualityOptions,
  '3d model qulaity': modelQualityOptions,
}

export class CsvDocument {
  readonly headers: string[]
  readonly rows: string[][]
  readonly delimiter: string

  constructor(source: string) {
    // Pick the separator from the header, ignoring delimiters inside quoted cells.
    const header = source.match(/^(?:"(?:[^"]|"")*"|[^"\r\n])*/)?.[0] ?? ''
    const fields = header.replace(/"(?:[^"]|"")*"/g, '')
    const count = (delimiter: string) => fields.split(delimiter).length
    this.delimiter = delimiters.reduce((best, candidate) => count(candidate) > count(best) ? candidate : best)
    const [headers = [], ...rows] = parse(source, { bom: true, delimiter: this.delimiter, skip_empty_lines: true }) as string[][]
    this.headers = headers
    this.rows = rows
  }

  column(name: string) {
    return this.headers.findIndex((header) => header.trim().toLowerCase() === name)
  }

  columnOptions(column: number): readonly string[] | undefined {
    const header = this.headers[column]?.trim().toLowerCase() ?? ''
    return columnDropdownOptions[header]
  }

  isMultilineColumn(column: number): boolean {
    const header = this.headers[column]?.trim().toLowerCase() ?? ''
    return header === 'notes' || header === 'documentation' || header === 'report notes'
  }

  matchingRowIndices(rows: string[][], specimen: string | undefined, version?: string): Set<number> {
    const filename = this.column('file name')
    if (filename < 0 || !specimen) return new Set()
    const targetSpecimen = specimen.toLowerCase()
    const targetVersion = version?.toLowerCase()
    const matched = new Set<number>()

    rows.forEach((row, index) => {
      const cell = row[filename] ?? ''
      if (specimenId(cell).toLowerCase() !== targetSpecimen) return
      if (!targetVersion || versionTag(cell) === targetVersion) {
        matched.add(index)
      }
    })
    return matched
  }

  versionsForSpecimen(rows: string[][], specimen: string | undefined): string[] {
    const filename = this.column('file name')
    if (filename < 0 || !specimen) return []
    const targetSpecimen = specimen.toLowerCase()
    const versions = new Set<string>()
    for (const row of rows) {
      const cell = row[filename] ?? ''
      if (specimenId(cell).toLowerCase() === targetSpecimen) {
        versions.add(versionTag(cell))
      }
    }
    return [...versions].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  }

  createVersionRow(rows: string[][], specimen: string, version: string): { afterIndex: number; row: string[] } {
    const filename = this.column('file name')
    const rating = this.column('acceptance rating')
    const allSpecimenRows = [...this.matchingRowIndices(rows, specimen)]
    const afterIndex = allSpecimenRows.at(-1) ?? rows.length - 1
    const baseRow = allSpecimenRows.length > 0 ? rows[allSpecimenRows[0]] : undefined
    const baseFile = filename >= 0 && baseRow ? baseRow[filename] : ''
    const extMatch = baseFile.match(/\.[^.]+$/)
    const ext = extMatch ? extMatch[0] : '.jpg'

    const row = this.headers.map((_, col) => {
      if (col === filename) return `${versionStem(specimen, version)}${ext}`
      if (col === rating && baseRow) return baseRow[rating] ?? ''
      return ''
    })
    return { afterIndex, row }
  }

  columnValues(rows: string[][], ...names: string[]) {
    const filename = this.column('file name')
    const targetCol = names.map((name) => this.column(name)).find((index) => index !== -1) ?? -1
    if (filename === -1 || targetCol === -1) return undefined

    const valuesBySpecimen = new Map<string, Set<string>>()
    for (const row of rows) {
      const id = specimenId(row[filename] ?? '').toLowerCase()
      const label = (row[targetCol] ?? '').trim()
      if (!id || !label) continue
      const values = valuesBySpecimen.get(id) ?? new Set<string>()
      values.add(label)
      valuesBySpecimen.set(id, values)
    }
    return valuesBySpecimen
  }

  acceptanceRatings(rows: string[][]) {
    return this.columnValues(rows, 'acceptance rating')
  }

  serialize(rows: string[][]) {
    const escape = (value: string) => value.includes(this.delimiter) || /["\r\n]/.test(value)
      ? '"' + value.replaceAll('"', '""') + '"'
      : value
    return [this.headers, ...rows].map((row) => row.map(escape).join(this.delimiter)).join('\r\n') + '\r\n'
  }

  export(path: string, rows: string[][]) {
    const url = URL.createObjectURL(new Blob([this.serialize(rows)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName(path).replace(/\.csv$/i, '-edited.csv')
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

