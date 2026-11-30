// Reachability simulator for Ghost Station.
//
// Flood-fills the station on a fine grid using the player's exact collision test (circle of
// CONFIG.player.radius against every active AABB), for every door state the demo can be in, and
// checks that every room and every interactable the story needs is reachable on foot from the
// respawn point. Optionally writes the grid so it can be plotted.
//
// Usage: node scripts/sim-reach.mjs [colliders.json] [--grid out.json]
// The colliders file comes from scripts/dump-colliders.mjs (the live runtime geometry).
import { readFileSync, writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const gridOut = args.includes('--grid') ? args[args.indexOf('--grid') + 1] : null
const file = args.find(a => a.endsWith('.json') && a !== gridOut) ?? '/tmp/gs-colliders.json'
const { boxes } = JSON.parse(readFileSync(file, 'utf8'))

const RADIUS = 0.33
const EPS = 1e-4
const CELL = 0.1
const BOUNDS = { x0: -26, x1: 22, z0: -37, z1: 31 }

// Same data as src/game/level.ts (kept in sync by the game test-suite).
const ROOMS = {
  elevator: [-2.2, 26, 2.2, 30.4], entrance: [-9, 14, 9, 26], corridor: [-2, -12, 2, 14],
  securityCorridor: [2, 6.8, 7, 9.2], security: [7, 3, 15, 12], wagonCorridor: [-7, -3.2, -2, -0.8],
  wagon: [-25, -14, -7, 12], ventCorridor: [-7, 4.8, -2, 7.2], vent: [-15, 1, -7, 10],
  powerCorridor: [2, -9.2, 7, -6.8], power: [7, -18, 21, -6], northCorridor: [-2, -20, 2, -12],
  systemsLobby: [-6, -27, 6, -20], systems: [-6, -36, 6, -27],
}
const TARGETS = {
  'post.terminal': [-6.2, 20.9, 2.4], breaker: [-8.3, 17.5, 2.2], 'vent.crank': [-8.6, 4.2, 2.4],
  genA: [17.5, -15.9, 2.8], genB: [-22.4, -6, 2.8], genC: [-13.2, 8.6, 2.8], 'systems.door': [0, -26.4, 3.2],
  con1: [-4.2, -32.2, 2.4], con2: [0, -33.4, 2.4], con3: [4.2, -32.2, 2.4], 'exit.panel': [8.4, 24.9, 2.6],
  'npc.lucas': [10.2, 6.9, 2.6], 'npc.passageira': [-18, 6.3, 2.6], 'pickup.wrench': [8.2, 23.2, 1.9],
  'pickup.fuseA': [13.2, 5.1, 1.8], 'pickup.fuseB': [-11.2, 4, 1.8], 'pickup.fuseC': [-13.6, 2.2, 1.8],
  'pickup.key': [10.2, -7.6, 1.9], 'note.security': [9.5, 5.35, 1.9], 'note.power': [8.35, -7.6, 1.9],
  'note.wagon': [-17.4, 6.9, 1.9], 'note.systems': [2.9, -34, 1.9],
}
const WARDROBES = { w1: [-8.45, 23.5], w2: [8.45, 16.5], w3: [14.45, 4.2], w4: [-1.56, 10.5], w5: [-24.45, 8], w6: [-7.56, -12.5], w7: [-14.45, 2.5], w8: [5.45, -25.5] }

function blocked(list, x, z, r) {
  for (const b of list) {
    const cx = Math.max(b.x0, Math.min(x, b.x1))
    const cz = Math.max(b.z0, Math.min(z, b.z1))
    const dx = x - cx
    const dz = z - cz
    if (dx * dx + dz * dz < r * r - EPS) return true
  }
  return false
}

function flood(states, start) {
  const list = boxes.filter(b => (b.id && b.id in states ? states[b.id] : b.active))
  const nx = Math.round((BOUNDS.x1 - BOUNDS.x0) / CELL)
  const nz = Math.round((BOUNDS.z1 - BOUNDS.z0) / CELL)
  const free = new Uint8Array(nx * nz)
  const seen = new Uint8Array(nx * nz)
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      const x = BOUNDS.x0 + (i + 0.5) * CELL
      const z = BOUNDS.z0 + (j + 0.5) * CELL
      free[j * nx + i] = blocked(list, x, z, RADIUS) ? 0 : 1
    }
  }
  const si = Math.floor((start.x - BOUNDS.x0) / CELL)
  const sj = Math.floor((start.z - BOUNDS.z0) / CELL)
  const queue = [sj * nx + si]
  if (!free[queue[0]]) return { nx, nz, free, seen, startBlocked: true }
  seen[queue[0]] = 1
  while (queue.length) {
    const k = queue.pop()
    const i = k % nx
    const j = (k - i) / nx
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + di
      const jj = j + dj
      if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue
      const kk = jj * nx + ii
      if (seen[kk] || !free[kk]) continue
      seen[kk] = 1
      queue.push(kk)
    }
  }
  return { nx, nz, free, seen, startBlocked: false }
}

