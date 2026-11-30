/**
 * First-person character: walking with WASD/arrows, sprinting with Shift, crouching while Q is held, mouse
 * look, head bob, stamina and a handheld flashlight. It also keeps itself out of solid geometry
 * (automatic depenetration + last safe position) so the player can never be trapped in a prop. Movement uses the station's 2D collision solver; the camera is
 * a child of nothing (it is positioned each frame from the player state) so head bob and the ending
 * cinematics can move it independently.
 */
import * as THREE from 'three'
import { CONFIG } from './config'
import type { CollisionWorld } from './collision'

export type PlayerEvent =
  | { type: 'step'; running: boolean; crouching: boolean; noise: number }
  | { type: 'exhausted' }
  | { type: 'unstuck'; distance: number }

export type PlayerIntent = { moveX: number; moveY: number; sprint: boolean; crouch: boolean }

/** Flashlight intensity when on. The SpotLight stays in the scene permanently (see LIGHT_POOL_SIZE). */
const FLASHLIGHT_ON = 21

export class Player {
  readonly camera: THREE.PerspectiveCamera
  readonly position = new THREE.Vector3(0, 0, 28.4)
  yaw = 0
  pitch = 0
  stamina = 100
  sprinting = false
  moving = false
  /** 0..1 noise made by the body this frame (sprinting is loud, walking is quiet). */
  noise = 0
  hiding: string | null = null
  flashlightOn = true
  /** Crouch is held (Q); it lowers the camera, speed and footstep noise. */
  crouching = false
  /** Smoothed 0..1 crouch blend used for the camera height. */
  crouchBlend = 0
  /** Last position verified free of colliders; used by the unstuck logic. */
  readonly lastSafe = new THREE.Vector2(0, 28.4)
  private safeTimer = 0
  /** Seconds the player has been pushing against geometry without moving (stuck hint). */
  stuckTime = 0
  /** Raised by the game while the ending cinematic owns the camera. */
  cinematic = false
  reducedMotion = false
  private velocity = new THREE.Vector2()
  private bob = 0
  private bobAmount = 0
  private stepTimer = 0
  private readonly flashlight: THREE.SpotLight
  private readonly flashlightTarget: THREE.Object3D
  private readonly armGroup: THREE.Group
  private readonly viewGroup: THREE.Group
  private sway = 0
  private fovBase: number

  constructor(private readonly collision: CollisionWorld) {
    this.fovBase = CONFIG.camera.fov
    this.camera = new THREE.PerspectiveCamera(this.fovBase, 1, 0.05, 120)
    this.camera.rotation.order = 'YXZ'

    this.flashlight = new THREE.SpotLight(0xfff0d0, 0, 26, Math.PI / 6.8, 0.5, 1.5)
    this.flashlight.position.set(0.18, -0.12, -0.1)
    this.flashlightTarget = new THREE.Object3D()
    this.flashlightTarget.position.set(0, 0, -6)
    this.camera.add(this.flashlight)
    this.camera.add(this.flashlightTarget)
    this.flashlight.target = this.flashlightTarget

    this.viewGroup = new THREE.Group()
    this.camera.add(this.viewGroup)
    this.armGroup = this.buildArms()
    this.viewGroup.add(this.armGroup)
  }

