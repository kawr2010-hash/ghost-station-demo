/**
 * Deep QA for Ghost Station.
 *
 * Runs isolated browser contexts against the dev server and probes the risky paths that the
 * happy-path flow does not cover: restarts after the ending, checkpoint resumes, stale timers,
 * modal death, menu back-stack, console phase, radio farming and mobile viewport.
 *
 * Usage: node scripts/qa-deep.mjs
 */
import { chromium } from 'playwright'

const BASE = process.env.GS_URL ?? 'http://127.0.0.1:3000'
const results = []
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
})

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

async function open({ mobile = false, run = null, width = 960, height = 540 } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
  })
  await context.addInitScript(
    ({ run }) => {
      localStorage.setItem(
        'ghoststation.settings.v2',
        JSON.stringify({
          version: 2,
          musicVolume: 0.2,
          sfxVolume: 0.2,
          muted: true,
          sensitivity: 1,
          invertY: false,
          quality: 'low',
          reducedMotion: false,
          micEnabled: false,
          voiceEnabled: false,
          tutorialDone: true,
        }),
      )
      if (run) localStorage.setItem('ghoststation.run.v1', JSON.stringify({ version: 1, verified: [], radios: 0, deaths: 0, startedAt: Date.now(), ...run }))
      else localStorage.removeItem('ghoststation.run.v1')
    },
    { run },
  )
  const page = await context.newPage()
  const errors = []
  page.on('console', message => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', error => errors.push(`pageerror: ${error.message}`))
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.__game?.hud?.screen === 'title', null, { timeout: 30000, polling: 100 })
  await wait(250)
  return { context, page, errors }
}

async function start(page) {
  await page.locator('.screen-title [data-action="start"]').click()
  await wait(250)
  // Headless Chromium often rejects pointer lock, which auto-pauses the run. That is a test
  // environment artefact, not the behaviour under test; force the play state and hide pause.
  await page.evaluate(() => {
    const g = window.__game.game
    // Keep the pointer-lock change handler from pausing the run when headless Chromium rejects
    // the lock request (the touch path never requests it).
    window.__game.input.method = 'touch'
    if (g.mode === 'paused') {
      g.mode = 'playing'
      window.__game.hud.show('hud')
    }
  })
  await page.waitForFunction(() => window.__game.game.mode === 'playing', null, { timeout: 5000 })
  await wait(120)
}

/** Advance the fixed-step game clock without waiting for SwiftShader's slow render loop. */
async function advance(page, seconds) {
  await page.evaluate(seconds => {
    const g = window.__game.game
    const steps = Math.max(1, Math.round(seconds * 60))
    for (let i = 0; i < steps; i += 1) {
      if (g.mode === 'paused') g.mode = 'playing'
      window.__game.input.update(1 / 60)
      g.step(1 / 60)
    }
  }, seconds)
}

const snapshot = page =>
  page.evaluate(() => {
    const g = window.__game.game
    return {
      mode: g.mode,
      screen: window.__game.hud.screen,
      debug: g.debug(),
      elapsed: Number(g.elapsed.toFixed(2)),
      phase: g.world.phase,
      oxygen: Number(g.oxygen.toFixed(1)),
      doorElevator: Number(g.world.doorOpenAmount('door.elevator').toFixed(2)),
      eco: { state: g.eco.state, frozen: g.eco.frozen, active: g.eco.active, x: Number(g.eco.position.x.toFixed(1)), z: Number(g.eco.position.z.toFixed(1)) },
      wardrobe: { active: g.wardrobe.active, revealed: g.wardrobe.revealed, current: g.wardrobe.current },
      missions: g.missions.completedIds,
      timers: g.timers.length,
      puzzle: g.puzzle?.kind ?? null,
      verify: g.verifyId,
      radio: g.radioOpen,
      note: g.noteOpen,
      deathOn: document.querySelector('.death')?.classList.contains('is-on') ?? false,
      endingOn: document.querySelector('.ending')?.classList.contains('is-on') ?? false,
      hudText: document.querySelector('.screen-hud')?.textContent?.slice(0, 80) ?? '',
    }
  })

