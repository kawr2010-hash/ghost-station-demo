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
const waitMission = (id, timeout = 30000) => page.waitForFunction(expected => window.__game.game.missions.isDone(expected), id, { timeout, polling: 100 })
const waitFocus = (id, timeout = 20000) =>
  page.waitForFunction(expected => window.__game.game.debug().focus === expected, id, { timeout, polling: 100 })
const tp = (x, z, yaw) => page.evaluate(([x, z, yaw]) => window.__game.game.player.teleport(x, z, yaw), [x, z, yaw])
const tap = async key => { await page.keyboard.press(key); await wait(220) }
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
    await wait(100)
  }
  if (down) await page.keyboard.up('e')
  throw new Error(`gauge ${missionId} not solved`)
}
const take = async (id, x, z, yaw, predicate) => {
  await tp(x, z, yaw)
  await waitFocus(id)
  await tap('e')
  await waitFor(predicate)
}
const solveGenerator = async (id, x, z, yaw, puzzleKind) => {
  await tp(x, z, yaw)
  await waitFocus(id)
  await tap('e')
  await waitFor(() => !!window.__game.game.puzzle)
  const kind = await page.evaluate(() => window.__game.game.puzzle?.kind)
  if (kind !== puzzleKind) throw new Error(`${id}: expected puzzle ${puzzleKind}, got ${kind}`)
  if (kind === 'gauge') await solveGauge(id)
  else await solvePuzzle()
  await waitMission(id)
  console.log(`${id} ok`)
}

try {
  await page.addInitScript(() => localStorage.setItem('ghoststation.settings.v2', JSON.stringify({
    version: 2, musicVolume: 0.2, sfxVolume: 0.2, muted: true, sensitivity: 1,
    invertY: false, quality: 'low', reducedMotion: false, micEnabled: false,
    voiceEnabled: false, tutorialDone: true,
  })))
  await page.goto('http://127.0.0.1:3000', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.__game?.hud?.screen === 'title', null, { timeout: 30000 })
  await wait(900)
  await page.locator('.screen-title [data-action="start"]').click()
  await wait(250)
  await page.evaluate(() => {
    window.__game.input.method = 'touch'
    if (window.__game.game.mode === 'paused') {
      window.__game.game.mode = 'playing'
      window.__game.hud.show('hud')
    }
    window.__game.renderer.applyQuality('low')
    window.__game.game.eco.frozen = true
  })
  await waitFor(() => window.__game.game.mode === 'playing', 5000)

  // Arrival and the short mandatory night-shift prelude.
  await tp(0, 25.2, Math.PI)
  await waitFocus('elevator.exit')
  await tap('e')
  await waitFor(() => window.__game.game.missions.isDone('arrival.exit'))
  console.log('elevator ok')

  await tp(-4.4, 22.3, 0)
  await waitFocus('post.terminal')
  await holdUntil('e', () => window.__game.game.world.phase === 1)
  await tp(-7.3, 17.5, Math.PI / 2)
  await waitFocus('breaker')
  await holdUntil('e', () => window.__game.game.missions.isDone('blackout.lights'))
  await tp(-7.4, 4.2, Math.PI / 2)
  await waitFocus('vent.crank')
  await holdUntil('e', () => window.__game.game.missions.isDone('blackout.vent'))
  await tp(-4.4, 22.3, 0)
  await waitFocus('post.terminal')
  await holdUntil('e', () => window.__game.game.missions.isDone('blackout.report'))
  await waitFor(() => window.__game.game.missions.isDone('eco.discover'), 45000)
  console.log('intro and Eco reveal ok')

  // Collect the wrench and all three fuses, then equip the fuse in slot 3.
  await take('pickup.wrench', 8.2, 24.2, 0, () => window.__game.game.inventory.has('wrench'))
  await take('pickup.fuseA', 11.8, 24.1, 0, () => window.__game.game.inventory.count('fuse') === 1)
  await take('pickup.fuseB', -10, -9.5, Math.PI / 2, () => window.__game.game.inventory.count('fuse') === 2)
  await take('pickup.fuseC', -12.7, 18.6, 0, () => window.__game.game.inventory.count('fuse') === 3)
  await tap('3')
  if (await page.evaluate(() => window.__game.game.inventory.activeItem()) !== 'fuse') throw new Error('Fuse not equipped in slot 3')
  console.log('items ok')

  // Required generators: all three, in this test order only; gameplay accepts any order.
  await solveGenerator('genA', 14, 20.5, -Math.PI / 2, 'lightsOut')
  await solveGenerator('genB', -20.2, -6, Math.PI / 2, 'gauge')
  await solveGenerator('genC', -13.5, 20.5, Math.PI / 2, 'sequence')

  await waitMission('escape.run', 30000)
  await tp(-18, 22.0, Math.PI)
  await waitFocus('exit.panel')
  await tap('e')
  await waitFor(() => !!window.__game.game.qte, 8000)
  await tap('e')
  await waitMission('escape.doors')
  await waitFor(() => window.__game.game.mode === 'ending', 30000)

  const report = await page.evaluate(() => {
    const g = window.__game.game
    return {
      mode: g.mode,
      completed: g.missions.completedIds,
      insideCollider: g.world.collision.blocked(g.player.position.x, g.player.position.z, 0.33),
      unstuck: g.unstuckCount,
      gateOpen: g.world.doorOpenAmount('door.gate'),
      systemsConsoles: ['systems.con1', 'systems.con2', 'systems.con3'].filter(id => g.missions.isDone(id)),
      generatorOrder: g.missions.completedIds.filter(id => ['genA', 'genB', 'genC'].includes(id)),
    }
  })
  const genIndices = ['genA', 'genB', 'genC'].map(id => report.completed.indexOf(id))
  const escapeIndex = report.completed.indexOf('escape.run')
  const checks = {
    reachedCredits: report.mode === 'ending' && report.completed.includes('demoEnd.credits'),
    allThreeGenerators: genIndices.every(index => index >= 0),
    generatorsBeforeEscape: genIndices.every(index => index < escapeIndex),
    exitedWithoutSystems: report.systemsConsoles.length === 0,
    gateOpened: report.gateOpen > 0.8,
    neverInsideCollider: !report.insideCollider,
    noPageErrors: errors.length === 0,
  }
  console.log(JSON.stringify({ checks, report, state: await state(), errors: errors.slice(0, 10) }, null, 2))
  if (Object.values(checks).some(value => !value)) throw new Error(`flow QA failed: ${Object.entries(checks).filter(([, ok]) => !ok).map(([key]) => key).join(', ')}`)
  console.log('PASS: three generators unlock the southwest escape without Systems consoles')
} finally {
  await browser.close()
}
