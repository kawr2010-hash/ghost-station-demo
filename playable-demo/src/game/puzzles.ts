/**
 * Puzzle logic, kept pure so the HUD only renders state and forwards input. Three types are used
 * across the three generators and the three systems consoles:
 *  - lightsOut: flip a cell and its orthogonal neighbours until every circuit is on.
 *  - sequence: enter the three-digit start code stamped on a plate nearby.
 *  - gauge: keep the pressure inside the green band long enough for the turbine to stabilise.
 */
export type PuzzleKind = 'lightsOut' | 'sequence' | 'gauge'

export type PuzzleState = {
  kind: PuzzleKind
  title: string
  hint: string
  solved: boolean
  /** lightsOut */
  cols: number
  rows: number
  cells: boolean[]
  cursor: number
  /** sequence */
  digits: number[]
  target: number[]
  entered: number[]
  errorFlash: number
  /** gauge */
  pressure: number
  zone: [number, number]
  hold: number
  holdNeeded: number
  /** Seconds spent solving, used for the "pressa" pressure from the Eco. */
  elapsed: number
  mistakes: number
}

function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createLightsOut(seed: number, cols = 3, rows = 3, title = 'CIRCUITOS', hint = 'Ativa todos os circuitos.'): PuzzleState {
  const rand = rng(seed)
  const cells = new Array(cols * rows).fill(true)
  const toggle = (index: number, grid: boolean[]): void => {
    const x = index % cols
    const y = Math.floor(index / cols)
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
      const i = ny * cols + nx
      grid[i] = !grid[i]
    }
  }
  const scrambles = 4 + Math.floor(rand() * 3)
  for (let i = 0; i < scrambles; i += 1) toggle(Math.floor(rand() * cells.length), cells)
  // Guarantee the board is not already solved after scrambling.
  if (cells.every(Boolean)) toggle(0, cells)
  return {
    kind: 'lightsOut', title, hint, solved: false,
    cols, rows, cells, cursor: 0,
    digits: [], target: [], entered: [], errorFlash: 0,
    pressure: 0, zone: [0.55, 0.78], hold: 0, holdNeeded: 2.8,
    elapsed: 0, mistakes: 0,
  }
}

export function createSequence(target: number[], title = 'CÓDIGO DE ARRANQUE', hint = 'Introduz o código da placa.'): PuzzleState {
  return {
    kind: 'sequence', title, hint, solved: false,
    cols: 0, rows: 0, cells: [], cursor: 0,
    digits: [], target: [...target], entered: [], errorFlash: 0,
    pressure: 0, zone: [0.55, 0.78], hold: 0, holdNeeded: 2.8,
    elapsed: 0, mistakes: 0,
  }
}

export function createGauge(title = 'PRESSÃO DA TURBINA', hint = 'Mantém a agulha na zona verde.'): PuzzleState {
  return {
    kind: 'gauge', title, hint, solved: false,
    cols: 0, rows: 0, cells: [], cursor: 0,
    digits: [], target: [], entered: [], errorFlash: 0,
    pressure: 0.18, zone: [0.58, 0.76], hold: 0, holdNeeded: 2.8,
    elapsed: 0, mistakes: 0,
  }
}

export function toggleCell(puzzle: PuzzleState, index: number): void {
  if (puzzle.kind !== 'lightsOut' || puzzle.solved) return
  const { cols, rows } = puzzle
  const x = index % cols
  const y = Math.floor(index / cols)
  for (const [dx, dy] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const nx = x + dx
    const ny = y + dy
    if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
    const i = ny * cols + nx
    puzzle.cells[i] = !puzzle.cells[i]
  }
  if (puzzle.cells.every(Boolean)) puzzle.solved = true
}

export function pressDigit(puzzle: PuzzleState, digit: number): void {
  if (puzzle.kind !== 'sequence' || puzzle.solved) return
  puzzle.entered.push(digit)
  const index = puzzle.entered.length - 1
  if (puzzle.entered[index] !== puzzle.target[index]) {
    puzzle.mistakes += 1
    puzzle.errorFlash = 0.6
    puzzle.entered = []
    return
  }
  if (puzzle.entered.length === puzzle.target.length) puzzle.solved = true
}

export function updatePuzzle(puzzle: PuzzleState, dt: number, holding: boolean): void {
  if (puzzle.solved) return
  puzzle.elapsed += dt
  puzzle.errorFlash = Math.max(0, puzzle.errorFlash - dt)
  if (puzzle.kind === 'gauge') {
    const rate = holding ? 0.5 : -0.24
    puzzle.pressure = Math.max(0, Math.min(1, puzzle.pressure + rate * dt))
    const [lo, hi] = puzzle.zone
    if (puzzle.pressure >= lo && puzzle.pressure <= hi) puzzle.hold += dt
    else puzzle.hold = Math.max(0, puzzle.hold - dt * 1.1)
    if (puzzle.hold >= puzzle.holdNeeded) puzzle.solved = true
  }
}

/** Reset a puzzle to its initial unsolved state (used when a generator is sabotaged). */
export function resetPuzzle(puzzle: PuzzleState): void {
  puzzle.solved = false
  puzzle.elapsed = 0
  puzzle.hold = 0
  puzzle.entered = []
  puzzle.errorFlash = 0
  if (puzzle.kind === 'lightsOut') {
    const seed = puzzle.cells.length * 17 + puzzle.cols
    const fresh = createLightsOut(seed, puzzle.cols, puzzle.rows, puzzle.title, puzzle.hint)
    puzzle.cells = fresh.cells
  }
  if (puzzle.kind === 'gauge') puzzle.pressure = 0.18
}
