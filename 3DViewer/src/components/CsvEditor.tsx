import { useState } from 'react'
import type { CsvDocument } from '../domain/csv'
import { fileName, specimenVersions, versionStem } from '../domain/dataset'
import type { Asset, Specimen } from '../domain/dataset'
import type { useCsv } from '../hooks/useCsv'
import { Button, Panel, SearchField, Status } from './ui'

const pageSize = 20

function nextVersionTag(versions: string[]) {
  const maxNum = versions.reduce((max, tag) => {
    const match = tag.match(/\d+/)
    return match ? Math.max(max, Number(match[0])) : max
  }, 1)
  return `v${maxNum + 1}`
}

function CsvCellField({
  document,
  rowIndex,
  column,
  value,
  multiline = false,
  onEdit,
}: {
  document: CsvDocument
  rowIndex: number
  column: number
  value: string
  multiline?: boolean
  onEdit: (row: number, column: number, value: string) => void
}) {
  const header = document.headers[column] || 'Column ' + (column + 1)
  const label = `${header}, row ${rowIndex + 1}`
  const options = document.columnOptions(column)

  if (options) {
    return (
      <select className="control w-full px-sm py-xs text-sm text-ink" value={value} aria-label={label}
        onChange={(event) => onEdit(rowIndex, column, event.target.value)}>
        <option value="">—</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
        {value && !options.includes(value) && <option value={value}>{value}</option>}
      </select>
    )
  }

  if (multiline && document.isMultilineColumn(column)) {
    return (
      <textarea rows={4} className="control w-full resize-y px-sm py-xs text-sm text-ink" value={value}
        aria-label={label} placeholder="Short documentation note for the research report…"
        onChange={(event) => onEdit(rowIndex, column, event.target.value)} />
    )
  }

  return (
    <input className="control w-full px-sm py-xs text-sm text-ink" value={value} aria-label={label}
      onChange={(event) => onEdit(rowIndex, column, event.target.value)} />
  )
}

function DraftStatus({ dirty, storageError }: { dirty: boolean; storageError: boolean }) {
  return (
    <p role="status" className="text-xs text-muted">
      {storageError ? 'Browser storage is unavailable. Export to keep your edits.'
        : dirty ? 'Draft saved in this browser.' : 'Edits are saved as a browser draft.'}
    </p>
  )
}

