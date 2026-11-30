/**
 * Source defaults for Ghost Station. `CONFIG` is the live, mutable copy read by gameplay;
 * `DEFAULT_CONFIG` keeps the authored values so the preview Tweak panel can reset and compare.
 * Only values with a real consumer belong here.
 */
export const DEFAULT_CONFIG = {
  player: {
    walkSpeed: 3.1,
    sprintSpeed: 5.7,
    acceleration: 26,
    radius: 0.33,
    eyeHeight: 1.64,
    /** Crouch (C): lower eyes, slower, much quieter, smaller silhouette for the Eco. */
    crouchEyeHeight: 1.02,
    crouchSpeedFactor: 0.55,
    staminaDrain: 17,
    staminaRegen: 13,
  },
  camera: {
    fov: 74,
    sensitivity: 1,
  },
  eco: {
    patrolSpeed: 1.75,
    chaseSpeed: 4.75,
    sightRange: 21,
    hearing: 1,
    catchRange: 1.3,
    /** Silhouette sight range against a crouched player (13 m standing). */
    crouchSightRange: 7,
  },
  oxygen: {
    drainPerSecond: 100 / 215,
    rewindGain: 44,
  },
  world: {
    clockStartMinutes: 180,
    clockScale: 3.4,
  },
} as const

type DeepMutable<T> = { -readonly [K in keyof T]: T[K] extends object ? DeepMutable<T[K]> : T[K] }
export type GameConfig = DeepMutable<typeof DEFAULT_CONFIG>

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export const CONFIG: GameConfig = clone(DEFAULT_CONFIG)

/** Restore authored defaults (used by tests and by a fresh run). */
export function resetConfig(): void {
  Object.assign(CONFIG, clone(DEFAULT_CONFIG))
}

export const PALETTE = {
  sodium: 0xffb066,
  emergency: 0xff2f2f,
  cold: 0x9fd8ff,
  screen: 0x7dffcf,
  rust: 0x6b3a22,
  steel: 0x3c4148,
  concrete: 0x4a4a48,
  ecoEye: 0xff3b2f,
} as const
