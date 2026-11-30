// Visual diagnostic: renders the station from fixed viewpoints (real renderer, real scene) and
// saves screenshots, so missing/back-facing walls and dark rooms are visible at a glance.
// Usage: node scripts/diag-views.mjs [outDir] [phase]
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE = process.env.GS_URL ?? 'http://127.0.0.1:3000'
const outDir = process.argv[2] ?? '/tmp/gs-views'
const phase = Number(process.argv[3] ?? 2)
mkdirSync(outDir, { recursive: true })
const VIEWS = [
  { name: 'entrada-para-elevador', x: 0, z: 17, yaw: Math.PI },
  { name: 'entrada-para-corredor', x: 0, z: 24, yaw: 0 },
  { name: 'corredor-norte', x: 0, z: 12, yaw: 0 },
  { name: 'corredor-este', x: -1, z: 0, yaw: -Math.PI / 2 },
  { name: 'corredor-oeste', x: 1, z: 0, yaw: Math.PI / 2 },
  { name: 'seguranca', x: 9, z: 8, yaw: -Math.PI / 2 },
  { name: 'patio', x: -9, z: -2, yaw: Math.PI / 2 },
  { name: 'ventilacao', x: -8.2, z: 6, yaw: Math.PI / 2 },
  { name: 'energia', x: 9, z: -8, yaw: -Math.PI / 2 - 0.4 },
  { name: 'sistemas', x: 0, z: -22, yaw: 0 },
]
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 800, height: 450 } })
await page.addInitScript(() => {
  localStorage.setItem('ghoststation.settings.v2', JSON.stringify({ version: 2, musicVolume: 0, sfxVolume: 0, muted: true, sensitivity: 1, invertY: false, quality: 'low', reducedMotion: true, micEnabled: false, voiceEnabled: false, tutorialDone: true }))
  localStorage.removeItem('ghoststation.run.v1')
})
await page.goto(BASE, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => window.__game?.hud?.screen === 'title', null, { timeout: 30000 })
await page.locator('.screen-title [data-action="start"]').click()
await page.waitForTimeout(300)
await page.evaluate(p => {
  const g = window.__game
  g.input.method = 'touch'
  if (g.game.mode === 'paused') g.game.mode = 'playing'
  g.hud.show('hud')
  g.game.world.setPhase(p)
  g.game.world.setDoor('door.elevator', true)
  document.querySelector('#ui').style.visibility = 'hidden'
}, phase)
for (const view of VIEWS) {
  await page.evaluate(v => {
    const g = window.__game
    g.game.player.teleport(v.x, v.z, v.yaw)
    g.game.player.flashlightOn = true
    for (let i = 0; i < 20; i += 1) { g.input.update(1 / 60); g.game.step(1 / 60); g.input.endFrame() }
    g.game.render()
  }, view)
  await page.waitForTimeout(150)
  await page.screenshot({ path: `${outDir}/${view.name}.jpg`, quality: 70, type: 'jpeg' })
}
console.log('saved', VIEWS.length, 'views to', outDir)
await browser.close()
