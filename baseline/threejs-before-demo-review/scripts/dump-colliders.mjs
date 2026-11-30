// Dumps the live collision world (walls, props, doors) from the running game to JSON so the
// reachability simulator can analyse the exact geometry the player collides with.
// Usage: node scripts/dump-colliders.mjs [out.json]
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE = process.env.GS_URL ?? 'http://127.0.0.1:3000'
const out = process.argv[2] ?? '/tmp/gs-colliders.json'
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
await page.addInitScript(() => {
  localStorage.setItem('ghoststation.settings.v2', JSON.stringify({ version: 2, musicVolume: 0, sfxVolume: 0, muted: true, sensitivity: 1, invertY: false, quality: 'low', reducedMotion: false, micEnabled: false, voiceEnabled: false, tutorialDone: true }))
  localStorage.removeItem('ghoststation.run.v1')
})
await page.goto(BASE, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => window.__game?.hud?.screen === 'title', null, { timeout: 30000 })
const data = await page.evaluate(() => {
  const g = window.__game.game
  return {
    boxes: g.world.collision.boxes.map(b => ({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, id: b.id ?? null, active: b.active })),
    doors: [...g.world.doors.values()].map(d => ({ id: d.id, kind: d.kind, slide: d.slide, target: d.target })),
  }
})
writeFileSync(out, JSON.stringify(data, null, 1))
console.log(`wrote ${data.boxes.length} colliders to ${out}`)
await browser.close()