async function test(name, fn) {
  const started = Date.now()
  try {
    const detail = await fn()
    results.push({ name, status: 'PASS', detail, ms: Date.now() - started })
    console.log(`PASS ${name}`, detail ? JSON.stringify(detail) : '')
  } catch (error) {
    results.push({ name, status: 'FAIL', detail: String(error?.message ?? error), ms: Date.now() - started })
    console.log(`FAIL ${name}: ${error?.message ?? error}`)
  }
}

const expect = (condition, message) => {
  if (!condition) throw new Error(message)
}

// 1. The elevator door must stay shut during the intro.
await test('intro elevator door stays closed for 2.2s', async () => {
  const { context, page, errors } = await open()
  try {
    await start(page)
    const early = await snapshot(page)
    await advance(page, 0.6)
    const mid = await snapshot(page)
    await advance(page, 3)
    const later = await snapshot(page)
    expect(early.doorElevator < 0.2, `door already ${early.doorElevator} during intro`)
    expect(mid.doorElevator < 0.2, `door opened before 2.2 s: ${mid.doorElevator}`)
    expect(later.doorElevator > 0.9, `door did not open after intro: ${later.doorElevator}`)
    return { earlyDoor: early.doorElevator, midDoor: mid.doorElevator, laterDoor: later.doorElevator, errors }
  } finally {
    await context.close()
  }
})

// 2. Starting after the ending must produce a clean, playable run.
await test('restart after credits resets ending state', async () => {
  const { context, page, errors } = await open()
  try {
    await start(page)
    await page.evaluate(() => window.__game.game.finishEscape())
    await advance(page, 9)
    await page.waitForFunction(() => window.__game.game.mode === 'ending', null, { timeout: 5000 })
    await page.locator('[data-action="credits-done"]').click()
    await page.waitForFunction(() => window.__game.hud.screen === 'title', null, { timeout: 5000 })
    await start(page)
    await wait(300)
    const state = await snapshot(page)
    expect(state.eco.frozen === false, 'Eco stayed frozen after restart')
    expect(state.wardrobe.revealed === false, 'wardrobe creature stayed revealed after restart')
    expect(!state.missions.includes('demoEnd.credits'), 'completed run was restored after credits')
    expect(state.mode === 'playing', `not playing after restart: ${state.mode}`)
    expect(state.doorElevator < 0.2, `restart flashed an open elevator door: ${state.doorElevator}`)
    return { state, errors }
  } finally {
    await context.close()
  }
})

// 3. Checkpoint after the report but before the reveal must not softlock.
await test('continue at blackout.report restores the Eco reveal', async () => {
  const completed = ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report']
  const { context, page, errors } = await open({ run: { completed } })
  try {
    await start(page)
    await advance(page, 8.5)
    const state = await snapshot(page)
    expect(state.missions.includes('eco.discover'), 'Eco reveal never completed from the checkpoint')
    return { state, errors }
  } finally {
    await context.close()
  }
})

// 4. Checkpoint after the doors, with Systems consoles left untouched, must reach the credits.
await test('continue after escape finishes without Systems consoles', async () => {
  const completed = ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report', 'eco.discover', 'genA', 'genB', 'genC', 'escape.run', 'escape.doors']
  const { context, page, errors } = await open({ run: { completed } })
  try {
    await start(page)
    await advance(page, 10)
    const state = await snapshot(page)
    expect(state.mode === 'ending', `demo did not reach the ending: ${state.mode}`)
    return { state, errors }
  } finally {
    await context.close()
  }
})

