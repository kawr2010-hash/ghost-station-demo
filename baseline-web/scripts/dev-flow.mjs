import { chromium } from 'playwright'

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
const errors = []
page.on('console', message => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`)
})
page.on('pageerror', error => errors.push(`pageerror: ${error.message}`))

const wait = ms => page.waitForTimeout(ms)
const waitFor = (fn, timeout = 30000) => page.waitForFunction(fn, null, { timeout, polling: 100 })
const waitFocus = (id, timeout = 20000) =>
  page.waitForFunction(expected => window.__game.game.debug().focus === expected, id, { timeout, polling: 100 })
const tp = (x, z, yaw) => page.evaluate(([x, z, yaw]) => window.__game.game.player.teleport(x, z, yaw), [x, z, yaw])
const tap = async key => { await page.keyboard.press(key); await wait(180) }
const state = () => page.evaluate(() => {
  const g = window.__game.game
  return {
    mode: g.mode,
    elapsed: Number(g.elapsed.toFixed(1)),
    phase: g.world.phase,
    mission: g.missions.current()?.id,
    done: g.missions.completedIds,
    oxygen: Number(g.oxygen.toFixed(1)),
    eco: g.eco.state,
    debug: g.debug(),
  }
})
const holdUntil = async (key, predicate, timeout = 40000) => {
  await page.keyboard.down(key)
  try {
    await waitFor(predicate, timeout)
  } finally {
    await page.keyboard.up(key)
    await wait(250)
  }
}
const solvePuzzle = () => page.evaluate(() => {
  const g = window.__game.game
  const p = g.puzzle
  if (!p) return 'none'
  if (p.kind === 'sequence') {
    for (const digit of p.target) g.puzzleDigit(digit)
    return 'sequence'
  }
  if (p.kind === 'gauge') return 'gauge'
  const toggle = (cells, idx) => {
    const x = idx % p.cols
    const y = Math.floor(idx / p.cols)
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= p.cols || ny >= p.rows) continue
      cells[ny * p.cols + nx] = !cells[ny * p.cols + nx]
    }
  }
  for (let mask = 0; mask < 1 << p.cells.length; mask += 1) {
    const cells = [...p.cells]
    const picks = []
    for (let i = 0; i < p.cells.length; i += 1) {
      if (mask & (1 << i)) {
        toggle(cells, i)
        picks.push(i)
      }
    }
    if (cells.every(Boolean)) {
      for (const i of picks) g.puzzleCell(i)
      return `lights:${picks.join(',')}`
    }
  }
  return 'unsolved'
})

const solveGauge = async (missionId, timeout = 90000) => {
  let down = false
  const started = Date.now()
  while (Date.now() - started < timeout) {
    const done = await page.evaluate(id => window.__game.game.missions.isDone(id), missionId)
    if (done) {
      if (down) await page.keyboard.up('e')
      return true
    }
    const pressure = await page.evaluate(() => window.__game.game.puzzle?.pressure ?? -1)
    if (pressure < 0) break
    if (pressure < 0.63 && !down) {
      await page.keyboard.down('e')
      down = true
    } else if (pressure > 0.71 && down) {
      await page.keyboard.up('e')
      down = false
    }
    await wait(90)
  }
  if (down) await page.keyboard.up('e')
  throw new Error(`gauge ${missionId} not solved`)
}

await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' })
await wait(1000)
await page.locator('button[data-action="start"]').first().click()
await wait(400)
await page.evaluate(() => window.__game.renderer.applyQuality('low'))
await wait(800)
console.log('start', await state())

// 1. Elevator.
await tp(0, 25.2, Math.PI)
await waitFocus('elevator.exit')
await tap('e')
await waitFor(() => window.__game.game.missions.isDone('arrival.exit'))
console.log('elevator ok')

// 2. Night-shift terminal.
await tp(-6.2, 22.2, 0)
await waitFocus('post.terminal')
await holdUntil('e', () => window.__game.game.world.phase === 1)
console.log('blackout ok', await state())
await page.screenshot({ path: '/tmp/flow-02-blackout.png' })

// 3. Breaker.
await tp(-7.3, 17.5, Math.PI / 2)
await waitFocus('breaker')
await holdUntil('e', () => window.__game.game.missions.isDone('blackout.lights'))
console.log('lights ok')

// 4. Ventilation crank.
await tp(-7.4, 4.2, Math.PI / 2)
await waitFocus('vent.crank')
await holdUntil('e', () => window.__game.game.missions.isDone('blackout.vent'))
console.log('vent ok')

// 5. Report and reveal.
await tp(-6.2, 22.2, 0)
await waitFocus('post.terminal')
await holdUntil('e', () => window.__game.game.missions.isDone('blackout.report'))
await waitFor(() => window.__game.game.missions.isDone('eco.discover'), 45000)
console.log('reveal ok', await state())
await page.screenshot({ path: '/tmp/flow-03-reveal.png' })

// 6. Pickups.
await tp(8.2, 22.3, Math.PI)
await waitFocus('pickup.wrench')
await tap('e')
await waitFor(() => window.__game.game.inventory.has('wrench'))
await tp(13.2, 6.2, 0)
await waitFocus('pickup.fuseA')
await tap('e')
await waitFor(() => window.__game.game.inventory.count('fuse') >= 1)
await tp(-11.2, 5.4, 0)
await waitFocus('pickup.fuseB')
await tap('e')
await waitFor(() => window.__game.game.inventory.count('fuse') >= 2)
await tp(-13.6, 3.4, 0)
await waitFocus('pickup.fuseC')
await tap('e')
await waitFor(() => window.__game.game.inventory.count('fuse') >= 3)
console.log('pickups ok', await page.evaluate(() => window.__game.game.inventory.slots.map(slot => slot && `${slot.id}x${slot.count}`)))

// 7. Generator A.
await tp(16.2, -15.9, -Math.PI / 2)
await waitFocus('genA')
await tap('e')
await waitFor(() => !!window.__game.game.puzzle)
console.log('genA puzzle', await page.evaluate(() => window.__game.game.puzzle?.kind))
console.log('genA solve', await solvePuzzle())
await waitFor(() => window.__game.game.missions.isDone('genA'))
console.log('genA ok')

// 8. Generator B.
await tp(-22.4, -4.6, 0)
await waitFocus('genB')
await tap('e')
await waitFor(() => !!window.__game.game.puzzle)
await solveGauge('genB')
console.log('genB ok')

// 9. Generator C.
await tp(-13.2, 7.4, Math.PI)
await waitFocus('genC')
await tap('e')
await waitFor(() => !!window.__game.game.puzzle)
await solvePuzzle()
await waitFor(() => window.__game.game.missions.isDone('genC'))
console.log('genC ok', await state())

// 10. Key and systems door.
await tp(10.2, -6.6, 0)
await waitFocus('pickup.key')
await tap('e')
await waitFor(() => window.__game.game.missions.isDone('systems.key'))
console.log('key ok')
await tp(0, -25.2, 0)
await waitFocus('systems.door')
await tap('e')
await waitFor(() => window.__game.game.missions.isDone('systems.door'))
console.log('door ok')

// 11. Consoles.
await tp(-4.2, -31.2, 0)
await waitFocus('con1')
await tap('e')
await waitFor(() => !!window.__game.game.puzzle)
await solvePuzzle()
await waitFor(() => window.__game.game.missions.isDone('systems.con1'))
console.log('con1 ok')

await tp(0, -32.4, 0)
await waitFocus('con2')
await tap('e')
await waitFor(() => !!window.__game.game.puzzle)
await solveGauge('systems.con2')
console.log('con2 ok')

await tp(4.2, -31.2, 0)
await waitFocus('con3')
await tap('e')
await waitFor(() => !!window.__game.game.puzzle)
await solvePuzzle()
await waitFor(() => window.__game.game.missions.isDone('systems.con3'))
console.log('con3 ok', await state())
await page.screenshot({ path: '/tmp/flow-04-systems.png' })

// 12. Chase.
await tp(8.4, 25.9, 0)
await waitFor(() => window.__game.game.chaseStarted)
await waitFor(() => window.__game.game.missions.isDone('escape.run'))
await page.evaluate(() => window.__game.game.eco.hide())
console.log('chase ok', await state())
await page.screenshot({ path: '/tmp/flow-05-chase.png' })

// 13. Exit panel QTE.
await waitFocus('exit.panel')
await tap('e')
await waitFor(() => !!window.__game.game.qte, 8000)
console.log('qte shown')
await tap('e')
await waitFor(() => window.__game.game.missions.isDone('escape.doors'))
console.log('escape ok', await state())
await wait(2500)
await page.screenshot({ path: '/tmp/flow-06-reveal.png' })
await waitFor(() => window.__game.game.mode === 'ending', 30000)
console.log('ending ok', await state())
await page.screenshot({ path: '/tmp/flow-07-ending.png' })

console.log('errors', errors.slice(0, 20))
await browser.close()
