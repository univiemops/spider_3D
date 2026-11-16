import { Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, Texture } from 'three'
import type { Material, Object3D } from 'three'

export type Shading = 'lit' | 'unlit' | 'grey' | 'wireframe'
export type ModelStats = { vertices: number; textureResolutions: string[]; pbr: boolean }

export class ModelAppearance {
  readonly stats: ModelStats
  private readonly meshes = new Map<Mesh, Material | Material[]>()
  private readonly originals = new Set<Material>()
  private readonly textures = new Set<Texture>()
  private readonly unlit = new Map<Material, Material>()
  private readonly grey: MeshLambertMaterial
  private readonly wireframe: MeshBasicMaterial

  constructor(model: Object3D, grey: string, wire: string) {
    this.grey = new MeshLambertMaterial({ color: grey })
    this.wireframe = new MeshBasicMaterial({ color: wire, wireframe: true })
    let vertices = 0
    model.traverse((object) => {
      if (!(object instanceof Mesh)) return
      vertices += object.geometry.getAttribute('position')?.count ?? 0
      this.meshes.set(object, object.material)
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        this.originals.add(material)
      }
    })
    for (const material of this.originals) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) this.textures.add(value)
      }
    }

    const resolutions = new Set<string>()
    for (const texture of this.textures) {
      const { width, height } = texture
      if (width && height) resolutions.add(`${width} × ${height}`)
    }
    this.stats = {
      vertices,
      textureResolutions: [...resolutions],
      pbr: [...this.originals].some((material) => material instanceof MeshStandardMaterial),
    }
  }

  apply(shading: Shading) {
    for (const [mesh, original] of this.meshes) {
      mesh.material = Array.isArray(original)
        ? original.map((material) => this.materialFor(material, shading))
        : this.materialFor(original, shading)
    }
  }

  private materialFor(original: Material, shading: Shading) {
    switch (shading) {
      case 'lit': return original
      case 'grey': return this.grey
      case 'wireframe': return this.wireframe
      case 'unlit': {
        if (!(original instanceof MeshStandardMaterial)) return original
        const cached = this.unlit.get(original)
        if (cached) return cached
        const material = new MeshBasicMaterial({
          color: original.color,
          map: original.map,
          alphaMap: original.alphaMap,
          alphaTest: original.alphaTest,
          opacity: original.opacity,
          transparent: original.transparent,
          depthWrite: original.depthWrite,
          side: original.side,
          vertexColors: original.vertexColors,
        })
        this.unlit.set(original, material)
        return material
      }
    }
  }

  dispose() {
    const geometries = new Set([...this.meshes.keys()].map((mesh) => mesh.geometry))
    for (const geometry of geometries) geometry.dispose()
    for (const material of [...this.originals, ...this.unlit.values(), this.grey, this.wireframe]) material.dispose()
    const bitmaps = new Set<ImageBitmap>()
    for (const texture of this.textures) {
      if (texture.image instanceof ImageBitmap) bitmaps.add(texture.image)
      texture.dispose()
    }
    for (const bitmap of bitmaps) bitmap.close()
  }
}

