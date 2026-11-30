/**
 * Builds the playable station from the level data: surfaces, walls with doorway openings, sliding
 * doors, props, light fixtures and atmosphere. Also owns the runtime state that changes during the
 * demo (power phases, flicker, fans, wardrobe doors).
 */
import * as THREE from 'three'
import { PALETTE } from './config'
import { CollisionWorld } from './collision'
import { DOORS, LIGHTS, PROPS, ROOMS, WALLS, WARDROBES, type LightDef, type PropDef, type WallDef } from './level'
import {
  blobShadowTexture,
  concreteTexture,
  grateTexture,
  hazardTexture,
  metalTexture,
  paintedTexture,
  posterTexture,
  screenTexture,
  signTexture,
  tileTexture,
  woodTexture,
} from './textures'

export type PowerPhase = 0 | 1 | 2 | 3

type DoorRuntime = {
  id: string
  group: THREE.Group
  panels: THREE.Object3D[]
  slide: number
  target: number
  closedCollision: boolean
  axis: 'x' | 'z'
  width: number
  height: number
  kind: string
  /** Direction each panel travels when opening. */
  dirs: number[]
}

type LightRuntime = {
  def: LightDef
  fixture: THREE.Mesh
  /** Base intensity for the current phase (0 = off in this phase). */
  target: number
  seed: number
  /** Pool slot currently rendering this light, or -1. */
  slot: number
  /** Fade weight 0..1 so slot reassignment never pops. */
  weight: number
  wanted: boolean
}

/**
 * Number of real THREE.PointLights in the scene. It never changes at runtime: toggling light
 * visibility or count makes three.js rebuild every lit material's shader program, which caused
 * visible hitches (especially on Windows/ANGLE). The level's 25 authored lights are streamed into
 * this pool by proximity to the player instead.
 */
export const LIGHT_POOL_SIZE = 10

type WardrobeRuntime = {
  id: string
  group: THREE.Group
  door: THREE.Object3D
  x: number
  z: number
  rot: number
}

export class World {
  readonly scene: THREE.Scene
  readonly collision: CollisionWorld
  readonly doors = new Map<string, DoorRuntime>()
  readonly wardrobes = new Map<string, WardrobeRuntime>()
  readonly roomCenters = new Map<string, THREE.Vector3>()
  phase: PowerPhase = 0
  private readonly lights = new Map<string, LightRuntime>()
  private readonly pool: Array<{ light: THREE.PointLight; runtime: LightRuntime | null }> = []
  private poolTimer = 0
  private readonly lastPlayer = new THREE.Vector3(0, 0, 28)
  /** Global multiplier for authored light intensities (the demo was too dark). */
  private lightBoost = 0.85
  private readonly fans: Array<{ blades: THREE.Object3D; speed: number }> = []
  private readonly screens: Array<{ mesh: THREE.Mesh; dead: THREE.Material; live: THREE.Material; seed: number }> = []
  private readonly dust: THREE.Points
  private time = 0
  private readonly materials: Record<string, THREE.Material> = {}

