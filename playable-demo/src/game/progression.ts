/** Pure progress rules shared by gameplay and regression tests. */
export const GENERATORS = ['genA', 'genB', 'genC'] as const
export const SYSTEM_CONSOLES = ['con1', 'con2', 'con3'] as const
export type SystemConsoleId = (typeof SYSTEM_CONSOLES)[number]
export type IsObjectiveDone = (objectiveId: string) => boolean

/** The public demo's required power objective; Systems remains optional side content. */
export function generatorsComplete(isDone: IsObjectiveDone): boolean {
  return GENERATORS.every(id => isDone(id))
}

export function systemsConsoleUnlocked(id: string, isDone: IsObjectiveDone): boolean {
  if (!isDone('systems.door')) return false
  if (id === 'con1') return !isDone('systems.con1')
  if (id === 'con2') return isDone('systems.con1') && !isDone('systems.con2')
  if (id === 'con3') return isDone('systems.con1') && isDone('systems.con2') && !isDone('systems.con3')
  return false
}

export function systemsDistributionComplete(isDone: IsObjectiveDone): boolean {
  return SYSTEM_CONSOLES.every(id => isDone(`systems.${id}`))
}

/** Respawn keeps current air/ventilation progress but grants a small reserve after an oxygen death. */
export function respawnVitals(oxygen: number, ventilation: number): { oxygen: number; ventilation: number } {
  return {
    oxygen: Math.max(18, Math.min(100, oxygen)),
    ventilation: Math.max(0, Math.min(100, ventilation)),
  }
}
