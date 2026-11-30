/**
 * The Eco — the demo's main hunter.
 *
 * She patrols, investigates noise, and chases on sight. Sight is gated by light: the flashlight is
 * visible from much further than the player's silhouette. Hearing is fed by every noise event the
 * game emits (sprinting, tools, radios, the microphone, doors).
 *
 * Route memory: each zone entry is timestamped on a route clock. Three passes through the same zone
 * within a short window make her predict the fourth and set an ambush one window later. The game
 * uses real seconds rather than the station clock so the mechanic is reachable in a short demo.
 * If the player changes route and is not there at the predicted time, the ambush is abandoned and
 * that zone is left alone for a while — exactly the behaviour described in the brief.
 */
import * as THREE from 'three'
import type { Audio } from '../engine/audio'
import { CONFIG } from './config'
import type { CollisionWorld } from './collision'
import { ROUTE_ZONES, type RouteZone } from './level'
import { animateCreature, buildEcoModel, type CreatureRig } from './models'
import type { NavGrid } from './nav'

export type EcoState = 'dormant' | 'patrol' | 'investigate' | 'chase' | 'search' | 'scripted'

export type EcoPlayer = {
  x: number
  z: number
  hiding: boolean
  lightRadius: number
  noise: number
  sprinting: boolean
  /** Crouched players show a much smaller silhouette (seen only up close). */
  crouching?: boolean
}

export type EcoHooks = {
  onCatch: () => void
  onSight: () => void
  onState: (state: EcoState) => void
}

export const PATROL_POINTS = [
  { x: 0, z: 9 },
  { x: 0, z: -3 },
  { x: 0, z: -16 },
  { x: 11, z: 7 },
  // Wagon yard (west aisle, the gap beside the ventilation block) and the ventilation room.
  { x: -20.5, z: -6 },
  { x: -17.3, z: 4 },
  { x: -12.5, z: 9.8 },
  { x: 14, z: -12 },
  { x: 0, z: -23 },
  { x: 0, z: 20 },
]

export class RouteMemory {
  private visits = new Map<string, number[]>()
  private cooldown = new Map<string, number>()
  ambush: { zone: string; at: number } | null = null
  lastAmbush: { zone: string; at: number; triggered: boolean } | null = null

  constructor(
    private readonly window = 45,
    private readonly delay = 20,
  ) {}

  record(zone: string, time: number): void {
    const list = this.visits.get(zone) ?? []
    list.push(time)
    while (list.length > 6) list.shift()
    this.visits.set(zone, list)
    if (this.ambush || (this.cooldown.get(zone) ?? -1) > time) return
    if (list.length >= 3) {
      const recent = list.slice(-3)
      if (recent[2] - recent[0] <= this.window) {
        this.ambush = { zone, at: recent[2] + this.delay }
        this.visits.set(zone, [])
      }
    }
  }

  /** Returns the zone to ambush right now, if the prediction came true. */
  tick(time: number, playerZone: string): string | null {
    if (!this.ambush) return null
    if (time < this.ambush.at) return null
    const zone = this.ambush.zone
    this.ambush = null
    if (playerZone === zone) {
      this.lastAmbush = { zone, at: time, triggered: true }
      this.cooldown.set(zone, time + 28)
      return zone
    }
    // The player was not where she expected: she learns and backs off.
    this.lastAmbush = { zone, at: time, triggered: false }
    this.cooldown.set(zone, time + 25)
    return null
  }

  reset(): void {
    this.visits.clear()
    this.cooldown.clear()
    this.ambush = null
    this.lastAmbush = null
  }
}

