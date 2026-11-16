export type Asset = {
  path: string
  url: string
  kind: 'image' | 'model' | 'csv'
}

export type Specimen = {
  id: string
  image?: Asset
  models: Asset[]
}

export function fileName(path: string) {
  return path.split('/').at(-1) ?? path
}

export function specimenId(path: string) {
  return fileName(path.trim().replaceAll('\\', '/')).replace(/\.[^.]+$/, '')
}

export function modelSource(asset: Asset) {
  return asset.path.split('/').at(-2) ?? fileName(asset.path)
}

export async function fetchText(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error((await response.text()) || 'Could not load the dataset file.')
  return response.text()
}

export class Dataset {
  readonly specimens: Specimen[]
  readonly tables: Asset[]

  constructor(files: Asset[]) {
    this.tables = files.filter((file) => file.kind === 'csv')
    const specimens = new Map<string, Specimen>()
    for (const file of files) {
      if (file.kind === 'csv') continue
      const id = specimenId(file.path)
      const key = id.toLowerCase()
      const entry = specimens.get(key) ?? { id, models: [] }
      if (file.kind === 'model') entry.models.push(file)
      if (file.kind === 'image' && (!entry.image || file.path.split('/').includes('_All'))) {
        entry.image = file
      }
      specimens.set(key, entry)
    }
    this.specimens = [...specimens.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
  }

  static async load(signal: AbortSignal) {
    const { files } = JSON.parse(await fetchText('/api/dataset', signal)) as { files: Asset[] }
    return new Dataset(files)
  }
}

