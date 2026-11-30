/**
 * Ghost Station — demo orchestration.
 *
 * This module owns the run: the station, the player, the three creatures, the inventory, the
 * mission checkpoints, the oxygen clock, the puzzles and every beat of the scripted demo. The HUD is
 * a pure view: it receives state snapshots and forwards player actions back here.
 *
 * Narrative spine (fixed by the brief):
 *   elevator → night shift → blackout → three jobs → the Eco → three generators → key and systems
 *   room → chase → reflex door QTE → the wardrobe creature's line → open exit → credits.
 */
import * as THREE from 'three'
import type { Audio } from '../engine/audio'
import type { Input } from '../engine/input'
import type { Mic } from '../engine/mic'
import type { Renderer } from '../engine/renderer'
import type { SaveStore } from '../engine/save'
import type { Voice, VoiceProfile } from '../engine/voice'
import type { Hud } from '../ui/hud'
import { CONFIG } from './config'
import { CollisionWorld } from './collision'
import { Eco, RouteMemory, zoneAt } from './eco'
import { Inventory, ITEMS, type ItemId } from './inventory'
import { INTERACTABLES, NOTES, RESPAWN, ROOMS, ROUTE_ZONES, SPAWN, WARDROBES, type InteractableDef } from './level'
import { MissionSystem } from './missions'
import { generatorsComplete, respawnVitals, systemsConsoleUnlocked, systemsDistributionComplete } from './progression'
import { NavGrid } from './nav'
import { Observer } from './observer'
import { Player, type PlayerEvent } from './player'
import { createGauge, createLightsOut, createSequence, pressDigit, toggleCell, updatePuzzle, type PuzzleState } from './puzzles'
import {
  BLACKOUT_LINES,
  DEATH_LINES,
  ECO_CHASE_LINE,
  ECO_REVEAL,
  ELEVATOR_PROMPT,
  ENDING_LINES,
  ENDING_MONSTER,
  LUCAS_HINT,
  LUCAS_INTRO,
  LUCAS_NPC3,
  LUCAS_RADIO,
  OBJECTIVE_TOASTS,
  PASSAGEIRA_HINT,
  PASSAGEIRA_RADIOS,
  RADIO_CHANNELS,
  RADIO_REPLIES,
} from './story'
import { World } from './world'
import { WardrobeCreature } from './wardrobe'

export type GameMode = 'title' | 'playing' | 'paused' | 'dead' | 'ending'

type DialogueLine = { speaker: string; text: string; profile: VoiceProfile; seconds: number }
type Timed = { at: number; run: () => void }

const HOLD_SECONDS: Record<string, number> = { terminal: 6, breaker: 2.4, crank: 2.6 }

export class Game {
  readonly world: World
  readonly player: Player
  readonly nav: NavGrid
  readonly inventory = new Inventory()
  readonly missions: MissionSystem
  mode: GameMode = 'title'
  reducedMotion = false

  private readonly collision = new CollisionWorld()
  private readonly eco: Eco
  private readonly observer: Observer
  private readonly wardrobe: WardrobeCreature
  private readonly routeMemory = new RouteMemory()
  private readonly scene: THREE.Scene

  private elapsed = 0
  private clockMinutes: number = CONFIG.world.clockStartMinutes
  private oxygen = 100
  private ventilation = 100
  private noise = 0
  private micLevel = 0
  private micNoiseTimer = 0
  private dreadTimer = 0
  private heartbeatTimer = 0
  private breathTimer = 0
  private lastZone = ''
  private metPassageira = false

  private promptText: string | null = null
  private promptKey = 'E'
  private holdTarget = ''
  private holdTime = 0
  private focus: InteractableDef | null = null

  private puzzle: PuzzleState | null = null
  private puzzleTarget: { kind: 'generator' | 'console'; id: string } | null = null
  private puzzleHolding = false
  private puzzleSolvedTimer = 0

  private verifyId: string | null = null
  private verifyAsked = 0
  private readonly verifyRevealed = new Set<number>()
  private verifyMicWasSpeaking = false
  private verifyData = { name: '—', who: '—', saw: '—', glitch: false }

  private radioOpen = false
  private radioChannelId = 'lucas'
  private radioReply = ''
  private radioLevel = 0

  private noteOpen = false

  private qte: { remaining: number; duration: number } | null = null
  private deathTimer = 0
  private endingStage = 0
  private endingTimer = 0

  private dialogue: DialogueLine[] = []
  private dialogueActive: DialogueLine | null = null
  private dialogueTimer = 0

  private timers: Timed[] = []
  private introDone = false
  private chaseStarted = false
  private chaseResume = 0
  private keyAvailable = false
  /** Times the player was pushed out of geometry (auto + manual); exposed for QA. */
  private unstuckCount = 0
  private stuckHintShown = false
  /** Set when a solid door opens/closes; the Eco's navigation grid is rebuilt on the next frame. */
  private navDirty = true
  /** Times the navigation grid was rebuilt (QA). */
  private navRebuilds = 0
  private readonly pickedUp = new Set<string>()

  constructor(
    private readonly renderer: Renderer,
    private readonly input: Input,
    private readonly audio: Audio,
    private readonly hud: Hud,
    private readonly mic: Mic,
    private readonly voice: Voice,
    private readonly save: SaveStore,
  ) {
    this.world = new World(this.collision)
    this.scene = this.world.scene
    this.player = new Player(this.collision)
    this.scene.add(this.player.camera)
    this.nav = new NavGrid(this.collision, { x0: -26, z0: -37, x1: 22, z1: 31 }, 0.7, 0.42)
    this.nav.setFloors(ROOMS.map(room => ({ x0: room.x0, z0: room.z0, x1: room.x1, z1: room.z1 })))

    this.missions = new MissionSystem(this.save.run.completed, this.save.run.verified)
    this.missions.onCheckpoint = objectiveId => {
      this.save.run.completed = this.missions.completedIds
      this.save.run.verified = this.missions.verifiedIds
      this.save.saveRun(this.save.run)
      const toast = OBJECTIVE_TOASTS[objectiveId]
      if (toast) this.hud.toast(toast)
    }
    this.missions.onMissionComplete = mission => {
      if (mission.id === 'arrival' || mission.id === 'blackout' || mission.id === 'eco') {
        this.hud.chapter(mission.title, 'MISSÃO CONCLUÍDA')
      }
    }

    this.eco = new Eco(this.scene, this.nav, this.collision, this.audio, {
      onCatch: () => this.die('eco'),
      onSight: () => {
        this.audio.sting()
        this.hud.damage(0.55)
      },
      onState: state => {
        if (state === 'chase') this.hud.setDread(1)
      },
    })
    this.eco.hide()

    this.observer = new Observer(this.scene, this.audio, {
      onIntel: (x, z) => this.eco.hear(x, z, 26),
      onWatched: watching => {
        if (watching) this.audio.whisper(0.15, 0.2)
      },
    })
    this.observer.setActive(false)

    this.wardrobe = new WardrobeCreature(this.scene, this.audio, {
      onWhisper: text => this.hud.subtitle(text, 4),
      onOpenDeath: () => this.die('wardrobe'),
      onRelocate: () => undefined,
    })
    this.wardrobe.setActive(false)

    this.inventory.onFlashlight = on => {
      if (on) this.player.flashlightOn = true
    }

    // The elevator starts closed; the intro opens it.
    this.setDoor('door.elevator', false)
    this.setDoor('door.gate', false)
    this.setDoor('door.systems', false)
    this.player.teleport(SPAWN.x, SPAWN.z, SPAWN.yaw)
    this.scene.add(new THREE.AmbientLight(0x223040, 0.15))
  }

  // ── lifecycle ─────────────────────────────────────────────────────────────

