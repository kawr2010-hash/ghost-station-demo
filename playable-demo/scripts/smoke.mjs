import { chromium } from 'playwright'

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('console', message => {
  if (message.type() === 'error') errors.push(message.text())
})
page.on('pageerror', error => errors.push(error.message))

try {
  await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  const title = await page.title()
  if (!title.includes('Ghost Station')) throw new Error(`unexpected title: ${title}`)
  await page.locator('button[data-action="start"]').first().click()
  await page.waitForFunction(() => window.__game?.game.mode === 'playing', null, { timeout: 20000 })
  await page.evaluate(() => window.__game.renderer.applyQuality('low'))
  await page.waitForTimeout(600)

  await page.evaluate(() => window.__game.game.player.teleport(0, 25.2, Math.PI))
  await page.waitForFunction(() => window.__game.game.debug().focus === 'elevator.exit', null, { timeout: 15000 })
  await page.keyboard.press('e')
  await page.waitForFunction(() => window.__game.game.missions.isDone('arrival.exit'), null, { timeout: 10000 })

  const state = await page.evaluate(() => {
    const game = window.__game.game
    return {
      mode: game.mode,
      mission: game.missions.current()?.title,
      phase: game.world.phase,
      position: [Math.round(game.player.position.x), Math.round(game.player.position.z)],
    }
  })
  if (state.mission !== 'O TURNO DA NOITE') throw new Error(`unexpected mission: ${state.mission}`)
  if (errors.length) throw new Error(`console errors: ${errors.slice(0, 5).join(' | ')}`)
  console.log('smoke ok', state)
} finally {
  await browser.close()
}
