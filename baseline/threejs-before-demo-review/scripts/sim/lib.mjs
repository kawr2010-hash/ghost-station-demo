// Shared helpers for the Ghost Station simulation suite (scripts/sim/*.mjs).
//
// Every simulation drives the REAL game build in Chromium (WebGL through SwiftShader when headless)
// and reads state through the read-only debug surface `window.__game` exposed by src/main.ts.
import { chromium } from 'playwright'

export const BASE = process.env.GS_URL ?? 'http://127.0.0.1:3000'

export const TEST_SETTINGS = {
  version: 2,
  musicVolume: 0,
  sfxVolume: 0,
  muted: true,
  sensitivity: 1,
  invertY: false,
  quality: 'low',
  brightness: 1.15,
  reducedMotion: false,
  micEnabled: false,
  voiceEnabled: false,
  tutorialDone: true,
}

export const SWIFTSHADER = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required']

/** Launch Chromium and open the game on the title screen. */
export async function openGame({ headless = true, viewport = { width: 800, height: 450 }, settings = TEST_SETTINGS, run = null, browser = null } = {}) {
  const own = !browser
  browser ??= await chromium.launch({ headless, args: SWIFTSHADER })
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(`console.error: ${m.text()}`)
  })
  await page.addInitScript(([s, r]) => {
    localStorage.setItem('ghoststation.settings.v2', JSON.stringify(s))
    if (r) localStorage.setItem('ghoststation.run.v1', JSON.stringify(r))
    else localStorage.removeItem('ghoststation.run.v1')
  }, [settings, run])
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.__game?.hud?.screen === 'title', null, { timeout: 60000 })
  return {
    browser,
    context,
    page,
    errors,
    async close() {
      await context.close()
      if (own) await browser.close()
    },
  }
}

/**
 * Start a run. The real-time loop is stopped so the simulation advances time deterministically
 * with `advance()` (the same fixed-step calls the GameLoop makes).
 */
export async function startRun(page, { touch = true } = {}) {
  await page.click('.screen-title [data-action="start"]')
  await page.evaluate(touchMode => {
    const g = window.__game
    g.loop.stop()
    // Headless Chromium cannot hold pointer lock; "touch" disables the lock-loss pause.
    if (touchMode) g.input.method = 'touch'
  }, touch)
}

/** Advance the simulation by `frames` fixed 1/60 s steps. */
export async function advance(page, frames = 1) {
  await page.evaluate(n => {
    const { game, input } = window.__game
    for (let i = 0; i < n; i += 1) {
      input.update(1 / 60)
      game.step(1 / 60)
      input.endFrame()
    }
  }, frames)
}

export const snapshot = page => page.evaluate(() => {
  const g = window.__game.game
  return {
    ...g.debug(),
    missions: g.missions.completedIds,
    oxygen: g.oxygen,
    phase: g.world.phase,
    eco: { state: g.eco.state, x: g.eco.position.x, z: g.eco.position.z },
  }
})

/** Deterministic PRNG (mulberry32) so every simulation run is reproducible from its seed. */
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function parseArgs(argv = process.argv.slice(2)) {
  const out = {}
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const key = a.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) out[key] = true
    else {
      out[key] = next
      i += 1
    }
  }
  return out
}
