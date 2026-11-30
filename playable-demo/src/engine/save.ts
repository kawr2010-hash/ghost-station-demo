/**
 * Persistence for Ghost Station. Two independent records:
 *  - settings: audio, sensitivity, quality and accessibility, kept across sessions.
 *  - run: the mission checkpoints of the current run. Death clears inventory and position but
 *    never this record, which is exactly the demo's checkpoint rule.
 */
export type Quality = 'low' | 'medium' | 'high'

export type Settings = {
  version: 2
  musicVolume: number
  sfxVolume: number
  muted: boolean
  sensitivity: number
  invertY: boolean
  quality: Quality
  /** Screen brightness multiplier for the tone-mapping exposure (0.6–1.8). */
  brightness: number
  reducedMotion: boolean
  micEnabled: boolean
  voiceEnabled: boolean
  tutorialDone: boolean
}

export type RunProgress = {
  version: 1
  /** Completed objective ids; mission checkpoints are derived from these. */
  completed: string[]
  /** Wardrobes already verified this run (flavour only). */
  verified: string[]
  radios: number
  deaths: number
  startedAt: number
}

export const SETTINGS_KEY = 'ghoststation.settings.v2'
export const RUN_KEY = 'ghoststation.run.v1'

export function defaultSettings(): Settings {
  return {
    version: 2,
    musicVolume: 0.55,
    sfxVolume: 0.8,
    muted: false,
    sensitivity: 1,
    invertY: false,
    // Medium is the safe PC default (high = DPR 2 + bloom, too heavy for many laptops/iGPUs).
    quality: 'medium',
    brightness: 1.15,
    reducedMotion: false,
    micEnabled: false,
    voiceEnabled: true,
    tutorialDone: false,
  }
}

export function defaultRun(): RunProgress {
  return { version: 1, completed: [], verified: [], radios: 0, deaths: 0, startedAt: Date.now() }
}

const clamp01 = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback

/**
 * Settings saved before the brightness option existed were auto-set to `high` on most PCs, which
 * stuttered badly; those are moved to `medium` once. Explicit choices made afterwards are kept.
 */
function migrateQuality(data: Record<string, unknown>): Quality {
  const q = data.quality
  if (q !== 'low' && q !== 'medium' && q !== 'high') return 'medium'
  if (q === 'high' && typeof data.brightness !== 'number') return 'medium'
  return q
}

export function parseSettings(raw: string | null): Settings {
  const base = defaultSettings()
  if (!raw) return base
  try {
    const data = JSON.parse(raw) as Record<string, unknown>
    if (!data || typeof data !== 'object' || data.version !== 2) return base
    return {
      version: 2,
      musicVolume: clamp01(data.musicVolume, base.musicVolume),
      sfxVolume: clamp01(data.sfxVolume, base.sfxVolume),
      muted: data.muted === true,
      sensitivity: typeof data.sensitivity === 'number' && data.sensitivity >= 0.2 && data.sensitivity <= 3 ? data.sensitivity : base.sensitivity,
      invertY: data.invertY === true,
      quality: migrateQuality(data),
      brightness:
        typeof data.brightness === 'number' && Number.isFinite(data.brightness) ? Math.min(1.8, Math.max(0.6, data.brightness)) : base.brightness,
      reducedMotion: data.reducedMotion === true,
      micEnabled: data.micEnabled === true,
      voiceEnabled: data.voiceEnabled !== false,
      tutorialDone: data.tutorialDone === true,
    }
  } catch {
    return base
  }
}

export function parseRun(raw: string | null): RunProgress {
  const base = defaultRun()
  if (!raw) return base
  try {
    const data = JSON.parse(raw) as Record<string, unknown>
    if (!data || typeof data !== 'object' || data.version !== 1) return base
    const strings = (value: unknown): string[] =>
      Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string').slice(0, 200) : []
    return {
      version: 1,
      completed: strings(data.completed),
      verified: strings(data.verified),
      radios: typeof data.radios === 'number' && data.radios >= 0 && data.radios <= 3 ? Math.floor(data.radios) : 0,
      deaths: typeof data.deaths === 'number' && data.deaths >= 0 ? Math.floor(data.deaths) : 0,
      startedAt: typeof data.startedAt === 'number' ? data.startedAt : Date.now(),
    }
  } catch {
    return base
  }
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export class SaveStore {
  settings: Settings
  run: RunProgress

  constructor(private readonly storage: StorageLike | undefined = globalThis.localStorage) {
    this.settings = parseSettings(this.read(SETTINGS_KEY))
    this.run = parseRun(this.read(RUN_KEY))
  }

  private read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null
    } catch {
      return null
    }
  }

  updateSettings(patch: Partial<Settings>): void {
    this.settings = { ...this.settings, ...patch }
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(this.settings))
    } catch {
      // Private browsing: keep in-memory settings.
    }
  }

  saveRun(run: RunProgress): void {
    this.run = run
    try {
      this.storage?.setItem(RUN_KEY, JSON.stringify(run))
    } catch {
      // Private browsing: the run still works in memory.
    }
  }

  clearRun(): void {
    this.run = defaultRun()
    try {
      this.storage?.removeItem(RUN_KEY)
    } catch {
      // Nothing stored.
    }
  }
}
