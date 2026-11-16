import { useState } from 'react'
import { CsvEditor } from './components/CsvEditor'
import { SpecimenList } from './components/SpecimenList'
import { SpecimenPreview } from './components/SpecimenPreview'
import { ThemeSwitch } from './components/ThemeSwitch'
import { Status } from './components/ui'
import type { Dataset } from './domain/dataset'
import { useCsv } from './hooks/useCsv'
import { useDataset } from './hooks/useDataset'

function Workspace({ dataset }: { dataset: Dataset }) {
  const { specimens, tables } = dataset
  const [showGrid, setShowGrid] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [csvPath, setCsvPath] = useState(tables[0]?.path)
  const csv = useCsv(tables.find(({ path }) => path === csvPath))
  const ratings = csv.document && csv.rows ? csv.document.acceptanceRatings(csv.rows) : undefined
  const specimen = specimens.find(({ id }) => id === selectedId)
    ?? specimens.find(({ image, models }) => image && models.length)
    ?? specimens[0]

  return (
    <>
      {specimen && <p className="font-mono text-lg font-semibold">Specimen {specimen.id}</p>}
      <div className="grid items-start gap-md lg:grid-cols-workspace">
        <SpecimenList specimens={specimens} selected={specimen?.id} onSelect={setSelectedId} ratings={ratings} />
        <div className="grid min-w-0 gap-md">
          {specimen ? <SpecimenPreview key={specimen.id} specimen={specimen} showGrid={showGrid} onGridChange={setShowGrid} /> : <Status>No images or models found.</Status>}
          <CsvEditor files={tables} path={csvPath} onSelect={setCsvPath} csv={csv} specimen={specimen?.id} />
        </div>
      </div>
    </>
  )
}

export default function App() {
  const { dataset, error } = useDataset()
  const modelCount = dataset?.specimens.reduce((count, item) => count + item.models.length, 0)

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-sm border-b border-line bg-surface px-md py-md sm:px-lg">
        <h1 className="text-xl font-semibold tracking-tight">Scientific 3D Viewer</h1>
        <div className="flex flex-wrap items-center gap-md">
          {dataset && <p className="text-sm tabular-nums text-muted">
            {dataset.specimens.length} specimens · {modelCount} GLB models
          </p>}
          <ThemeSwitch />
        </div>
      </header>
      <main className="grid gap-md px-md py-lg sm:px-lg">
        {dataset ? <Workspace dataset={dataset} /> : <Status>{error ?? 'Loading research dataset…'}</Status>}
      </main>
    </>
  )
}

