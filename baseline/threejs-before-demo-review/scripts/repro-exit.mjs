// Repro: walk out of the elevator and try to reach the corridor using real key events.
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
await page.addInitScript(() => {
  localStorage.setItem('ghoststation.settings.v2', JSON.stringify({ version: 2, musicVolume: 0, sfxVolume: 0, muted: true, sensitivity: 1, invertY: false, quality: 'low', reducedMotion: false, micEnabled: false, voiceEnabled: false, tutorialDone: true }))
  localStorage.removeItem('ghoststation.run.v1')
})
await page.goto('http://127.0.0.1:3000/', { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => window.__game?.hud?.screen === 'title', null, { timeout: 30000 })
await page.locator('.screen-title [data-action="start"]').click()
await page.waitForTimeout(400)
const state0 = await page.evaluate(() => ({ mode: window.__game.game.mode, screen: window.__game.hud.screen, locked: !!document.pointerLockElement }))
console.log('after start click', state0)
await page.evaluate(() => {
  const g = window.__game
  g.input.method = 'touch'
  if (g.game.mode === 'paused') { g.game.mode = 'playing'; g.hud.show('hud') }
})
const advance = seconds => page.evaluate(s => {
  const g = window.__game
  for (let i = 0; i < Math.round(s * 60); i += 1) { g.input.update(1 / 60); g.game.step(1 / 60); g.input.endFrame() }
  return g.game.debug()
}, seconds)
console.log('t=3', await advance(3))
await page.keyboard.down('KeyW')
for (let i = 0; i < 8; i += 1) console.log('walk', i, (await advance(1.5)).position)
await page.keyboard.up('KeyW')
const blast = await page.evaluate(() => {
  const c = window.__game.game.world.collision
  return c.boxes.filter(b => b.id === 'door.blast').map(b => ({ ...b }))
})
console.log('blast collider', blast)
await browser.close()
