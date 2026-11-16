import { useState } from 'react'
import { CsvEditor } from './components/CsvEditor'
import { SpecimenList } from './components/SpecimenList'
import { SpecimenPreview } from './components/SpecimenPreview'
import { ThemeSwitch } from './components/ThemeSwitch'
import { Button, Status } from './components/ui'
import { versionStem, versionTag } from './domain/dataset'
import type { Dataset } from './domain/dataset'
import { useCsv } from './hooks/useCsv'
import { useDataset } from './hooks/useDataset'
import { useSpecimenFilters } from './hooks/useSpecimenFilters'

type ViewMode = 'default' | 'gallery'

function Workspace({ dataset, view }: { dataset: Dataset; view: ViewMode }) {
  const { specimens, tables } = dataset
  const [showGrid, setShowGrid] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [versionSelection, setVersionSelection] = useState<{ id?: string; version: string }>({ version: 'v1' })
  const [csvPath, setCsvPath] = useState(tables[0]?.path)
  const csv = useCsv(tables.find(({ path }) => path === csvPath))
  const ratings = csv.document && csv.rows ? csv.document.acceptanceRatings(csv.rows) : undefined
  const specimen = specimens.find(({ id }) => id === selectedId)
    ?? specimens.find(({ image, models }) => image && models.length)
    ?? specimens[0]
  const defaultVersion = specimen?.models[0] ? versionTag(specimen.models[0].path) : 'v1'
  const version = versionSelection.id === specimen?.id ? versionSelection.version : defaultVersion
  const setVersion = (next: string) => setVersionSelection({ id: specimen?.id, version: next })

  const filters = useSpecimenFilters(specimens, specimen?.id, ratings)
  const isGallery = view === 'gallery'
  const gridColsClass = isGallery
    ? (sidebarCollapsed ? 'lg:grid-cols-gallery' : 'lg:grid-cols-gallery-open')
    : (sidebarCollapsed ? '' : 'lg:grid-cols-workspace')

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-wrap items-center gap-sm">
          {sidebarCollapsed && (
            <Button compact aria-expanded={false} onClick={() => setSidebarCollapsed(false)}>
              <span aria-hidden="true">»</span> Specimens ({filters.filtered.length})
            </Button>
          )}
          {specimen && (
            <p className="font-mono text-lg font-semibold">
              Specimen {versionStem(specimen.id, version)}
            </p>
          )}
        </div>
        {sidebarCollapsed && (
          <div className="flex items-center gap-xs" role="group" aria-label="Specimen navigation">
            <Button compact aria-label="Previous specimen" title="Previous specimen"
              disabled={!filters.previousSpecimen}
              onClick={() => filters.previousSpecimen && setSelectedId(filters.previousSpecimen.id)}>
              <span aria-hidden="true">←</span> Prev
            </Button>
            <Button compact aria-label="Next specimen" title="Next specimen"
              disabled={!filters.nextSpecimen}
              onClick={() => filters.nextSpecimen && setSelectedId(filters.nextSpecimen.id)}>
              Next <span aria-hidden="true">→</span>
            </Button>
          </div>
        )}
      </div>
      <div className={'grid items-start gap-md ' + gridColsClass}>
        {!sidebarCollapsed && (
          <SpecimenList
            totalCount={specimens.length}
            selected={specimen?.id}
            onSelect={setSelectedId}
            filters={filters}
            onCollapse={() => setSidebarCollapsed(true)}
          />
        )}
        {isGallery ? (
          <>
            <div className="min-w-0">
              {specimen ? (
                <SpecimenPreview
                  key={specimen.id}
                  specimen={specimen}
                  version={version}
                  onVersionChange={setVersion}
                  showGrid={showGrid}
                  onGridChange={setShowGrid}
                  large
                />
              ) : <Status>No images or models found.</Status>}
            </div>
            <CsvEditor
              files={tables}
              path={csvPath}
              onSelect={setCsvPath}
              csv={csv}
              specimen={specimen}
              version={version}
              onVersionChange={setVersion}
              variant="sidebar"
            />
          </>
        ) : (
          <div className="grid min-w-0 gap-md">
            {specimen ? (
              <SpecimenPreview
                key={specimen.id}
                specimen={specimen}
                version={version}
                onVersionChange={setVersion}
                showGrid={showGrid}
                onGridChange={setShowGrid}
              />
            ) : <Status>No images or models found.</Status>}
            <CsvEditor
              files={tables}
              path={csvPath}
              onSelect={setCsvPath}
              csv={csv}
              specimen={specimen}
              version={version}
              onVersionChange={setVersion}
              variant="table"
            />
          </div>
        )}
      </div>
    </>
  )
}

export default function App() {
  const { dataset, error } = useDataset()
  const [view, setView] = useState<ViewMode>('default')
  const modelCount = dataset?.specimens.reduce((count, item) => count + item.models.length, 0)

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-sm border-b border-line bg-surface px-md py-md sm:px-lg">
        <div className="flex flex-wrap items-center gap-md">
          <h1 className="text-xl font-semibold tracking-tight">3D Viewer</h1>
          <nav aria-label="View mode" className="flex items-center gap-xs">
            <Button aria-pressed={view === 'default'} onClick={() => setView('default')}>Default</Button>
            <Button aria-pressed={view === 'gallery'} onClick={() => setView('gallery')}>Gallery</Button>
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-md">
          {dataset && <p className="text-sm tabular-nums text-muted">
            {dataset.specimens.length} specimens · {modelCount} GLB models
          </p>}
          <ThemeSwitch />
        </div>
      </header>
      <main className="grid gap-md px-md py-lg sm:px-lg">
        {dataset ? <Workspace dataset={dataset} view={view} /> : <Status>{error ?? 'Loading research dataset…'}</Status>}
      </main>
    </>
  )
}

