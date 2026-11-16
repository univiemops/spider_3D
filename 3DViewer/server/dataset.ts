import { createReadStream } from 'node:fs'
import { readdir, realpath, stat } from 'node:fs/promises'
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

const endpoint = '/api/dataset'
const sections = ['data', 'models']
const formats: Record<string, { kind: string; mime: string }> = {
  '.jpg': { kind: 'image', mime: 'image/jpeg' },
  '.jpeg': { kind: 'image', mime: 'image/jpeg' },
  '.png': { kind: 'image', mime: 'image/png' },
  '.webp': { kind: 'image', mime: 'image/webp' },
  '.glb': { kind: 'model', mime: 'model/gltf-binary' },
  '.csv': { kind: 'csv', mime: 'text/csv; charset=utf-8' },
}

function isWithin(root: string, file: string) {
  const path = relative(root, file)
  return path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path)
}

async function scan(root: string, folder: string): Promise<{ path: string; kind: string; url: string }[]> {
  const entries = await readdir(join(root, folder), { withFileTypes: true })
  const groups = await Promise.all(entries.map(async (entry) => {
    const path = folder + '/' + entry.name
    if (entry.isDirectory()) return scan(root, path)
    const format = formats[extname(entry.name).toLowerCase()]
    if (!entry.isFile() || !format) return []
    return [{ path, kind: format.kind, url: endpoint + '/file/' + path.split('/').map(encodeURIComponent).join('/') }]
  }))
  return groups.flat()
}

class DatasetFolder {
  private readonly root: string

  constructor(root: string) {
    this.root = resolve(root)
  }

  async respond(request: IncomingMessage, response: ServerResponse, path: string) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }

    const root = await realpath(this.root)
    if (path === endpoint) {
      const directories = await readdir(root, { withFileTypes: true })
      const groups = await Promise.all(directories
        .filter((entry) => entry.isDirectory() && sections.includes(entry.name))
        .map((entry) => scan(root, entry.name)))
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      response.end(JSON.stringify({ files: groups.flat().sort((a, b) => a.path.localeCompare(b.path)) }))
      return
    }

    const parts = path.slice((endpoint + '/file/').length).split('/').map(decodeURIComponent)
    const format = formats[extname(parts.at(-1) ?? '').toLowerCase()]
    if (!path.startsWith(endpoint + '/file/') || !sections.includes(parts[0]) || !format ||
        parts.some((part) => !part || part === '.' || part === '..' || /[/\\:\0]/.test(part))) {
      response.writeHead(404).end()
      return
    }

    const file = await realpath(join(root, ...parts))
    const section = join(root, parts[0])
    const info = await stat(file)
    if (!isWithin(section, file) || !info.isFile() || extname(file).toLowerCase() !== extname(parts.at(-1)!).toLowerCase()) {
      response.writeHead(404).end()
      return
    }

    const tag = '"' + info.size + '-' + info.mtimeMs + '"'
    if (request.headers['if-none-match'] === tag) {
      response.writeHead(304, { ETag: tag }).end()
      return
    }
    response.writeHead(200, {
      'Content-Type': format.mime,
      'Content-Length': info.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      ETag: tag,
    })
    if (request.method === 'HEAD') {
      response.end()
      return
    }

    const stream = createReadStream(file)
    response.on('close', () => stream.destroy())
    stream.on('error', () => response.destroy())
    stream.pipe(response)
  }
}

export function datasetPlugin(root: string): Plugin {
  const folder = new DatasetFolder(root)
  function middleware(request: IncomingMessage, response: ServerResponse, next: () => void) {
    const path = request.url?.split('?')[0] ?? ''
    if (path !== endpoint && !path.startsWith(endpoint + '/')) {
      next()
      return
    }
    void folder.respond(request, response, path).catch((error: NodeJS.ErrnoException) => {
      const listing = path === endpoint
      const missing = error.code === 'ENOENT' || error.code === 'ENOTDIR' || error instanceof URIError
      response.writeHead(!listing && missing ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' })
      response.end(listing ? 'Could not read the dataset folder. Check DATASET_ROOT and folder permissions.' : 'Dataset file unavailable.')
    })
  }

  return {
    name: 'local-research-dataset',
    configureServer(server) { server.middlewares.use(middleware) },
    configurePreviewServer(server) { server.middlewares.use(middleware) },
  }
}