  /** Start (or restart) the run. `fresh` wipes the saved mission checkpoints. */
  start(fresh: boolean): void {
    // The demo ends on the credits screen; "start" from there must always begin a new run,
    // otherwise the station is restored in its completed state with nothing left to do.
    if (this.missions.isDone('demoEnd.credits')) fresh = true
    if (fresh) this.save.clearRun()
    this.missions.restore(this.save.run.completed, this.save.run.verified)
    this.inventory.reset()
    this.inventory.active = 0
    this.player.teleport(SPAWN.x, SPAWN.z, SPAWN.yaw)
    this.player.flashlightOn = true
    this.player.crouching = false
    this.player.cinematic = false
    this.player.reducedMotion = this.reducedMotion
    this.unstuckCount = 0
    this.stuckHintShown = false
    this.mode = 'playing'
    this.elapsed = 0
    this.clockMinutes = CONFIG.world.clockStartMinutes
    this.oxygen = 100
    this.ventilation = 100
    this.noise = 0
    this.micLevel = 0
    this.micNoiseTimer = 0
    this.dreadTimer = 0
    this.heartbeatTimer = 0
    this.breathTimer = 0
    this.dialogue = []
    this.dialogueActive = null
    this.dialogueTimer = 0
    this.timers = []
    this.holdTarget = ''
    this.holdTime = 0
    this.puzzle = null
    this.puzzleTarget = null
    this.verifyId = null
    this.verifyRevealed.clear()
    this.verifyMicWasSpeaking = false
    this.focus = null
    this.promptText = null
    this.promptKey = 'E'
    this.radioOpen = false
    this.noteOpen = false
    this.qte = null
    this.deathTimer = 0
    this.endingStage = 0
    this.endingTimer = 0
    this.chaseStarted = false
    this.chaseResume = 0
    this.keyAvailable = false
    this.pickedUp.clear()
    // The radio reward is a one-off per run, including across a reload/continue.
    this.metPassageira = this.save.run.radios >= 3
    this.routeMemory.reset()
    this.eco.reset()
    this.observer.reset()
    this.wardrobe.reset()
    this.introDone = this.missions.isDone('arrival.exit')
    this.lastZone = ''
    this.hud.hideEnding()
    this.hud.hideDeath()
    this.hud.show('hud')
    this.applyProgress()
    // Doors interpolate over time; settle the restored state before the first frame so a restart
    // never flashes the previous run's open doors.
    this.world.update(2, this.player.position)
    if (generatorsComplete(id => this.missions.isDone(id)) && !this.missions.isDone('escape.doors')) {
      this.chaseStarted = true
      this.chaseResume = 4
    }
    this.audio.unlock()
    this.audio.startAmbience()
    this.input.lockPointer()

    if (!this.introDone) {
      this.world.setPhase(0)
      this.hud.chapter('CAPÍTULO I', 'A CHEGADA')
      this.queue('SISTEMA', ['Turno da noite. Plataforma 9. 03:00.', 'A cabina range, para, e não volta a responder.'], 'interfone', 4.6)
      this.schedule(2.2, () => {
        this.setDoor('door.elevator', true)
        this.audio.door(true, 0)
        this.hud.subtitle('A porta do elevador abre. O corredor está escuro.', 5)
      })
    } else {
      this.player.teleport(RESPAWN.x, RESPAWN.z, RESPAWN.yaw)
      this.setDoor('door.elevator', true)
    }

    this.resumeStoryCheckpoint()
  }

  /** Re-arm a scripted beat when the saved checkpoint is between two timers. */
  private resumeStoryCheckpoint(): void {
    if (this.missions.isDone('demoEnd.credits')) return
    if (this.missions.isDone('escape.doors')) {
      this.finishEscape()
      return
    }
    if (this.missions.isDone('blackout.report') && !this.missions.isDone('eco.discover')) {
      this.triggerReveal()
    }
  }

  pause(): void {
    if (this.mode !== 'playing') return
    this.mode = 'paused'
    this.input.unlockPointer()
    this.audio.crankLoop(false)
    this.audio.toolLoop(false)
  }

  resume(): void {
    if (this.mode !== 'paused') return
    this.mode = 'playing'
    this.input.lockPointer()
  }

  toTitle(): void {
    this.mode = 'title'
    this.input.unlockPointer()
    this.hud.hideEnding()
    this.hud.show('title')
    this.audio.setDread(0)
  }

  setReducedMotion(value: boolean): void {
    this.reducedMotion = value
    this.player.reducedMotion = value
  }

  /** True while a DOM panel owns the cursor; pointer-lock loss must not pause the game then. */
  get uiBlocking(): boolean {
    return !!(this.puzzle || this.verifyId || this.radioOpen || this.noteOpen)
  }

  get isPlaying(): boolean {
    return this.mode === 'playing'
  }

  /** Small read-only snapshot used by the browser smoke test and the tuning panel. */
  debug(): Record<string, unknown> {
    return {
      mode: this.mode,
      focus: this.focus?.id ?? null,
      hold: this.holdTarget,
      holdTime: Number(this.holdTime.toFixed(2)),
      holdingInteract: this.input.held('interact'),
      dialogue: this.dialogueActive?.text ?? null,
      puzzle: this.puzzle?.kind ?? null,
      verify: this.verifyId,
      prompt: this.promptText,
      position: [Number(this.player.position.x.toFixed(2)), Number(this.player.position.z.toFixed(2))],
      crouching: this.player.crouching,
      eyeHeight: Number(this.player.eyeHeight.toFixed(2)),
      insideCollider: this.world.collision.blocked(this.player.position.x, this.player.position.z, CONFIG.player.radius),
      unstuck: this.unstuckCount,
      lights: this.world.lightStats(),
      blastOpen: Number(this.world.doorOpenAmount('door.blast').toFixed(2)),
      navRebuilds: this.navRebuilds,
    }
  }

  // ── frame ─────────────────────────────────────────────────────────────────

  step(dt: number): void {
    this.hud.frame(dt)
    if (this.mode === 'dead') {
      this.deathTimer -= dt
      this.hud.setDeathCountdown(this.deathTimer)
      if (this.deathTimer <= 0) this.respawn()
      return
    }
    if (this.mode === 'ending') return
    if (this.mode !== 'playing') return

    dt = Math.min(dt, 0.05)
    if (this.navDirty) {
      // The A* grid is baked from the active colliders. It used to be built once at boot with the
      // Sistemas door closed, so the Eco could never path into (or out of) that room.
      this.nav.rebuild()
      this.navDirty = false
      this.navRebuilds += 1
    }
    this.elapsed += dt
    this.clockMinutes = CONFIG.world.clockStartMinutes + this.elapsed * CONFIG.world.clockScale
    this.updateTimers()
    this.updateDialogue(dt)
    this.micLevel = this.mic.level

    if (this.endingStage > 0) {
      this.updateEnding(dt)
      this.world.update(dt, this.player.position)
      return
    }

    this.handleGlobalInput()
    const look = this.input.takeLook()
    this.player.applyLook(look.x, look.y)

    if (this.player.cinematic) {
      this.player.setCamera(-18, 1.72, 24.4, Math.PI, -0.04)
    } else {
      const frozen = this.uiBlocking || this.qte !== null
      const events: PlayerEvent[] = []
      this.player.step(dt, { moveX: frozen ? 0 : this.input.move.x, moveY: frozen ? 0 : this.input.move.y, sprint: !frozen && this.input.held('sprint'), crouch: !frozen && this.input.held('crouch') }, events)
      for (const event of events) {
        if (event.type === 'step') {
          const pan = Math.sin(this.elapsed * 3) * 0.12
          this.audio.step(event.running, pan, event.crouching)
          if (event.running) this.emitNoise(this.player.position.x, this.player.position.z, 7)
        } else if (event.type === 'exhausted') {
          this.audio.gasp(0)
        } else if (event.type === 'unstuck') {
          this.unstuckCount += 1
        }
      }
      this.checkArrivalWalkOut()
      if (!this.stuckHintShown && this.player.stuckTime > 2.6) {
        this.stuckHintShown = true
        this.hud.toast('Preso? Abre a pausa com Esc e escolhe DESENCRAVAR.')
      }
    }

    this.world.update(dt, this.player.position)
    this.updateInteraction(dt)
    this.updatePuzzles(dt)
    this.updateQte(dt)
    this.updateMic(dt)

    const ecoPlayer = {
      x: this.player.position.x,
      z: this.player.position.z,
      hiding: this.player.isHiding,
      lightRadius: this.player.lightRadius,
      noise: Math.max(this.player.noise, this.noise),
      sprinting: this.player.sprinting,
      crouching: this.player.crouching,
    }
    this.eco.step(dt, ecoPlayer, this.clockMinutes)
    this.observer.step(dt, { x: this.player.position.x, z: this.player.position.z, hiding: this.player.isHiding })
    this.wardrobe.step(
      dt,
      { x: this.player.position.x, z: this.player.position.z, hiding: this.player.hiding },
      this.micLevel,
      this.mic.speaking,
    )

    this.updateOxygen(dt)
    this.updateRouteMemory()
    this.updateChase(dt)
    this.updateDread(dt)
    this.updateHud()
  }

