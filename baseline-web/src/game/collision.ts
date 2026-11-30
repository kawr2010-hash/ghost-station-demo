/**
 * Two-dimensional collision for an axis-aligned station.
 *
 * Walls, props and doors are registered as AABBs. Characters are circles; movement is resolved
 * axis by axis so the player slides along walls instead of sticking, and long steps are split into
 * small increments so a sprint can never tunnel through a door. The same boxes answer line-of-sight
 * queries for the Eco and for interaction raycasts.
 */

export type Collider = {
  x0: number
  x1: number
  z0: number
  z1: number
  id?: string
  active: boolean
}

export type Vec2 = { x: number; z: number }

const EPS = 1e-4

export class CollisionWorld {
  readonly boxes: Collider[] = []
  private byId = new Map<string, Collider[]>()

  /** Register a solid box. Returns the collider so callers can toggle it (doors). */
  addBox(x0: number, x1: number, z0: number, z1: number, id?: string): Collider {
    const box: Collider = {
      x0: Math.min(x0, x1),
      x1: Math.max(x0, x1),
      z0: Math.min(z0, z1),
      z1: Math.max(z0, z1),
      id,
      active: true,
    }
    this.boxes.push(box)
    if (id) {
      const list = this.byId.get(id) ?? []
      list.push(box)
      this.byId.set(id, list)
    }
    return box
  }

  /** Enable or disable every collider sharing an id (used by sliding doors). */
  setActive(id: string, active: boolean): void {
    for (const box of this.byId.get(id) ?? []) box.active = active
  }

  /** Circle vs every active box. */
  blocked(x: number, z: number, radius: number): boolean {
    for (const box of this.boxes) {
      if (!box.active) continue
      const cx = Math.max(box.x0, Math.min(x, box.x1))
      const cz = Math.max(box.z0, Math.min(z, box.z1))
      const dx = x - cx
      const dz = z - cz
      if (dx * dx + dz * dz < radius * radius - EPS) return true
    }
    return false
  }

  /**
   * Move a circle by (dx, dz), sliding along surfaces. The motion is split into sub-steps of at
   * most half a radius, which keeps thin walls and fast creatures honest.
   */
  move(position: Vec2, radius: number, dx: number, dz: number): Vec2 {
    const distance = Math.hypot(dx, dz)
    if (distance < EPS) return { x: position.x, z: position.z }
    const steps = Math.min(24, Math.max(1, Math.ceil(distance / Math.max(0.08, radius * 0.5))))
    let x = position.x
    let z = position.z
    const stepX = dx / steps
    const stepZ = dz / steps
    for (let i = 0; i < steps; i += 1) {
      if (stepX !== 0 && !this.blocked(x + stepX, z, radius)) x += stepX
      if (stepZ !== 0 && !this.blocked(x, z + stepZ, radius)) z += stepZ
    }
    return { x, z }
  }

  /**
   * True when the straight segment between two points crosses an active box expanded by `padding`.
   * Uses a slab test, so it is exact for axis-aligned geometry.
   */
  segmentBlocked(x1: number, z1: number, x2: number, z2: number, padding = 0): boolean {
    const dx = x2 - x1
    const dz = z2 - z1
    for (const box of this.boxes) {
      if (!box.active) continue
      const minX = box.x0 - padding
      const maxX = box.x1 + padding
      const minZ = box.z0 - padding
      const maxZ = box.z1 + padding
      let t0 = 0
      let t1 = 1
      // X slab.
      if (Math.abs(dx) < EPS) {
        if (x1 < minX || x1 > maxX) continue
      } else {
        let ta = (minX - x1) / dx
        let tb = (maxX - x1) / dx
        if (ta > tb) [ta, tb] = [tb, ta]
        t0 = Math.max(t0, ta)
        t1 = Math.min(t1, tb)
        if (t0 > t1) continue
      }
      // Z slab.
      if (Math.abs(dz) < EPS) {
        if (z1 < minZ || z1 > maxZ) continue
      } else {
        let ta = (minZ - z1) / dz
        let tb = (maxZ - z1) / dz
        if (ta > tb) [ta, tb] = [tb, ta]
        t0 = Math.max(t0, ta)
        t1 = Math.min(t1, tb)
        if (t0 > t1) continue
      }
      return true
    }
    return false
  }

  /**
   * Distance to the first active box along a normalised 2D direction, or `max` when nothing is hit.
   * Used by interaction checks and by the Eco's line of sight debug view.
   */
  rayDistance(x: number, z: number, dx: number, dz: number, max = 40): number {
    let nearest = max
    for (const box of this.boxes) {
      if (!box.active) continue
      let t0 = 0
      let t1 = nearest
      if (Math.abs(dx) < EPS) {
        if (x < box.x0 || x > box.x1) continue
      } else {
        let ta = (box.x0 - x) / dx
        let tb = (box.x1 - x) / dx
        if (ta > tb) [ta, tb] = [tb, ta]
        t0 = Math.max(t0, ta)
        t1 = Math.min(t1, tb)
        if (t0 > t1) continue
      }
      if (Math.abs(dz) < EPS) {
        if (z < box.z0 || z > box.z1) continue
      } else {
        let ta = (box.z0 - z) / dz
        let tb = (box.z1 - z) / dz
        if (ta > tb) [ta, tb] = [tb, ta]
        t0 = Math.max(t0, ta)
        t1 = Math.min(t1, tb)
        if (t0 > t1) continue
      }
      if (t0 >= 0 && t0 < nearest) nearest = t0
    }
    return nearest
  }

