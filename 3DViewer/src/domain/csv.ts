import { parse } from 'csv-parse/browser/esm/sync'
import { fileName, specimenId } from './dataset'

const delimiters = [';', ',', '\t'] as const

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

  acceptanceRatings(rows: string[][]) {
    const filename = this.column('file name')
    const rating = this.column('acceptance rating')
    if (filename === -1 || rating === -1) return undefined

    const ratings = new Map<string, Set<string>>()
    for (const row of rows) {
      const id = specimenId(row[filename]).toLowerCase()
      const label = row[rating].trim()
      if (!id || !label) continue
      const values = ratings.get(id) ?? new Set<string>()
      values.add(label)
      ratings.set(id, values)
    }
    return ratings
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