  render(): void {
    this.renderer.render(this.scene, this.player.camera)
  }

  /**
   * Shader warm-up: temporarily shows every hidden object (creatures, bulbs of other power phases,
   * the observer glint) so their materials compile during loading, then restores visibility.
   */
  warmup(): void {
    const hidden: THREE.Object3D[] = []
    this.scene.traverse(object => {
      if (!object.visible) {
        hidden.push(object)
        object.visible = true
      }
    })
    this.renderer.warmup(this.scene, this.player.camera)
    for (const object of hidden) object.visible = false
  }

  // ── input ─────────────────────────────────────────────────────────────────

  private handleGlobalInput(): void {
    if (this.qte) {
      if (this.input.consume('interact') || this.input.consume('confirm')) this.qtePress()
      return
    }

    if (this.puzzle) {
      if (this.input.consume('back')) this.puzzleClose()
      this.puzzleHolding = this.input.held('interact')
      const digit = this.input.takeDigit()
      if (digit !== null) this.puzzleDigit(digit)
      return
    }
    if (this.verifyId) {
      if (this.input.consume('back')) this.verifyClose()
      else if (this.input.consume('interact')) this.verifyEnter()
      const digit = this.input.takeDigit()
      if (digit !== null && digit >= 1 && digit <= 3) this.verifyQuestion(digit - 1)
      return
    }
    if (this.radioOpen) {
      if (this.input.consume('back') || this.input.consume('radio')) this.radioClose()
      else if (this.input.consume('interact')) this.radioTransmit()
      const digit = this.input.takeDigit()
      if (digit !== null && digit >= 1 && digit <= 3) this.radioChannel(RADIO_CHANNELS[digit - 1].id)
      return
    }
    if (this.noteOpen) {
      if (this.input.consume('back') || this.input.consume('interact')) this.noteClose()
      return
    }

    if (this.input.consume('pause')) {
      this.pause()
      this.hud.show('pause')
      return
    }
    if (this.input.consume('flashlight')) {
      const on = this.player.toggleFlashlight()
      this.audio.click(0)
      this.hud.toast(on ? 'Lanterna ligada' : 'Lanterna desligada')
    }
    if (this.input.consume('radio')) this.openRadio()
    for (let index = 0; index < 5; index += 1) {
      if (this.input.consume(`slot${index + 1}` as 'slot1')) {
        this.inventory.equip(index)
        this.audio.ui('select')
        if (this.inventory.activeItem() === 'flashlight') this.player.flashlightOn = true
      }
    }

  }

  // ── interaction ───────────────────────────────────────────────────────────

  private updateInteraction(dt: number): void {
    if (this.player.cinematic || this.qte || this.uiBlocking) return
    const forward = { x: -Math.sin(this.player.yaw), z: -Math.cos(this.player.yaw) }

    let best: InteractableDef | null = null
    let bestDistance = Infinity
    for (const def of INTERACTABLES) {
      if (!this.isAvailable(def)) continue
      const dx = def.x - this.player.position.x
      const dz = def.z - this.player.position.z
      const distance = Math.hypot(dx, dz)
      if (distance > (def.radius ?? 2)) continue
      const dot = distance < 0.9 ? 1 : (dx * forward.x + dz * forward.z) / distance
      if (dot < -0.1) continue
      if (!this.world.collision.lineOfSight(this.player.position.x, this.player.position.z, def.x, def.z)) continue
      if (distance < bestDistance) {
        bestDistance = distance
        best = def
      }
    }

    let near = this.world.wardrobeNear(this.player.position.x, this.player.position.z, 1.85)
    if (near && !this.player.isHiding && !this.world.collision.lineOfSight(this.player.position.x, this.player.position.z, near.x, near.z)) near = null
    const target = best
    this.focus = target

    if (this.player.isHiding) {
      this.setPrompt('Sair do armário', 'E')
    } else if (target) {
      const holdHint = this.isHold(target) ? ` · segure E (${HOLD_SECONDS[target.kind] ?? 2}s)` : ''
      const blocked = this.interactionBlockReason(target)
      this.setPrompt(`${this.labelFor(target)}${holdHint}${blocked ? ` · ${blocked}` : ''}`, 'E')
    } else if (near) {
      this.setPrompt('Verificar armário', 'E')
    } else {
      this.setPrompt(null)
    }

    // Hold interactions (terminal, breaker, ventilation crank).
    if (target && this.isHold(target) && this.input.held('interact')) {
      if (this.holdTarget !== target.id) {
        this.holdTarget = target.id
        this.holdTime = 0
      }
      this.holdTime += dt
      const total = HOLD_SECONDS[target.kind] ?? 2
      const percent = Math.min(100, (this.holdTime / total) * 100)
      this.setPrompt(`${this.labelFor(target)} · ${Math.round(percent)}%`, 'E')
      if (target.kind === 'terminal' && this.holdTime < 0.05) this.audio.ui('hover')
      if (target.kind === 'crank') this.audio.crankLoop(true)
      if (target.kind === 'terminal') this.audio.toolLoop(true)
      if (this.holdTime >= total) {
        this.holdTime = 0
        this.holdTarget = ''
        this.completeHold(target)
      }
    } else {
      if (this.holdTarget && target?.id !== this.holdTarget) this.holdTime = 0
      this.holdTarget = ''
      this.audio.crankLoop(false)
      this.audio.toolLoop(false)
    }

    if (!this.input.consume('interact')) return

    if (this.player.isHiding) {
      this.exitWardrobe()
      return
    }
    if (target) {
      const blocked = this.interactionBlockReason(target)
      if (blocked) {
        this.hud.toast(blocked)
        return
      }
      if (!this.isHold(target)) this.interact(target)
      return
    }
    if (near) this.openVerify(near.id)
  }

  private isAvailable(def: InteractableDef): boolean {
    if (this.pickedUp.has(def.id)) return false
    switch (def.kind) {
      case 'door':
        return !this.missions.isDone('arrival.exit')
      case 'terminal':
        if (!this.missions.isDone('shift.terminal')) return true
        return this.missions.isDone('blackout.lights') && this.missions.isDone('blackout.vent') && !this.missions.isDone('blackout.report')
      case 'breaker':
        return this.missions.isDone('shift.terminal') && !this.missions.isDone('blackout.lights')
      case 'crank':
        return this.missions.isDone('shift.terminal') && this.missions.isDone('blackout.lights')
      case 'generator':
        return this.missions.isDone('eco.discover') && !this.missions.isDone(def.data ?? def.id)
      case 'systemsDoor':
        return !this.missions.isDone('systems.door')
      case 'console':
        return systemsConsoleUnlocked(def.data ?? '', id => this.missions.isDone(id))
      case 'exitPanel':
        return generatorsComplete(id => this.missions.isDone(id)) && !this.missions.isDone('escape.doors')
      case 'pickup':
        if (def.data === 'key') return this.keyAvailable && !this.missions.isDone('systems.door') && !this.inventory.has('key')
        return true
      default:
        return true
    }
  }

  private isHold(def: InteractableDef): boolean {
    return def.kind === 'terminal' || def.kind === 'breaker' || def.kind === 'crank'
  }

