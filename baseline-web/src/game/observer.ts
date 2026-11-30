/**
 * Creature #2 — the ventilation observer. She never attacks. She crawls the ducts above the
 * corridors, and her footsteps overhead are the warning that you are being watched *right now*.
 * After a few seconds of observation she passes your zone to the Eco, which is what makes the
 * hunter suddenly arrive.
 */
import * as THREE from 'three'
import type { Audio } from '../engine/audio'
import { ROOMS } from './level'

export type ObserverHooks = {
  onIntel: (x: number, z: number) => void
  onWatched: (watching: boolean) => void
}

export class Observer {
  watching = false
  private watchTimer = 0
  private stepTimer = 0
  private reported = false
  private readonly glint: THREE.Mesh
  private readonly glintGlow: THREE.PointLight
  private time = 0
  private active = false

  constructor(
    private readonly scene: THREE.Scene,
    private readonly audio: Audio,
    private readonly hooks: ObserverHooks,
  ) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xbfffe0, toneMapped: false })
    this.glint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), mat)
    this.glint.visible = false
    // Always "visible" with intensity 0 when idle: toggling light visibility recompiles shaders.
    this.glintGlow = new THREE.PointLight(0x9fffd0, 0, 2.4, 2)
    this.scene.add(this.glint, this.glintGlow)
  }

  setActive(active: boolean): void {
    this.active = active
    if (!active) {
      this.watching = false
      this.glint.visible = false
      this.glintGlow.intensity = 0
      this.hooks.onWatched(false)
    }
  }

  reset(): void {
    this.active = false
    this.watching = false
    this.watchTimer = 0
    this.stepTimer = 0
    this.reported = false
    this.time = 0
    this.glint.visible = false
    this.glintGlow.intensity = 0
  }

  step(dt: number, player: { x: number; z: number; hiding: boolean }): void {
    if (!this.active) return
    this.time += dt
    // She follows the player's ceiling position, with a lag that reads as crawling.
    const near = ROOMS.find(room => player.x > room.x0 && player.x < room.x1 && player.z > room.z0 && player.z < room.z1)
    const ceiling = near ? near.height : 3.3
    const targetX = player.x + Math.sin(this.time * 0.55) * 1.4
    const targetZ = player.z + Math.cos(this.time * 0.42) * 1.2
    this.glint.position.lerp(new THREE.Vector3(targetX, ceiling - 0.22, targetZ), Math.min(1, dt * 1.4))
    this.glintGlow.position.copy(this.glint.position)

    const overhead = Math.hypot(this.glint.position.x - player.x, this.glint.position.z - player.z) < 3.4
    const nowWatching = overhead && !player.hiding
    if (nowWatching !== this.watching) {
      this.watching = nowWatching
      this.hooks.onWatched(nowWatching)
      if (nowWatching) this.watchTimer = 0
    }

    if (this.watching) {
      this.stepTimer -= dt
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.62 + Math.random() * 0.2
        this.audio.step(false, Math.sin(this.time * 0.8) * 0.35)
        this.audio.click(Math.sin(this.time) * 0.4)
      }
      this.watchTimer += dt
      // A pale glint through the ceiling grate, only now and then.
      const showGlint = Math.sin(this.time * 2.3) > 0.55
      this.glint.visible = showGlint
      this.glintGlow.intensity = showGlint ? 1.6 : 0
      if (this.watchTimer > 4.2 && !this.reported) {
        this.reported = true
        this.hooks.onIntel(player.x, player.z)
        this.audio.whisper(0.2, 0.25)
      }
    } else {
      this.glint.visible = false
      this.glintGlow.intensity = 0
      if (this.watchTimer > 0) this.watchTimer = Math.max(0, this.watchTimer - dt * 2)
      if (this.watchTimer === 0) this.reported = false
    }
  }
}
