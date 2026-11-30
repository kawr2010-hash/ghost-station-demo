/**
 * Mission state machine. The HUD corner always shows the current mission and its objectives;
 * completing a required objective writes a checkpoint to the run record, so death only costs the
 * player their position and inventory — never progress already earned.
 */
export type Objective = {
  id: string
  text: string
  optional?: boolean
}

export type Mission = {
  id: string
  chapter?: string
  title: string
  objectives: Objective[]
}

export const MISSIONS: Mission[] = [
  {
    id: 'arrival',
    chapter: 'CAPÍTULO I',
    title: 'A CHEGADA',
    objectives: [{ id: 'arrival.exit', text: 'Sair do elevador' }],
  },
  {
    id: 'shift',
    title: 'O TURNO DA NOITE',
    objectives: [{ id: 'shift.terminal', text: 'Concluir a verificação de rotina no teu posto' }],
  },
  {
    id: 'blackout',
    title: 'APAGÃO',
    objectives: [
      { id: 'blackout.lights', text: 'Restaurar a iluminação de emergência' },
      { id: 'blackout.vent', text: 'Rebobinar a ventilação antes do oxigénio acabar' },
      { id: 'blackout.report', text: 'Terminar o relatório no terminal' },
    ],
  },
  {
    id: 'eco',
    title: 'ALGO ESTÁ AQUI',
    objectives: [{ id: 'eco.discover', text: 'Perceber o que se move no corredor' }],
  },
  {
    id: 'generators',
    title: 'TRÊS GERADORES',
    objectives: [
      { id: 'genA', text: 'Ligar o gerador da Sala de Energia' },
      { id: 'genB', text: 'Ligar o gerador do Pátio dos Vagões' },
      { id: 'genC', text: 'Ligar o gerador da Sala de Ventilação' },
    ],
  },
  {
    id: 'systems',
    title: 'SALA DOS SISTEMAS',
    objectives: [
      { id: 'systems.key', text: 'Pegar a chave no quadro de distribuição' },
      { id: 'systems.door', text: 'Abrir a Sala dos Sistemas' },
      { id: 'systems.con1', text: 'Distribuir energia: segurança' },
      { id: 'systems.con2', text: 'Distribuir energia: portas' },
      { id: 'systems.con3', text: 'Distribuir energia: iluminação e ventilação' },
    ],
  },
  {
    id: 'escape',
    chapter: 'CAPÍTULO FINAL',
    title: 'FUGA',
    objectives: [
      { id: 'escape.run', text: 'Correr para a saída' },
      { id: 'escape.doors', text: 'Fechar as portas' },
    ],
  },
  {
    id: 'demoEnd',
    title: 'FIM DA DEMO',
    objectives: [{ id: 'demoEnd.credits', text: 'Sair da estação' }],
  },
]

export const OPTIONAL_OBJECTIVES: Objective[] = [
  { id: 'radio.lucas', text: 'Entregar um radinho ao Lucas', optional: true },
  { id: 'radio.interfone', text: 'Contactar o Interfone e Som', optional: true },
]

export class MissionSystem {
  private completed: Set<string>
  private verified: Set<string>
  /** Fired whenever a required objective is completed (the checkpoint hook). */
  onCheckpoint?: (objectiveId: string) => void
  /** Fired when a whole mission becomes complete. */
  onMissionComplete?: (mission: Mission) => void

  constructor(completed: string[] = [], verified: string[] = []) {
    this.completed = new Set(completed)
    this.verified = new Set(verified)
  }

  get completedIds(): string[] {
    return [...this.completed]
  }

  get verifiedIds(): string[] {
    return [...this.verified]
  }

  isDone(objectiveId: string): boolean {
    return this.completed.has(objectiveId)
  }

  isVerified(wardrobeId: string): boolean {
    return this.verified.has(wardrobeId)
  }

  markVerified(wardrobeId: string): void {
    this.verified.add(wardrobeId)
  }

  complete(objectiveId: string): boolean {
    if (this.completed.has(objectiveId)) return false
    this.completed.add(objectiveId)
    this.onCheckpoint?.(objectiveId)
    const mission = MISSIONS.find(m => m.objectives.some(o => o.id === objectiveId))
    if (mission && this.isMissionComplete(mission)) this.onMissionComplete?.(mission)
    return true
  }

  isMissionComplete(mission: Mission): boolean {
    return mission.objectives.every(objective => this.completed.has(objective.id))
  }

  /** The mission shown in the HUD corner: the first one with unfinished required objectives. */
  current(): Mission | null {
    for (const mission of MISSIONS) {
      if (!this.isMissionComplete(mission)) return mission
    }
    return MISSIONS[MISSIONS.length - 1] ?? null
  }

  /** Objectives of the current mission plus optional side objectives not yet done. */
  visibleObjectives(): Array<Objective & { done: boolean }> {
    const mission = this.current()
    const list = (mission?.objectives ?? []).map(objective => ({ ...objective, done: this.completed.has(objective.id) }))
    for (const optional of OPTIONAL_OBJECTIVES) {
      if (!this.completed.has(optional.id)) list.push({ ...optional, done: false })
    }
    return list
  }

  progressOf(missionId: string): { done: number; total: number } {
    const mission = MISSIONS.find(m => m.id === missionId)
    if (!mission) return { done: 0, total: 0 }
    return { done: mission.objectives.filter(o => this.completed.has(o.id)).length, total: mission.objectives.length }
  }

  get finished(): boolean {
    return this.isDone('demoEnd.credits')
  }

  restore(completed: string[], verified: string[]): void {
    this.completed = new Set(completed)
    this.verified = new Set(verified)
  }
}