  /** Only item-gated actions inspect the equipped slot; all ordinary interactions stay universal. */
  private interactionBlockReason(def: InteractableDef): string | null {
    if (def.kind === 'generator') {
      if (!this.inventory.has('fuse')) return 'Falta um fusível. Equipa-o com 1–5.'
      if (def.data === 'genA' && !this.inventory.has('wrench')) return 'Falta a chave inglesa para abrir este painel.'
      if (this.inventory.activeItem() !== 'fuse') return 'Equipa o fusível com 1–5 para iniciar o gerador.'
    }
    if (def.kind === 'systemsDoor') {
      if (!this.inventory.has('key')) return 'Precisas da chave da Sala dos Sistemas.'
      if (this.inventory.activeItem() !== 'key') return 'Equipa a chave com 1–5 para abrir a porta.'
    }
    return null
  }

  private labelFor(def: InteractableDef): string {
    switch (def.kind) {
      case 'door':
        return ELEVATOR_PROMPT
      case 'terminal':
        return this.missions.isDone('shift.terminal') ? 'Terminar o relatório' : 'Verificação de rotina'
      case 'breaker':
        return 'Restaurar iluminação de emergência'
      case 'crank':
        return 'Rebobinar a ventilação'
      case 'generator': {
        if (!this.inventory.has('fuse')) return 'Gerador sem fusível'
        if (def.data === 'genA' && !this.inventory.has('wrench')) return 'Precisas de uma chave inglesa'
        return 'Ligar o gerador'
      }
      case 'systemsDoor':
        return this.inventory.has('key') ? 'Abrir a Sala dos Sistemas' : 'Porta blindada · precisas da chave'
      case 'console':
        return 'Distribuir energia'
      case 'exitPanel':
        return this.missions.isDone('escape.run') ? 'Abrir a saída sudoeste' : 'Painel da saída sudoeste'
      case 'npc':
        return def.data === 'lucas' ? 'Falar com o Lucas' : 'Falar com a Passageira'
      case 'note':
        return 'Ler o documento'
      case 'pickup':
        return `Pegar ${this.pickupName(def.data)}`
      case 'sealed':
        return 'Porta selada'
      default:
        return 'Interagir'
    }
  }

  private pickupName(data?: string): string {
    if (data === 'fuseA' || data === 'fuseB' || data === 'fuseC') return 'fusível'
    if (data === 'wrench') return 'chave inglesa'
    if (data === 'key') return 'chave'
    return 'objeto'
  }

  private interact(def: InteractableDef): void {
    this.audio.ui('select')
    switch (def.kind) {
      case 'door':
        this.player.teleport(0, 24.9, 0)
        this.completeArrival()
        break
      case 'breaker':
        this.restoreLights()
        break
      case 'generator':
        this.openGenerator(def.data ?? def.id)
        break
      case 'systemsDoor':
        this.openSystemsDoor()
        break
      case 'console':
        this.openConsole(def.data ?? def.id)
        break
      case 'exitPanel':
        this.useExitPanel()
        break
      case 'npc':
        if (def.data === 'lucas') this.talkLucas()
        else this.talkPassageira()
        break
      case 'note':
        this.readNote(def.data ?? def.id)
        break
      case 'pickup':
        this.pickup(def)
        break
      case 'sealed':
        if (def.id === 'sealed.npc3') this.queue('LUCAS', LUCAS_NPC3, 'lucas', 4.6)
        else {
          this.hud.toast('Porta selada — não abre nesta demonstração.')
          this.audio.slam(0)
        }
        break
      default:
        break
    }
  }

  /** Every door change goes through here so the navigation grid follows the real colliders. */
  private setDoor(id: string, open: boolean): void {
    this.world.setDoor(id, open)
    this.navDirty = true
  }

  /** Arrival beat, shared by "E" at the elevator door and by simply walking out of the cabin. */
  private completeArrival(): void {
    if (this.missions.isDone('arrival.exit')) return
    this.setDoor('door.elevator', true)
    this.missions.complete('arrival.exit')
    this.introDone = true
    this.audio.door(true, 0)
    this.schedule(0.8, () => this.queue('SISTEMA', ['Bem-vindo à Plataforma 9. O teu posto é ao fundo da entrada.'], 'interfone', 4))
  }

  private checkArrivalWalkOut(): void {
    if (this.missions.isDone('arrival.exit')) return
    if (this.player.position.z < 25.6 && this.world.doorOpenAmount('door.elevator') > 0.4) this.completeArrival()
  }

  /**
   * DESENCRAVAR: pause-menu button and automatic safety net. Pushes the player out of any
   * collider; if they are free but boxed in, moves them to the nearest walkable navigation cell;
   * as a last resort, back to the entrance.
   */
  unstuck(): void {
    if (this.player.isHiding) this.exitWardrobe()
    const moved = this.player.unstuck(true)
    const p = this.player.position
    const cell = this.nav.nearestWalkable(p.x, p.z)
    const r = CONFIG.player.radius
    if (moved < 0.05 && cell && Math.hypot(cell.x - p.x, cell.z - p.z) > 0.05 && !this.world.collision.blocked(cell.x, cell.z, r)) {
      this.player.position.set(cell.x, 0, cell.z)
    } else if (this.world.collision.blocked(p.x, p.z, r)) {
      this.player.teleport(RESPAWN.x, RESPAWN.z, RESPAWN.yaw)
    }
    this.unstuckCount += 1
    this.player.stuckTime = 0
    this.hud.toast('Posição corrigida')
  }

  private completeHold(def: InteractableDef): void {
    if (def.kind === 'terminal') {
      if (!this.missions.isDone('shift.terminal')) {
        this.missions.complete('shift.terminal')
        this.audio.click(0)
        this.triggerBlackout()
      } else if (!this.missions.isDone('blackout.report')) {
        this.missions.complete('blackout.report')
        this.audio.click(0)
        this.triggerReveal()
      }
      this.audio.toolLoop(false)
    } else if (def.kind === 'breaker') {
      this.restoreLights()
    } else if (def.kind === 'crank') {
      this.rewindVentilation()
    }
  }

  // ── story beats ───────────────────────────────────────────────────────────

  private triggerBlackout(): void {
    this.world.setPhase(1)
    this.audio.slam(0)
    this.audio.setDread(0.35)
    this.hud.chapter('APAGÃO', 'CAPÍTULO II')
    this.hud.damage(0.4)
    this.queue('SISTEMA', BLACKOUT_LINES, 'interfone', 4.4)
    this.observer.setActive(true)
    this.oxygen = 100
    this.ventilation = 100
    this.schedule(4, () => this.queue('LUCAS', ['Posto de segurança. Estás a ouvir-me?', 'A luz foi-se em todo o lado. Vai ao quadro de emergência, atrás de ti.'], 'radio', 4.2))
  }

  private restoreLights(): void {
    if (this.missions.isDone('blackout.lights')) return
    this.missions.complete('blackout.lights')
    this.world.setPhase(2)
    this.audio.breaker(0)
    this.hud.subtitle('Os fluorescentes acendem a meio gás. A emergência fica ligada.', 4)
    this.schedule(1.2, () => this.queue('LUCAS', ['Boa. Agora a ventilação. Sem ela, o oxigénio não dura.', 'A Sala de Ventilação é do outro lado do corredor.'], 'radio', 4.2))
  }

  private rewindVentilation(): void {
    const firstRestore = !this.missions.isDone('blackout.vent')
    const gain = CONFIG.oxygen.rewindGain
    this.oxygen = Math.min(100, this.oxygen + gain)
    this.ventilation = 100
    this.audio.crankLoop(false)
    this.audio.breaker(0)
    if (firstRestore) {
      this.missions.complete('blackout.vent')
      this.hud.subtitle('A ventilação volta a rodar. O ar entra outra vez.', 4)
      this.schedule(0.6, () => {
        if (this.missions.isDone('blackout.lights') && !this.missions.isDone('blackout.report')) {
          this.queue('LUCAS', ['Volta ao terminal e fecha o relatório. Depois sai daqui.'], 'radio', 4)
        }
      })
    } else {
      this.hud.toast(`Oxigénio +${Math.round(gain)}%`)
    }
  }

