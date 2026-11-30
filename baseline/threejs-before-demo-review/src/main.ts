/**
 * Bootstrap. Builds the persistent services (save, audio, input, microphone, voice), loads the
 * station behind a progress bar, then hands control to the Game and the fixed-step loop.
 */
import './styles/main.css'
import { Audio } from './engine/audio'
import { Input } from './engine/input'
import { GameLoop } from './engine/loop'
import { Mic } from './engine/mic'
import { Renderer, suggestQuality } from './engine/renderer'
import { SaveStore, type Settings } from './engine/save'
import { Voice } from './engine/voice'
import { Game } from './game/game'
import * as LEVEL_DATA from './game/level'
import { PATROL_POINTS } from './game/eco'
import { Hud, type HudActions } from './ui/hud'
import type { Quality } from './engine/save'

const canvas = document.querySelector<HTMLCanvasElement>('#game')!

async function boot(): Promise<void> {
  const save = new SaveStore()
  const firstRun = localStorage.getItem('ghoststation.settings.v2') === null
  if (firstRun) save.updateSettings({ quality: suggestQuality() })

  const audio = new Audio()
  const mic = new Mic()
  const voice = new Voice()
  const input = new Input(canvas)
  const renderer = new Renderer(canvas, save.settings.quality)

  const applySettings = (settings: Settings): void => {
    input.sensitivity = settings.sensitivity
    input.invertY = settings.invertY
    audio.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted)
    voice.enabled = settings.voiceEnabled
    renderer.applyQuality(settings.quality)
    renderer.setBrightness(settings.brightness)
    game?.setReducedMotion(settings.reducedMotion)
    document.body.classList.toggle('reduced-motion', settings.reducedMotion)
    hud.applySettings(settings)
  }

  let game: Game | undefined

  const beginRun = (fresh: boolean): void => {
    if (!game) return
    audio.unlock()
    game.start(fresh)
    hud.show('hud')
    loop.resetAccumulator()
    input.lockPointer()
  }

  const resume = (): void => {
    if (!game || game.mode !== 'paused') return
    game.resume()
    hud.show('hud')
    loop.resetAccumulator()
    input.lockPointer()
  }

  const pause = (): void => {
    if (!game || game.mode !== 'playing' || game.uiBlocking) return
    game.pause()
    hud.show('pause')
    input.unlockPointer()
  }

  const actions: HudActions = {
    start: () => beginRun(false),
    resume,
    unstuck: () => {
      if (!game || (game.mode !== 'paused' && game.mode !== 'playing')) return
      game.unstuck()
      resume()
    },
    restart: () => beginRun(true),
    quit: () => {
      game?.toTitle()
      hud.show('title')
      input.unlockPointer()
    },
    settings: patch => {
      save.updateSettings(patch)
      applySettings(save.settings)
    },
    requestMic: () => {
      void mic.request().then(state => {
        save.updateSettings({ micEnabled: state === 'ready' })
        hud.applySettings(save.settings)
        hud.toast(state === 'ready' ? 'Microfone ligado' : 'Microfone indisponível — o microfone é opcional')
      })
    },
    toggleVoice: enabled => {
      save.updateSettings({ voiceEnabled: enabled })
      voice.enabled = enabled
      hud.applySettings(save.settings)
    },
    puzzleCell: index => game?.puzzleCell(index),
    puzzleDigit: digit => game?.puzzleDigit(digit),
    puzzleHold: active => game?.puzzleHold(active),
    puzzleClose: () => game?.puzzleClose(),
    verifyQuestion: index => game?.verifyQuestion(index),
    verifyEnter: () => game?.verifyEnter(),
    verifyOpen: () => undefined,
    verifyClose: () => game?.verifyClose(),
    radioChannel: id => game?.radioChannel(id),
    radioTransmit: () => game?.radioTransmit(),
    radioClose: () => game?.radioClose(),
    noteClose: () => game?.noteClose(),
    qtePress: () => game?.qtePress(),
    creditsDone: () => game?.creditsDone(),
  }

  const hud = new Hud(actions)
  hud.show('boot')
  hud.setBootProgress(0.08)
  applySettings(save.settings)

  // Let the boot screen paint before the (synchronous) procedural texture build.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  hud.setBootProgress(0.32)

  game = new Game(renderer, input, audio, hud, mic, voice, save)
  game.setReducedMotion(save.settings.reducedMotion)
  hud.setBootProgress(0.72)
  await new Promise(resolve => setTimeout(resolve, 60))
  // Compile every shader now, behind the loading bar, instead of mid-game.
  game.warmup()
  hud.setBootProgress(0.94)
  hud.applySettings(save.settings)

  // Adaptive quality: if the PC cannot hold ~24 fps for a few seconds of play, step down one preset.
  const QUALITY_ORDER: Quality[] = ['high', 'medium', 'low']
  let perfWindow = 0
  let perfFrames = 0
  let perfCooldown = 6
  let lastFrameAt = performance.now()
  const governQuality = (): void => {
    const now = performance.now()
    const frame = Math.min(0.5, (now - lastFrameAt) / 1000)
    lastFrameAt = now
    if (!game || game.mode !== 'playing' || document.hidden) return
    perfCooldown -= frame
    perfWindow += frame
    perfFrames += 1
    if (perfWindow < 4) return
    const fps = perfFrames / perfWindow
    perfWindow = 0
    perfFrames = 0
    if (perfCooldown > 0 || fps >= 24) return
    const index = QUALITY_ORDER.indexOf(save.settings.quality)
    if (index < 0 || index >= QUALITY_ORDER.length - 1) return
    const next = QUALITY_ORDER[index + 1]
    save.updateSettings({ quality: next })
    applySettings(save.settings)
    perfCooldown = 10
    hud.toast(`Qualidade reduzida para ${next === 'low' ? 'baixa' : 'média'} (${Math.round(fps)} fps)`)
  }

  const loop = new GameLoop({
    beforeFrame: frameSeconds => input.update(frameSeconds),
    step: dt => game?.step(dt),
    render: () => {
      if (game?.mode === 'paused' && input.consume('pause')) resume()
      game?.render()
      governQuality()
    },
  })
  loop.start()
  hud.setBootProgress(1)
  window.setTimeout(() => {
    if (hud.screen === 'boot') hud.show('title')
  }, 420)

  // Pause only when a lock the player HAD is lost (Esc, Alt+Tab). If the browser refuses the lock
  // (embedded preview, re-lock too soon after Esc), keep playing: drag-to-look works without it.
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && game?.mode === 'playing' && !game.uiBlocking && input.method === 'keyboard') {
      pause()
    }
  })
  let lockHintAt = -1e9
  input.onLockError = () => {
    if (!game || game.mode !== 'playing') return
    const now = performance.now()
    if (now - lockHintAt < 8000) return
    lockHintAt = now
    hud.toast('Rato livre: arrasta com o botão esquerdo para olhar, ou clica no ecrã para capturar o rato.')
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  canvas.addEventListener('click', () => {
    if (game?.mode === 'playing' && !game.uiBlocking) input.lockPointer()
  })
  hud.root.addEventListener('ui:hover', () => audio.ui('hover'))
  hud.root.addEventListener('ui:slot', event => {
    const index = (event as CustomEvent<number>).detail
    if (game) {
      game.inventory.equip(index)
      if (game.inventory.activeItem() === 'flashlight') game.player.flashlightOn = true
    }
  })

  if (import.meta.env.DEV) {
    try {
      const [{ registerGameTuning }, { tuning }] = await Promise.all([
        import('../scripts/manus-tuning/adapter.js'),
        import('./game/tuning'),
      ])
      await registerGameTuning(tuning)
    } catch (error) {
      console.warn('[tuning] unavailable', error)
    }
  }

  // Read-only debug surface used by the smoke test and by tuning.
  ;(window as unknown as { __game: unknown }).__game = { game, hud, input, save, audio, mic, voice, renderer, loop, level: { ...LEVEL_DATA, PATROL_POINTS } }
}

boot().catch(error => {
  console.error(error)
  const root = document.getElementById('ui')
  if (root) {
    root.innerHTML = `<div class="fatal">Não foi possível iniciar a estação.<br><small>${String((error as Error)?.message ?? error).replace(/[<>&]/g, '')}</small></div>`
  }
})
