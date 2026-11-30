import { chromium } from 'playwright'
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', e => errors.push(e.message))
const wait = ms => page.waitForTimeout(ms)
const waitFor = (fn, timeout = 15000) => page.waitForFunction(fn, null, { timeout, polling: 100 })
const tp = (x, z, yaw) => page.evaluate(([x, z, yaw]) => window.__game.game.player.teleport(x, z, yaw), [x, z, yaw])
const tap = async key => { await page.keyboard.press(key); await wait(250) }
const log = label => page.evaluate(label => {
  const g = window.__game.game
  return { label, mode: g.mode, debug: g.debug(), hiding: g.player.isHiding, items: g.inventory.slots.filter(Boolean).map(s => s.id), done: g.missions.completedIds }
}, label)

await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' })
await wait(900)
await page.locator('button[data-action="start"]').first().click()
await wait(500)
await page.evaluate(() => window.__game.renderer.applyQuality('low'))
await wait(600)
await page.evaluate(() => {
  const g = window.__game.game
  g.missions.complete('arrival.exit')
  g.player.cinematic = false
  g.world.setDoor('door.elevator', true)
})

// Note.
await tp(9.5, 4.4, Math.PI)
await wait(1200)
console.log('at note', await log('note-spot'))
await page.waitForFunction(() => window.__game.game.debug().focus === 'note.security', null, { timeout: 15000 })
await tap('e')
await waitFor(() => document.querySelector('.note').classList.contains('is-on'))
console.log('note opened')
await tap('e')
await waitFor(() => !document.querySelector('.note').classList.contains('is-on'))
console.log('note closed')

// Wardrobe verification.
await tp(-7.2, 23.5, Math.PI / 2)
await page.waitForFunction(() => window.__game.game.debug().prompt === 'Verificar armário', null, { timeout: 15000 })
await tap('e')
await waitFor(() => document.querySelector('.verify').classList.contains('is-on'))
console.log('verify opened', await page.evaluate(() => document.querySelector('.verify-name').textContent))
for (const index of [0, 1, 2]) {
  await page.locator('[data-action="verify-ask"]').nth(index).click()
  await wait(300)
}
console.log('verify asked', await page.evaluate(() => window.__game.game.missions.verifiedIds))
await page.keyboard.press('e')
await wait(600)
console.log('hidden', await log('hide'))
await page.keyboard.press('e')
await wait(600)
console.log('exit wardrobe', await log('exit'))

// Passageira gives radios.
await tp(-18, 5.2, Math.PI)
await page.waitForFunction(() => window.__game.game.debug().focus === 'npc.passageira', null, { timeout: 15000 })
await tap('e')
await wait(800)
console.log('passageira', await log('passageira'))

// Radio.
await page.keyboard.press('r')
await wait(500)
console.log('radio open', await page.evaluate(() => document.querySelector('.radio').classList.contains('is-on')))
await page.locator('[data-action="radio-send"]').click()
await wait(500)
console.log('radio reply', await page.evaluate(() => document.querySelector('.radio-reply').textContent))
await page.locator('[data-action="radio-close"]').click()
await wait(300)

// Death and respawn.
await page.evaluate(() => {
  const g = window.__game.game
  g.missions.complete('shift.terminal')
  g.inventory.add('fuse', 2)
  g.die('eco')
})
await waitFor(() => window.__game.game.mode === 'playing', 20000)
console.log('respawn', await log('respawn'))

// QTE failure.
await page.evaluate(() => window.__game.game.startQte())
await waitFor(() => window.__game.game.mode === 'dead', 15000)
console.log('qte failed -> dead')
await waitFor(() => window.__game.game.mode === 'playing', 20000)
console.log('after qte respawn', await log('qte-respawn'))

console.log('errors', errors.slice(0, 10))
await browser.close()