  constructor(collision: CollisionWorld) {
    this.collision = collision
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x05070a)
    this.scene.fog = new THREE.FogExp2(0x05070a, 0.023)
    this.buildMaterials()
    this.buildAmbient()
    this.buildRooms()
    this.buildWalls()
    this.buildDoors()
    this.buildProps()
    this.buildWardrobes()
    this.buildLights()
    this.dust = this.buildDust()
    this.scene.add(this.dust)
    this.setPhase(0)
  }

  // ── materials ─────────────────────────────────────────────────────────────

  private buildMaterials(): void {
    const std = (opts: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(opts)
    this.materials.concrete = std({ map: concreteTexture(), roughness: 0.96, metalness: 0.02, color: 0xb9b6ae })
    this.materials.tile = std({ map: tileTexture(), roughness: 0.72, metalness: 0.06, color: 0xb0aca4 })
    this.materials.metal = std({ map: metalTexture(), roughness: 0.52, metalness: 0.72, color: 0x9aa2a8 })
    this.materials.painted = std({ map: paintedTexture(), roughness: 0.88, metalness: 0.03, color: 0xa9a48f })
    this.materials.wood = std({ map: woodTexture(), roughness: 0.9, metalness: 0.02, color: 0xa08256 })
    this.materials.rust = std({ map: metalTexture(), roughness: 0.85, metalness: 0.35, color: 0x8a5a38 })
    this.materials.grate = std({ map: grateTexture(), roughness: 0.7, metalness: 0.6, color: 0x8f959b })
    this.materials.hazard = std({ map: hazardTexture(), roughness: 0.85, metalness: 0.05 })
    this.materials.darkMetal = std({ color: 0x23272b, roughness: 0.55, metalness: 0.8 })
    this.materials.rubber = std({ color: 0x141618, roughness: 0.95, metalness: 0.05 })
    this.materials.ceiling = std({ color: 0x2c2d2b, roughness: 0.98, metalness: 0.02 })
    this.materials.glass = new THREE.MeshStandardMaterial({ color: 0x1a2a2e, roughness: 0.2, metalness: 0.4, transparent: true, opacity: 0.55 })
    this.materials.emissiveWarm = std({ color: 0xffd9a0, emissive: PALETTE.sodium, emissiveIntensity: 2.4, roughness: 0.4 })
    this.materials.emissiveRed = std({ color: 0xff4a3a, emissive: 0xff1a10, emissiveIntensity: 2.6, roughness: 0.5 })
    this.materials.emissiveGreen = std({ color: 0x9dffcf, emissive: 0x35ffa0, emissiveIntensity: 2.2, roughness: 0.4 })
    this.materials.emissiveCold = std({ color: 0xcfeaff, emissive: 0x7fc4ff, emissiveIntensity: 2, roughness: 0.4 })
    this.materials.puddle = new THREE.MeshStandardMaterial({ color: 0x0a1014, roughness: 0.08, metalness: 0.9, transparent: true, opacity: 0.85 })
    this.materials.black = std({ color: 0x0b0c0d, roughness: 0.95 })
    this.materials.blob = new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.85 })
  }

  private buildAmbient(): void {
    // Brighter than the first build: players reported the map looking empty/black.
    this.scene.add(new THREE.HemisphereLight(0x46505e, 0x0e0e10, 0.72))
    const fill = new THREE.AmbientLight(0x263446, 0.4)
    this.scene.add(fill)
  }

  private mat(kind: string): THREE.Material {
    return this.materials[kind] ?? this.materials.concrete
  }

  // ── geometry helpers ──────────────────────────────────────────────────────

  private plane(w: number, h: number, material: THREE.Material, uvScale = 0.42): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(w, h)
    const uv = geo.getAttribute('uv') as THREE.BufferAttribute
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * w * uvScale, uv.getY(i) * h * uvScale)
    uv.needsUpdate = true
    return new THREE.Mesh(geo, material)
  }

  private box(w: number, h: number, d: number, material: THREE.Material): THREE.Mesh {
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  }

  /**
   * Solid wall slab: a real box (visible from both sides, with thickness) whose UVs are scaled per
   * face so textures keep their metric size. Walls used to be single-sided planes, which made every
   * wall whose normal pointed away from the room invisible from inside it.
   */
  private slab(w: number, h: number, d: number, material: THREE.Material, uvScale = 0.42): THREE.Mesh {
    const geo = new THREE.BoxGeometry(w, h, d)
    const uv = geo.getAttribute('uv') as THREE.BufferAttribute
    // BoxGeometry face order: +x, -x, +y, -y, +z, -z (4 vertices each with one segment).
    const faces: Array<[number, number]> = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
    for (let f = 0; f < 6; f += 1) {
      const [fu, fv] = faces[f]
      for (let k = 0; k < 4; k += 1) {
        const i = f * 4 + k
        uv.setXY(i, uv.getX(i) * fu * uvScale, uv.getY(i) * fv * uvScale)
      }
    }
    uv.needsUpdate = true
    return new THREE.Mesh(geo, material)
  }

  private buildRooms(): void {
    for (const room of ROOMS) {
      const w = room.x1 - room.x0
      const d = room.z1 - room.z0
      const cx = (room.x0 + room.x1) / 2
      const cz = (room.z0 + room.z1) / 2
      this.roomCenters.set(room.id, new THREE.Vector3(cx, 0, cz))
      const floor = this.plane(w, d, this.mat(room.floor))
      floor.rotation.x = -Math.PI / 2
      floor.position.set(cx, room.floorY ?? 0, cz)
      floor.receiveShadow = false
      this.scene.add(floor)
      if (room.ceiling !== false) {
        const ceil = this.plane(w, d, this.materials.ceiling, 0.28)
        ceil.rotation.x = Math.PI / 2
        ceil.position.set(cx, room.height, cz)
        this.scene.add(ceil)
        // Structural beams every few metres give the ceiling depth.
        const step = 3.2
        const along = w > d ? 'x' : 'z'
        const span = along === 'x' ? w : d
        const count = Math.max(1, Math.floor(span / step))
        for (let i = 1; i < count; i += 1) {
          const t = -span / 2 + (i * span) / count
          const beam = this.box(along === 'x' ? 0.22 : w, 0.3, along === 'x' ? d : 0.22, this.materials.darkMetal)
          beam.position.set(along === 'x' ? cx + t : cx, room.height - 0.16, along === 'x' ? cz : cz + t)
          this.scene.add(beam)
        }
      }
    }
  }

  private buildWalls(): void {
    for (const wall of WALLS) this.buildWall(wall)
  }

  private buildWall(wall: WallDef): void {
    const thickness = wall.thickness ?? 0.3
    const horizontal = Math.abs(wall.z2 - wall.z1) < 1e-6
    const start = horizontal ? Math.min(wall.x1, wall.x2) : Math.min(wall.z1, wall.z2)
    const end = horizontal ? Math.max(wall.x1, wall.x2) : Math.max(wall.z1, wall.z2)
    const fixed = horizontal ? wall.z1 : wall.x1
    const material = this.mat(wall.kind ?? 'concrete')
    const openings = [...(wall.openings ?? [])].sort((a, b) => a.at - b.at)

    const segments: Array<[number, number]> = []
    let cursor = start
    for (const opening of openings) {
      const oStart = Math.max(start, opening.at - opening.width / 2)
      const oEnd = Math.min(end, opening.at + opening.width / 2)
      if (oStart > cursor) segments.push([cursor, oStart])
      cursor = Math.max(cursor, oEnd)
    }
    if (cursor < end) segments.push([cursor, end])

    for (const [a, b] of segments) {
      const len = b - a
      if (len < 0.02) continue
      // Visual slabs overlap by half a thickness at the wall's own ends so corners close; the
      // collision box keeps the authored extent (doorway widths must not shrink).
      const va = a <= start + 1e-6 ? a - thickness / 2 : a
      const vb = b >= end - 1e-6 ? b + thickness / 2 : b
      const mesh = this.slab(vb - va, wall.height, thickness, material)
      const mid = (va + vb) / 2
      if (horizontal) {
        mesh.position.set(mid, wall.height / 2, fixed)
      } else {
        mesh.rotation.y = Math.PI / 2
        mesh.position.set(fixed, wall.height / 2, mid)
      }
      this.scene.add(mesh)
      if (horizontal) this.collision.addBox(a, b, fixed - thickness / 2, fixed + thickness / 2)
      else this.collision.addBox(fixed - thickness / 2, fixed + thickness / 2, a, b)
    }

    for (const opening of openings) {
      const height = opening.height ?? 2.5
      const oStart = opening.at - opening.width / 2
      const oEnd = opening.at + opening.width / 2
      // Lintel above the doorway.
      if (wall.height - height > 0.05) {
        const lintel = this.slab(opening.width, wall.height - height, thickness, material)
        if (horizontal) lintel.position.set(opening.at, height + (wall.height - height) / 2, fixed)
        else {
          lintel.rotation.y = Math.PI / 2
          lintel.position.set(fixed, height + (wall.height - height) / 2, opening.at)
        }
        this.scene.add(lintel)
      }
      // Door jambs: thin frames that read as real thickness.
      const jamb = this.materials.darkMetal
      for (const edge of [oStart, oEnd]) {
        const frame = this.box(horizontal ? 0.1 : thickness + 0.08, height, horizontal ? thickness + 0.08 : 0.1, jamb)
        if (horizontal) frame.position.set(edge, height / 2, fixed)
        else frame.position.set(fixed, height / 2, edge)
        this.scene.add(frame)
      }
      const top = this.box(horizontal ? opening.width : thickness + 0.08, 0.1, horizontal ? thickness + 0.08 : opening.width, jamb)
      if (horizontal) top.position.set(opening.at, height, fixed)
      else top.position.set(fixed, height, opening.at)
      this.scene.add(top)
    }
  }

  private buildDoors(): void {
    for (const def of DOORS) {
      const group = new THREE.Group()
      group.position.set(def.x, 0, def.z)
      const panelMat = def.kind === 'gate' ? this.materials.rust : this.materials.metal
      const panels: THREE.Object3D[] = []
      const dirs: number[] = []
      if (def.kind === 'blast') {
        const panel = this.box(def.width, def.height, 0.34, this.materials.metal)
        // Open = raised into the ceiling slot; the escape drops it (slide 1 → 0).
        panel.position.y = def.height / 2 + def.height
        group.add(panel)
        panels.push(panel)
        dirs.push(1)
        // Warning chevrons on the blast door.
        const stripe = this.plane(def.width * 0.96, 0.5, this.materials.hazard)
        stripe.position.set(0, def.height * 0.55, 0.18)
        group.add(stripe)
      } else if (def.kind === 'elevator' || def.kind === 'gate') {
        for (const side of [-1, 1]) {
          const panel = this.box(def.width / 2, def.height, 0.16, panelMat)
          panel.position.set((side * def.width) / 4, def.height / 2, 0)
          group.add(panel)
          panels.push(panel)
          dirs.push(side)
        }
        if (def.kind === 'gate') {
          const stripe = this.plane(def.width * 0.94, 0.42, this.materials.hazard)
          stripe.position.set(0, 0.7, 0.1)
          group.add(stripe)
        }
      } else {
        const panel = this.box(def.width, def.height, 0.14, panelMat)
        panel.position.set(0, def.height / 2, 0)
        group.add(panel)
        panels.push(panel)
        dirs.push(1)
        const window = this.plane(def.width * 0.5, def.height * 0.32, this.materials.glass)
        window.position.set(0, def.height * 0.62, 0.08)
        group.add(window)
        const handle = this.box(0.05, 0.3, 0.06, this.materials.darkMetal)
        handle.position.set(def.width * 0.34, def.height * 0.45, 0.1)
        group.add(handle)
      }
      this.scene.add(group)
      const collider = def.kind === 'blast'
        ? this.collision.addBox(def.x - def.width / 2, def.x + def.width / 2, def.z - 0.25, def.z + 0.25, def.id)
        : def.axis === 'x'
          ? this.collision.addBox(def.x - def.width / 2, def.x + def.width / 2, def.z - 0.18, def.z + 0.18, def.id)
          : this.collision.addBox(def.x - 0.18, def.x + 0.18, def.z - def.width / 2, def.z + def.width / 2, def.id)
      // Auto doors and the blast door start open; everything else starts closed and solid.
      const startsOpen = def.kind === 'auto' || def.kind === 'blast'
      collider.active = !startsOpen
      this.doors.set(def.id, {
        id: def.id,
        group,
        panels,
        slide: startsOpen ? 1 : 0,
        target: startsOpen ? 1 : 0,
        closedCollision: def.kind !== 'auto',
        axis: def.axis,
        width: def.width,
        height: def.height,
        kind: def.kind,
        dirs,
      })
    }
  }

  // ── props ─────────────────────────────────────────────────────────────────

  private addSolid(x: number, z: number, w: number, d: number, rot = 0): void {
    const swapped = Math.abs(Math.sin(rot)) > 0.7
    const halfW = (swapped ? d : w) / 2
    const halfD = (swapped ? w : d) / 2
    this.collision.addBox(x - halfW, x + halfW, z - halfD, z + halfD)
  }

  private shadowBlob(parent: THREE.Object3D, w: number, d: number): void {
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, d * 1.5), this.materials.blob)
    blob.rotation.x = -Math.PI / 2
    blob.position.y = 0.012
    parent.add(blob)
  }

  private buildProps(): void {
    for (const prop of PROPS) this.buildProp(prop)
  }

  private buildProp(prop: PropDef): void {
    const group = new THREE.Group()
    group.position.set(prop.x, prop.y ?? 0, prop.z)
    group.rotation.y = prop.rot ?? 0
    const w = prop.w ?? 1
    const d = prop.d ?? 1
    const h = prop.h ?? 1
    const rot = prop.rot ?? 0

    switch (prop.type) {
      case 'crate': {
        const body = this.box(w, h, d, this.mat('wood'))
        body.position.y = h / 2
        group.add(body)
        const frameMat = this.materials.darkMetal
        for (const sx of [-1, 1]) {
          const edge = this.box(0.06, h * 0.98, 0.06, frameMat)
          edge.position.set((sx * w) / 2, h / 2, d / 2)
          group.add(edge)
          const edge2 = this.box(0.06, h * 0.98, 0.06, frameMat)
          edge2.position.set((sx * w) / 2, h / 2, -d / 2)
          group.add(edge2)
        }
        this.shadowBlob(group, w, d)
        this.addSolid(prop.x, prop.z, w, d, rot)
        break
      }
      case 'barrel': {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 14), this.mat('rust'))
        body.position.y = 0.52
        group.add(body)
        for (const y of [0.24, 0.8]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.025, 6, 16), this.materials.darkMetal)
          ring.rotation.x = Math.PI / 2
          ring.position.y = y
          group.add(ring)
        }
        this.shadowBlob(group, 0.9, 0.9)
        this.addSolid(prop.x, prop.z, 0.75, 0.75)
        break
      }
      case 'bench': {
        const seat = this.box(w, 0.09, 0.5, this.mat('wood'))
        seat.position.y = 0.46
        group.add(seat)
        for (const sx of [-1, 1]) {
          const leg = this.box(0.09, 0.46, 0.42, this.materials.darkMetal)
          leg.position.set((sx * (w - 0.3)) / 2, 0.23, 0)
          group.add(leg)
        }
        const back = this.box(w, 0.34, 0.08, this.mat('wood'))
        back.position.set(0, 0.78, -0.24)
        group.add(back)
        this.shadowBlob(group, w, 0.7)
        this.addSolid(prop.x, prop.z, w, 0.6, rot)
        break
      }
      case 'desk': {
        const top = this.box(w, 0.08, d, this.mat('wood'))
        top.position.y = h
        group.add(top)
        const body = this.box(w * 0.96, h - 0.08, d * 0.9, this.materials.darkMetal)
        body.position.y = (h - 0.08) / 2
        group.add(body)
        this.shadowBlob(group, w, d)
        this.addSolid(prop.x, prop.z, w, d, rot)
        break
      }
      case 'chair': {
        const seat = this.box(0.48, 0.07, 0.48, this.materials.darkMetal)
        seat.position.y = 0.46
        group.add(seat)
        const back = this.box(0.48, 0.5, 0.07, this.materials.darkMetal)
        back.position.set(0, 0.72, -0.22)
        group.add(back)
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), this.materials.darkMetal)
        stem.position.y = 0.22
        group.add(stem)
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12), this.materials.darkMetal)
        base.position.y = 0.03
        group.add(base)
        this.shadowBlob(group, 0.7, 0.7)
        break
      }
      case 'locker': {
        const body = this.box(0.9, 2.05, 0.55, this.mat('metal'))
        body.position.y = 1.02
        group.add(body)
        const vent = this.plane(0.42, 0.5, this.mat('grate'))
        vent.position.set(0, 1.65, 0.281)
        group.add(vent)
        const handle = this.box(0.04, 0.18, 0.05, this.materials.darkMetal)
        handle.position.set(0.33, 1.05, 0.3)
        group.add(handle)
        this.shadowBlob(group, 0.9, 0.6)
        this.addSolid(prop.x, prop.z, 0.9, 0.55, rot)
        break
      }
      case 'shelf':
      case 'shelfSmall': {
        const height = prop.type === 'shelf' ? 2 : 1.25
        for (let i = 0; i < (prop.type === 'shelf' ? 4 : 3); i += 1) {
          const shelf = this.box(w, 0.05, d, this.mat('metal'))
          shelf.position.y = 0.25 + (i * (height - 0.25)) / 3
          group.add(shelf)
        }
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const post = this.box(0.06, height, 0.06, this.materials.darkMetal)
            post.position.set((sx * w) / 2, height / 2, (sz * d) / 2)
            group.add(post)
          }
        }
        this.addSolid(prop.x, prop.z, w, d, rot)
        break
      }
      case 'cabinet': {
        const body = this.box(w, h, d, this.mat('metal'))
        body.position.y = h / 2
        group.add(body)
        for (let i = 0; i < 3; i += 1) {
          const drawer = this.box(w * 0.9, 0.04, 0.02, this.materials.darkMetal)
          drawer.position.set(0, 0.3 + i * (h / 3.6), d / 2 + 0.01)
          group.add(drawer)
        }
        this.addSolid(prop.x, prop.z, w, d, rot)
        break
      }
      case 'trainCar': {
        const body = this.box(w, h, d, this.mat('metal'))
        body.position.y = h / 2 + 0.5
        group.add(body)
        const colorMat = new THREE.MeshStandardMaterial({ color: prop.color ?? 0x2e4657, roughness: 0.72, metalness: 0.4 })
        const skin = this.box(w + 0.04, h * 0.86, d + 0.02, colorMat)
        skin.position.y = h / 2 + 0.62
        group.add(skin)
        // Window band.
        for (const side of [-1, 1]) {
          const band = this.plane(d * 0.9, 0.5, this.materials.glass)
          band.rotation.y = (side * Math.PI) / 2
          band.position.set((side * (w + 0.05)) / 2, h * 0.72, 0)
          group.add(band)
        }
        // Bogies.
        for (const sz of [-1, 1]) {
          for (const sx of [-1, 1]) {
            const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12), this.materials.darkMetal)
            wheel.rotation.z = Math.PI / 2
            wheel.position.set((sx * w) / 2.3, 0.42, (sz * d) / 2.6)
            group.add(wheel)
          }
        }
        // Sliding door recess.
        const door = this.plane(w * 0.55, h * 0.62, this.materials.darkMetal)
        door.position.set(0, h * 0.36, d / 2 + 0.03)
        group.add(door)
        this.shadowBlob(group, w * 1.2, d)
        this.addSolid(prop.x, prop.z, w, d, rot)
        break
      }
      case 'generator': {
        const body = this.box(1.7, 1.75, 1.15, this.mat('metal'))
        body.position.y = 0.9
        group.add(body)
        const head = this.box(1.8, 0.18, 1.2, this.materials.darkMetal)
        head.position.y = 1.82
        group.add(head)
        const panel = this.plane(0.8, 0.5, this.mat('hazard'))
        panel.position.set(0, 1.05, 0.59)
        group.add(panel)
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), new THREE.MeshBasicMaterial({ map: screenTexture('generator'), toneMapped: false }))
        screen.position.set(0.52, 1.32, 0.59)
        group.add(screen)
        this.screens.push({ mesh: screen, live: screen.material as THREE.Material, dead: new THREE.MeshBasicMaterial({ color: 0x0a0b0b }), seed: prop.x })
        for (const sx of [-0.55, 0.55]) {
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), this.mat('rust'))
          pipe.position.set(sx, 2.1, -0.3)
          group.add(pipe)
        }
        const grill = this.plane(0.9, 0.5, this.mat('grate'))
        grill.rotation.x = -Math.PI / 2
        grill.position.set(0, 0.02, 0.1)
        group.add(grill)
        this.shadowBlob(group, 1.9, 1.3)
        this.addSolid(prop.x, prop.z, 1.8, 1.25, rot)
        break
      }
      case 'terminal': {
        const shell = this.box(w, h, d, this.materials.darkMetal)
        shell.position.y = h / 2
        group.add(shell)
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.78, h * 0.62), new THREE.MeshBasicMaterial({ map: screenTexture('terminal'), toneMapped: false }))
        screen.position.set(0, h * 0.58, d / 2 + 0.01)
        group.add(screen)
        this.screens.push({ mesh: screen, live: screen.material as THREE.Material, dead: new THREE.MeshBasicMaterial({ color: 0x0a0b0b }), seed: prop.z })
        const keys = this.box(w * 0.8, 0.04, 0.18, this.materials.darkMetal)
        keys.position.set(0, 0.03, d / 2 + 0.1)
        group.add(keys)
        break
      }
      case 'breaker': {
        const box = this.box(0.9, 1.2, 0.24, this.mat('metal'))
        box.position.y = 1.45
        group.add(box)
        const stripes = this.plane(0.8, 0.2, this.mat('hazard'))
        stripes.position.set(0, 1.9, 0.13)
        group.add(stripes)
        for (let i = 0; i < 4; i += 1) {
          const lever = this.box(0.09, 0.2, 0.08, this.materials.darkMetal)
          lever.position.set(-0.28 + i * 0.19, 1.32, 0.16)
          lever.rotation.x = -0.3
          group.add(lever)
        }
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), this.materials.emissiveRed)
        lamp.position.set(0.33, 1.95, 0.14)
        group.add(lamp)
        break
      }
      case 'crank': {
        const plate = this.box(0.5, 0.5, 0.12, this.materials.darkMetal)
        plate.position.y = 1.15
        group.add(plate)
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 20), this.mat('rust'))
        wheel.position.set(0, 1.15, 0.1)
        group.add(wheel)
        for (let i = 0; i < 3; i += 1) {
          const spoke = this.box(0.03, 0.6, 0.03, this.mat('rust'))
          spoke.position.set(0, 1.15, 0.1)
          spoke.rotation.z = (i * Math.PI) / 3
          group.add(spoke)
        }
        break
      }
      case 'console': {
        const desk = this.box(1.5, 0.9, 0.9, this.materials.darkMetal)
        desk.position.y = 0.45
        group.add(desk)
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.72), new THREE.MeshBasicMaterial({ map: screenTexture('systems'), toneMapped: false }))
        screen.position.set(0, 1.3, 0.05)
        screen.rotation.x = -0.18
        group.add(screen)
        this.screens.push({ mesh: screen, live: screen.material as THREE.Material, dead: new THREE.MeshBasicMaterial({ color: 0x0a0b0b }), seed: prop.x * 3 })
        const frame = this.box(1.32, 0.82, 0.08, this.materials.darkMetal)
        frame.position.set(0, 1.3, -0.02)
        frame.rotation.x = -0.18
        group.add(frame)
        this.shadowBlob(group, 1.5, 1)
        this.addSolid(prop.x, prop.z, 1.5, 0.9, rot)
        break
      }
      case 'server': {
        const body = this.box(w, h, 0.9, this.materials.darkMetal)
        body.position.y = h / 2
        group.add(body)
        for (let i = 0; i < 9; i += 1) {
          const led = this.box(0.04, 0.04, 0.02, i % 3 === 0 ? this.materials.emissiveGreen : this.materials.emissiveRed)
          led.position.set(-w / 2 + 0.14 + (i % 3) * 0.12, 0.35 + Math.floor(i / 3) * 0.4, 0.46)
          group.add(led)
        }
        const vent = this.plane(w * 0.7, 0.3, this.mat('grate'))
        vent.position.set(0, h * 0.8, 0.46)
        group.add(vent)
        this.addSolid(prop.x, prop.z, w, 0.9, rot)
        break
      }
      case 'monitorBank': {
        const frame = this.box(w, h, 0.4, this.materials.darkMetal)
        frame.position.y = 1.1 + h / 2
        group.add(frame)
        const cols = 4
        for (let i = 0; i < cols; i += 1) {
          const screen = new THREE.Mesh(new THREE.PlaneGeometry(w / cols - 0.12, h * 0.62), new THREE.MeshBasicMaterial({ map: screenTexture(i === 1 ? 'dead' : 'security'), toneMapped: false }))
          screen.position.set(-w / 2 + (i + 0.5) * (w / cols), 1.1 + h * 0.58, 0.21)
          group.add(screen)
        }
        break
      }
      case 'whiteboard': {
        const board = this.plane(w, h, new THREE.MeshStandardMaterial({ map: posterTexture('OCORRÊNCIAS', ['02:41  porta 4', '02:47  câmara 4', '02:59  ?', '03:00  turno']), roughness: 0.5 }))
        board.position.y = 1.7
        group.add(board)
        break
      }
      case 'sign': {
        const variant = /SAÍDA/i.test(prop.text ?? '') ? 'exit' : /ALTA|AVISO|SEQUÊNCIA/i.test(prop.text ?? '') ? 'warning' : 'plate'
        const mesh = this.plane(w, h, new THREE.MeshStandardMaterial({ map: signTexture(prop.text ?? '', variant, prop.sub ?? ''), roughness: 0.7, metalness: 0.15, emissive: 0x1a1a16, emissiveIntensity: 0.6 }))
        mesh.position.y = 0
        group.add(mesh)
        break
      }
      case 'emergencyLamp': {
        const body = this.box(0.24, 0.16, 0.16, this.materials.darkMetal)
        group.add(body)
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), this.materials.emissiveRed)
        lens.position.z = 0.09
        group.add(lens)
        break
      }
      case 'lamp': {
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 4), this.materials.black)
        cable.position.y = 0.35
        group.add(cable)
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.28, 10, 1, true), this.materials.darkMetal)
        shade.position.y = -0.02
        group.add(shade)
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), this.materials.emissiveWarm)
        bulb.position.y = -0.14
        group.add(bulb)
        break
      }
      case 'pipeRun': {
        const len = w
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry((prop.h ?? 0.16) / 2, (prop.h ?? 0.16) / 2, len, 8), this.mat('rust'))
        pipe.rotation.z = Math.PI / 2
        pipe.position.y = prop.y ?? 2.6
        group.add(pipe)
        for (let i = -2; i <= 2; i += 1) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry((prop.h ?? 0.16) / 1.6, 0.02, 5, 10), this.materials.darkMetal)
          ring.rotation.y = Math.PI / 2
          ring.position.set((i * len) / 5, prop.y ?? 2.6, 0)
          group.add(ring)
        }
        break
      }
      case 'duct': {
        const body = this.box(w, h, 0.9, this.mat('metal'))
        body.position.y = prop.y ?? 2.6
        group.add(body)
        const grill = this.plane(w * 0.7, h * 0.7, this.mat('grate'))
        grill.rotation.x = -Math.PI / 2
        grill.position.y = (prop.y ?? 2.6) + h / 2 + 0.01
        group.add(grill)
        break
      }
      case 'grate': {
        const mesh = this.plane(w, d, this.mat('grate'))
        mesh.rotation.x = -Math.PI / 2
        mesh.position.y = 0.02
        group.add(mesh)
        break
      }
      case 'fan': {
        const housing = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.7, 24, 1, true), this.mat('metal'))
        housing.rotation.x = Math.PI / 2
        housing.position.set(0, h / 2, 0.2)
        group.add(housing)
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.35, 12), this.materials.darkMetal)
        hub.rotation.x = Math.PI / 2
        hub.position.set(0, h / 2, 0.2)
        group.add(hub)
        const blades = new THREE.Group()
        blades.position.set(0, h / 2, 0.25)
        for (let i = 0; i < 5; i += 1) {
          const blade = this.box(0.34, 1.5, 0.05, this.materials.darkMetal)
          blade.position.y = 0.75
          blade.rotation.z = 0.4
          const holder = new THREE.Group()
          holder.rotation.z = (i * Math.PI * 2) / 5
          holder.add(blade)
          blades.add(holder)
        }
        group.add(blades)
        this.fans.push({ blades, speed: 0 })
        const guard = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - 0.1, 0.04, 6, 24), this.mat('rust'))
        guard.position.set(0, h / 2, 0.5)
        group.add(guard)
        this.addSolid(prop.x, prop.z, w, 0.8, rot)
        break
      }
      case 'hazard': {
        const mesh = this.plane(w, d, this.mat('hazard'))
        mesh.rotation.x = -Math.PI / 2
        mesh.position.y = 0.015
        group.add(mesh)
        break
      }
      case 'puddle': {
        const mesh = this.plane(w, d, this.materials.puddle)
        mesh.rotation.x = -Math.PI / 2
        mesh.position.y = 0.018
        group.add(mesh)
        break
      }
      case 'cables': {
        for (let i = 0; i < 3; i += 1) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-w / 2, 0.03, i * 0.12 - 0.12),
            new THREE.Vector3(-w / 4, 0.02, i * 0.2),
            new THREE.Vector3(w / 4, 0.03, i * 0.05),
            new THREE.Vector3(w / 2, 0.02, i * 0.15),
          ])
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.022, 5, false), this.materials.black)
          group.add(tube)
        }
        break
      }
      case 'pallet': {
        for (let i = 0; i < 5; i += 1) {
          const plank = this.box(1.1, 0.04, 0.16, this.mat('wood'))
          plank.position.set(0, 0.1, -0.42 + i * 0.21)
          group.add(plank)
        }
        for (const sz of [-0.4, 0, 0.4]) {
          const beam = this.box(1.1, 0.1, 0.1, this.mat('wood'))
          beam.position.set(0, 0.05, sz)
          group.add(beam)
        }
        break
      }
      case 'reel': {
        for (const sz of [-0.3, 0.3]) {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 18), this.mat('wood'))
          disc.rotation.x = Math.PI / 2
          disc.position.set(0, 0.62, sz)
          group.add(disc)
        }
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 12), this.materials.black)
        core.rotation.x = Math.PI / 2
        core.position.y = 0.62
        group.add(core)
        this.addSolid(prop.x, prop.z, 1.2, 0.8)
        break
      }
      case 'cone': {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 10), new THREE.MeshStandardMaterial({ color: 0xd85a1a, roughness: 0.8 }))
        cone.position.y = 0.31
        group.add(cone)
        const base = this.box(0.44, 0.04, 0.44, this.materials.darkMetal)
        base.position.y = 0.02
        group.add(base)
        break
      }
      case 'toolbox': {
        const body = this.box(0.7, 0.28, 0.36, new THREE.MeshStandardMaterial({ color: 0x8c2f24, roughness: 0.6, metalness: 0.3 }))
        body.position.y = 0.14
        group.add(body)
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 5, 10), this.materials.darkMetal)
        handle.rotation.x = Math.PI / 2
        handle.position.y = 0.34
        group.add(handle)
        if (prop.item) this.addItemVisual(group, prop.item, 0.42)
        break
      }
      case 'pickup': {
        this.addItemVisual(group, prop.item ?? 'fuse', 0)
        break
      }
      case 'note': {
        const paper = this.plane(0.3, 0.4, new THREE.MeshStandardMaterial({ color: 0xd8d0b4, roughness: 0.9, side: THREE.DoubleSide }))
        paper.rotation.x = -Math.PI / 2
        paper.rotation.z = 0.2
        paper.position.y = 0.012
        group.add(paper)
        break
      }
      case 'radioCharger': {
        const base = this.box(0.7, 0.12, 0.4, this.materials.darkMetal)
        base.position.y = 0.06
        group.add(base)
        for (let i = 0; i < 2; i += 1) {
          const radio = this.box(0.12, 0.22, 0.08, this.materials.black)
          radio.position.set(-0.18 + i * 0.36, 0.24, 0)
          group.add(radio)
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), this.materials.emissiveGreen)
          led.position.set(-0.18 + i * 0.36, 0.33, 0.05)
          group.add(led)
        }
        break
      }
      case 'keypad': {
        const body = this.box(0.28, 0.42, 0.08, this.materials.darkMetal)
        body.position.y = 1.35
        group.add(body)
        for (let i = 0; i < 9; i += 1) {
          const key = this.box(0.05, 0.05, 0.02, this.materials.metal)
          key.position.set(-0.07 + (i % 3) * 0.07, 1.45 - Math.floor(i / 3) * 0.07, 0.05)
          group.add(key)
        }
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), this.materials.emissiveRed)
        led.position.set(0.1, 1.53, 0.05)
        group.add(led)
        break
      }
      case 'sealedDoor': {
        const door = this.box(prop.w ?? 1.5, prop.h ?? 2.2, 0.12, this.mat('metal'))
        door.position.y = (prop.h ?? 2.2) / 2
        group.add(door)
        const frameMat = this.materials.darkMetal
        const top = this.box((prop.w ?? 1.5) + 0.18, 0.1, 0.16, frameMat)
        top.position.y = (prop.h ?? 2.2) + 0.05
        group.add(top)
        for (const sx of [-1, 1]) {
          const side = this.box(0.09, (prop.h ?? 2.2) + 0.1, 0.16, frameMat)
          side.position.set((sx * ((prop.w ?? 1.5) + 0.1)) / 2, (prop.h ?? 2.2) / 2, 0)
          group.add(side)
        }
        const plate = this.plane(0.34, 0.16, new THREE.MeshStandardMaterial({ color: 0x3a3d3c, roughness: 0.8 }))
        plate.position.set(0, 1.55, 0.07)
        group.add(plate)
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), this.materials.emissiveRed)
        led.position.set(0, 1.34, 0.07)
        group.add(led)
        break
      }
      case 'barrier': {
        const bar = this.box(1.6, 0.08, 0.06, this.mat('hazard'))
        bar.position.y = 0.95
        group.add(bar)
        for (const sx of [-1, 1]) {
          const leg = this.box(0.06, 0.95, 0.5, this.materials.darkMetal)
          leg.position.set((sx * 0.7), 0.48, 0)
          group.add(leg)
        }
        break
      }
      case 'valve': {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 6, 16), this.mat('rust'))
        wheel.position.y = 1.2
        group.add(wheel)
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 6), this.materials.darkMetal)
        stem.position.set(0, 1.2, -0.12)
        stem.rotation.x = Math.PI / 2
        group.add(stem)
        break
      }
      default:
        break
    }
    this.scene.add(group)
  }

  private addItemVisual(parent: THREE.Object3D, item: 'fuse' | 'wrench' | 'key' | 'radio', y: number): void {
    const group = new THREE.Group()
    group.position.y = y
    if (item === 'fuse') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xd8c9a0, roughness: 0.5 }))
      group.add(body)
      for (const sy of [-0.1, 0.1]) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10), this.materials.metal)
        cap.position.y = sy
        group.add(cap)
      }
    } else if (item === 'wrench') {
      const handle = this.box(0.05, 0.02, 0.3, this.materials.metal)
      group.add(handle)
      const head = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 5, 10), this.materials.metal)
      head.rotation.x = Math.PI / 2
      head.position.z = 0.17
      group.add(head)
    } else if (item === 'key') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 5, 10), this.materials.emissiveGreen)
      ring.rotation.x = Math.PI / 2
      group.add(ring)
      const shaft = this.box(0.015, 0.01, 0.14, this.materials.emissiveGreen)
      shaft.position.z = 0.09
      group.add(shaft)
    } else {
      const body = this.box(0.1, 0.18, 0.05, this.materials.black)
      group.add(body)
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 4), this.materials.metal)
      antenna.position.set(0.03, 0.16, 0)
      group.add(antenna)
    }
    // Soft glow ring so pickups read in the dark.
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.24, 20),
      new THREE.MeshBasicMaterial({ color: item === 'key' ? 0x6dffb0 : 0xffd08a, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
    )
    halo.rotation.x = -Math.PI / 2
    halo.position.y = -0.06
    group.add(halo)
    parent.add(group)
  }

  private buildWardrobes(): void {
    for (const wardrobe of WARDROBES) {
      const group = new THREE.Group()
      group.position.set(wardrobe.x, 0, wardrobe.z)
      group.rotation.y = wardrobe.rot
      const body = this.box(0.92, 2.05, 0.58, this.mat('metal'))
      body.position.y = 1.02
      group.add(body)
      const inner = this.box(0.78, 1.86, 0.5, this.materials.black)
      inner.position.set(0, 1.02, 0.06)
      group.add(inner)
      const door = new THREE.Group()
      door.position.set(-0.44, 1.02, 0.3)
      const panel = this.box(0.88, 1.9, 0.05, this.mat('metal'))
      panel.position.set(0.44, 0, 0)
      door.add(panel)
      const handle = this.box(0.04, 0.16, 0.05, this.materials.darkMetal)
      handle.position.set(0.8, 0, 0.05)
      door.add(handle)
      for (let i = 0; i < 3; i += 1) {
        const vent = this.box(0.34, 0.03, 0.02, this.materials.black)
        vent.position.set(0.44, 0.62 + i * 0.08, 0.03)
        door.add(vent)
      }
      group.add(door)
      const plaque = this.plane(0.2, 0.1, new THREE.MeshStandardMaterial({ map: signTexture(wardrobe.id.toUpperCase(), 'plate'), roughness: 0.8 }))
      plaque.position.set(0, 1.86, 0.295)
      group.add(plaque)
      this.scene.add(group)
      this.addSolid(wardrobe.x, wardrobe.z, 0.92, 0.58, wardrobe.rot)
      this.wardrobes.set(wardrobe.id, { id: wardrobe.id, group, door, x: wardrobe.x, z: wardrobe.z, rot: wardrobe.rot })
    }
  }

  private buildLights(): void {
    for (const def of LIGHTS) {
      const fixture = this.box(0.34, 0.12, 0.34, this.materials.darkMetal)
      fixture.position.set(def.x, def.y + 0.1, def.z)
      this.scene.add(fixture)
      const bulbMat = def.phase === 'emergency' ? this.materials.emissiveRed : this.materials.emissiveWarm
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), bulbMat)
      bulb.position.set(def.x, def.y - 0.02, def.z)
      this.scene.add(bulb)
      this.lights.set(def.id, { def, fixture: bulb, target: 0, seed: def.x * 13.7 + def.z * 7.1, slot: -1, weight: 0, wanted: false })
    }
    for (let i = 0; i < LIGHT_POOL_SIZE; i += 1) {
      const light = new THREE.PointLight(0xffffff, 0, 10, 1.8)
      light.position.set(0, -50, 0)
      this.scene.add(light)
      this.pool.push({ light, runtime: null })
    }
  }

  /** Picks which authored lights deserve a pool slot (closest active ones, weighted by reach). */
  private assignPool(playerPos: THREE.Vector3, immediate: boolean): void {
    const active: Array<{ runtime: LightRuntime; score: number }> = []
    for (const runtime of this.lights.values()) {
      runtime.wanted = false
      if (runtime.target <= 0) continue
      const { def } = runtime
      const d = Math.hypot(def.x - playerPos.x, def.z - playerPos.z)
      active.push({ runtime, score: d - def.distance * 0.45 })
    }
    active.sort((a, b) => a.score - b.score)
    for (let i = 0; i < Math.min(LIGHT_POOL_SIZE, active.length); i += 1) active[i].runtime.wanted = true
    // Free slots whose light faded out or is no longer wanted (and already dark).
    for (const slot of this.pool) {
      const runtime = slot.runtime
      if (!runtime) continue
      const release = immediate || runtime.target <= 0 || (!runtime.wanted && runtime.weight <= 0.002)
      if (release) {
        runtime.slot = -1
        runtime.weight = 0
        slot.runtime = null
        slot.light.intensity = 0
      }
    }
    for (const { runtime } of active) {
      if (!runtime.wanted || runtime.slot >= 0) continue
      const free = this.pool.findIndex((slot) => slot.runtime === null)
      if (free < 0) break
      const slot = this.pool[free]
      slot.runtime = runtime
      runtime.slot = free
      runtime.weight = immediate ? 1 : 0
      const { def } = runtime
      slot.light.color.setHex(def.color)
      slot.light.distance = def.distance
      slot.light.position.set(def.x, def.y - 0.15, def.z)
    }
  }

  /** Debug/QA: how many pool lights exist and how many are lit right now. */
  lightStats(): { pool: number; lit: number; authoredActive: number } {
    let lit = 0
    for (const slot of this.pool) if (slot.light.intensity > 0.01) lit += 1
    let authoredActive = 0
    for (const runtime of this.lights.values()) if (runtime.target > 0) authoredActive += 1
    return { pool: this.pool.length, lit, authoredActive }
  }

  private buildDust(): THREE.Points {
    const count = 900
    const positions = new Float32Array(count * 3)
    const rand = (() => {
      let s = 42
      return () => {
        s = (s * 16807) % 2147483647
        return s / 2147483647
      }
    })()
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = -25 + rand() * 50
      positions[i * 3 + 1] = rand() * 5
      positions[i * 3 + 2] = -36 + rand() * 72
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const mat = new THREE.PointsMaterial({ color: 0xbfc4c8, size: 0.022, transparent: true, opacity: 0.32, depthWrite: false, sizeAttenuation: true })
    return new THREE.Points(geo, mat)
  }

  // ── runtime ───────────────────────────────────────────────────────────────

  setPhase(phase: PowerPhase): void {
    this.phase = phase
    for (const runtime of this.lights.values()) {
      const { def } = runtime
      const active =
        (phase === 0 && def.phase === 'main') ||
        (phase >= 1 && def.phase === 'emergency') ||
        (phase >= 2 && def.phase === 'restored') ||
        (phase === 3 && def.phase === 'main')
      runtime.target = active ? def.intensity * (phase === 3 ? 0.72 : 0.6) * this.lightBoost : 0
      // Bulb meshes may toggle freely: mesh visibility does not change shader programs.
      ;(runtime.fixture as THREE.Mesh).visible = active
    }
    // Hard cut (a blackout should not fade) and an immediate re-stream around the player.
    this.assignPool(this.lastPlayer, true)
    this.poolTimer = 0.2
    for (const screen of this.screens) {
      screen.mesh.material = phase === 1 ? screen.dead : screen.live
    }
  }

  setDoor(id: string, open: boolean): void {
    const door = this.doors.get(id)
    if (!door) return
    door.target = open ? 1 : 0
    if (door.closedCollision) this.collision.setActive(id, !open)
  }

  doorOpenAmount(id: string): number {
    return this.doors.get(id)?.slide ?? 0
  }

  setWardrobeDoor(id: string, open: boolean): void {
    const wardrobe = this.wardrobes.get(id)
    if (wardrobe) wardrobe.door.rotation.y = open ? -1.15 : 0
  }

  setFanSpeed(speed: number): void {
    for (const fan of this.fans) fan.speed = speed
  }

  update(dt: number, playerPos: THREE.Vector3): void {
    this.time += dt
    for (const door of this.doors.values()) {
      if (Math.abs(door.slide - door.target) < 0.001) continue
      door.slide += Math.sign(door.target - door.slide) * Math.min(Math.abs(door.target - door.slide), dt * (door.kind === 'blast' ? 0.9 : 1.9))
      const travel = door.width * 0.92
      if (door.kind === 'blast') {
        door.panels[0].position.y = door.height / 2 + door.slide * door.height
      } else {
        door.panels.forEach((panel, i) => {
          const dir = door.dirs[i] ?? 1
          if (door.axis === 'x') panel.position.x = dir * door.slide * (travel / 2)
          else panel.position.z = dir * door.slide * (travel / 2)
        })
      }
    }

    this.lastPlayer.copy(playerPos)
    this.poolTimer -= dt
    if (this.poolTimer <= 0) {
      this.assignPool(playerPos, false)
      this.poolTimer = 0.2
    }
    for (const slot of this.pool) {
      const runtime = slot.runtime
      if (!runtime) {
        slot.light.intensity = 0
        continue
      }
      const goal = runtime.wanted && runtime.target > 0 ? 1 : 0
      runtime.weight += Math.sign(goal - runtime.weight) * Math.min(Math.abs(goal - runtime.weight), dt * 2.5)
      const { def, seed } = runtime
      let intensity = runtime.target * runtime.weight
      if (def.flicker === 'bad') {
        const n = Math.sin(this.time * 13.1 + seed) * Math.sin(this.time * 4.7 + seed * 2.3)
        intensity *= n > -0.15 ? 1 : 0.15
        if (Math.sin(this.time * 0.7 + seed) > 0.995) intensity *= 0.1
      } else if (def.flicker === 'slow') {
        intensity *= 0.86 + Math.sin(this.time * 1.7 + seed) * 0.14
      } else if (def.flicker === 'dying') {
        intensity *= Math.max(0.05, Math.sin(this.time * 2.3 + seed) * 0.5 + 0.5)
      }
      slot.light.intensity = intensity
    }

    for (const fan of this.fans) fan.blades.rotation.z += fan.speed * dt

    // Dust drifts slowly; wrapping keeps the field around the player.
    const positions = this.dust.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < positions.count; i += 1) {
      const y = positions.getY(i) - dt * 0.05
      positions.setY(i, y < 0 ? 5 : y)
      const x = positions.getX(i) + Math.sin(this.time * 0.3 + i) * dt * 0.04
      positions.setX(i, x)
    }
    positions.needsUpdate = true
    this.dust.position.x = Math.round(playerPos.x / 8) * 0
    this.dust.position.z = 0
  }

  /** Nearest wardrobe within reach, for hiding and verification. */
  wardrobeNear(x: number, z: number, max = 1.9): WardrobeRuntime | null {
    let best: WardrobeRuntime | null = null
    let bestDist = max
    for (const wardrobe of this.wardrobes.values()) {
      const d = Math.hypot(wardrobe.x - x, wardrobe.z - z)
      if (d < bestDist) {
        bestDist = d
        best = wardrobe
      }
    }
    return best
  }
}