  private triggerReveal(): void {
    this.schedule(2.2, () => {
      this.eco.spawn(0, 10.5, 'scripted')
      this.eco.scriptedTo(this.player.position.x, this.player.position.z)
      this.audio.sting()
      this.hud.chapter('ALGO ESTÁ AQUI', 'CAPÍTULO III')
      this.queue('SISTEMA', ECO_REVEAL, 'eco', 4.6)
    })
    this.schedule(7.2, () => {
      this.eco.hide()
      this.eco.spawn(-20.5, -6, 'patrol')
      this.wardrobe.setActive(true)
      this.missions.complete('eco.discover')
      this.queue('LUCAS', ['Viste aquilo? Não é um passageiro.', 'Os três geradores estão espalhados pelas alas. Liga-os em qualquer ordem; depois foge pela Sala de Espera.'], 'radio', 4.4)
      this.schedule(4.5, () => this.queue('LUCAS', LUCAS_HINT, 'radio', 4.4))
    })
  }

  private updateChase(dt: number): void {
    if (!generatorsComplete(id => this.missions.isDone(id)) || this.missions.isDone('escape.doors')) return
    if (!this.chaseStarted) {
      this.chaseStarted = true
      this.chaseResume = 3.5
      this.eco.spawn(0, 9, 'patrol')
      this.audio.setDread(1)
      this.hud.chapter('FUGA', 'CAPÍTULO FINAL')
      this.queue('ECO', [ECO_CHASE_LINE], 'eco', 1.8)
      this.hud.damage(0.35)
    }
    if (this.chaseResume > 0) {
      this.chaseResume -= dt
      if (this.chaseResume <= 0) this.eco.forceChase(0, 9)
      return
    }
    const inWaitingRoom = this.player.position.x < -9 && this.player.position.z >= 14 && this.player.position.z <= 26
    if (inWaitingRoom && !this.missions.isDone('escape.run')) {
      this.missions.complete('escape.run')
      this.hud.subtitle('Chegaste à Sala de Espera. O painel da saída sudoeste está à frente.', 4)
    }
  }

  private updateEnding(dt: number): void {
    if (this.endingStage === 1) {
      this.endingTimer -= dt
      if (this.endingTimer <= 0) {
        this.endingStage = 2
        this.endingTimer = 6.4
        this.wardrobe.reveal(-18, 28.6, 0)
        this.audio.whisper(0, 0.5)
        this.audio.sting()
        this.hud.subtitle(ENDING_MONSTER, 6)
        this.queue('CRIATURA', [ENDING_MONSTER], 'creature', 5)
      }
      return
    }
    if (this.endingStage === 2) {
      this.endingTimer -= dt
      if (this.endingTimer <= 0) {
        this.endingStage = 3
        this.mode = 'ending'
        this.focus = null
        this.input.unlockPointer()
        this.hud.setPrompt(null)
        this.hud.hideDialogue()
        this.hud.showEnding()
        this.missions.complete('demoEnd.credits')
        this.audio.setDread(0.15)
      }
    }
  }

  private useExitPanel(): void {
    if (!generatorsComplete(id => this.missions.isDone(id))) {
      this.hud.toast('A saída só liberta após os três geradores.')
      return
    }
    if (!this.missions.isDone('escape.run')) {
      this.hud.toast('Chega primeiro à Sala de Espera, a sudoeste.')
      return
    }
    if (this.missions.isDone('escape.doors')) return
    this.startQte()
  }

  private startQte(): void {
    this.qte = { remaining: 1.55, duration: 1.55 }
    this.hud.showQte('ABRIR A SAÍDA SUDOESTE', 1.55)
    this.audio.gate()
    this.audio.setDread(1)
  }

  private updateQte(dt: number): void {
    if (!this.qte) return
    this.qte.remaining -= dt
    if (this.qte.remaining <= 0) {
      this.qte = null
      this.hud.hideQte()
      this.die('chase')
    }
  }

  private finishEscape(): void {
    this.qte = null
    this.hud.hideQte()
    this.missions.complete('escape.doors')
    this.player.cinematic = true
    this.eco.frozen = true
    this.eco.hide()
    // Drop the blast door behind the player (closed = solid) and open the exit gate.
    this.setDoor('door.blast', false)
    this.setDoor('door.gate', true)
    this.audio.blastDoor()
    this.audio.gate()
    this.hud.damage(0.5)
    this.hud.chapter('A SAÍDA', 'CAPÍTULO FINAL')
    this.player.setCamera(-18, 1.72, 24.4, Math.PI, -0.04)
    this.endingStage = 1
    this.endingTimer = 2.4
    this.queue('SISTEMA', ENDING_LINES, 'interfone', 5)
  }

  // ── generators and consoles ───────────────────────────────────────────────

  private openGenerator(id: string): void {
    if (this.missions.isDone(id)) return
    if (!this.inventory.has('fuse') || this.inventory.activeItem() !== 'fuse') {
      this.hud.toast(this.interactionBlockReason({ id, kind: 'generator', x: this.player.position.x, z: this.player.position.z }) ?? 'Equipa o fusível.')
      return
    }
    if (id === 'genA' && !this.inventory.has('wrench')) {
      this.hud.toast('O painel está aparafusado. Precisas da chave inglesa.')
      return
    }
    const puzzle =
      id === 'genA'
        ? createLightsOut(31, 3, 3, 'QUADRO DO GERADOR A', 'Ativa todos os circuitos. Cada interruptor muda os vizinhos.')
        : id === 'genB'
          ? createGauge('PRESSÃO DA TURBINA B', 'Segura E para bombear e mantém a agulha na zona verde.')
          : createSequence([4, 7, 1], 'CÓDIGO DO GERADOR C', 'A placa ao lado do gerador diz 4 · 7 · 1.')
    this.openPuzzle(puzzle, { kind: 'generator', id })
    if (id === 'genA') {
      this.audio.toolLoop(true)
      this.emitNoise(this.player.position.x, this.player.position.z, 9)
    }
  }

  private openConsole(id: string): void {
    if (this.missions.isDone(`systems.${id}`)) return
    const puzzle =
      id === 'con1'
        ? createSequence([2, 9, 4], 'CONSOLA · SEGURANÇA', 'O documento na mesa diz 2 · 9 · 4.')
        : id === 'con2'
          ? createGauge('CONSOLA · PORTAS', 'Mantém a pressão na zona verde durante três segundos.')
          : createLightsOut(57, 3, 3, 'CONSOLA · ILUMINAÇÃO E VENTILAÇÃO', 'Inverte os circuitos até todos ficarem ativos.')
    this.openPuzzle(puzzle, { kind: 'console', id })
  }

  private openPuzzle(puzzle: PuzzleState, target: { kind: 'generator' | 'console'; id: string }): void {
    this.puzzle = puzzle
    this.puzzleTarget = target
    this.puzzleHolding = false
    this.puzzleSolvedTimer = 0
    this.hud.openPuzzle(puzzle)
    this.input.unlockPointer()
    this.audio.ui('select')
  }

  private updatePuzzles(dt: number): void {
    if (!this.puzzle) return
    if (!this.puzzle.solved) {
      updatePuzzle(this.puzzle, dt, this.puzzleHolding)
      this.hud.updatePuzzle(this.puzzle)
      return
    }
    this.puzzleSolvedTimer += dt
    if (this.puzzleSolvedTimer < 0.9) return
    const target = this.puzzleTarget
    this.puzzle = null
    this.puzzleTarget = null
    this.puzzleHolding = false
    this.hud.closePuzzle()
    this.input.lockPointer()
    if (target) this.finishPuzzle(target)
  }

