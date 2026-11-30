/**
 * Development-only parameter catalog for the Manus preview Tweak panel.
 *
 * Every entry maps a real, mutable CONFIG value that gameplay reads each frame, so moving a slider
 * changes the running game immediately. The store is a thin view over CONFIG: no copies, no
 * duplicated defaults. It is imported dynamically and only in DEV.
 */
import { CONFIG, DEFAULT_CONFIG } from './config'

type Control = { path: string; label: string; min: number; max: number; step: number; unit?: string }

const CONTROLS: Control[] = [
  { path: 'player.walkSpeed', label: 'Velocidade a andar', min: 1.4, max: 5, step: 0.05, unit: 'm/s' },
  { path: 'player.sprintSpeed', label: 'Velocidade a correr', min: 3, max: 9, step: 0.1, unit: 'm/s' },
  { path: 'player.staminaDrain', label: 'Gasto de stamina', min: 4, max: 40, step: 1 },
  { path: 'player.staminaRegen', label: 'Recuperação de stamina', min: 4, max: 30, step: 1 },
  { path: 'camera.fov', label: 'Campo de visão', min: 55, max: 95, step: 1, unit: '°' },
  { path: 'eco.patrolSpeed', label: 'Eco · patrulha', min: 0.6, max: 3.5, step: 0.05, unit: 'm/s' },
  { path: 'eco.chaseSpeed', label: 'Eco · perseguição', min: 2.5, max: 7, step: 0.05, unit: 'm/s' },
  { path: 'eco.sightRange', label: 'Eco · alcance visual', min: 6, max: 34, step: 0.5, unit: 'm' },
  { path: 'eco.hearing', label: 'Eco · audição', min: 0.2, max: 2.5, step: 0.05, unit: '×' },
  { path: 'eco.catchRange', label: 'Eco · alcance de captura', min: 0.6, max: 3, step: 0.05, unit: 'm' },
  { path: 'oxygen.drainPerSecond', label: 'Consumo de oxigénio', min: 0.1, max: 1.2, step: 0.02, unit: '%/s' },
  { path: 'oxygen.rewindGain', label: 'Ganho ao rebobinar', min: 10, max: 100, step: 1, unit: '%' },
  { path: 'world.clockScale', label: 'Velocidade do relógio', min: 0.5, max: 10, step: 0.1, unit: '×' },
]

const get = (path: string): number => {
  const parts = path.split('.')
  let node: unknown = CONFIG
  for (const part of parts) node = (node as Record<string, unknown>)[part]
  return typeof node === 'number' ? node : 0
}

const set = (path: string, value: number): void => {
  const parts = path.split('.')
  let node: Record<string, unknown> = CONFIG as unknown as Record<string, unknown>
  for (let i = 0; i < parts.length - 1; i += 1) node = node[parts[i]] as Record<string, unknown>
  const key = parts[parts.length - 1]
  const control = CONTROLS.find(entry => entry.path === path)
  const fallback = control ? get(path) : 0
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : fallback
  node[key] = control ? Math.min(control.max, Math.max(control.min, numeric)) : numeric
}

const read = (): { requested: Record<string, unknown>; active: Record<string, unknown> } => {
  const requested: Record<string, number> = {}
  const active: Record<string, number> = {}
  for (const control of CONTROLS) {
    requested[control.path] = get(control.path)
    active[control.path] = get(control.path)
  }
  return { requested, active }
}

const apply = (patch: unknown): void => {
  if (!patch || typeof patch !== 'object') return
  const record = patch as Record<string, unknown>
  const values = (record.values && typeof record.values === 'object' ? record.values : record) as Record<string, unknown>
  for (const [path, value] of Object.entries(values)) {
    if (!CONTROLS.some(control => control.path === path)) continue
    if (typeof value === 'number') set(path, value)
  }
}

/** Restore authored defaults; exposed so the panel can offer a reset. */
export const tuning = {
  controls: CONTROLS,
  read,
  apply,
  activate(): void {
    CONFIG.camera.fov = DEFAULT_CONFIG.camera.fov
  },
  unranked: true,
}
