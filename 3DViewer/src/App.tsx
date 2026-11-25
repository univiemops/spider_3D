import { useEffect, useState } from 'react'
import { CsvEditor } from './components/CsvEditor'
import { GalleryExplorer } from './components/GalleryExplorer'
import { RatingsPanel } from './components/RatingsPanel'
import { ShortcutsInfo } from './components/ShortcutsInfo'
import { SpecimenList } from './components/SpecimenList'
import { SpecimenPreview } from './components/SpecimenPreview'
import { ThemeSwitch } from './components/ThemeSwitch'
import { Button, Status } from './components/ui'
import { nextVersionTag, specimenVersions, versionStem, versionTag } from './domain/dataset'
import type { Dataset } from './domain/dataset'
import { useCsv } from './hooks/useCsv'
import { useDataset } from './hooks/useDataset'
import { useRatings } from './hooks/useRatings'
import { useSpecimenFilters } from './hooks/useSpecimenFilters'

type ViewMode = 'default' | 'gallery'

function Workspace({
  dataset,
  view,
  onViewChange,
}: {
  dataset: Dataset
  view: ViewMode
  onViewChange: (view: ViewMode) => void
}) {
  const { specimens, tables, ratingsTable } = dataset
  const [showGrid, setShowGrid] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [csvCollapsed, setCsvCollapsed] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [versionSelection, setVersionSelection] = useState<{ id?: string; version: string }>({ version: 'v1' })
  const [csvPath, setCsvPath] = useState(tables[0]?.path)
  const csvFile = tables.find(({ path }) => path === csvPath)
  const csv = useCsv(csvFile)
  const { ratings } = useRatings(ratingsTable)
  const specimen = specimens.find(({ id }) => id === selectedId)
    ?? specimens.find(({ image, models }) => image && models.length)
    ?? specimens[0]
  const defaultVersion = specimen?.models[0] ? versionTag(specimen.models[0].path) : 'v1'
  const version = versionSelection.id === specimen?.id ? versionSelection.version : defaultVersion
  const setVersion = (next: string) => setVersionSelection({ id: specimen?.id, version: next })

  const filters = useSpecimenFilters(specimens, specimen?.id, csv.document, csv.rows, ratings)
  const specimenRatings = specimen ? ratings?.get(specimen.id.toLowerCase()) : undefined
  const showCsvSidebar = !csvCollapsed
  const gridColsClass = showCsvSidebar
    ? (sidebarCollapsed ? 'lg:grid-cols-gallery' : 'lg:grid-cols-gallery-open')
    : (sidebarCollapsed ? '' : 'lg:grid-cols-workspace')

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const mod = event.ctrlKey || event.metaKey
      if (mod && !event.altKey) {
        const key = event.key.toLowerCase()
        if (key === 'b') {
          event.preventDefault()
          setSidebarCollapsed((prev) => !prev)
          return
        }
        if (key === 's') {
          event.preventDefault()
          if (csvFile && csv.document && csv.rows) {
            csv.document.export(csvFile.path, csv.rows)
          }
          return
        }
        return
      }

      if (mod || event.altKey) return
      const target = event.target instanceof HTMLElement ? event.target : null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS' || target?.isContentEditable) {
        return
      }

      if (event.key === 'ArrowLeft') {
        if (filters.previousSpecimen) {
          event.preventDefault()
          setSelectedId(filters.previousSpecimen.id)
        }
        return
      }
      if (event.key === 'ArrowRight') {
        if (filters.nextSpecimen) {
          event.preventDefault()
          setSelectedId(filters.nextSpecimen.id)
        }
        return
      }
      if (event.key === '1') {
        event.preventDefault()
        onViewChange('default')
        return
      }
      if (event.key === '2') {
        event.preventDefault()
        onViewChange('gallery')
        return
      }
      if (event.key.toLowerCase() === 'v') {
        event.preventDefault()
        onViewChange(view === 'default' ? 'gallery' : 'default')
        return
      }
      if (event.key.toLowerCase() === 'm') {
        event.preventDefault()
        setCsvCollapsed((prev) => !prev)
        return
      }
      if (event.key.toLowerCase() === 'g') {
        event.preventDefault()
        setShowGrid((prev) => !prev)
        return
      }

      if (!specimen) return
      const csvVersions = csv.document && csv.rows ? csv.document.versionsForSpecimen(csv.rows, specimen.id) : []
      const versions = specimenVersions(specimen, csvVersions)
      const currentIdx = versions.indexOf(version)

      if (event.key === '[' && currentIdx > 0) {
        event.preventDefault()
        setVersionSelection({ id: specimen.id, version: versions[currentIdx - 1] })
        return
      }
      if (event.key === ']' && currentIdx >= 0 && currentIdx + 1 < versions.length) {
        event.preventDefault()
        setVersionSelection({ id: specimen.id, version: versions[currentIdx + 1] })
        return
      }
      if (event.key.toLowerCase() === 'n' || event.key === '+') {
        event.preventDefault()
        const nextVer = nextVersionTag(versions)
        csv.addVersionRow(specimen.id, nextVer)
        setVersionSelection({ id: specimen.id, version: nextVer })
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [csv, csvFile, filters.nextSpecimen, filters.previousSpecimen, onViewChange, specimen, version, view])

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
        <div className="flex flex-wrap items-center gap-xs">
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
          {csvCollapsed && (
            <Button compact aria-expanded={false} onClick={() => setCsvCollapsed(false)}>
              CSV metadata <span aria-hidden="true">«</span>
            </Button>
          )}
        </div>
      </div>
      <div className={'grid items-start gap-md ' + gridColsClass}>
        {!sidebarCollapsed && (
          <SpecimenList
            totalCount={specimens.length}
            selected={specimen?.id}
            onSelect={setSelectedId}
            filters={filters}
            ratings={ratings}
            onCollapse={() => setSidebarCollapsed(true)}
          />
        )}
        <div className="min-w-0">
          {view === 'gallery' ? (
            <GalleryExplorer
              specimens={filters.filtered}
              providers={filters.providers}
              selectedId={specimen?.id}
              selectedVersion={version}
              ratings={ratings}
              sortBy={filters.sortBy}
              onSelect={(id, ver) => {
                setSelectedId(id)
                if (ver) setVersionSelection({ id, version: ver })
              }}
              onOpenDefault={(id, ver) => {
                setSelectedId(id)
                if (ver) setVersionSelection({ id, version: ver })
                onViewChange('default')
              }}
            />
          ) : specimen ? (
            <SpecimenPreview
              key={specimen.id}
              specimen={specimen}
              version={version}
              onVersionChange={setVersion}
              showGrid={showGrid}
              onGridChange={setShowGrid}
              large
            />
          ) : (
            <Status>No images or models found.</Status>
          )}
        </div>
        {showCsvSidebar && (
          <div className="grid gap-md">
            <CsvEditor
              files={tables}
              path={csvPath}
              onSelect={setCsvPath}
              csv={csv}
              specimen={specimen}
              version={version}
              onVersionChange={setVersion}
              onCollapse={() => setCsvCollapsed(true)}
            />
            {ratingsTable && <RatingsPanel ratings={specimenRatings} />}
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
          <nav aria-label="View mode" className="flex flex-wrap items-center gap-xs">
            <Button aria-pressed={view === 'default'} onClick={() => setView('default')}>Default</Button>
            <Button aria-pressed={view === 'gallery'} onClick={() => setView('gallery')}>Gallery</Button>
            <ShortcutsInfo />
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
        {dataset ? <Workspace dataset={dataset} view={view} onViewChange={setView} /> : <Status>{error ?? 'Loading research dataset…'}</Status>}
      </main>
    </>
  )
}