function report(name, states, start) {
  const grid = flood(states, start)
  const { nx, seen } = grid
  const at = (x, z) => {
    const i = Math.floor((x - BOUNDS.x0) / CELL)
    const j = Math.floor((z - BOUNDS.z0) / CELL)
    return seen[j * nx + i] === 1
  }
  const nearReach = (x, z, r) => {
    for (let dz = -r; dz <= r; dz += CELL) {
      for (let dx = -r; dx <= r; dx += CELL) {
        if (dx * dx + dz * dz > r * r) continue
        if (at(x + dx, z + dz)) return true
      }
    }
    return false
  }
  const rooms = {}
  for (const [id, [x0, z0, x1, z1]] of Object.entries(ROOMS)) {
    let total = 0
    let reached = 0
    for (let z = z0 + 0.05; z < z1; z += CELL) {
      for (let x = x0 + 0.05; x < x1; x += CELL) {
        total += 1
        if (at(x, z)) reached += 1
      }
    }
    rooms[id] = Math.round((reached / total) * 100)
  }
  const targets = {}
  for (const [id, [x, z, r]] of Object.entries(TARGETS)) targets[id] = nearReach(x, z, r - 0.05)
  const wardrobes = {}
  for (const [id, [x, z]] of Object.entries(WARDROBES)) wardrobes[id] = nearReach(x, z, 1.8)
  return { name, startBlocked: grid.startBlocked, rooms, targets, wardrobes, grid }
}

const SCENARIOS = [
  { name: 'intro (elevador fechado)', start: { x: 0, z: 28.4 }, states: { 'door.elevator': true, 'door.gate': true, 'door.systems': true, 'door.blast': false } },
  { name: 'em jogo, sistemas trancados', start: { x: 0, z: 24.5 }, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': true, 'door.blast': false } },
  { name: 'em jogo, sistemas abertos', start: { x: 0, z: 24.5 }, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': false, 'door.blast': false } },
  { name: 'estado ATUAL do build (blast ativo)', start: { x: 0, z: 24.5 }, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': false, 'door.blast': true } },
]

const results = SCENARIOS.map(s => report(s.name, s.states, s.start))
let failures = 0
for (const r of results) {
  console.log(`\n=== ${r.name} ===${r.startBlocked ? '  (SPAWN DENTRO DE COLLIDER!)' : ''}`)
  console.log('salas (% alcançável):', Object.entries(r.rooms).map(([k, v]) => `${k}=${v}`).join('  '))
  const missing = Object.entries(r.targets).filter(([, ok]) => !ok).map(([k]) => k)
  const missingW = Object.entries(r.wardrobes).filter(([, ok]) => !ok).map(([k]) => k)
  console.log('interativos inalcançáveis:', missing.length ? missing.join(', ') : 'nenhum')
  console.log('armários inalcançáveis:', missingW.length ? missingW.join(', ') : 'nenhum')
  if (r.name.startsWith('em jogo, sistemas abertos')) failures += missing.length + missingW.length
}
if (gridOut) {
  const g = results[2].grid
  writeFileSync(gridOut, JSON.stringify({ bounds: BOUNDS, cell: CELL, nx: g.nx, nz: g.nz, free: [...g.free], seen: [...g.seen], boxes }))
  console.log(`\ngrid written to ${gridOut}`)
}
process.exitCode = failures ? 1 : 0