function CsvTable({
  file,
  specimen,
  version,
  onVersionChange,
  csv,
}: {
  file: Asset
  specimen: Specimen | undefined
  version: string
  onVersionChange: (version: string) => void
  csv: ReturnType<typeof useCsv>
}) {
  const { document, rows, error, dirty, storageError, edit, addVersionRow, reset } = csv
  const [query, setQuery] = useState('')
  const [onlySelected, setOnlySelected] = useState(false)
  const [page, setPage] = useState(0)
  if (error) return <Status>{error}</Status>
  if (!document || !rows) return <Status>Loading CSV…</Status>
  if (!document.headers.length) return <Status>This CSV is empty.</Status>

  const filenameColumn = document.column('file name')
  const specimenId = specimen?.id
  const allSpecimenIndices = document.matchingRowIndices(rows, specimenId)
  const activeVersionIndices = document.matchingRowIndices(rows, specimenId, version)
  const versions = specimen ? specimenVersions(specimen, document.versionsForSpecimen(rows, specimen.id)) : ['v1']
  const nextVer = nextVersionTag(versions)
  const term = query.trim().toLowerCase()
  const filtered = rows.map((cells, index) => ({ cells, index })).filter(({ cells, index }) =>
    (!onlySelected || allSpecimenIndices.has(index)) && cells.some((value) => value.toLowerCase().includes(term)))
  const lastPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1)
  const currentPage = Math.min(page, lastPage)
  const pageRows = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize)

  return (
    <>
      <div className="grid gap-sm border-b border-line p-md">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div className="flex flex-wrap items-center gap-sm">
            <div className="w-full sm:w-csv-search">
              <SearchField label="Search CSV" value={query} onChange={(value) => { setQuery(value); setPage(0) }} />
            </div>
            {filenameColumn >= 0 && specimenId && (
              <>
                <label className="flex items-center gap-xs text-sm text-muted">
                  <input type="checkbox" checked={onlySelected}
                    onChange={(event) => { setOnlySelected(event.target.checked); setPage(0) }} />
                  Selected specimen only
                </label>
                <Button compact onClick={() => {
                  addVersionRow(specimenId, nextVer)
                  onVersionChange(nextVer)
                }}>
                  + Add {nextVer} row
                </Button>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-xs">
            <Button disabled={!dirty} onClick={reset}>Reset edits</Button>
            <Button primary onClick={() => document.export(file.path, rows)}>Export CSV</Button>
          </div>
        </div>
        <DraftStatus dirty={dirty} storageError={storageError} />
      </div>
      {pageRows.length > 0 ? (
        <div className="overflow-x-auto" role="region" aria-label="CSV data" tabIndex={0}>
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-subtle">
              <tr>
                <th scope="col" className="w-row-number px-md py-sm text-xs font-medium text-muted">Row</th>
                {document.headers.map((header, index) =>
                  <th key={index} scope="col" className="min-w-csv-cell px-sm py-sm font-medium">{header}</th>)}
              </tr>
            </thead>
            <tbody>
              {pageRows.map(({ cells, index }) => (
                <tr key={index} className={activeVersionIndices.has(index) ? 'bg-selected' : allSpecimenIndices.has(index) ? 'bg-subtle' : undefined}>
                  <th scope="row" className="border-t border-line px-md py-xs font-mono text-xs font-normal text-muted">{index + 1}</th>
                  {cells.map((value, column) => (
                    <td key={column} className="border-t border-line px-sm py-xs">
                      <CsvCellField document={document} rowIndex={index} column={column} value={value} onEdit={edit} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Status>No CSV rows match your filters.</Status>}
      <div className="flex flex-wrap items-center justify-between gap-sm border-t border-line px-md py-sm">
        <p className="text-xs tabular-nums text-muted">
          {filtered.length ? `${currentPage * pageSize + 1}–${currentPage * pageSize + pageRows.length} of ${filtered.length} rows` : '0 rows'}
        </p>
        <div className="flex gap-xs">
          <Button disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</Button>
          <Button disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>Next</Button>
        </div>
      </div>
    </>
  )
}

function CsvSpecimenStack({
  file,
  specimen,
  version,
  onVersionChange,
  csv,
}: {
  file: Asset
  specimen: Specimen | undefined
  version: string
  onVersionChange: (version: string) => void
  csv: ReturnType<typeof useCsv>
}) {
  const { document, rows, error, dirty, storageError, edit, addVersionRow, reset } = csv
  if (error) return <Status>{error}</Status>
  if (!document || !rows) return <Status>Loading CSV…</Status>
  if (!document.headers.length) return <Status>This CSV is empty.</Status>

  const specimenId = specimen?.id
  const versions = specimen ? specimenVersions(specimen, document.versionsForSpecimen(rows, specimen.id)) : ['v1']
  const nextVer = nextVersionTag(versions)
  const matchingIndices = [...document.matchingRowIndices(rows, specimenId, version)]

  return (
    <>
      <div className="grid gap-xs border-b border-line bg-subtle px-md py-xs">
        <div className="flex flex-wrap items-center justify-between gap-xs">
          <span className="text-xs font-medium text-muted">Selected specimen only</span>
          {matchingIndices.length > 0 && (
            <span className="font-mono text-xs text-muted">
              {matchingIndices.map((idx) => `Row ${idx + 1}`).join(', ')}
            </span>
          )}
        </div>
        {specimenId && (
          <div className="flex flex-wrap items-center justify-between gap-xs">
            <div className="flex flex-wrap items-center gap-2xs" role="group" aria-label="Specimen version">
              {versions.map((ver) => (
                <Button key={ver} compact aria-pressed={version === ver} onClick={() => onVersionChange(ver)}>
                  {ver}
                </Button>
              ))}
            </div>
            <Button compact onClick={() => {
              addVersionRow(specimenId, nextVer)
              onVersionChange(nextVer)
            }}>
              + Add {nextVer}
            </Button>
          </div>
        )}
      </div>
      {matchingIndices.length > 0 ? (
        <div className="grid divide-y divide-line">
          {matchingIndices.map((rowIndex) => {
            const cells = rows[rowIndex]
            return (
              <div key={rowIndex} className="grid gap-sm p-md">
                {document.headers.map((header, column) => (
                  <label key={column} className="grid gap-2xs text-xs font-medium text-muted">
                    <span>{header || `Column ${column + 1}`}</span>
                    <CsvCellField
                      document={document}
                      rowIndex={rowIndex}
                      column={column}
                      value={cells[column] ?? ''}
                      multiline
                      onEdit={edit}
                    />
                  </label>
                ))}
              </div>
            )
          })}
        </div>
      ) : specimenId ? (
        <div className="grid gap-sm p-md">
          <p className="text-sm text-muted">
            No CSV row exists yet for <span className="font-mono">{versionStem(specimenId, version)}</span>.
          </p>
          <div>
            <Button primary onClick={() => addVersionRow(specimenId, version)}>
              Create row for {versionStem(specimenId, version)}
            </Button>
          </div>
        </div>
      ) : (
        <Status>Select a specimen to edit its CSV metadata.</Status>
      )}
      <div className="grid gap-xs border-t border-line p-md">
        <DraftStatus dirty={dirty} storageError={storageError} />
        <div className="flex flex-wrap items-center justify-between gap-xs">
          <Button disabled={!dirty} onClick={reset}>Reset edits</Button>
          <Button primary onClick={() => document.export(file.path, rows)}>Export CSV</Button>
        </div>
      </div>
    </>
  )
}

export function CsvEditor({
  files,
  path,
  onSelect,
  specimen,
  version,
  onVersionChange,
  csv,
  variant = 'table',
}: {
  files: Asset[]
  path: string | undefined
  onSelect: (path: string) => void
  specimen: Specimen | undefined
  version: string
  onVersionChange: (version: string) => void
  csv: ReturnType<typeof useCsv>
  variant?: 'table' | 'sidebar'
}) {
  const file = files.find((item) => item.path === path)
  return (
    <Panel title="CSV metadata" action={file && (
      <select aria-label="CSV file" value={path} onChange={(event) => onSelect(event.target.value)}
        className="control max-w-full px-xs py-xs text-sm">
        {files.map((asset) => <option value={asset.path} key={asset.path}>{fileName(asset.path)}</option>)}
      </select>
    )}>
      {!file ? (
        <Status>No CSV files found.</Status>
      ) : variant === 'sidebar' ? (
        <CsvSpecimenStack key={file.path} file={file} specimen={specimen} version={version} onVersionChange={onVersionChange} csv={csv} />
      ) : (
        <CsvTable key={file.path} file={file} specimen={specimen} version={version} onVersionChange={onVersionChange} csv={csv} />
      )}
    </Panel>
  )
}

