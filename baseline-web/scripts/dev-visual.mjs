import { chromium } from 'playwright'
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('pageerror', error => console.log('pageerror', error.message))
await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' })
await page.waitForTimeout(2600)
await page.screenshot({ path: '/tmp/visual-01-title.png' })
await page.locator('button[data-action="start"]').first().click()
await page.waitForTimeout(700)
await page.evaluate(() => window.__game.renderer.applyQuality('low'))
await page.waitForTimeout(600)
await page.evaluate(() => {
  const g = window.__game.game
  for (const id of ['arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report', 'eco.discover', 'genA', 'genB', 'systems.con1']) g.missions.complete(id)
  g.hud.dialogue('LUCAS', 'Ela vê a lanterna antes de te ver a ti. Apaga-a quando estiveres perto e não corras nos corredores.')
  g.hud.toast('MISSÃO CONCLUÍDA · ALGO ESTÁ AQUI')
  g.hud.subtitle('A ventilação não se arruma sozinha. Se o oxigénio cair, volta à Sala de Ventilação e rebobina.', 30)
})
await page.waitForTimeout(900)
await page.screenshot({ path: '/tmp/visual-02-hud.png' })
await page.evaluate(() => window.__game.game.finishEscape())
await page.waitForFunction(() => window.__game.game.mode === 'ending', null, { timeout: 40000, polling: 200 })
await page.waitForTimeout(3200)
await page.screenshot({ path: '/tmp/visual-03-ending.png' })
console.log(await page.evaluate(() => {
  const button = document.querySelector('[data-action="credits-done"]')
  const rect = button.getBoundingClientRect()
  const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
  return {
    rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
    hit: hit ? `${hit.tagName}.${hit.className}` : null,
    buttonPointer: getComputedStyle(button).pointerEvents,
    scrollPointer: getComputedStyle(button.closest('.credits-scroll')).pointerEvents,
    endingPointer: getComputedStyle(document.querySelector('.ending')).pointerEvents,
  }
}))
const endingButton = await page.locator('button[data-action="credits-done"]').boundingBox()
await page.mouse.click(endingButton.x + endingButton.width / 2, endingButton.y + endingButton.height / 2)
await page.waitForTimeout(400)
console.log('after click', await page.evaluate(() => ({
  mode: window.__game.game.mode,
  screen: window.__game.hud.screen,
  ending: document.querySelector('.ending').className,
  title: document.querySelector('.screen-title').className,
})))
await page.waitForTimeout(900)
await page.screenshot({ path: '/tmp/visual-04-title-return.png' })
await browser.close()
