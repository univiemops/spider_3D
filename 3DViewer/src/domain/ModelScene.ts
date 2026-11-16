import {
  Box3, DirectionalLight, GridHelper, HemisphereLight, PerspectiveCamera, Scene, Sphere, Vector3, WebGLRenderer,
} from 'three'
import type { Object3D } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { ModelAppearance } from './ModelAppearance'
import type { Shading } from './ModelAppearance'

const gridDivisions = 12
const gridDiameterInRadii = 4
const gridClearanceInRadii = 0.002

export class ModelScene {
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(42, 1)
  private readonly renderer: WebGLRenderer
  private readonly controls: OrbitControls
  private readonly observer: ResizeObserver
  private readonly loader = new GLTFLoader()
  private readonly request = new AbortController()
  private readonly grid: GridHelper
  private readonly greyColor: string
  private readonly wireColor: string
  private model?: Object3D
  private appearance?: ModelAppearance
  private center = new Vector3()
  private radius = 0

  constructor(host: HTMLElement) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const canvas = this.renderer.domElement
    canvas.setAttribute('aria-label', 'Interactive 3D model')
    canvas.tabIndex = 0
    host.append(canvas)

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.addEventListener('change', this.render)
    this.controls.listenToKeyEvents(canvas)
    this.scene.add(new HemisphereLight(undefined, undefined, 2))
    const light = new DirectionalLight(undefined, 2.3)
    light.position.set(4, 6, 5)
    this.scene.add(light)

    const style = getComputedStyle(host)
    this.greyColor = style.getPropertyValue('--model-grey').trim()
    this.wireColor = style.getPropertyValue('--model-wire').trim()
    this.grid = new GridHelper(1, gridDivisions,
      style.getPropertyValue('--model-grid-axis').trim(),
      style.getPropertyValue('--model-grid-line').trim())
    this.grid.visible = false
    this.scene.add(this.grid)

    this.observer = new ResizeObserver(() => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      this.camera.aspect = width / height
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(width, height, false)
      this.render()
    })
    this.observer.observe(host)
  }

  async load(url: string) {
    const response = await fetch(url, { signal: this.request.signal })
    if (!response.ok) throw new Error('Could not download the GLB file.')
    const { scene: model } = await this.loader.parseAsync(await response.arrayBuffer(), '')
    const appearance = new ModelAppearance(model, this.greyColor, this.wireColor)
    if (this.request.signal.aborted) {
      appearance.dispose()
      return
    }
    const bounds = new Box3().setFromObject(model)
    if (bounds.isEmpty()) {
      appearance.dispose()
      throw new Error('This file contains no visible geometry.')
    }
    const sphere = bounds.getBoundingSphere(new Sphere())
    this.center.copy(sphere.center)
    this.radius = sphere.radius || 1
    this.grid.position.set(this.center.x, bounds.min.y - this.radius * gridClearanceInRadii, this.center.z)
    this.grid.scale.setScalar(this.radius * gridDiameterInRadii)
    this.model = model
    this.appearance = appearance
    this.scene.add(model)
    this.reset()
    return appearance.stats
  }

  setShading(shading: Shading) {
    if (!this.appearance) return
    this.appearance.apply(shading)
    this.render()
  }

  setGridVisible(visible: boolean) {
    this.grid.visible = visible
    if (this.model) this.render()
  }

  reset() {
    if (!this.model) return
    const vertical = this.camera.fov * Math.PI / 360
    const horizontal = Math.atan(Math.tan(vertical) * this.camera.aspect)
    const distance = this.radius / Math.sin(Math.min(vertical, horizontal)) * 1.1
    this.camera.near = this.radius / 100
    this.camera.far = distance + this.radius * 24
    this.camera.updateProjectionMatrix()
    this.camera.position.copy(this.center).addScaledVector(new Vector3(1, 1.35, 1.6).normalize(), distance)
    this.controls.target.copy(this.center)
    this.controls.minDistance = this.radius / 10
    this.controls.maxDistance = distance * 8
    this.controls.update()
    this.render()
  }

  private render = () => this.renderer.render(this.scene, this.camera)

  dispose() {
    this.request.abort()
    this.observer.disconnect()
    this.controls.dispose()
    this.grid.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
    this.appearance?.dispose()
  }
}