  private finishPuzzle(target: { kind: 'generator' | 'console'; id: string }): void {
    if (target.kind === 'generator') {
      if (this.missions.isDone(target.id)) return
      this.inventory.remove('fuse')
      this.missions.complete(target.id)
      this.audio.generatorStart(0)
      this.audio.toolLoop(false)
      this.hud.damage(0.18)
      const solved = ['genA', 'genB', 'genC'].filter(id => this.missions.isDone(id)).length
      if (solved === 3) {
        this.keyAvailable = true
        this.world.setPhase(3)
        this.hud.chapter('TRÊS GERADORES', 'ENERGIA RESTABELECIDA')
        this.queue('LUCAS', ['Os três estão a rodar. Agora foge pela Sala de Espera, a sudoeste.', 'A Sala dos Sistemas fica aberta como desvio opcional.'], 'radio', 4.4)
        this.schedule(2, () => this.hud.toast('Fuga liberada: Sala de Espera · sudoeste'))
      }
    } else {
      if (!systemsConsoleUnlocked(target.id, id => this.missions.isDone(id))) return
      const objective = `systems.${target.id}`
      if (this.missions.isDone(objective)) return
      this.missions.complete(objective)
      this.audio.powerSurge(0)
      this.audio.setDread(0.7)
      this.hud.damage(0.25)
      if (['con1', 'con2', 'con3'].every(id => this.missions.isDone(`systems.${id}`))) {
        this.world.setPhase(3)
        this.hud.chapter('ENERGIA DISTRIBUÍDA', 'A ESTAÇÃO ACORDOU')
        this.queue('LUCAS', ['Está tudo a receber corrente. Sai daí. AGORA.', 'Ela sente a eletricidade. Não fiques parado.'], 'radio', 3.6)
        this.audio.scream(0, 0.8)
      }
    }
  }

  private openSystemsDoor(): void {
    if (this.missions.isDone('systems.door')) return
    if (!this.inventory.has('key') || this.inventory.activeItem() !== 'key') {
      this.hud.toast(this.interactionBlockReason({ id: 'door.systems', kind: 'systemsDoor', x: this.player.position.x, z: this.player.position.z }) ?? 'Equipa a chave.')
      this.audio.slam(0)
      return
    }
    this.inventory.remove('key')
    this.setDoor('door.systems', true)
    this.missions.complete('systems.door')
    this.audio.door(true, 0)
    this.hud.chapter('SALA DOS SISTEMAS', 'CAPÍTULO IV')
    this.queue('LUCAS', ['Três consolas. Segurança, portas, iluminação e ventilação.', 'Distribui a energia e sai. Não olhes para trás.'], 'radio', 4.2)
  }

  private pickup(def: InteractableDef): void {
    const data = def.data
    let item: ItemId | null = null
    if (data === 'wrench') item = 'wrench'
    if (data === 'key') item = 'key'
    if (data === 'fuseA' || data === 'fuseB' || data === 'fuseC') item = 'fuse'
    if (!item) return
    if (!this.inventory.add(item)) {
      this.hud.toast('Inventário cheio. Usa ou larga um item.')
      return
    }
    this.pickedUp.add(def.id)
    this.audio.pickup(0)
    this.hud.toast(`${ITEMS[item].name} adicionado ao inventário`)
    if (item === 'key' && !this.missions.isDone('systems.key')) {
      this.missions.complete('systems.key')
      this.queue('LUCAS', ['Essa é a chave. A porta blindada é ao fundo do corredor norte.'], 'radio', 3.8)
    }
    if (item === 'wrench') {
      this.hud.subtitle('Uma chave inglesa pesada. Faz barulho a bater no metal.', 3.5)
    }
  }

  // ── characters ────────────────────────────────────────────────────────────

  private talkLucas(): void {
    if (!this.missions.isDone('shift.terminal')) {
      this.queue('LUCAS', LUCAS_INTRO, 'lucas', 4.6)
      return
    }
    if (this.inventory.has('radio') && !this.missions.isDone('radio.lucas')) {
      this.inventory.remove('radio')
      this.missions.complete('radio.lucas')
      this.queue('LUCAS', LUCAS_RADIO, 'lucas', 4.4)
      return
    }
    this.queue('LUCAS', LUCAS_HINT, 'lucas', 4.4)
  }

  private talkPassageira(): void {
    if (!this.metPassageira) {
      this.metPassageira = true
      this.inventory.add('radio', 3)
      this.save.run.radios = 3
      this.save.saveRun(this.save.run)
      this.queue('PASSAGEIRA', PASSAGEIRA_RADIOS, 'passageira', 4.8)
      this.audio.pickup(0)
      return
    }
    this.queue('PASSAGEIRA', PASSAGEIRA_HINT, 'passageira', 4.6)
  }

  // ── notes and wardrobes ───────────────────────────────────────────────────

  private readNote(id: string): void {
    const note = NOTES[id]
    if (!note) return
    this.noteOpen = true
    this.hud.openNote(note.title, note.body)
    this.input.unlockPointer()
    this.audio.ui('select')
  }

  private openVerify(id: string): void {
    const wardrobe = WARDROBES.find(entry => entry.id === id)
    if (!wardrobe) return
    this.verifyId = id
    this.verifyAsked = 0
    this.verifyRevealed.clear()
    this.verifyMicWasSpeaking = this.mic.speaking
    const answer = this.wardrobe.verify(id)
    this.verifyData = { name: answer.name, who: answer.who, saw: answer.saw, glitch: answer.glitch }
    this.hud.openVerify({ wardrobe: id, room: wardrobe.room, ...this.verifyData, asked: 0, revealed: [] })
    this.input.unlockPointer()
    this.audio.click(0)
    this.emitNoise(wardrobe.x, wardrobe.z, 4)
  }

  verifyQuestion(index: number): void {
    if (!this.verifyId) return
    if (index < 0 || index > 2) return
    const wardrobe = WARDROBES.find(entry => entry.id === this.verifyId)
    if (!wardrobe) return
    this.verifyRevealed.add(index)
    this.verifyAsked = this.verifyRevealed.size
    this.hud.openVerify({
      wardrobe: wardrobe.id,
      room: wardrobe.room,
      ...this.verifyData,
      asked: this.verifyAsked,
      revealed: [...this.verifyRevealed],
    })
    this.audio.whisper(0, 0.25)
    this.emitNoise(wardrobe.x, wardrobe.z, 7 + this.verifyAsked * 2)
    if (this.verifyAsked >= 3) {
      this.missions.markVerified(wardrobe.id)
      this.save.run.verified = this.missions.verifiedIds
      this.save.saveRun(this.save.run)
    }
  }

  verifyEnter(): void {
    if (!this.verifyId) return
    const wardrobe = WARDROBES.find(entry => entry.id === this.verifyId)
    if (!wardrobe) return
    if (this.wardrobe.isIn(wardrobe.id)) {
      if (this.verifyAsked >= 3 && this.verifyData.glitch) {
        this.closeVerify()
        this.audio.door(false, 0)
        this.hud.toast('As respostas são incoerentes. Não abras este armário.')
        return
      }
      this.closeVerify()
      this.audio.door(true, 0)
      this.die('wardrobe')
      return
    }
    this.closeVerify()
    this.player.enterWardrobe(wardrobe.id, wardrobe.x, wardrobe.z, wardrobe.rot)
    this.world.setWardrobeDoor(wardrobe.id, true)
    this.audio.door(true, 0)
    this.hud.toast('Escondido. Segura E para sair. Falar ao microfone faz ruído.')
  }

  verifyClose(): void {
    this.closeVerify()
    this.input.lockPointer()
  }

  private closeVerify(): void {
    this.verifyId = null
    this.verifyAsked = 0
    this.verifyRevealed.clear()
    this.verifyMicWasSpeaking = false
    this.hud.closeVerify()
  }

  private exitWardrobe(): void {
    const id = this.player.hiding
    if (!id) return
    const wardrobe = WARDROBES.find(entry => entry.id === id)
    this.player.exitWardrobe()
    this.world.setWardrobeDoor(id, false)
    if (wardrobe) {
      const spot = this.wardrobeExitSpot(wardrobe)
      this.player.teleport(spot.x, spot.z, wardrobe.rot + Math.PI)
      this.player.unstuck()
    }
    this.audio.door(false, 0)
  }