  private buildArms(): THREE.Group {
    const group = new THREE.Group()
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.9 })
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x9a7358, roughness: 0.8 })
    const torchMat = new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.5, metalness: 0.7 })

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.26, 4, 8), sleeveMat)
    forearm.position.set(0.2, -0.28, -0.36)
    forearm.rotation.set(-1.15, 0.18, 0.32)
    group.add(forearm)

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.12), skinMat)
    hand.position.set(0.155, -0.2, -0.5)
    hand.rotation.set(-0.3, 0.1, 0.15)
    group.add(hand)

    const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.24, 10), torchMat)
    torch.position.set(0.15, -0.185, -0.56)
    torch.rotation.x = Math.PI / 2
    group.add(torch)
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.02, 10), new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe0a0, emissiveIntensity: 2.2 }))
    lens.position.set(0.15, -0.185, -0.685)
    lens.rotation.x = Math.PI / 2
    group.add(lens)

    // The old left hand was a flat box that read as a red block in the emergency light; removed.

    group.visible = true
    return group
  }

  setFov(fov: number): void {
    this.fovBase = fov
    this.camera.fov = fov
    this.camera.updateProjectionMatrix()
  }

  teleport(x: number, z: number, yaw = 0): void {
    this.position.set(x, 0, z)
    this.velocity.set(0, 0)
    this.yaw = yaw
    this.pitch = 0
    this.hiding = null
    this.stamina = 100
    this.stuckTime = 0
    if (!this.collision.blocked(x, z, CONFIG.player.radius)) this.lastSafe.set(x, z)
  }

  toggleFlashlight(): boolean {
    this.flashlightOn = !this.flashlightOn
    return this.flashlightOn
  }

  get isHiding(): boolean {
    return this.hiding !== null
  }

  /**
   * Push the player out of any collider (manual "DESENCRAVAR" and automatic safety net). Falls back
   * to the last safe position. Returns the distance moved, or -1 when nothing was needed.
   */
  unstuck(force = false): number {
    const r = CONFIG.player.radius
    if (!force && !this.collision.blocked(this.position.x, this.position.z, r)) return -1
    const free = this.collision.resolve({ x: this.position.x, z: this.position.z }, r, 3, { x: this.lastSafe.x, z: this.lastSafe.y })
    if (!free) {
      this.position.set(this.lastSafe.x, 0, this.lastSafe.y)
      this.velocity.set(0, 0)
      return 0
    }
    const d = Math.hypot(free.x - this.position.x, free.z - this.position.z)
    this.position.set(free.x, 0, free.z)
    this.velocity.set(0, 0)
    this.stuckTime = 0
    return d
  }

  /** Effective light radius that the Eco can notice. */
  get lightRadius(): number {
    return this.flashlightOn && !this.isHiding ? 16 : 0
  }

  applyLook(dx: number, dy: number): void {
    if (this.cinematic) return
    this.yaw -= dx
    this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy))
  }

  step(dt: number, intent: PlayerIntent, events: PlayerEvent[]): void {
    this.moving = false
    if (this.hiding) {
      this.velocity.multiplyScalar(0.0001)
      this.noise = 0
      this.sprinting = false
      return
    }
    const forward = new THREE.Vector2(-Math.sin(this.yaw), -Math.cos(this.yaw))
    const right = new THREE.Vector2(Math.cos(this.yaw), -Math.sin(this.yaw))
    const wish = new THREE.Vector2(forward.x * intent.moveY + right.x * intent.moveX, forward.y * intent.moveY + right.y * intent.moveX)
    const wishLen = wish.length()
    if (wishLen > 1) wish.divideScalar(wishLen)
    this.moving = wishLen > 0.05

    const wantsSprint = intent.sprint && this.moving && this.stamina > 2 && !intent.crouch
    if (wantsSprint && !this.sprinting && this.stamina < 12) events.push({ type: 'exhausted' })
    this.sprinting = wantsSprint
    this.crouching = intent.crouch && !wantsSprint
    this.crouchBlend += ((this.crouching ? 1 : 0) - this.crouchBlend) * Math.min(1, dt * 9)
    const walk = CONFIG.player.walkSpeed * (this.crouching ? CONFIG.player.crouchSpeedFactor : 1)
    const targetSpeed = wantsSprint ? CONFIG.player.sprintSpeed : walk
    const accel = CONFIG.player.acceleration
    const target = wish.multiplyScalar(targetSpeed)
    this.velocity.x += (target.x - this.velocity.x) * Math.min(1, accel * dt)
    this.velocity.y += (target.y - this.velocity.y) * Math.min(1, accel * dt)
    if (!this.moving) this.velocity.multiplyScalar(Math.max(0, 1 - 9 * dt))

    // Safety net: if a door or a teleport left the body inside a collider, push it out first,
    // otherwise move() refuses every step and the player is frozen in place.
    const pushed = this.unstuck()
    if (pushed > 0.001) events.push({ type: 'unstuck', distance: pushed })
    const before = { x: this.position.x, z: this.position.z }
    const moved = this.collision.move(before, CONFIG.player.radius, this.velocity.x * dt, this.velocity.y * dt)
    this.position.x = moved.x
    this.position.z = moved.z
    const actual = Math.hypot(moved.x - before.x, moved.z - before.z)
    // Pushing into geometry without progress → the game shows a one-time hint about DESENCRAVAR.
    if (this.moving && actual < 0.15 * dt) this.stuckTime += dt
    else this.stuckTime = Math.max(0, this.stuckTime - dt * 2)
    this.safeTimer -= dt
    if (this.safeTimer <= 0 && !this.collision.blocked(this.position.x, this.position.z, CONFIG.player.radius + 0.04)) {
      this.lastSafe.set(this.position.x, this.position.z)
      this.safeTimer = 0.35
    }
    // Speed the collision actually allowed (no footsteps or bob while walking into a wall).
    const speed = dt > 0 ? Math.min(Math.hypot(this.velocity.x, this.velocity.y), actual / dt) : 0
    this.stamina = Math.max(0, Math.min(100, this.stamina + (wantsSprint ? -CONFIG.player.staminaDrain : CONFIG.player.staminaRegen * 0.75) * dt))

    // Head bob and footsteps.
    const stride = wantsSprint ? 2.5 : this.crouching ? 2.1 : 1.7
    this.bob += speed * dt * stride
    const bobTarget = speed > 0.4 ? (wantsSprint ? 0.055 : this.crouching ? 0.014 : 0.032) : 0
    this.bobAmount += (bobTarget - this.bobAmount) * Math.min(1, dt * 8)
    this.stepTimer -= dt * (0.6 + speed * 0.34)
    const stepNoise = wantsSprint ? 1 : this.crouching ? 0.08 : 0.22
    if (this.stepTimer <= 0 && speed > 0.5) {
      this.stepTimer = wantsSprint ? 0.34 : this.crouching ? 0.62 : 0.56
      events.push({ type: 'step', running: wantsSprint, crouching: this.crouching, noise: stepNoise })
    }
    this.noise = !this.moving || speed < 0.2 ? 0 : stepNoise

    // Camera: eye height, bob, slight lateral sway and a breathing idle motion.
    const bobY = Math.sin(this.bob * Math.PI) * this.bobAmount
    const bobX = Math.cos(this.bob * Math.PI * 0.5) * this.bobAmount * 0.55
    this.sway += dt
    const breathe = this.reducedMotion ? 0 : Math.sin(this.sway * 1.4) * 0.006
    this.camera.position.set(this.position.x + bobX * 0.35, this.eyeHeight + bobY + breathe, this.position.z)
    this.camera.rotation.set(this.pitch, this.yaw, Math.sin(this.bob * Math.PI) * this.bobAmount * 0.12)
    this.camera.fov += ((this.fovBase + (wantsSprint ? 4 : 0)) - this.camera.fov) * Math.min(1, dt * 5)
    this.camera.updateProjectionMatrix()

    // Never toggle `visible` on lights: that changes the light count and recompiles shaders.
    this.flashlight.intensity = this.flashlightOn ? FLASHLIGHT_ON : 0
    // Arm sway follows movement, and the torch dips when sprinting.
    const armTargetY = -0.02 + Math.sin(this.bob * Math.PI) * 0.012
    this.armGroup.position.y += (armTargetY - this.armGroup.position.y) * Math.min(1, dt * 8)
    this.armGroup.rotation.z = Math.sin(this.bob * Math.PI * 0.5) * 0.02
    this.armGroup.visible = !this.isHiding
  }

  /** Hide inside a wardrobe: the camera moves inside and look remains free. */
  enterWardrobe(id: string, x: number, z: number, rot: number): void {
    this.hiding = id
    this.position.set(x, 0, z)
    this.yaw = rot + Math.PI
    this.pitch = 0
    this.velocity.set(0, 0)
    this.camera.position.set(x, 1.45, z)
  }

  exitWardrobe(): void {
    this.hiding = null
  }

  /** Current eye height (standing / crouched blend). */
  get eyeHeight(): number {
    const { eyeHeight, crouchEyeHeight } = CONFIG.player
    return eyeHeight + (crouchEyeHeight - eyeHeight) * this.crouchBlend
  }

  updateCameraOnly(): void {
    this.camera.position.set(this.position.x, this.eyeHeight, this.position.z)
    this.camera.rotation.set(this.pitch, this.yaw, 0)
  }

  /** Snap the camera without interpolation (used by cinematics). */
  setCamera(x: number, y: number, z: number, yaw: number, pitch: number): void {
    this.camera.position.set(x, y, z)
    this.camera.rotation.set(pitch, yaw, 0)
  }
}