export class Eco {
  readonly rig: CreatureRig
  readonly position = new THREE.Vector3(0, 0, -16)
  state: EcoState = 'dormant'
  awareness = 0
  /** Seconds since the player was last visible. */
  private lostFor = 0
  private path: Array<{ x: number; z: number }> = []
  private pathIndex = 0
  private repath = 0
  private searchTimer = 0
  private animPhase = 0
  private speed = 0
  private lastKnown = new THREE.Vector3()
  private idleTimer = 0
  private screechTimer = 6
  private attackCooldown = 0
  private scriptedTarget: { x: number; z: number } | null = null
  /** Set while the demo's scripted reveal plays; she stands and stares. */
  frozen = false

  /** Clear every piece of run state before a new run or a checkpoint restore. */
  reset(): void {
    this.hide()
    this.frozen = false
    this.awareness = 0
    this.lostFor = 0
    this.path = []
    this.pathIndex = 0
    this.repath = 0
    this.searchTimer = 0
    this.idleTimer = 0
    this.screechTimer = 6
    this.attackCooldown = 0
    this.scriptedTarget = null
    this.speed = 0
  }

  constructor(
    private readonly scene: THREE.Scene,
    private readonly nav: NavGrid,
    private readonly collision: CollisionWorld,
    private readonly audio: Audio,
    private readonly hooks: EcoHooks,
  ) {
    this.rig = buildEcoModel()
    this.scene.add(this.rig.group)
    this.rig.group.position.copy(this.position)
  }

  get active(): boolean {
    return this.state !== 'dormant'
  }

  spawn(x: number, z: number, state: EcoState = 'patrol'): void {
    // Never place her inside a prop: snap to the nearest walkable nav cell.
    const free = this.nav.nearestWalkable(x, z)
    if (free && this.collision.blocked(x, z, 0.38)) this.position.set(free.x, 0, free.z)
    else this.position.set(x, 0, z)
    this.rig.group.position.copy(this.position)
    this.rig.group.visible = true
    this.setState(state)
    this.path = []
    this.pathIndex = 0
  }

  hide(): void {
    this.rig.group.visible = false
    this.state = 'dormant'
    this.hooks.onState('dormant')
  }

  setState(state: EcoState): void {
    if (this.state === state) return
    this.state = state
    this.hooks.onState(state)
    if (state === 'chase') {
      this.audio.scream(0, 0.9)
      this.hooks.onSight()
    }
  }

  forceChase(x?: number, z?: number): void {
    if (x !== undefined && z !== undefined) {
      const free = this.collision.blocked(x, z, 0.38) ? this.nav.nearestWalkable(x, z) : null
      this.position.set(free?.x ?? x, 0, free?.z ?? z)
    }
    this.rig.group.visible = true
    this.lastKnown.set(this.position.x, 0, this.position.z)
    this.setState('chase')
    this.repath = 0
  }

  hear(x: number, z: number, radius: number): void {
    if (this.state === 'dormant' || this.state === 'chase' || this.state === 'scripted') return
    const distance = Math.hypot(x - this.position.x, z - this.position.z)
    if (distance > radius * CONFIG.eco.hearing) return
    this.lastKnown.set(x, 0, z)
    this.setState('investigate')
    this.path = []
    this.repath = 0
  }

  /** Scripted look-at point used by the reveal and the final chase. */
  scriptedTo(x: number, z: number): void {
    this.scriptedTarget = { x, z }
    this.setState('scripted')
  }

  distanceTo(player: EcoPlayer): number {
    return Math.hypot(player.x - this.position.x, player.z - this.position.z)
  }

  private canSee(player: EcoPlayer): boolean {
    if (player.hiding) return false
    const dx = player.x - this.position.x
    const dz = player.z - this.position.z
    const distance = Math.hypot(dx, dz)
    const range = CONFIG.eco.sightRange
    if (distance > range) return false
    // Field of view: she sees roughly 130° ahead.
    const forwardX = -Math.sin(this.rig.group.rotation.y)
    const forwardZ = -Math.cos(this.rig.group.rotation.y)
    const dot = (dx * forwardX + dz * forwardZ) / Math.max(0.001, distance)
    const inCone = dot > -0.25 || distance < 4.5
    if (!inCone) return false
    if (this.collision.segmentBlocked(this.position.x, this.position.z, player.x, player.z, 0.05)) return false
    // Light gives her away at range; silhouette needs to be close; sprinting draws her.
    if (player.lightRadius > 0 && distance < player.lightRadius) return true
    if (distance < (player.crouching ? CONFIG.eco.crouchSightRange : 13)) return true
    if (player.sprinting && distance < 17) return true
    return false
  }