  /** First free point in front of a wardrobe (then to the sides), never inside a prop. */
  wardrobeExitSpot(wardrobe: { x: number; z: number; rot: number }): { x: number; z: number } {
    const r = CONFIG.player.radius
    const fx = Math.sin(wardrobe.rot)
    const fz = Math.cos(wardrobe.rot)
    const sx = Math.cos(wardrobe.rot)
    const sz = -Math.sin(wardrobe.rot)
    for (const d of [1.05, 0.9, 1.25, 1.5]) {
      for (const side of [0, 0.4, -0.4, 0.8, -0.8]) {
        const x = wardrobe.x + fx * d + sx * side
        const z = wardrobe.z + fz * d + sz * side
        if (!this.world.collision.blocked(x, z, r) && this.world.collision.lineOfSight(wardrobe.x + fx * 0.4, wardrobe.z + fz * 0.4, x, z, 0)) return { x, z }
      }
    }
    const free = this.world.collision.resolve({ x: wardrobe.x + fx * 1.05, z: wardrobe.z + fz * 1.05 }, r, 3)
    return free ?? { x: wardrobe.x + fx * 1.05, z: wardrobe.z + fz * 1.05 }
  }

  // ── radio ─────────────────────────────────────────────────────────────────

  private openRadio(): void {
    if (!this.inventory.has('radio')) {
      this.hud.toast('Não tens radinho. A Passageira no pátio tem alguns.')
      return
    }
    this.radioOpen = true
    this.radioReply = ''
    this.hud.openRadio({
      channels: RADIO_CHANNELS,
      active: this.radioChannelId,
      reply: this.radioReply,
      level: 0.05,
    })
    this.input.unlockPointer()
    this.audio.radioStatic(0.5, 0)
  }

  radioChannel(id: string): void {
    this.radioChannelId = id
    this.radioReply = ''
    this.audio.radioBeep(0)
    this.hud.openRadio({ channels: RADIO_CHANNELS, active: id, reply: '', level: 0.1 })
  }

  radioTransmit(): void {
    if (!this.radioOpen) return
    const replies = RADIO_REPLIES[this.radioChannelId] ?? ['...']
    this.radioReply = replies[Math.floor(Math.random() * replies.length)]
    this.hud.openRadio({ channels: RADIO_CHANNELS, active: this.radioChannelId, reply: this.radioReply, level: 0.55 })
    this.audio.radioStatic(0.8, 0)
    this.emitNoise(this.player.position.x, this.player.position.z, 11)
    if (this.radioChannelId === 'lucas') {
      const distance = Math.round(Math.hypot(this.eco.position.x - this.player.position.x, this.eco.position.z - this.player.position.z))
      this.hud.subtitle(distance < 9 ? 'Lucas: "Ela está perto de ti. Não corras."' : 'Lucas: "Ainda a ouço. Do lado norte."', 4)
    } else if (this.radioChannelId === 'passageira') {
      this.eco.hear(-18, 6, 40)
      this.audio.slam(0)
      this.hud.subtitle('Um estrondo no vagão. A Eco muda de direção.', 4)
    } else if (!this.missions.isDone('radio.interfone')) {
      this.missions.complete('radio.interfone')
      this.hud.subtitle('Só estática. Do outro lado, alguém respira.', 4)
    }
  }

  radioClose(): void {
    this.radioOpen = false
    this.hud.closeRadio()
    this.input.lockPointer()
  }

  noteClose(): void {
    this.noteOpen = false
    this.hud.closeNote()
    this.input.lockPointer()
  }

  // ── puzzles (HUD callbacks) ───────────────────────────────────────────────

  puzzleCell(index: number): void {
    if (!this.puzzle) return
    toggleCell(this.puzzle, index)
    this.audio.click(0)
    this.hud.updatePuzzle(this.puzzle)
  }

  puzzleDigit(digit: number): void {
    if (!this.puzzle) return
    pressDigit(this.puzzle, digit)
    this.audio.click(0)
    this.hud.updatePuzzle(this.puzzle)
  }

  puzzleHold(active: boolean): void {
    this.puzzleHolding = active
  }

  puzzleClose(): void {
    if (!this.puzzle) return
    this.puzzle = null
    this.puzzleTarget = null
    this.puzzleHolding = false
    this.hud.closePuzzle()
    this.audio.toolLoop(false)
    this.input.lockPointer()
  }

  // ── QTE / ending (HUD callbacks) ──────────────────────────────────────────

  qtePress(): void {
    if (!this.qte) return
    const left = this.qte.remaining
    this.qte = null
    this.hud.hideQte()
    if (left <= 0) {
      this.die('chase')
      return
    }
    this.audio.click(0)
    this.finishEscape()
  }

  creditsDone(): void {
    this.toTitle()
  }

  // ── death and restoration ─────────────────────────────────────────────────

  private die(cause: keyof typeof DEATH_LINES): void {
    if (this.mode !== 'playing') return
    this.mode = 'dead'
    this.deathTimer = 4.4
    // Any story beat scheduled for the run must not fire after the respawn.
    this.timers = []
    // Keep pointer lock: respawn happens outside a user gesture, so re-requesting it there would
    // be rejected by the browser and leave mouse look dead until an extra click.
    this.hud.hideDialogue()
    this.hud.setPrompt(null)
    this.puzzle = null
    this.puzzleTarget = null
    this.verifyId = null
    this.verifyRevealed.clear()
    this.verifyMicWasSpeaking = false
    this.focus = null
    this.promptText = null
    this.promptKey = 'E'
    this.radioOpen = false
    this.noteOpen = false
    this.hud.closePuzzle()
    this.hud.closeVerify()
    this.hud.closeRadio()
    this.hud.closeNote()
    this.hud.showDeath(DEATH_LINES[cause].title, DEATH_LINES[cause].text)
    this.audio.scream(0, 1)
    this.audio.setDread(0.1)
    this.audio.crankLoop(false)
    this.audio.toolLoop(false)
    this.eco.hide()
    this.observer.setActive(false)
    this.wardrobe.setActive(false)
    this.qte = null
    this.hud.hideQte()
    this.save.run.deaths += 1
    this.save.saveRun(this.save.run)
  }

  private respawn(): void {
    this.hud.hideDeath()
    this.inventory.reset()
    this.inventory.active = 0
    this.player.teleport(RESPAWN.x, RESPAWN.z, RESPAWN.yaw)
    this.player.unstuck()
    this.player.crouching = false
    this.player.cinematic = false
    this.player.flashlightOn = true
    const recoveredVitals = respawnVitals(this.oxygen, this.ventilation)
    this.oxygen = recoveredVitals.oxygen
    this.ventilation = recoveredVitals.ventilation
    this.noise = 0
    this.micNoiseTimer = 0
    this.holdTarget = ''
    this.holdTime = 0
    this.pickedUp.clear()
    this.dialogue = []
    this.dialogueActive = null
    this.hud.hideDialogue()
    this.puzzle = null
    this.puzzleTarget = null
    this.verifyId = null
    this.verifyRevealed.clear()
    this.verifyMicWasSpeaking = false
    this.focus = null
    this.promptText = null
    this.promptKey = 'E'
    this.radioOpen = false
    this.noteOpen = false
    this.endingStage = 0
    this.applyProgress()
    this.resumeStoryCheckpoint()
    this.mode = 'playing'
    this.hud.show('hud')
    this.input.lockPointer()
    this.hud.subtitle('Acordas no chão da entrada. O que já fizeste continua feito.', 4.5)
    if (!this.input.locked && this.input.method === 'keyboard') this.hud.toast('Clica no ecrã para retomar o rato')
    if (generatorsComplete(id => this.missions.isDone(id)) && !this.missions.isDone('escape.doors')) {
      this.chaseStarted = true
      this.chaseResume = 6
    }
  }

