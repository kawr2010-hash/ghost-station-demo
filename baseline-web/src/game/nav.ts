/**
 * Grid navigation for the station's creatures. The level is axis-aligned, so a 0.7 m grid plus
 * A* is enough: it finds corridors, doorways and rooms without authoring a waypoint graph, and it
 * reacts immediately when doors open or close because the grid is rebuilt from the live collision
 * world.
 */
import type { CollisionWorld } from './collision'

export type GridPoint = { x: number; z: number }

export class NavGrid {
  readonly cell: number
  readonly minX: number
  readonly minZ: number
  readonly cols: number
  readonly rows: number
  private walk: Uint8Array
  private floors: Array<{ x0: number; z0: number; x1: number; z1: number }> = []

  constructor(
    private readonly collision: CollisionWorld,
    bounds: { x0: number; z0: number; x1: number; z1: number },
    cell = 0.7,
    private readonly radius = 0.42,
  ) {
    this.cell = cell
    this.minX = bounds.x0
    this.minZ = bounds.z0
    this.cols = Math.ceil((bounds.x1 - bounds.x0) / cell)
    this.rows = Math.ceil((bounds.z1 - bounds.z0) / cell)
    this.walk = new Uint8Array(this.cols * this.rows)
  }

  setFloors(floors: Array<{ x0: number; z0: number; x1: number; z1: number }>): void {
    this.floors = floors
    this.rebuild()
  }

  rebuild(): void {
    for (let j = 0; j < this.rows; j += 1) {
      for (let i = 0; i < this.cols; i += 1) {
        const x = this.minX + (i + 0.5) * this.cell
        const z = this.minZ + (j + 0.5) * this.cell
        // Inclusive test on the UNION of floors. It used to shrink every room by 0.15 m, which
        // removed the cells sitting on the seam between two adjacent rooms (corridor ↔ vent corridor
        // at x = -2, north corridor ↔ lobby at z = -20, ...). Those dead columns cut the grid in four
        // pieces, so the Eco could never route out of the Pátio it spawns in. Outer walls are
        // colliders, so clearance is still enforced by `blocked()` below.
        const inside = this.floors.some(f => x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1)
        this.walk[j * this.cols + i] = inside && !this.collision.blocked(x, z, this.radius) ? 1 : 0
      }
    }
  }

  private index(i: number, j: number): number {
    return j * this.cols + i
  }

  isWalkable(i: number, j: number): boolean {
    if (i < 0 || j < 0 || i >= this.cols || j >= this.rows) return false
    return this.walk[this.index(i, j)] === 1
  }

  toCell(x: number, z: number): { i: number; j: number } {
    return { i: Math.floor((x - this.minX) / this.cell), j: Math.floor((z - this.minZ) / this.cell) }
  }

  toWorld(i: number, j: number): GridPoint {
    return { x: this.minX + (i + 0.5) * this.cell, z: this.minZ + (j + 0.5) * this.cell }
  }

  /** Nearest walkable cell, spiralling outwards; used when a target lands inside furniture. */
  nearestWalkable(x: number, z: number, maxRing = 8): GridPoint | null {
    const { i, j } = this.toCell(x, z)
    if (this.isWalkable(i, j)) return this.toWorld(i, j)
    for (let ring = 1; ring <= maxRing; ring += 1) {
      for (let di = -ring; di <= ring; di += 1) {
        for (let dj = -ring; dj <= ring; dj += 1) {
          if (Math.max(Math.abs(di), Math.abs(dj)) !== ring) continue
          if (this.isWalkable(i + di, j + dj)) return this.toWorld(i + di, j + dj)
        }
      }
    }
    return null
  }

  /** A* over 8-connected cells; returns smoothed world-space waypoints. */
  findPath(from: GridPoint, to: GridPoint): GridPoint[] {
    const start = this.nearestWalkable(from.x, from.z)
    const goal = this.nearestWalkable(to.x, to.z)
    if (!start || !goal) return []
    const s = this.toCell(start.x, start.z)
    const g = this.toCell(goal.x, goal.z)
    const total = this.cols * this.rows
    const gScore = new Float32Array(total).fill(Infinity)
    const fScore = new Float32Array(total).fill(Infinity)
    const came = new Int32Array(total).fill(-1)
    const closed = new Uint8Array(total)
    const inOpen = new Uint8Array(total)
    const open: number[] = []
    const startIndex = this.index(s.i, s.j)
    const goalIndex = this.index(g.i, g.j)
    gScore[startIndex] = 0
    fScore[startIndex] = this.heuristic(s.i, s.j, g.i, g.j)
    open.push(startIndex)
    inOpen[startIndex] = 1
    const neighbours = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, Math.SQRT2],
      [1, -1, Math.SQRT2],
      [-1, 1, Math.SQRT2],
      [-1, -1, Math.SQRT2],
    ]
    let guard = 0
    while (open.length && guard < 12000) {
      guard += 1
      let best = 0
      for (let k = 1; k < open.length; k += 1) if (fScore[open[k]] < fScore[open[best]]) best = k
      const current = open.splice(best, 1)[0]
      inOpen[current] = 0
      if (current === goalIndex) return this.reconstruct(came, current)
      closed[current] = 1
      const ci = current % this.cols
      const cj = Math.floor(current / this.cols)
      for (const [di, dj, cost] of neighbours) {
        const ni = ci + di
        const nj = cj + dj
        if (!this.isWalkable(ni, nj)) continue
        // Do not cut diagonal corners through wall ends.
        if (di !== 0 && dj !== 0 && (!this.isWalkable(ci + di, cj) || !this.isWalkable(ci, cj + dj))) continue
        const nIndex = this.index(ni, nj)
        if (closed[nIndex]) continue
        const tentative = gScore[current] + cost
        if (tentative < gScore[nIndex] - 1e-6) {
          came[nIndex] = current
          gScore[nIndex] = tentative
          fScore[nIndex] = tentative + this.heuristic(ni, nj, g.i, g.j)
          if (!inOpen[nIndex]) {
            open.push(nIndex)
            inOpen[nIndex] = 1
          }
        }
      }
    }
    return []
  }

  private heuristic(i: number, j: number, gi: number, gj: number): number {
    const dx = Math.abs(i - gi)
    const dz = Math.abs(j - gj)
    return dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz)
  }

  private reconstruct(came: Int32Array, index: number): GridPoint[] {
    const raw: GridPoint[] = []
    let cursor = index
    let guard = 0
    while (cursor >= 0 && guard < 4000) {
      raw.push(this.toWorld(cursor % this.cols, Math.floor(cursor / this.cols)))
      cursor = came[cursor]
      guard += 1
    }
    raw.reverse()
    return this.smooth(raw)
  }

  /** Drop intermediate points that have clear line of sight, producing natural straight runs. */
  private smooth(points: GridPoint[]): GridPoint[] {
    if (points.length < 3) return points
    const out: GridPoint[] = [points[0]]
    let anchor = 0
    for (let i = 2; i < points.length; i += 1) {
      const a = points[anchor]
      const b = points[i]
      if (this.collision.segmentBlocked(a.x, a.z, b.x, b.z, this.radius * 0.85)) {
        out.push(points[i - 1])
        anchor = i - 1
      }
    }
    out.push(points[points.length - 1])
    return out
  }
}
