/**
 * Creature models, built from primitives so they read as silhouettes in near-darkness. Each model
 * exposes its limbs so the AI can animate a walk cycle without a skeleton or imported rig.
 */
import * as THREE from 'three'

export type CreatureRig = {
  group: THREE.Group
  hips: THREE.Object3D
  torso: THREE.Object3D
  head: THREE.Object3D
  armL: THREE.Object3D
  armR: THREE.Object3D
  legL: THREE.Object3D
  legR: THREE.Object3D
  eyes: THREE.Mesh[]
  aura?: THREE.Mesh
}

function auraTexture(): THREE.Texture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(10,0,0,0.95)')
  gradient.addColorStop(0.5, 'rgba(4,0,0,0.55)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

let auraCache: THREE.Texture | null = null

/** The Eco: too tall, too thin, with long arms and two hot points of light for eyes. */
export function buildEcoModel(): CreatureRig {
  const group = new THREE.Group()
  const skin = new THREE.MeshStandardMaterial({ color: 0x0d0f11, roughness: 0.92, metalness: 0.15 })
  const bone = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.8 })
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false })

  const hips = new THREE.Group()
  hips.position.y = 1.18
  group.add(hips)

  const torso = new THREE.Group()
  hips.add(torso)
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.62, 4, 10), skin)
  chest.position.y = 0.42
  chest.scale.set(1.15, 1, 0.62)
  torso.add(chest)
  const ribs = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.18, 4, 8), bone)
  ribs.position.y = 0.62
  ribs.scale.set(1.1, 1, 0.6)
  torso.add(ribs)

  const head = new THREE.Group()
  head.position.y = 0.95
  torso.add(head)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skin)
  skull.scale.set(0.82, 1.15, 1.05)
  head.add(skull)
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.2), bone)
  jaw.position.set(0, -0.1, 0.06)
  head.add(jaw)
  const eyes: THREE.Mesh[] = []
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat)
    eye.position.set(sx * 0.065, 0.03, 0.13)
    head.add(eye)
    eyes.push(eye)
    // No PointLights here: they were children of a rig that is shown/hidden, so every reveal changed
    // the scene's light count and forced a shader recompile (a visible hitch). The eyes are emissive.
  }

  const makeArm = (side: number): THREE.Group => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.22, 0.7, 0)
    torso.add(pivot)
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.46, 4, 8), skin)
    upper.position.y = -0.24
    pivot.add(upper)
    const lowerPivot = new THREE.Group()
    lowerPivot.position.y = -0.48
    pivot.add(lowerPivot)
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.5, 4, 8), skin)
    lower.position.y = -0.26
    lowerPivot.add(lower)
    // Fingers.
    for (let i = 0; i < 4; i += 1) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.22, 4), bone)
      finger.position.set((i - 1.5) * 0.026, -0.6, 0.01)
      finger.rotation.x = 0.12
      lowerPivot.add(finger)
    }
    return pivot
  }
  const armL = makeArm(-1)
  const armR = makeArm(1)

  const makeLeg = (side: number): THREE.Group => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.1, 0, 0)
    hips.add(pivot)
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.52, 4, 8), skin)
    upper.position.y = -0.28
    pivot.add(upper)
    const lowerPivot = new THREE.Group()
    lowerPivot.position.y = -0.56
    pivot.add(lowerPivot)
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.54, 4, 8), skin)
    lower.position.y = -0.3
    lowerPivot.add(lower)
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.24), bone)
    foot.position.set(0, -0.6, 0.06)
    lowerPivot.add(foot)
    return pivot
  }
  const legL = makeLeg(-1)
  const legR = makeLeg(1)

  if (!auraCache) auraCache = auraTexture()
  const aura = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: auraCache, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
  )
  aura.position.y = 1.3
  aura.rotation.x = 0
  group.add(aura)

  group.scale.setScalar(1.06)
  group.visible = false
  return { group, hips, torso, head, armL, armR, legL, legR, eyes, aura }
}

