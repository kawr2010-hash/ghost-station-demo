// Reachability simulation ("can the player get everywhere, and always get back out?").
//
// 1. Boots the real game and dumps the live collision world + level data from `window.__game`.
// 2. Flood-fills the station on a 0.1 m grid with the player's exact collision test (circle of
//    radius 0.33 vs every active AABB) for each door state of the demo.
// 3. Checks: spawn/respawn/teleport targets are free and connected; every room is reachable;
//    every interactable can be used from a reachable spot WITH line of sight (same rule as the game);
//    every wardrobe can be entered and its exit spot is free and connected; Eco patrol/spawn points
//    are not inside props. Because the flood fill is symmetric, "reachable" also means "can always
//    walk back out" — the property players reported as broken ("não consigo sair das salas").
//
// Usage: node scripts/sim/reach.mjs [--out docs/qa/sim-reach.json] [--grid /tmp/reach-grid.json]
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { openGame, parseArgs } from './lib.mjs'

const args = parseArgs()
const OUT = args.out ?? 'docs/qa/sim-reach.json'
const RADIUS = 0.33
const ECO_RADIUS = 0.38
const EPS = 1e-4
const CELL = 0.1
const BOUNDS = { x0: -26, x1: 22, z0: -37, z1: 31 }
// Eco spawn/chase points used by src/game/game.ts (reveal, patrol after reveal/continue, chase).
const ECO_POINTS = { reveal: [0, 10.5], patrolAfterReveal: [-20.5, -6], patrolOnContinue: [-11, -5], chaseContinue: [0, -16], chaseStart: [0, -30], chaseResume: [0, 16] }

const { page, close, errors } = await openGame()
const dump = await page.evaluate(() => {
  const { game, level } = window.__game
  return {
    boxes: game.world.collision.boxes.map(b => ({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, id: b.id ?? null, active: b.active })),
    rooms: level.ROOMS.map(r => ({ id: r.id, x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 })),
    interactables: level.INTERACTABLES.map(i => ({ id: i.id, kind: i.kind, x: i.x, z: i.z, radius: i.radius ?? 2 })),
    wardrobes: level.WARDROBES.map(w => ({ ...w, exit: game.wardrobeExitSpot(w) })),
    spawn: level.SPAWN,
    respawn: level.RESPAWN,
    patrol: level.PATROL_POINTS,
    doors: level.DOORS.map(d => d.id),
  }
})
await close()

const { boxes } = dump
const blocked = (list, x, z, r) => {
  for (const b of list) {
    const cx = Math.max(b.x0, Math.min(x, b.x1))
    const cz = Math.max(b.z0, Math.min(z, b.z1))
    const dx = x - cx
    const dz = z - cz
    if (dx * dx + dz * dz < r * r - EPS) return true
  }
  return false
}
// Same algorithm as CollisionWorld.lineOfSight (src/game/collision.ts).
const segHits = (b, x1, z1, x2, z2) => {
  const dx = x2 - x1
  const dz = z2 - z1
  let t0 = 0
  let t1 = 1
  if (Math.abs(dx) < EPS) {
    if (x1 < b.x0 || x1 > b.x1) return false
  } else {
    let ta = (b.x0 - x1) / dx
    let tb = (b.x1 - x1) / dx
    if (ta > tb) [ta, tb] = [tb, ta]
    t0 = Math.max(t0, ta)
    t1 = Math.min(t1, tb)
    if (t0 > t1) return false
  }
  if (Math.abs(dz) < EPS) {
    if (z1 < b.z0 || z1 > b.z1) return false
  } else {
    let ta = (b.z0 - z1) / dz
    let tb = (b.z1 - z1) / dz
    if (ta > tb) [ta, tb] = [tb, ta]
    t0 = Math.max(t0, ta)
    t1 = Math.min(t1, tb)
    if (t0 > t1) return false
  }
  return true
}
const los = (list, x1, z1, x2, z2, pad = 0.22) => {
  for (const b of list) {
    const cx = Math.max(b.x0, Math.min(x2, b.x1))
    const cz = Math.max(b.z0, Math.min(z2, b.z1))
    if (Math.hypot(x2 - cx, z2 - cz) <= pad) continue
    if (segHits(b, x1, z1, x2, z2)) return false
  }
  return true
}