// 5. Scheduled story beats must not fire after a death.
await test('death clears pending story timers', async () => {
  const { context, page, errors } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.triggerReveal()
      g.die('eco')
    })
    await advance(page, 5)
    await advance(page, 3)
    const state = await snapshot(page)
    expect(state.timers === 0, `stale timers survived death: ${state.timers}`)
    expect(!state.missions.includes('eco.discover'), 'scheduled reveal fired after death')
    return { state, errors }
  } finally {
    await context.close()
  }
})

// 6. Death must close an open verification panel.
await test('death closes open verification panel', async () => {
  const { context, page, errors } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.openVerify('w1')
      g.die('eco')
    })
    await wait(250)
    const state = await snapshot(page)
    const panel = await page.evaluate(() => document.querySelector('.modal-layer.verify')?.classList.contains('is-on') ?? false)
    expect(state.verify === null, `verification state survived death: ${state.verify}`)
    expect(panel === false, 'verification panel stayed open over the death screen')
    return { state, panel, errors }
  } finally {
    await context.close()
  }
})

// 6b. Oxygen death and respawn must preserve mission checkpoints but clear items.
await test('oxygen death respawns at the entrance with missions intact', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.missions.complete('arrival.exit')
      g.missions.complete('shift.terminal')
      g.inventory.add('fuse', 2)
      g.oxygen = 0.01
    })
    await advance(page, 0.2)
    const dead = await snapshot(page)
    expect(dead.mode === 'dead', `oxygen did not kill: ${dead.mode}`)
    await advance(page, 5)
    const after = await snapshot(page)
    expect(after.mode === 'playing', `did not respawn: ${after.mode}`)
    expect(after.missions.includes('shift.terminal'), 'mission checkpoint was lost on death')
    expect(await page.evaluate(() => window.__game.game.inventory.count('fuse')) === 0, 'fuse survived death')
    return { dead: dead.mode, after: after.mode, oxygen: after.oxygen, missions: after.missions }
  } finally {
    await context.close()
  }
})

await test('ventilation crank restores oxygen after initial mission', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      for (const id of ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report']) {
        g.missions.complete(id)
      }
      g.player.teleport(-8.6, 4.2, -Math.PI / 2)
      g.oxygen = 30
      g.ventilation = 8
    })
    await advance(page, 0.12)
    const focused = await page.evaluate(() => window.__game.game.debug().focus)
    expect(focused === 'vent.crank', `ventilation crank not focused: ${focused}`)
    await page.keyboard.down('e')
    await advance(page, 2.62)
    await page.keyboard.up('e')
    const after = await page.evaluate(() => ({
      oxygen: window.__game.game.oxygen,
      ventilation: window.__game.game.ventilation,
      missionDone: window.__game.game.missions.isDone('blackout.vent'),
    }))
    expect(after.missionDone, 'initial ventilation mission was lost')
    expect(after.oxygen > 40, `oxygen did not refill: ${after.oxygen}`)
    expect(after.ventilation > 99, `ventilation did not reset: ${after.ventilation}`)
    return after
  } finally {
    await context.close()
  }
})

// 6c. The Eco must catch a player standing next to her.
await test('Eco catch kills and respawns', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.missions.complete('arrival.exit')
      g.missions.complete('shift.terminal')
      g.missions.complete('blackout.lights')
      g.missions.complete('blackout.vent')
      g.missions.complete('blackout.report')
      g.eco.spawn(g.player.position.x + 0.4, g.player.position.z, 'chase')
    })
    await advance(page, 0.3)
    const dead = await snapshot(page)
    expect(dead.mode === 'dead', `Eco did not catch: ${dead.mode}`)
    await advance(page, 5)
    const after = await snapshot(page)
    expect(after.mode === 'playing', `did not respawn from Eco: ${after.mode}`)
    return { dead: dead.mode, after: after.mode, eco: after.eco }
  } finally {
    await context.close()
  }
})