  /** Rebuild the station state from mission checkpoints (used after death and on continue). */
  private applyProgress(): void {
    const blackout = this.missions.isDone('shift.terminal')
    const restored = this.missions.isDone('blackout.lights')
    const distributed = systemsDistributionComplete(id => this.missions.isDone(id))
    const generatorsPowered = generatorsComplete(id => this.missions.isDone(id))
    this.chaseStarted = false
    this.chaseResume = 0
    this.world.setPhase(distributed || generatorsPowered ? 3 : restored ? 2 : blackout ? 1 : 0)
    // During the intro the elevator door is still closed; start() schedules it to open at 2.2 s.
    this.setDoor('door.elevator', this.introDone)
    this.setDoor('door.gate', false)
    this.setDoor('door.systems', this.missions.isDone('systems.door'))
    // The blast door between the entrance and the corridor stays OPEN for the whole run; it only
    // drops in finishEscape(). (It used to be closed here, which trapped every player in the entrance.)
    this.setDoor('door.blast', true)
    for (const wardrobe of WARDROBES) this.world.setWardrobeDoor(wardrobe.id, false)
    this.observer.setActive(blackout)
    this.wardrobe.setActive(this.missions.isDone('eco.discover'))
    this.eco.hide()

    if (this.missions.isDone('eco.discover') && !generatorsPowered) {
      this.eco.spawn(-11, -5, 'patrol')
    }
    if (generatorsPowered && !this.missions.isDone('escape.doors')) {
      this.eco.spawn(0, 9, 'patrol')
    }
    this.keyAvailable = ['genA', 'genB', 'genC'].every(id => this.missions.isDone(id))
    this.hud.setDread(distributed ? 0.5 : 0)
  }

  // ── oxygen, noise, memory ─────────────────────────────────────────────────

  private updateOxygen(dt: number): void {
    if (!this.missions.isDone('shift.terminal')) return
    if (this.missions.isDone('systems.con3') || generatorsComplete(id => this.missions.isDone(id))) {
      this.oxygen = Math.min(100, this.oxygen + dt * 2.5)
      this.ventilation = Math.min(100, this.ventilation + dt * 6)
      return
    }
    this.ventilation = Math.max(0, this.ventilation - dt * 0.85)
    const ventFactor = this.ventilation < 25 ? 1.9 : 1
    const drain = CONFIG.oxygen.drainPerSecond * ventFactor * (this.missions.isDone('blackout.vent') ? 0.72 : 1)
    this.oxygen = Math.max(0, this.oxygen - drain * dt)
    if (this.oxygen < 25) {
      this.breathTimer -= dt
      if (this.breathTimer <= 0) {
        this.breathTimer = 2.4
        this.audio.breath(0.8)
        this.hud.damage(0.12)
      }
    }
    if (this.oxygen <= 0) this.die('oxygen')
  }

  private updateMic(dt: number): void {
    const speaking = this.mic.speaking
    if (this.verifyId && speaking && !this.verifyMicWasSpeaking) {
      const nextQuestion = [0, 1, 2].find(index => !this.verifyRevealed.has(index))
      if (nextQuestion !== undefined) this.verifyQuestion(nextQuestion)
    }
    this.verifyMicWasSpeaking = speaking
    if (speaking) {
      this.micNoiseTimer -= dt
      if (this.micNoiseTimer <= 0) {
        this.micNoiseTimer = 0.8
        this.emitNoise(this.player.position.x, this.player.position.z, 6 + this.mic.level * 10)
        this.audio.whisper(0, 0.08)
      }
    } else {
      this.micNoiseTimer = 0
    }
  }

  private emitNoise(x: number, z: number, radius: number): void {
    this.noise = Math.max(this.noise, Math.min(1, radius / 18))
    this.eco.hear(x, z, radius)
  }

  private updateRouteMemory(): void {
    if (!this.eco.active || this.eco.state === 'chase' || this.eco.state === 'scripted') return
    const zone = zoneAt(this.player.position.x, this.player.position.z)
    if (zone !== this.lastZone) {
      this.lastZone = zone ?? ''
      if (zone) this.routeMemory.record(zone, this.elapsed)
    }
    // Tick every frame: the ambush is due while the player may still be standing in the zone.
    const ambush = this.routeMemory.tick(this.elapsed, zone ?? '')
    if (!ambush) return
    const definition = ROUTE_ZONES.find(entry => entry.id === ambush)
    if (!definition) return
    this.eco.ambushAt(definition, this.player.position.x, this.player.position.z)
    this.hud.chapter('ELA APRENDEU', 'A ROTA FOI MEMORIZADA')
    this.hud.damage(0.8)
    this.audio.scream(0, 1)
  }

  private updateDread(dt: number): void {
    this.dreadTimer -= dt
    if (this.dreadTimer > 0) return
    this.dreadTimer = 0.35
    const distance = this.eco.distanceTo({
      x: this.player.position.x,
      z: this.player.position.z,
      hiding: this.player.isHiding,
      lightRadius: this.player.lightRadius,
      noise: this.noise,
      sprinting: this.player.sprinting,
    })
    const level = this.eco.state === 'chase' ? 1 : Math.max(0, 1 - distance / 26)
    this.hud.setDread(level)
    this.audio.setDread(level)
    if (distance < 13) {
      this.heartbeatTimer -= 0.35
      if (this.heartbeatTimer <= 0) {
        this.heartbeatTimer = 1.15 - level * 0.45
        this.audio.heartbeat(level)
      }
    }
  }

  // ── HUD ───────────────────────────────────────────────────────────────────

  private updateHud(): void {
    const mission = this.missions.current()
    this.hud.setMission(mission?.title ?? 'DEMONSTRAÇÃO', this.missions.visibleObjectives(), mission?.chapter)
    this.hud.setVitals({
      oxygen: this.oxygen,
      ventilation: this.ventilation,
      stamina: this.player.stamina,
      noise: Math.max(this.noise, this.player.noise),
      mic: this.mic.level,
      micState: this.mic.state,
      clock: this.clockLabel(),
      hidden: this.player.isHiding,
      crouching: this.player.crouching,
      watched: this.observer.watching,
      ecoNear: this.eco.state === 'chase' || (this.eco.active && this.eco.distanceTo({
        x: this.player.position.x,
        z: this.player.position.z,
        hiding: this.player.isHiding,
        lightRadius: this.player.lightRadius,
        noise: this.noise,
        sprinting: this.player.sprinting,
      }) < 9),
      flashlight: this.player.flashlightOn,
      radios: this.inventory.count('radio'),
    })
    this.hud.setInventory(this.inventory.slots, this.inventory.active)
    if (this.radioOpen) {
      this.radioLevel += (this.mic.level - this.radioLevel) * 0.2
      this.hud.setRadioLevel(Math.max(0.04, this.radioLevel))
    }
    this.noise = Math.max(0, this.noise - 0.012)
  }

  private clockLabel(): string {
    const minutes = Math.floor(this.clockMinutes) % (24 * 60)
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  }

  private setPrompt(text: string | null, key = 'E'): void {
    if (text === this.promptText && key === this.promptKey) return
    this.promptText = text
    this.promptKey = key
    this.hud.setPrompt(text, key)
  }

  // ── dialogue and timers ───────────────────────────────────────────────────

  private queue(speaker: string, lines: string[], profile: VoiceProfile, seconds = 4.4): void {
    for (const text of lines) this.dialogue.push({ speaker, text, profile, seconds })
    if (!this.dialogueActive) this.nextDialogue()
  }

  private nextDialogue(): void {
    const line = this.dialogue.shift()
    if (!line) {
      this.dialogueActive = null
      this.hud.hideDialogue()
      return
    }
    this.dialogueActive = line
    this.dialogueTimer = line.seconds
    this.hud.dialogue(line.speaker, line.text)
    if (this.save.settings.voiceEnabled) this.voice.speak(line.text, line.profile)
  }

  private updateDialogue(dt: number): void {
    if (!this.dialogueActive) return
    this.dialogueTimer -= dt
    if (this.dialogueTimer <= 0) this.nextDialogue()
  }

  private schedule(seconds: number, run: () => void): void {
    this.timers.push({ at: this.elapsed + seconds, run })
  }

  private updateTimers(): void {
    if (this.timers.length === 0) return
    const due = this.timers.filter(timer => timer.at <= this.elapsed)
    if (due.length === 0) return
    this.timers = this.timers.filter(timer => timer.at > this.elapsed)
    for (const timer of due) timer.run()
  }
}
