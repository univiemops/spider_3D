import { useState } from 'react'
import { fileName, specimenId } from '../domain/dataset'
import type { Asset } from '../domain/dataset'
import type { useCsv } from '../hooks/useCsv'
import { Button, Panel, SearchField, Status } from './ui'

const pageSize = 20

function CsvTable({ file, specimen, csv }: { file: Asset; specimen: string | undefined; csv: ReturnType<typeof useCsv> }) {
  const { document, rows, error, dirty, storageError, edit, reset } = csv
  const [query, setQuery] = useState('')
  const [onlySelected, setOnlySelected] = useState(false)
  const [page, setPage] = useState(0)
  if (error) return <Status>{error}</Status>
  if (!document || !rows) return <Status>Loading CSV…</Status>
  if (!document.headers.length) return <Status>This CSV is empty.</Status>

  const filenameColumn = document.column('file name')
  const matching = (cells: string[]) => filenameColumn >= 0 && specimen &&
    specimenId(cells[filenameColumn]).toLowerCase() === specimen.toLowerCase()
  const term = query.trim().toLowerCase()
  const filtered = rows.map((cells, index) => ({ cells, index })).filter(({ cells }) =>
    (!onlySelected || matching(cells)) && cells.some((value) => value.toLowerCase().includes(term)))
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
            {filenameColumn >= 0 && specimen && <label className="flex items-center gap-xs text-sm text-muted">
              <input type="checkbox" checked={onlySelected}
                onChange={(event) => { setOnlySelected(event.target.checked); setPage(0) }} />
              Selected specimen only
            </label>}
          </div>
          <div className="flex flex-wrap items-center gap-xs">
            <Button disabled={!dirty} onClick={reset}>Reset edits</Button>
            <Button primary onClick={() => document.export(file.path, rows)}>Export CSV</Button>
          </div>
        </div>
        <p role="status" className="text-xs text-muted">
          {storageError ? 'Browser storage is unavailable. Export to keep your edits.'
            : dirty ? 'Draft saved in this browser.' : 'Edits are saved as a browser draft.'}
        </p>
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
                <tr key={index} className={matching(cells) ? 'bg-selected' : undefined}>
                  <th scope="row" className="border-t border-line px-md py-xs font-mono text-xs font-normal text-muted">{index + 1}</th>
                  {cells.map((value, column) => (
                    <td key={column} className="border-t border-line px-sm py-xs">
                      <input className="control w-full px-sm py-xs" value={value}
                        aria-label={`${document.headers[column] || 'Column ' + (column + 1)}, row ${index + 1}`}
                        onChange={(event) => edit(index, column, event.target.value)} />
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

export function CsvEditor({ files, path, onSelect, specimen, csv }: {
  files: Asset[]; path: string | undefined; onSelect: (path: string) => void
  specimen: string | undefined; csv: ReturnType<typeof useCsv>
}) {
  const file = files.find((item) => item.path === path)
  return (
    <Panel title="CSV metadata" action={file && (
      <select aria-label="CSV file" value={path} onChange={(event) => onSelect(event.target.value)}
        className="control max-w-full px-xs py-xs text-sm">
        {files.map((asset) => <option value={asset.path} key={asset.path}>{fileName(asset.path)}</option>)}
      </select>
    )}>
      {file ? <CsvTable key={file.path} file={file} specimen={specimen} csv={csv} /> : <Status>No CSV files found.</Status>}
    </Panel>
  )
}

