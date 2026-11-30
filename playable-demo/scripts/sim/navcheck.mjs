#!/usr/bin/env node
// Navigation-grid connectivity check. The Eco and the autopilot route with the game's A* grid
// (game.nav, 0.7 m cells, 0.42 m clearance). If a doorway is too narrow for that grid, the Eco can
// never follow the player through it and routes fall back to walking straight into walls.
//
//   node scripts/sim/navcheck.mjs [--doors open|game] [--ascii x0,z0,x1,z1]
import { openGame, parseArgs, startRun } from './lib.mjs'

const args = parseArgs()
const session = await openGame()
const { page } = session
await startRun(page)
const result = await page.evaluate(({ doorsOpen, ascii }) => {
  const { game, level } = window.__game
  if (doorsOpen) {
    for (const id of ['door.elevator', 'door.systems']) game.world.setDoor(id, true)
  }
  game.nav.rebuild()
  const nav = game.nav
  const startW = nav.nearestWalkable(level.RESPAWN.x, level.RESPAWN.z)
  const start = nav.toCell(startW.x, startW.z)
  const seen = new Uint8Array(nav.cols * nav.rows)
  const queue = [[start.i, start.j]]
  seen[start.j * nav.cols + start.i] = 1
  while (queue.length) {
    const [ci, cj] = queue.pop()
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = ci + di
      const nj = cj + dj
      if (!nav.isWalkable(ni, nj)) continue
      if (di !== 0 && dj !== 0 && (!nav.isWalkable(ci + di, cj) || !nav.isWalkable(ci, cj + dj))) continue
      const k = nj * nav.cols + ni
      if (seen[k]) continue
      seen[k] = 1
      queue.push([ni, nj])
    }
  }
  const reachable = (x, z, radius) => {
    const c = nav.toCell(x, z)
    const ring = Math.ceil(radius / nav.cell) + 1
    for (let di = -ring; di <= ring; di += 1)
      for (let dj = -ring; dj <= ring; dj += 1) {
        const i = c.i + di
        const j = c.j + dj
        if (i < 0 || j < 0 || i >= nav.cols || j >= nav.rows || !seen[j * nav.cols + i]) continue
        const w = nav.toWorld(i, j)
        if (Math.hypot(w.x - x, w.z - z) <= radius && game.world.collision.lineOfSight(w.x, w.z, x, z)) return true
      }
    return false
  }
  const rooms = level.ROOMS.map(room => {
    let total = 0
    let ok = 0
    for (let j = 0; j < nav.rows; j += 1)
      for (let i = 0; i < nav.cols; i += 1) {
        const w = nav.toWorld(i, j)
        if (w.x < room.x0 || w.x > room.x1 || w.z < room.z0 || w.z > room.z1 || !nav.isWalkable(i, j)) continue
        total += 1
        if (seen[j * nav.cols + i]) ok += 1
      }
    return { id: room.id, walkable: total, connected: ok, pct: total ? Math.round((ok / total) * 100) : 0 }
  })
  const interactables = level.INTERACTABLES.map(def => ({ id: def.id, ok: reachable(def.x, def.z, Math.min((def.radius ?? 2) * 0.72, 1.9)) }))
  let map = null
  if (ascii) {
    const [x0, z0, x1, z1] = ascii
    const lines = []
    for (let z = z0; z <= z1; z += nav.cell) {
      let line = `${z.toFixed(1).padStart(6)} `
      for (let x = x0; x <= x1; x += nav.cell) {
        const c = nav.toCell(x, z)
        const k = c.j * nav.cols + c.i
        line += seen[k] ? '.' : nav.isWalkable(c.i, c.j) ? 'o' : game.world.collision.blocked(x, z, 0.33) ? '#' : ' '
      }
      lines.push(line)
    }
    map = lines.join('\n')
  }
  return { rooms, interactables, map }
}, { doorsOpen: args.doors === 'open', ascii: args.ascii ? String(args.ascii).split(',').map(Number) : null })
await session.close()
console.log('rooms (nav cells connected to the entrance):')
for (const r of result.rooms) console.log(`  ${r.id.padEnd(12)} ${String(r.connected).padStart(4)}/${String(r.walkable).padEnd(4)} ${r.pct}%`)
const bad = result.interactables.filter(i => !i.ok)
console.log(`interactables reachable on the nav grid: ${result.interactables.length - bad.length}/${result.interactables.length}`)
for (const b of bad) console.log('  NOT REACHABLE:', b.id)
if (result.map) console.log(result.map)
process.exitCode = bad.length ? 1 : 0