// 6d. Death during a puzzle must close the puzzle panel.
await test('death closes an open generator puzzle', async () => {
  const completed = ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report', 'eco.discover']
  const { context, page } = await open({ run: { completed } })
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.inventory.add('fuse')
      g.inventory.add('wrench')
      g.openGenerator('genA')
      g.die('eco')
    })
    const state = await snapshot(page)
    const panel = await page.evaluate(() => document.querySelector('.modal-layer.puzzle')?.classList.contains('is-on') ?? false)
    expect(state.puzzle === null, `puzzle state survived death: ${state.puzzle}`)
    expect(panel === false, 'puzzle panel stayed open over the death screen')
    return { state, panel }
  } finally {
    await context.close()
  }
})

// 6e. Restart from pause must wipe the saved checkpoints.
await test('restart from pause starts a clean run', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.missions.complete('arrival.exit')
      g.missions.complete('shift.terminal')
      g.pause()
      window.__game.hud.show('pause')
    })
    await page.locator('.screen-pause [data-action="restart"]').click()
    await wait(250)
    const state = await snapshot(page)
    expect(state.missions.length === 0, `restart kept checkpoints: ${state.missions}`)
    expect(state.phase === 0, `restart kept phase ${state.phase}`)
    return { state }
  } finally {
    await context.close()
  }
})

// 7. Menu back navigation must return to the screen that opened the submenu.
await test('credits back returns to title', async () => {
  const { context, page } = await open()
  try {
    await page.locator('.screen-title [data-action="credits"]').click()
    await page.locator('.screen-credits [data-action="back"]').click()
    await wait(100)
    const screen = await page.evaluate(() => window.__game.hud.screen)
    expect(screen === 'title', `credits back went to ${screen}`)
    return { screen }
  } finally {
    await context.close()
  }
})

await test('settings back returns to pause when opened from pause', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      g.pause()
      window.__game.hud.show('pause')
    })
    await page.locator('.screen-pause [data-action="settings"]').click()
    await page.locator('.screen-settings [data-action="back"]').click()
    await wait(100)
    const screen = await page.evaluate(() => window.__game.hud.screen)
    expect(screen === 'pause', `settings back went to ${screen}`)
    return { screen }
  } finally {
    await context.close()
  }
})

// 8. Verification labels must match the brief and questions must be distinct.
await test('verification panel uses Nome / Quem é / Viu algo', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => window.__game.game.openVerify('w1'))
    const labels = await page.evaluate(() => [...document.querySelectorAll('[data-action="verify-ask"]')].map(button => button.textContent?.trim()))
    const before = await page.evaluate(() => ({
      name: document.querySelector('.verify-name')?.textContent,
      who: document.querySelector('.verify-who')?.textContent,
      saw: document.querySelector('.verify-saw')?.textContent,
    }))
    await page.locator('[data-action="verify-ask"]').first().click()
    const afterFirst = await page.evaluate(() => ({
      name: document.querySelector('.verify-name')?.textContent,
      who: document.querySelector('.verify-who')?.textContent,
      saw: document.querySelector('.verify-saw')?.textContent,
      asked: window.__game.game.verifyAsked,
    }))
    await page.locator('[data-action="verify-ask"]').nth(1).click()
    await page.locator('[data-action="verify-ask"]').nth(2).click()
    const afterAll = await page.evaluate(() => ({
      name: document.querySelector('.verify-name')?.textContent,
      who: document.querySelector('.verify-who')?.textContent,
      saw: document.querySelector('.verify-saw')?.textContent,
      asked: window.__game.game.verifyAsked,
      verified: window.__game.game.missions.verifiedIds,
    }))
    expect(labels.join(' ').includes('Nome') && labels.join(' ').includes('Quem é') && labels.join(' ').includes('Viu algo'), `wrong labels: ${labels}`)
    expect(before.name === '—' && afterFirst.name !== '—' && afterFirst.who === '—', 'questions do not reveal one answer at a time')
    expect(afterAll.asked === 3 && afterAll.verified.includes('w1'), 'three questions did not mark the wardrobe verified')
    return { labels, before, afterFirst, afterAll }
  } finally {
    await context.close()
  }
})