  /**
   * Line of sight for interactions: like segmentBlocked, but boxes that (almost) contain the target
   * are ignored, because most interactables sit on or inside their own solid prop (a generator, a
   * crate under a pickup). Prevents using things through walls.
   */
  lineOfSight(x1: number, z1: number, x2: number, z2: number, targetPad = 0.22): boolean {
    for (const box of this.boxes) {
      if (!box.active) continue
      const cx = Math.max(box.x0, Math.min(x2, box.x1))
      const cz = Math.max(box.z0, Math.min(z2, box.z1))
      if (Math.hypot(x2 - cx, z2 - cz) <= targetPad) continue
      if (this.segmentHitsBox(box, x1, z1, x2, z2)) return false
    }
    return true
  }

  private segmentHitsBox(box: Collider, x1: number, z1: number, x2: number, z2: number): boolean {
    const dx = x2 - x1
    const dz = z2 - z1
    let t0 = 0
    let t1 = 1
    if (Math.abs(dx) < EPS) {
      if (x1 < box.x0 || x1 > box.x1) return false
    } else {
      let ta = (box.x0 - x1) / dx
      let tb = (box.x1 - x1) / dx
      if (ta > tb) [ta, tb] = [tb, ta]
      t0 = Math.max(t0, ta)
      t1 = Math.min(t1, tb)
      if (t0 > t1) return false
    }
    if (Math.abs(dz) < EPS) {
      if (z1 < box.z0 || z1 > box.z1) return false
    } else {
      let ta = (box.z0 - z1) / dz
      let tb = (box.z1 - z1) / dz
      if (ta > tb) [ta, tb] = [tb, ta]
      t0 = Math.max(t0, ta)
      t1 = Math.min(t1, tb)
      if (t0 > t1) return false
    }
    return true
  }

  /**
   * Depenetration ("unstuck"): returns the closest free position for a circle, or the input when it
   * is already free. First pushes out of overlapping boxes along the shortest axis, then falls back
   * to a ring search. `prefer` (e.g. the last known safe spot) is tried when the local search fails.
   */
  resolve(position: Vec2, radius: number, maxDistance = 3, prefer?: Vec2): Vec2 | null {
    if (!this.blocked(position.x, position.z, radius)) return { x: position.x, z: position.z }
    let x = position.x
    let z = position.z
    for (let iter = 0; iter < 10; iter += 1) {
      let moved = false
      for (const box of this.boxes) {
        if (!box.active) continue
        const cx = Math.max(box.x0, Math.min(x, box.x1))
        const cz = Math.max(box.z0, Math.min(z, box.z1))
        const ddx = x - cx
        const ddz = z - cz
        const d2 = ddx * ddx + ddz * ddz
        if (d2 >= radius * radius - EPS) continue
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2)
          const push = radius - d + 0.01
          x += (ddx / d) * push
          z += (ddz / d) * push
        } else {
          // Centre inside the box: leave through the nearest face.
          const exits = [
            { d: x - box.x0, nx: -1, nz: 0 },
            { d: box.x1 - x, nx: 1, nz: 0 },
            { d: z - box.z0, nx: 0, nz: -1 },
            { d: box.z1 - z, nx: 0, nz: 1 },
          ].sort((a, b) => a.d - b.d)
          const e = exits[0]
          x += e.nx * (e.d + radius + 0.01)
          z += e.nz * (e.d + radius + 0.01)
        }
        moved = true
      }
      if (!moved) break
    }
    const pushed = { x, z }
    const pushOk = !this.blocked(x, z, radius) && Math.hypot(x - position.x, z - position.z) <= maxDistance
    if (pushOk) return pushed
    for (let r = 0.1; r <= maxDistance + 1e-6; r += 0.1) {
      const samples = Math.max(8, Math.ceil((Math.PI * 2 * r) / 0.1))
      for (let i = 0; i < samples; i += 1) {
        const a = (i / samples) * Math.PI * 2
        const px = position.x + Math.cos(a) * r
        const pz = position.z + Math.sin(a) * r
        if (!this.blocked(px, pz, radius)) return { x: px, z: pz }
      }
    }
    if (prefer && !this.blocked(prefer.x, prefer.z, radius)) return { x: prefer.x, z: prefer.z }
    return null
  }

  /** Remove every collider (used when rebuilding a level). */
  clear(): void {
    this.boxes.length = 0
    this.byId.clear()
  }
}