const nx = Math.round((BOUNDS.x1 - BOUNDS.x0) / CELL)
const nz = Math.round((BOUNDS.z1 - BOUNDS.z0) / CELL)
const idx = (x, z) => Math.floor((z - BOUNDS.z0) / CELL) * nx + Math.floor((x - BOUNDS.x0) / CELL)
const cellX = i => BOUNDS.x0 + (i + 0.5) * CELL
const cellZ = j => BOUNDS.z0 + (j + 0.5) * CELL

function flood(list, starts) {
  const free = new Uint8Array(nx * nz)
  const seen = new Uint8Array(nx * nz)
  for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) free[j * nx + i] = blocked(list, cellX(i), cellZ(j), RADIUS) ? 0 : 1
  const queue = []
  for (const s of starts) {
    const k = idx(s.x, s.z)
    if (free[k] && !seen[k]) {
      seen[k] = 1
      queue.push(k)
    }
  }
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
  return { free, seen }
}

/** Door states: true = collider active (closed). Others keep their runtime default. */
const SCENARIOS = [
  { id: 'intro', name: 'Intro: elevador fechado', start: dump.spawn, states: { 'door.elevator': true, 'door.gate': true, 'door.systems': true, 'door.blast': false } },
  { id: 'arrival', name: 'Elevador aberto (sair a andar)', start: dump.spawn, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': true, 'door.blast': false } },
  { id: 'locked', name: 'Em jogo, Sala dos Sistemas trancada', start: dump.respawn, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': true, 'door.blast': false } },
  { id: 'open', name: 'Em jogo, Sala dos Sistemas aberta', start: dump.respawn, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': false, 'door.blast': false } },
  { id: 'oldbug', name: 'Build anterior (porta blindada fechada por engano)', start: dump.respawn, states: { 'door.elevator': false, 'door.gate': true, 'door.systems': false, 'door.blast': true } },
]
const SYSTEMS_ONLY = new Set(['con1', 'con2', 'con3', 'note.systems'])

const report = { generatedAt: new Date().toISOString(), cell: CELL, radius: RADIUS, colliders: boxes.length, scenarios: [], checks: [], failures: 0 }
const check = (name, ok, detail = '') => {
  report.checks.push({ name, ok, detail })
  if (!ok) report.failures += 1
}
let gridForPlot = null
for (const sc of SCENARIOS) {
  const list = boxes.filter(b => (b.id && b.id in sc.states ? sc.states[b.id] : b.active))
  const { free, seen } = flood(list, [sc.start])
  const reach = (x, z) => {
    const k = idx(x, z)
    return k >= 0 && k < seen.length && seen[k] === 1
  }
  const rooms = {}
  for (const r of dump.rooms) {
    let total = 0
    let hit = 0
    for (let z = r.z0 + 0.05; z < r.z1; z += CELL) {
      for (let x = r.x0 + 0.05; x < r.x1; x += CELL) {
        total += 1
        if (reach(x, z)) hit += 1
      }
    }
    rooms[r.id] = Math.round((hit / Math.max(1, total)) * 100)
  }
  const usable = it => {
    const r = it.radius - 0.05
    for (let dz = -r; dz <= r; dz += CELL) {
      for (let dx = -r; dx <= r; dx += CELL) {
        if (dx * dx + dz * dz > r * r) continue
        const x = it.x + dx
        const z = it.z + dz
        if (reach(x, z) && los(list, x, z, it.x, it.z)) return true
      }
    }
    return false
  }
  const targets = {}
  for (const it of dump.interactables) targets[it.id] = usable(it)
  const wardrobes = {}
  for (const w of dump.wardrobes) {
    wardrobes[w.id] = {
      enter: usable({ x: w.x, z: w.z, radius: 1.85 }),
      exitFree: !blocked(list, w.exit.x, w.exit.z, RADIUS),
      exitConnected: reach(w.exit.x, w.exit.z),
    }
  }
  let reachableCells = 0
  for (const v of seen) reachableCells += v
  const entry = { id: sc.id, name: sc.name, startBlocked: blocked(list, sc.start.x, sc.start.z, RADIUS), reachableArea: Number((reachableCells * CELL * CELL).toFixed(1)), rooms, targets, wardrobes }
  report.scenarios.push(entry)
  if (sc.id === 'open') gridForPlot = { free, seen }

  // ── assertions per scenario ──
  if (sc.id === 'oldbug') continue // documented only: shows the old trap
  check(`[${sc.id}] ponto inicial livre`, !entry.startBlocked)
  if (sc.id === 'intro') {
    check('[intro] porta do elevador utilizável de dentro', targets['elevator.exit'] === true)
    check('[intro] entrada inacessível com o elevador fechado', rooms.entrance === 0)
  }
  if (sc.id === 'arrival') check('[arrival] sair do elevador a andar chega à entrada', rooms.entrance >= 60, `entrance=${rooms.entrance}%`)
  if (sc.id === 'locked' || sc.id === 'open') {
    for (const r of dump.rooms) {
      if (r.id === 'elevator') continue
      if (sc.id === 'locked' && r.id === 'systems') continue
      check(`[${sc.id}] sala ${r.id} alcançável`, rooms[r.id] >= 40, `${rooms[r.id]}%`)
    }
    for (const it of dump.interactables) {
      if (it.id === 'elevator.exit') continue
      if (sc.id === 'locked' && SYSTEMS_ONLY.has(it.id)) continue
      check(`[${sc.id}] interativo ${it.id} utilizável (alcance + linha de vista)`, targets[it.id] === true)
    }
    for (const w of dump.wardrobes) {
      const s = wardrobes[w.id]
      check(`[${sc.id}] armário ${w.id}: entrar`, s.enter)
      check(`[${sc.id}] armário ${w.id}: saída livre e ligada ao mapa`, s.exitFree && s.exitConnected, JSON.stringify(w.exit))
    }
    check(`[${sc.id}] respawn ligado ao resto do mapa`, reach(dump.respawn.x, dump.respawn.z))
    check(`[${sc.id}] destino do E no elevador (0, 24.9) ligado`, reach(0, 24.9))
  }
  if (sc.id === 'open') {
    for (const [i, p] of dump.patrol.entries()) check(`[open] ponto de patrulha #${i} (${p.x}, ${p.z}) fora de props`, !blocked(list, p.x, p.z, ECO_RADIUS))
    for (const [name, [x, z]] of Object.entries(ECO_POINTS)) {
      // The game snaps these to a walkable cell; we still want them authored in open floor.
      check(`[open] spawn da Eco "${name}" (${x}, ${z}) fora de props`, !blocked(list, x, z, ECO_RADIUS))
    }
  }
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify(report, null, 1))
if (args.grid && gridForPlot) {
  writeFileSync(args.grid, JSON.stringify({ bounds: BOUNDS, cell: CELL, nx, nz, free: [...gridForPlot.free], seen: [...gridForPlot.seen], boxes, interactables: dump.interactables, wardrobes: dump.wardrobes }))
}

for (const sc of report.scenarios) {
  const badT = Object.entries(sc.targets).filter(([, ok]) => !ok).map(([k]) => k)
  console.log(`\n=== ${sc.name} === área alcançável ${sc.reachableArea} m²${sc.startBlocked ? ' (INÍCIO DENTRO DE COLLIDER!)' : ''}`)
  console.log('  salas %:', Object.entries(sc.rooms).map(([k, v]) => `${k}=${v}`).join(' '))
  console.log('  interativos inutilizáveis:', badT.length ? badT.join(', ') : 'nenhum')
}
const failed = report.checks.filter(c => !c.ok)
console.log(`\n${report.checks.length - failed.length}/${report.checks.length} verificações OK`)
for (const f of failed) console.log(`  FALHOU: ${f.name} ${f.detail}`)
if (errors.length) console.log('erros de consola durante o dump:', errors)
console.log(`relatório: ${OUT}`)
process.exitCode = failed.length || errors.length ? 1 : 0