// 9. One optional console must not power the station while a required generator is still offline.
await test('one optional console does not power the station', async () => {
  const completed = ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report', 'eco.discover', 'genA', 'genB', 'systems.key', 'systems.door']
  const { context, page } = await open({ run: { completed } })
  try {
    await start(page)
    await page.evaluate(() => window.__game.game.openConsole('con1'))
    await page.evaluate(() => {
      const g = window.__game.game
      for (const digit of g.puzzle.target) g.puzzleDigit(digit)
    })
    await advance(page, 1.3)
    const state = await snapshot(page)
    expect(state.phase === 2, `station went to phase ${state.phase} after one console and two generators`)
    expect(!state.missions.includes('systems.con2') && !state.missions.includes('systems.con3'), 'other optional consoles completed themselves')
    return { phase: state.phase, missions: state.missions }
  } finally {
    await context.close()
  }
})

// 10. The Passageira reward must not be farmable across deaths.
await test('Passageira radio reward cannot be farmed after death', async () => {
  const { context, page } = await open()
  try {
    await start(page)
    await page.evaluate(() => window.__game.game.talkPassageira())
    const first = await page.evaluate(() => window.__game.game.inventory.count('radio'))
    await page.evaluate(() => window.__game.game.die('eco'))
    await advance(page, 5)
    await page.evaluate(() => window.__game.game.talkPassageira())
    const second = await page.evaluate(() => window.__game.game.inventory.count('radio'))
    expect(first === 3, `first reward was ${first}`)
    expect(second === 0, `Passageira gave radios again after death: ${second}`)
    return { first, second }
  } finally {
    await context.close()
  }
})

// 11. Mobile viewport: no controls and no way to move.
await test('mobile viewport shows the keyboard requirement', async () => {
  const { context, page } = await open({ mobile: true, width: 390, height: 844 })
  try {
    await start(page)
    const before = await snapshot(page)
    const controls = await page.evaluate(() => ({
      joystick: document.querySelectorAll('[data-touch], .touch-stick, .joystick, .touch-controls').length,
      buttons: [...document.querySelectorAll('button')].filter(button => button.offsetParent !== null).length,
      touchHint: document.body.textContent?.includes('teclado') ?? false,
    }))
    await page.touchscreen.tap(195, 700)
    await wait(250)
    const after = await snapshot(page)
    expect(controls.joystick === 0, 'unexpected touch controls appeared')
    expect(controls.touchHint === true, 'mobile keyboard warning is missing')
    return { controls, before: before.debug.position, after: after.debug.position, screen: after.screen }
  } finally {
    await context.close()
  }
})

// 12. The removed V fallback must not be part of the active keyboard map.
await test('retired V speech fallback is inert while hidden', async () => {
  const completed = ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report', 'eco.discover']
  const { context, page } = await open({ run: { completed } })
  try {
    await start(page)
    await page.evaluate(() => {
      const g = window.__game.game
      const here = g.wardrobe.at.get('w1')
      g.player.enterWardrobe('w1', here.x, here.z, here.rot)
      g.wardrobe.setActive(true)
      g.wardrobe.current = 'w1'
      g.wardrobe.noiseFor = 0
    })
    await page.keyboard.press('v')
    await advance(page, 2)
    const state = await snapshot(page)
    expect(state.mode === 'playing', `a single V tap killed the player: ${state.mode}`)
    return { state }
  } finally {
    await context.close()
  }
})

console.log('\nSUMMARY')
for (const result of results) console.log(`${result.status} ${result.name} (${result.ms}ms)${result.detail ? ` — ${JSON.stringify(result.detail)}` : ''}`)
const failures = results.filter(result => result.status === 'FAIL')
await browser.close()
if (failures.length) {
  console.log(`\n${failures.length} failure(s)`)
  process.exitCode = 1
} else {
  console.log('\nAll checks passed')
}
