import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { ModelAppearance } from './ModelAppearance'

const thumbnailCache = new Map<string, string>()
const pendingRenders = new Map<string, Promise<string>>()
let renderer: WebGLRenderer | null = null
let queue: Promise<void> = Promise.resolve()

function getRenderer() {
  if (!renderer) {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(1)
    renderer.setSize(480, 360, false)
  }
  return renderer
}

async function renderGlbToUrl(url: string): Promise<string> {
  const cached = thumbnailCache.get(url)
  if (cached) return cached

  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not download GLB.')
  const buffer = await response.arrayBuffer()

  return new Promise<string>((resolve, reject) => {
    queue = queue.then(async () => {
      try {
        const loader = new GLTFLoader()
        const { scene: model } = await loader.parseAsync(buffer, '')
        const appearance = new ModelAppearance(model, '#949494', '#747474')
        const bounds = new Box3().setFromObject(model)
        if (bounds.isEmpty()) {
          appearance.dispose()
          throw new Error('Empty geometry.')
        }

        const sphere = bounds.getBoundingSphere(new Sphere())
        const center = sphere.center
        const radius = sphere.radius || 1

        const scene = new Scene()
        scene.add(new HemisphereLight(undefined, undefined, 2))
        const light = new DirectionalLight(undefined, 2.3)
        light.position.set(4, 6, 5)
        scene.add(light)
        scene.add(model)

        const camera = new PerspectiveCamera(42, 480 / 360)
        const vertical = camera.fov * Math.PI / 360
        const horizontal = Math.atan(Math.tan(vertical) * camera.aspect)
        const distance = (radius / Math.sin(Math.min(vertical, horizontal))) * 1.1
        camera.near = radius / 100
        camera.far = distance + radius * 24
        camera.updateProjectionMatrix()
        camera.position.copy(center).addScaledVector(new Vector3(1, 1.35, 1.6).normalize(), distance)
        camera.lookAt(center)

        const gl = getRenderer()
        gl.clear()
        gl.render(scene, camera)

        const dataUrl = gl.domElement.toDataURL('image/png')
        appearance.dispose()
        thumbnailCache.set(url, dataUrl)
        resolve(dataUrl)
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Render failed'))
      }
    })
  })
}

export function getCachedThumbnail(url: string): string | undefined {
  return thumbnailCache.get(url)
}

export function loadModelThumbnail(url: string): Promise<string> {
  const cached = thumbnailCache.get(url)
  if (cached) return Promise.resolve(cached)
  const existing = pendingRenders.get(url)
  if (existing) return existing

  const promise = renderGlbToUrl(url).finally(() => {
    pendingRenders.delete(url)
  })
  pendingRenders.set(url, promise)
  return promise
}
