export type Asset = {
  path: string
  url: string
  kind: 'image' | 'model' | 'csv'
}

export type Specimen = {
  id: string
  image?: Asset
  images: Asset[]
  models: Asset[]
}

export function fileName(path: string) {
  return path.split('/').at(-1) ?? path
}

export function fileStem(path: string) {
  return fileName(path.trim().replaceAll('\\', '/')).replace(/\.[^.]+$/, '')
}

export function specimenId(path: string) {
  return fileStem(path).replace(/(?:_?v\d+|_r\d+)(?:[a-z0-9_-]*)?$/i, '')
}

export function versionTag(path: string) {
  const stem = fileStem(path)
  const base = specimenId(path)
  const raw = stem.slice(base.length).replace(/^_+/, '')
  return raw ? raw.toLowerCase() : 'v1'
}

export function versionStem(specimen: string, version: string) {
  const normalized = version.trim().replace(/^_+/, '').toLowerCase()
  return !normalized || normalized === 'v1' ? specimen : `${specimen}_${normalized}`
}

export function modelSource(asset: Asset) {
  return asset.path.split('/').at(-2) ?? fileName(asset.path)
}

export function modelLabel(asset: Asset, models: Asset[]) {
  const provider = modelSource(asset)
  const version = versionTag(asset.path)
  const hasMultipleVersions = models.some((item) => versionTag(item.path) !== 'v1')
    || models.filter((item) => modelSource(item) === provider).length > 1
  return hasMultipleVersions ? `${provider} (${version})` : provider
}

export function specimenVersions(specimen: Specimen, csvVersions: string[] = []) {
  const tags = new Set<string>(['v1'])
  for (const model of specimen.models) tags.add(versionTag(model.path))
  for (const image of specimen.images) tags.add(versionTag(image.path))
  for (const tag of csvVersions) tags.add(tag)
  return [...tags].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
}

export function nextVersionTag(versions: string[]) {
  const maxNum = versions.reduce((max, tag) => {
    const match = tag.match(/\d+/)
    return match ? Math.max(max, Number(match[0])) : max
  }, 1)
  return `v${maxNum + 1}`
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
      const entry = specimens.get(key) ?? { id, images: [], models: [] }
      if (file.kind === 'model') entry.models.push(file)
      if (file.kind === 'image') {
        const version = versionTag(file.path)
        const existingIndex = entry.images.findIndex((img) => versionTag(img.path) === version)
        const inAllFolder = file.path.split('/').includes('_All')
        if (existingIndex === -1) {
          entry.images.push(file)
        } else if (inAllFolder) {
          entry.images[existingIndex] = file
        }
        if (version === 'v1' && (!entry.image || inAllFolder)) {
          entry.image = file
        }
      }
      specimens.set(key, entry)
    }
    for (const entry of specimens.values()) {
      if (!entry.image && entry.images.length > 0) entry.image = entry.images[0]
      entry.models.sort((a, b) =>
        versionTag(a.path).localeCompare(versionTag(b.path), undefined, { numeric: true })
        || modelSource(a).localeCompare(modelSource(b), undefined, { numeric: true }))
    }
    this.specimens = [...specimens.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
  }

  static async load(signal: AbortSignal) {
    const { files } = JSON.parse(await fetchText('/api/dataset', signal)) as { files: Asset[] }
    return new Dataset(files)
  }
}