  private moveAlong(dt: number, speed: number): void {
    if (this.pathIndex >= this.path.length) return
    const target = this.path[this.pathIndex]
    const dx = target.x - this.position.x
    const dz = target.z - this.position.z
    const distance = Math.hypot(dx, dz)
    if (distance < 0.4) {
      this.pathIndex += 1
      return
    }
    const step = Math.min(distance, speed * dt)
    const moved = this.collision.move({ x: this.position.x, z: this.position.z }, 0.38, (dx / distance) * step, (dz / distance) * step)
    this.position.x = moved.x
    this.position.z = moved.z
    const targetYaw = Math.atan2(-dx, -dz)
    let delta = targetYaw - this.rig.group.rotation.y
    delta = Math.atan2(Math.sin(delta), Math.cos(delta))
    this.rig.group.rotation.y += delta * Math.min(1, dt * 7)
    this.speed = speed
  }

  private pathTo(x: number, z: number): void {
    const path = this.nav.findPath({ x: this.position.x, z: this.position.z }, { x, z })
    if (path.length) {
      this.path = path
      this.pathIndex = 1
    } else {
      this.path = [{ x, z }]
      this.pathIndex = 0
    }
  }

  step(dt: number, player: EcoPlayer, clockMinutes: number): void {
    if (this.state === 'dormant') return
    this.attackCooldown = Math.max(0, this.attackCooldown - dt)
    const distance = this.distanceTo(player)
    const sees = this.canSee(player)
    this.awareness = Math.max(0, Math.min(1, this.awareness + (sees ? dt * (distance < 8 ? 1.8 : 0.9) : -dt * 0.35)))

    if (this.frozen) {
      this.rig.group.position.copy(this.position)
      animateCreature(this.rig, 0, 0, 0)
      return
    }

    if (this.state === 'scripted') {
      if (this.scriptedTarget) {
        const dx = this.scriptedTarget.x - this.position.x
        const dz = this.scriptedTarget.z - this.position.z
        const targetYaw = Math.atan2(-dx, -dz)
        let delta = targetYaw - this.rig.group.rotation.y
        delta = Math.atan2(Math.sin(delta), Math.cos(delta))
        this.rig.group.rotation.y += delta * Math.min(1, dt * 3)
      }
      this.speed = 0
      animateCreature(this.rig, this.animPhase, 0, 0.2)
      this.rig.group.position.copy(this.position)
      return
    }

    if (this.state === 'chase') {
      this.repath -= dt
      if (this.repath <= 0) {
        this.repath = 0.45
        this.pathTo(player.x, player.z)
      }
      this.moveAlong(dt, CONFIG.eco.chaseSpeed)
      if (sees) this.lostFor = 0
      else this.lostFor += dt
      if (sees) this.lastKnown.set(player.x, 0, player.z)
      if (distance < CONFIG.eco.catchRange && !player.hiding) {
        this.hooks.onCatch()
        return
      }
      if (this.lostFor > 5 && distance > 12) {
        this.setState('search')
        this.searchTimer = 6
        this.pathTo(this.lastKnown.x, this.lastKnown.z)
      }
      this.screechTimer -= dt
      if (this.screechTimer <= 0) {
        this.screechTimer = 5 + Math.random() * 5
        this.audio.scream(0, 0.5)
      }
    } else if (this.state === 'investigate') {
      if (sees && this.awareness > 0.55) {
        this.setState('chase')
        return
      }
      if (this.path.length === 0) this.pathTo(this.lastKnown.x, this.lastKnown.z)
      this.moveAlong(dt, CONFIG.eco.patrolSpeed * 1.25)
      if (this.pathIndex >= this.path.length) {
        this.idleTimer += dt
        this.speed = 0
        if (this.idleTimer > 3) {
          this.idleTimer = 0
          this.setState('patrol')
          this.path = []
        }
      }
    } else if (this.state === 'search') {
      this.searchTimer -= dt
      this.moveAlong(dt, CONFIG.eco.patrolSpeed * 1.1)
      if (sees && this.awareness > 0.5) {
        this.setState('chase')
        return
      }
      if (this.searchTimer <= 0) {
        this.setState('patrol')
        this.path = []
      }
    } else if (this.state === 'patrol') {
      if (sees && this.awareness > 0.72) {
        this.setState('chase')
        return
      }
      if (this.path.length === 0 || this.pathIndex >= this.path.length) {
        this.idleTimer -= dt
        if (this.idleTimer <= 0) {
          this.idleTimer = 1.5 + Math.random() * 3
          const spot = PATROL_POINTS[Math.floor(Math.random() * PATROL_POINTS.length)]
          this.pathTo(spot.x, spot.z)
        }
        this.speed = 0
      } else {
        this.moveAlong(dt, CONFIG.eco.patrolSpeed)
      }
    }

    this.animPhase += this.speed * dt * 2.6
    animateCreature(this.rig, this.animPhase, this.speed, this.state === 'chase' ? 1 : 0.15)
    this.rig.group.position.set(this.position.x, 0, this.position.z)
    if (this.rig.aura) {
      const aura = this.rig.aura as THREE.Mesh
      aura.lookAt(this.rig.group.position.x, this.rig.group.position.y + 1.3, this.rig.group.position.z + 1)
      aura.rotation.z = 0
      ;(aura.material as THREE.MeshBasicMaterial).opacity = this.state === 'chase' ? 0.68 : 0.42
    }
    for (const eye of this.rig.eyes) {
      const mat = eye.material as THREE.MeshBasicMaterial
      mat.color.setHex(this.state === 'chase' ? 0xff1a0a : 0xff3b22)
    }
    // Ambush prediction resolves in the game layer (it knows the player's zone).
    void clockMinutes
  }

