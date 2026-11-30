import { chromium, devices } from 'playwright'

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const context = await browser.newContext({
  ...devices['iPhone 13'],
  locale: 'pt-PT',
})
const page = await context.newPage()
const logs = []
page.on('console', message => logs.push(`[console:${message.type()}] ${message.text()}`))
page.on('pageerror', error => logs.push(`[pageerror] ${error.message}`))
page.on('requestfailed', request => logs.push(`[requestfailed] ${request.url()} ${request.failure()?.errorText}`))

await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' })
await page.waitForTimeout(4500)
await page.screenshot({ path: '/tmp/diag-mobile-title.png' })

const before = await page.evaluate(() => {
  const root = window.__game
  if (!root) return { ready: false }
  const canvas = document.querySelector('#app canvas')
  const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl')
  const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info')
  return {
    ready: true,
    screen: root.hud.screen,
    mode: root.game.mode,
    debug: root.game.debug(),
    canvas: canvas ? { width: canvas.width, height: canvas.height, cssWidth: canvas.clientWidth, cssHeight: canvas.clientHeight } : null,
    renderer: gl && debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'unknown',
    vendor: gl && debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : 'unknown',
    renderInfo: root.renderer.info ? { render: root.renderer.info.render, memory: root.renderer.info.memory } : null,
    sceneChildren: root.game.world?.scene?.children?.length ?? null,
    camera: root.game.player?.camera ? root.game.player.camera.position.toArray() : null,
    touchHint: [...document.querySelectorAll('.mobile-note')].some(node => node.offsetParent !== null),
    buttons: [...document.querySelectorAll('#ui button')].filter(node => node.offsetParent !== null).map(node => node.textContent?.trim()).slice(0, 20),
  }
})

const start = page.locator('#ui button', { hasText: /ENTRAR NA ESTAÇÃO/i }).first()
if (await start.count()) {
  await start.tap()
} else {
  await page.touchscreen.tap(120, 420)
}
await page.waitForTimeout(7000)
await page.screenshot({ path: '/tmp/diag-mobile-playing.png' })

const after = await page.evaluate(() => {
  const root = window.__game
  if (!root) return { ready: false }
  const canvas = document.querySelector('#app canvas')
  const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl')
  return {
    ready: true,
    screen: root.hud.screen,
    mode: root.game.mode,
    debug: root.game.debug(),
    elapsed: root.game.elapsed,
    oxygen: root.game.oxygen,
    mission: root.game.missions?.current?.()?.title ?? null,
    done: root.game.missions?.completedIds ?? [],
    prompt: document.querySelector('.hud-prompt')?.textContent?.trim() ?? null,
    overlayText: document.querySelector('.screen')?.textContent?.trim().slice(0, 200) ?? null,
    renderInfo: root.renderer.info ? { render: root.renderer.info.render, memory: root.renderer.info.memory } : null,
    camera: root.game.player?.camera ? root.game.player.camera.position.toArray() : null,
    player: root.game.player?.position?.toArray?.() ?? null,
    sceneChildren: root.game.world?.scene?.children?.length ?? null,
    pointerLocked: document.pointerLockElement === canvas,
    inputMethod: root.input.method,
    touchHint: [...document.querySelectorAll('.mobile-note')].some(node => node.offsetParent !== null),
  }
})

// Try a swipe and see whether the player moves at all without a keyboard.
const canvas = page.locator('#app canvas')
await canvas.dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 200, clientY: 500 }], changedTouches: [{ identifier: 1, clientX: 200, clientY: 500 }], targetTouches: [{ identifier: 1, clientX: 200, clientY: 500 }] }).catch(() => {})
await canvas.dispatchEvent('touchmove', { touches: [{ identifier: 1, clientX: 200, clientY: 420 }], changedTouches: [{ identifier: 1, clientX: 200, clientY: 420 }], targetTouches: [{ identifier: 1, clientX: 200, clientY: 420 }] }).catch(() => {})
await page.waitForTimeout(800)
await canvas.dispatchEvent('touchend', { touches: [], changedTouches: [{ identifier: 1, clientX: 200, clientY: 420 }], targetTouches: [] }).catch(() => {})
await page.waitForTimeout(800)

const afterSwipe = await page.evaluate(() => {
  const root = window.__game
  return {
    player: root?.game?.player?.position?.toArray?.() ?? null,
    debug: root?.game?.debug?.() ?? null,
  }
})

console.log(JSON.stringify({ before, after, afterSwipe, logs }, null, 2))
await browser.close()