/** The wardrobe creature: squat, wrapped in a coat, with a face that is mostly mouth. */
export function buildWardrobeCreatureModel(): CreatureRig {
  const group = new THREE.Group()
  const coat = new THREE.MeshStandardMaterial({ color: 0x14100f, roughness: 0.95 })
  const skin = new THREE.MeshStandardMaterial({ color: 0x6e5c4c, roughness: 0.85 })
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xd8ffd0, toneMapped: false })

  const hips = new THREE.Group()
  hips.position.y = 0.86
  group.add(hips)
  const torso = new THREE.Group()
  hips.add(torso)
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.62, 4, 10), coat)
  body.position.y = 0.36
  body.scale.set(1.05, 1, 0.8)
  torso.add(body)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.16, 10), coat)
  collar.position.y = 0.72
  torso.add(collar)

  const head = new THREE.Group()
  head.position.y = 0.9
  torso.add(head)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skin)
  skull.scale.set(0.9, 1.05, 1)
  head.add(skull)
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.06), new THREE.MeshStandardMaterial({ color: 0x120808, roughness: 1 }))
  mouth.position.set(0, -0.07, 0.17)
  head.add(mouth)
  const eyes: THREE.Mesh[] = []
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), eyeMat)
    eye.position.set(sx * 0.07, 0.06, 0.18)
    head.add(eye)
    eyes.push(eye)
  }

  const makeArm = (side: number): THREE.Group => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.3, 0.6, 0)
    torso.add(pivot)
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.6, 4, 8), coat)
    arm.position.y = -0.3
    pivot.add(arm)
    for (let i = 0; i < 3; i += 1) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.005, 0.3, 4), skin)
      finger.position.set((i - 1) * 0.03, -0.72, 0.02)
      finger.rotation.x = 0.2
      pivot.add(finger)
    }
    return pivot
  }
  const armL = makeArm(-1)
  const armR = makeArm(1)
  const makeLeg = (side: number): THREE.Group => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.14, 0, 0)
    hips.add(pivot)
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.6, 4, 8), coat)
    leg.position.y = -0.34
    pivot.add(leg)
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.26), coat)
    foot.position.set(0, -0.68, 0.07)
    pivot.add(foot)
    return pivot
  }
  const legL = makeLeg(-1)
  const legR = makeLeg(1)

  if (!auraCache) auraCache = auraTexture()
  const aura = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.2),
    new THREE.MeshBasicMaterial({ map: auraCache, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
  )
  aura.position.y = 1
  group.add(aura)

  group.visible = false
  return { group, hips, torso, head, armL, armR, legL, legR, eyes, aura }
}

/** The ventilation observer: a small, many-legged silhouette that crawls in the ducts. */
export function buildObserverModel(): CreatureRig {
  const group = new THREE.Group()
  const shell = new THREE.MeshStandardMaterial({ color: 0x0a0b0c, roughness: 0.7, metalness: 0.4 })
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x9fffd0, toneMapped: false })
  const hips = new THREE.Group()
  group.add(hips)
  const torso = new THREE.Group()
  hips.add(torso)
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), shell)
  body.scale.set(1, 0.55, 1.5)
  torso.add(body)
  const head = new THREE.Group()
  head.position.set(0, 0.02, 0.3)
  torso.add(head)
  const eyes: THREE.Mesh[] = []
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat)
    eye.position.set(sx * 0.06, 0.04, 0.06)
    head.add(eye)
    eyes.push(eye)
  }
  const limbs: THREE.Group[] = []
  for (let i = 0; i < 6; i += 1) {
    const side = i < 3 ? -1 : 1
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.16, 0, -0.12 + (i % 3) * 0.16)
    torso.add(pivot)
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.34, 3, 5), shell)
    leg.position.set(side * 0.16, -0.08, 0)
    leg.rotation.z = side * 0.9
    pivot.add(leg)
    limbs.push(pivot)
  }
  const armL = limbs[0] ?? new THREE.Group()
  const armR = limbs[3] ?? new THREE.Group()
  const legL = limbs[1] ?? new THREE.Group()
  const legR = limbs[4] ?? new THREE.Group()
  group.visible = false
  return { group, hips, torso, head, armL, armR, legL, legR, eyes }
}

/** Simple walk cycle shared by the creatures: limbs swing, torso leans with speed. */
export function animateCreature(rig: CreatureRig, phase: number, speed: number, aggression = 0): void {
  const swing = Math.sin(phase) * Math.min(1, speed / 2) * 0.9
  const swing2 = Math.cos(phase) * Math.min(1, speed / 2) * 0.9
  rig.legL.rotation.x = swing
  rig.legR.rotation.x = -swing
  rig.armL.rotation.x = -swing * 0.8 - aggression * 0.5
  rig.armR.rotation.x = swing * 0.8 - aggression * 0.5
  rig.armL.rotation.z = 0.1 + aggression * 0.25
  rig.armR.rotation.z = -0.1 - aggression * 0.25
  rig.torso.rotation.x = 0.08 + aggression * 0.32
  rig.hips.position.y = (rig.group.scale.y > 1.02 ? 1.18 : 0.86) + Math.abs(Math.sin(phase)) * 0.035
  rig.head.rotation.z = Math.sin(phase * 0.5) * 0.08
  rig.head.rotation.x = -0.05 + aggression * 0.2
  rig.torso.rotation.z = swing2 * 0.04
}