  /** Teleport for the scripted ambush; she appears just outside the player's view. */
  ambushAt(zone: RouteZone, playerX: number, playerZ: number): void {
    const candidates = [
      { x: zone.x0 + 1, z: zone.z0 + 1 },
      { x: zone.x1 - 1, z: zone.z0 + 1 },
      { x: zone.x0 + 1, z: zone.z1 - 1 },
      { x: zone.x1 - 1, z: zone.z1 - 1 },
      { x: (zone.x0 + zone.x1) / 2, z: (zone.z0 + zone.z1) / 2 },
    ]
    const sorted = candidates
      .map(c => ({ ...c, d: Math.hypot(c.x - playerX, c.z - playerZ) }))
      .filter(c => c.d > 4 && c.d < 14)
      .sort((a, b) => b.d - a.d)
    const spot = sorted[0] ?? candidates[0]
    const walkable = this.nav.nearestWalkable(spot.x, spot.z)
    if (!walkable) return
    this.position.set(walkable.x, 0, walkable.z)
    this.rig.group.position.copy(this.position)
    this.rig.group.visible = true
    this.lastKnown.set(playerX, 0, playerZ)
    this.setState('chase')
    this.audio.sting()
  }
}

/** Zone lookup used by the route memory and by the HUD. */
export function zoneAt(x: number, z: number): string | null {
  for (const zone of ROUTE_ZONES) {
    if (x >= zone.x0 && x <= zone.x1 && z >= zone.z0 && z <= zone.z1) return zone.id
  }
  return null
}
