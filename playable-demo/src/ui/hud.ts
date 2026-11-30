/**
 * All player-facing UI. The 3D canvas renders the station; every word, bar and menu is DOM so it
 * stays crisp, localizable and accessible. The HUD is updated from a small state snapshot each
 * frame and only touches the DOM when a value actually changes.
 */
import type { MicState } from '../engine/mic'
import type { Quality, Settings } from '../engine/save'
import { ITEMS, type Slot } from '../game/inventory'
import type { Objective } from '../game/missions'
import type { PuzzleState } from '../game/puzzles'
import { CONTROLS, CREDITS, DEMO_NOTE, DEMO_THANKS, HUD_LABELS, SUBTITLE, TITLE, VERIFY_LABELS } from '../game/story'

export type Screen = 'boot' | 'title' | 'brief' | 'hud' | 'pause' | 'settings' | 'help' | 'credits' | 'ending'

export type VitalState = {
  oxygen: number
  ventilation: number
  stamina: number
  noise: number
  mic: number
  micState: MicState
  clock: string
  hidden: boolean
  crouching: boolean
  watched: boolean
  ecoNear: boolean
  flashlight: boolean
  radios: number
}

export type HudActions = {
  start(): void
  resume(): void
  /** Pause-menu DESENCRAVAR: push the player out of geometry and resume. */
  unstuck(): void
  restart(): void
  quit(): void
  settings(patch: Partial<Settings>): void
  requestMic(): void
  toggleVoice(enabled: boolean): void
  puzzleCell(index: number): void
  puzzleDigit(digit: number): void
  puzzleHold(active: boolean): void
  puzzleClose(): void
  verifyQuestion(index: number): void
  verifyEnter(): void
  verifyOpen(wardrobeId: string): void
  verifyClose(): void
  radioChannel(id: string): void
  radioTransmit(): void
  radioClose(): void
  noteClose(): void
  qtePress(): void
  creditsDone(): void
}

const QUALITIES: Array<{ id: Quality; label: string }> = [
  { id: 'low', label: 'Baixa' },
  { id: 'medium', label: 'Média' },
  { id: 'high', label: 'Alta' },
]

export class Hud {
  screen: Screen = 'boot'
  readonly root: HTMLElement
  private readonly cache = new Map<string, string>()
  private subtitleTimer = 0
  private toastTimer = 0
  private qteDeadline = 0
  private qteDuration = 1
  private lastSettings: Settings | null = null
  /** Screen that opened the current submenu (title or pause). */
  private backTarget: Screen = 'title'

  constructor(private readonly actions: HudActions) {
    this.root = document.getElementById('ui')!
    this.root.innerHTML = this.template()
    this.root.addEventListener('click', event => this.onClick(event))
    this.root.addEventListener('input', event => this.onInput(event))
    this.root.addEventListener('pointerover', event => {
      if ((event.target as HTMLElement).closest('button')) this.hover()
    })
  }

  // ── screens ───────────────────────────────────────────────────────────────

  show(screen: Screen): void {
    this.screen = screen
    for (const element of this.root.querySelectorAll<HTMLElement>('[data-screen]')) {
      const active = element.dataset.screen === screen
      element.classList.toggle('is-active', active)
      element.setAttribute('aria-hidden', String(!active))
    }
    this.root.dataset.screen = screen
    if (screen === 'settings') this.refreshSettings()
    if (screen === 'hud' || screen === 'brief') this.clearTransient()
    if (screen === 'title') this.setBootProgress(1)
  }

  setBootProgress(progress: number): void {
    const bar = this.q<HTMLElement>('.boot-bar i')
    bar.style.transform = `scaleX(${Math.max(0.02, Math.min(1, progress))})`
    this.q('.boot-percent').textContent = `${Math.round(progress * 100)}%`
  }

  private hover(): void {
    // Cheap hover feedback; the audio call is routed through the game so it respects mute.
    this.root.dispatchEvent(new CustomEvent('ui:hover'))
  }

  // ── HUD updates ───────────────────────────────────────────────────────────

  setMission(title: string, objectives: Array<Objective & { done: boolean }>, chapter?: string): void {
    this.set('.mission-title', title)
    this.set('.mission-chapter', chapter ?? 'MISSÃO ATUAL')
    const signature = objectives.map(o => `${o.id}:${o.done ? 1 : 0}`).join('|')
    if (this.cache.get('objectives') === signature) return
    this.cache.set('objectives', signature)
    const list = this.q('.mission-objectives')
    list.innerHTML = objectives
      .map(o => `<li class="${o.done ? 'is-done' : ''} ${o.optional ? 'is-optional' : ''}"><span class="tick"></span><span class="txt"></span>${o.optional ? `<em>${HUD_LABELS.optional}</em>` : ''}</li>`)
      .join('')
    list.querySelectorAll<HTMLElement>('.txt').forEach((element, index) => {
      element.textContent = objectives[index].text
    })
  }

  setVitals(state: VitalState): void {
    this.bar('.oxygen-fill', state.oxygen)
    this.set('.oxygen-value', `${Math.round(state.oxygen)}%`)
    this.bar('.vent-fill', state.ventilation)
    this.set('.vent-value', `${Math.round(state.ventilation)}%`)
    this.bar('.stamina-fill', state.stamina)
    this.bar('.noise-fill', state.noise * 100)
    this.bar('.mic-fill', state.mic * 100)
    this.set('.clock', state.clock)
    this.toggle('.oxygen', 'is-critical', state.oxygen < 26)
    this.toggle('.noise', 'is-loud', state.noise > 0.7)
    this.toggle('.mic-meter', 'is-live', state.micState === 'ready')
    this.toggle('.mic-meter', 'is-denied', state.micState === 'denied' || state.micState === 'unsupported')
    this.set('.mic-label', state.micState === 'ready' ? HUD_LABELS.mic : state.micState === 'requesting' ? 'A PEDIR...' : 'MIC OFF')
    this.toggle('.status-hidden', 'is-on', state.hidden)
    this.toggle('.status-crouch', 'is-on', state.crouching && !state.hidden)
    this.toggle('.status-watched', 'is-on', state.watched)
    this.toggle('.status-eco', 'is-on', state.ecoNear)
    this.toggle('.torch', 'is-off', !state.flashlight)
    this.set('.radios', String(state.radios))
  }

  setInventory(slots: Slot[], active: number): void {
    const signature = `${active}:${slots.map(slot => (slot ? `${slot.id}x${slot.count}` : '-')).join(',')}`
    if (this.cache.get('inventory') === signature) return
    this.cache.set('inventory', signature)
    const container = this.q('.inventory-slots')
    container.innerHTML = slots
      .map((slot, index) => {
        const item = slot ? ITEMS[slot.id] : null
        return `<button class="slot ${index === active ? 'is-active' : ''} ${item ? '' : 'is-empty'}" data-slot="${index}" aria-label="${item?.name ?? 'Vazio'}">
          <span class="slot-key">${index + 1}</span>
          <span class="slot-icon">${item ? item.icon : ''}</span>
          <span class="slot-name">${item ? item.name : '—'}</span>
          ${slot && slot.count > 1 ? `<span class="slot-count">×${slot.count}</span>` : ''}
        </button>`
      })
      .join('')
  }

  setPrompt(text: string | null, key = 'E'): void {
    const prompt = this.q<HTMLElement>('.prompt')
    prompt.classList.toggle('is-on', !!text)
    if (!text) return
    this.set('.prompt-text', text)
    this.set('.prompt-key', key)
  }

  subtitle(text: string, seconds = 4): void {
    const element = this.q<HTMLElement>('.subtitle')
    element.textContent = text
    element.classList.add('is-on')
    this.subtitleTimer = seconds
  }

  dialogue(speaker: string, text: string): void {
    const box = this.q<HTMLElement>('.dialogue')
    box.classList.add('is-on')
    this.set('.dialogue-speaker', speaker)
    this.set('.dialogue-text', text)
  }

  hideDialogue(): void {
    this.q('.dialogue').classList.remove('is-on')
  }

  toast(text: string): void {
    const element = this.q<HTMLElement>('.toast')
    element.textContent = text
    element.classList.remove('is-on')
    void element.offsetWidth
    element.classList.add('is-on')
    this.toastTimer = 3.4
  }

  chapter(title: string, subtitle = ''): void {
    const card = this.q<HTMLElement>('.chapter-card')
    this.set('.chapter-title', title)
    this.set('.chapter-sub', subtitle)
    card.classList.remove('is-on')
    void card.offsetWidth
    card.classList.add('is-on')
  }

  damage(strength = 1): void {
    const overlay = this.q<HTMLElement>('.damage')
    overlay.style.opacity = String(Math.min(1, strength))
    overlay.classList.remove('flash')
    void overlay.offsetWidth
    overlay.classList.add('flash')
  }

  setDread(level: number): void {
    this.root.style.setProperty('--dread', String(Math.max(0, Math.min(1, level))))
  }

  // ── modals ────────────────────────────────────────────────────────────────

  openPuzzle(puzzle: PuzzleState): void {
    const modal = this.q<HTMLElement>('.puzzle')
    modal.classList.add('is-on')
    this.set('.puzzle-title', puzzle.title)
    this.set('.puzzle-hint', puzzle.hint)
    const body = this.q('.puzzle-body')
    if (puzzle.kind === 'lightsOut') {
      body.innerHTML = `<div class="circuit-grid" style="grid-template-columns:repeat(${puzzle.cols},1fr)">${puzzle.cells
        .map((_, index) => `<button class="circuit" data-cell="${index}" aria-label="Circuito ${index + 1}"></button>`)
        .join('')}</div>`
    } else if (puzzle.kind === 'sequence') {
      body.innerHTML = `<div class="seq-display"><span class="seq-entered"></span><span class="seq-slots">${puzzle.target.map(() => '·').join(' ')}</span></div>
        <div class="seq-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button class="seq-key" data-digit="${d}">${d}</button>`).join('')}<button class="seq-key seq-clear" data-digit="0">0</button></div>`
    } else {
      body.innerHTML = `<div class="gauge"><div class="gauge-zone"></div><div class="gauge-needle"></div><span class="gauge-label">PRESSÃO</span></div>
        <div class="gauge-progress"><div class="track"><i></i></div><span class="gauge-progress-value">0%</span></div>
        <p class="gauge-help">Segura <kbd>E</kbd> para bombear. Mantém a agulha na zona verde durante 3 segundos.</p>`
      const zone = this.q<HTMLElement>('.gauge-zone')
      zone.style.bottom = `${puzzle.zone[0] * 100}%`
      zone.style.height = `${(puzzle.zone[1] - puzzle.zone[0]) * 100}%`
    }
    this.updatePuzzle(puzzle)
  }

  updatePuzzle(puzzle: PuzzleState): void {
    if (puzzle.kind === 'lightsOut') {
      this.root.querySelectorAll<HTMLElement>('.circuit').forEach((cell, index) => {
        cell.classList.toggle('is-on', puzzle.cells[index])
      })
    } else if (puzzle.kind === 'sequence') {
      this.set('.seq-entered', puzzle.entered.join(' ') || '—')
      this.toggle('.seq-display', 'is-error', puzzle.errorFlash > 0)
    } else {
      this.q<HTMLElement>('.gauge-needle').style.bottom = `${puzzle.pressure * 100}%`
      const progress = Math.max(0, Math.min(1, puzzle.hold / puzzle.holdNeeded))
      this.q<HTMLElement>('.gauge').style.setProperty('--hold', String(progress))
      this.q<HTMLElement>('.gauge-progress i').style.transform = `scaleX(${progress})`
      this.set('.gauge-progress-value', `${Math.round(progress * 100)}%`)
    }
    this.toggle('.puzzle', 'is-solved', puzzle.solved)
  }

  closePuzzle(): void {
    this.q('.puzzle').classList.remove('is-on', 'is-solved')
  }

  openVerify(data: {
    wardrobe: string
    room: string
    name: string
    who: string
    saw: string
    glitch: boolean
    asked: number
    revealed: number[]
  }): void {
    const modal = this.q<HTMLElement>('.verify')
    modal.classList.add('is-on')
    this.set('.verify-room', data.room)
    this.set('.verify-id', data.wardrobe.toUpperCase())
    this.set('.verify-name', data.revealed.includes(0) ? data.name : '—')
    this.set('.verify-who', data.revealed.includes(1) ? data.who : '—')
    this.set('.verify-saw', data.revealed.includes(2) ? data.saw : '—')
    this.toggle('.verify', 'is-glitch', data.glitch)
    this.q<HTMLElement>('.verify-count').textContent =
      data.asked > 0 ? `${data.asked} ${data.asked === 1 ? 'pergunta' : 'perguntas'} · o ruído atrai a Eco` : 'Podes perguntar quantas vezes quiseres'
  }

  closeVerify(): void {
    this.q('.verify').classList.remove('is-on', 'is-glitch')
  }

  openRadio(data: { channels: Array<{ id: string; name: string; command: string; locked?: boolean }>; active: string; reply: string; level: number }): void {
    const modal = this.q<HTMLElement>('.radio')
    modal.classList.add('is-on')
    const list = this.q('.radio-channels')
    list.innerHTML = data.channels
      .map((channel, index) => `<button class="radio-channel ${channel.id === data.active ? 'is-active' : ''} ${channel.locked ? 'is-locked' : ''}" data-channel="${channel.id}" ${channel.locked ? 'disabled' : ''}>
        <span class="ch-key">${index + 1}</span><span class="ch-name"></span><span class="ch-cmd"></span>
      </button>`)
      .join('')
    list.querySelectorAll<HTMLElement>('.ch-name').forEach((element, index) => (element.textContent = data.channels[index].name))
    list.querySelectorAll<HTMLElement>('.ch-cmd').forEach((element, index) => (element.textContent = data.channels[index].command))
    this.set('.radio-reply', data.reply || 'Aperta E para transmitir. Fala ao microfone para fazer ruído.')
    this.q<HTMLElement>('.radio-level i').style.transform = `scaleX(${Math.max(0.02, data.level)})`
  }

  closeRadio(): void {
    this.q('.radio').classList.remove('is-on')
  }

  /** Update only the transmit meter; rebuilding the channel list every frame would be wasteful. */
  setRadioLevel(level: number): void {
    const fill = this.root.querySelector<HTMLElement>('.radio-level i')
    if (fill) fill.style.transform = `scaleX(${Math.max(0.02, Math.min(1, level))})`
  }

  openNote(title: string, body: string[]): void {
    const modal = this.q<HTMLElement>('.note')
    modal.classList.add('is-on')
    this.set('.note-title', title)
    const content = this.q('.note-body')
    content.innerHTML = body.map(() => '<p></p>').join('')
    content.querySelectorAll('p').forEach((element, index) => (element.textContent = body[index]))
  }

  closeNote(): void {
    this.q('.note').classList.remove('is-on')
  }

  showQte(label: string, seconds: number): void {
    const overlay = this.q<HTMLElement>('.qte')
    overlay.classList.add('is-on')
    this.set('.qte-label', label)
    this.qteDuration = seconds
    this.qteDeadline = performance.now() + seconds * 1000
    const bar = this.q<HTMLElement>('.qte-bar i')
    bar.style.transform = 'scaleX(1)'
  }

  updateQte(): void {
    if (!this.q('.qte').classList.contains('is-on')) return
    const left = Math.max(0, (this.qteDeadline - performance.now()) / 1000)
    this.q<HTMLElement>('.qte-bar i').style.transform = `scaleX(${Math.max(0, left / this.qteDuration)})`
    this.set('.qte-time', left.toFixed(1))
  }

  hideQte(): void {
    this.q('.qte').classList.remove('is-on')
  }

  qteActive(): boolean {
    return this.q('.qte').classList.contains('is-on')
  }

  showDeath(title: string, text: string): void {
    const overlay = this.q<HTMLElement>('.death')
    overlay.classList.add('is-on')
    this.set('.death-title', title)
    this.set('.death-text', text)
    this.set('.death-count', 'A recuperar...')
  }

  setDeathCountdown(seconds: number): void {
    this.set('.death-count', seconds > 0 ? `A recuperar em ${Math.ceil(seconds)}` : 'A recuperar...')
  }

  hideDeath(): void {
    this.q('.death').classList.remove('is-on')
  }

  showEnding(): void {
    const overlay = this.q<HTMLElement>('.ending')
    overlay.classList.add('is-on')
    this.root.style.pointerEvents = 'auto'
    this.subtitleTimer = 0
    this.q('.screen-hud').classList.remove('is-active')
    this.q('.subtitle').classList.remove('is-on')
    this.q('.dialogue').classList.remove('is-on')
    this.q('.prompt').classList.remove('is-on')
    this.q('.toast').classList.remove('is-on')
    this.q('.chapter-card').classList.remove('is-on')
    const credits = overlay.querySelector<HTMLElement>('.credits-list')!
    credits.innerHTML = CREDITS.map(() => '<li><span class="role"></span><span class="name"></span></li>').join('')
    credits.querySelectorAll<HTMLElement>('.role').forEach((element, index) => (element.textContent = CREDITS[index].role))
    credits.querySelectorAll<HTMLElement>('.name').forEach((element, index) => (element.textContent = CREDITS[index].name))
    this.set('.ending-thanks', DEMO_THANKS)
    this.set('.ending-note', DEMO_NOTE)
    overlay.querySelector<HTMLElement>('.credits-scroll')!.scrollTop = 0
  }

  hideEnding(): void {
    this.q('.ending').classList.remove('is-on')
    this.root.style.pointerEvents = ''
  }

  // ── settings ──────────────────────────────────────────────────────────────

  refreshSettings(): void {
    const settings = this.lastSettings
    if (!settings) return
    for (const input of this.root.querySelectorAll<HTMLInputElement>('input[type="range"]')) {
      const key = input.name as keyof Settings
      const value = settings[key]
      if (typeof value === 'number') input.value = String(value)
      input.style.setProperty('--fill', `${((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100}%`)
    }
    for (const button of this.root.querySelectorAll<HTMLButtonElement>('.toggle')) {
      const key = button.dataset.setting as 'muted' | 'invertY' | 'reducedMotion' | 'voiceEnabled'
      const on = key === 'voiceEnabled' ? settings.voiceEnabled : settings[key] === true
      button.setAttribute('aria-pressed', String(on))
    }
    for (const button of this.root.querySelectorAll<HTMLButtonElement>('.seg button')) {
      const key = button.parentElement?.dataset.setting
      const current = key === 'quality' ? settings.quality : null
      button.setAttribute('aria-pressed', String(button.dataset.value === current))
    }
    this.q<HTMLElement>('.mic-state').textContent = settings.micEnabled ? 'Microfone autorizado' : 'Microfone desligado'
  }

  applySettings(settings: Settings): void {
    this.lastSettings = settings
    if (this.screen === 'settings') this.refreshSettings()
  }

  // ── per-frame ─────────────────────────────────────────────────────────────

  frame(dt: number): void {
    if (this.subtitleTimer > 0) {
      this.subtitleTimer -= dt
      if (this.subtitleTimer <= 0) this.q('.subtitle').classList.remove('is-on')
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt
      if (this.toastTimer <= 0) this.q('.toast').classList.remove('is-on')
    }
    this.updateQte()
  }

  private clearTransient(): void {
    this.subtitleTimer = 0
    this.toastTimer = 0
    this.q('.subtitle').classList.remove('is-on')
    this.q('.toast').classList.remove('is-on')
    this.q('.dialogue').classList.remove('is-on')
    this.q('.chapter-card').classList.remove('is-on')
    this.q('.prompt').classList.remove('is-on')
    this.q<HTMLElement>('.prompt-text').textContent = ''
    this.q<HTMLElement>('.prompt-key').textContent = 'E'
    this.cache.delete('.prompt-text')
    this.cache.delete('.prompt-key')
    this.hideQte()
    this.hideDeath()
    this.closePuzzle()
    this.closeVerify()
    this.closeRadio()
    this.closeNote()
  }

  // ── events ────────────────────────────────────────────────────────────────

  private onClick(event: MouseEvent): void {
    const target = event.target as HTMLElement
    const button = target.closest<HTMLElement>('button')
    if (!button) return
    const action = button.dataset.action
    switch (action) {
      case 'start': this.actions.start(); return
      case 'resume': this.actions.resume(); return
      case 'unstuck': this.actions.unstuck(); return
      case 'restart': this.actions.restart(); return
      case 'quit': this.actions.quit(); return
      case 'help':
      case 'credits':
      case 'settings':
        this.backTarget = this.screen === 'pause' ? 'pause' : 'title'
        this.show(action)
        return
      case 'back':
        this.show(this.backTarget)
        return
      case 'mic': this.actions.requestMic(); return
      case 'credits-done': this.actions.creditsDone(); return
      case 'puzzle-close': this.actions.puzzleClose(); return
      case 'verify-close': this.actions.verifyClose(); return
      case 'verify-enter': this.actions.verifyEnter(); return
      case 'verify-ask': this.actions.verifyQuestion(Number(button.dataset.question)); return
      case 'radio-close': this.actions.radioClose(); return
      case 'radio-send': this.actions.radioTransmit(); return
      case 'note-close': this.actions.noteClose(); return
      case 'qte': this.actions.qtePress(); return
      default: break
    }
    if (button.classList.contains('toggle')) {
      const key = button.dataset.setting as 'muted' | 'invertY' | 'reducedMotion' | 'voiceEnabled'
      const current = this.lastSettings
      if (!current) return
      const value = key === 'voiceEnabled' ? !current.voiceEnabled : !current[key]
      this.actions.settings({ [key]: value } as Partial<Settings>)
      return
    }
    if (button.classList.contains('seg-btn')) {
      const key = button.parentElement?.dataset.setting
      if (key === 'quality') this.actions.settings({ quality: button.dataset.value as Quality })
      return
    }
    if (button.dataset.cell) this.actions.puzzleCell(Number(button.dataset.cell))
    if (button.dataset.digit !== undefined) this.actions.puzzleDigit(Number(button.dataset.digit))
    if (button.dataset.channel) this.actions.radioChannel(button.dataset.channel)
    if (button.dataset.slot) this.root.dispatchEvent(new CustomEvent('ui:slot', { detail: Number(button.dataset.slot) }))
  }

  private onInput(event: Event): void {
    const input = event.target as HTMLInputElement
    if (input.type !== 'range') return
    input.style.setProperty('--fill', `${((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100}%`)
    this.actions.settings({ [input.name]: Number(input.value) } as Partial<Settings>)
  }

  // ── helpers ───────────────────────────────────────────────────────────────

  private set(selector: string, value: string): void {
    if (this.cache.get(selector) === value) return
    this.cache.set(selector, value)
    const element = this.root.querySelector(selector)
    if (element) element.textContent = value
  }

  private bar(selector: string, percent: number): void {
    const value = Math.max(0, Math.min(100, percent))
    const key = `bar:${selector}`
    if (Math.abs((Number(this.cache.get(key)) || -1) - value) < 0.6) return
    this.cache.set(key, String(value))
    const element = this.root.querySelector<HTMLElement>(selector)
    if (element) element.style.transform = `scaleX(${value / 100})`
  }

  private toggle(selector: string, className: string, on: boolean): void {
    const element = this.root.querySelector(selector)
    if (element) element.classList.toggle(className, on)
  }

  private q<T extends HTMLElement = HTMLElement>(selector: string): T {
    return this.root.querySelector<T>(selector)!
  }

  private template(): string {
    const slider = (name: string, label: string, min: number, max: number, step: number) =>
      `<label class="row"><span>${label}</span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}"></label>`
    const toggle = (setting: string, label: string) =>
      `<div class="row"><span>${label}</span><button class="toggle" data-setting="${setting}" aria-pressed="false" aria-label="${label}"><i></i></button></div>`
    return /* html */ `
<section class="screen screen-boot" data-screen="boot">
  <div class="boot-inner">
    <div class="boot-mark"><img src="./favicon.png" alt="" width="72" height="72"></div>
    <h1 class="boot-title">${TITLE}</h1>
    <p class="boot-sub">${SUBTITLE}</p>
    <div class="boot-bar"><i></i></div>
    <p class="boot-line"><span class="boot-label">A preparar a estação</span> <span class="boot-percent">0%</span></p>
  </div>
</section>

<section class="screen screen-title" data-screen="title">
  <div class="title-grain"></div>
  <div class="title-frame">
    <p class="eyebrow">PLATAFORMA 9 · TURNO DA NOITE · 03:00</p>
    <h1 class="title-logo">GHOST<span>STATION</span></h1>
    <p class="title-sub">Terror em primeira pessoa · uma demonstração</p>
    <nav class="menu">
      <button class="btn btn-primary" data-action="start"><span>ENTRAR NA ESTAÇÃO</span><em>E</em></button>
      <button class="btn" data-action="help"><span>COMO JOGAR</span></button>
      <button class="btn" data-action="settings"><span>DEFINIÇÕES</span></button>
      <button class="btn" data-action="credits"><span>CRÉDITOS</span></button>
    </nav>
    <p class="title-note">Demo jogável · microfone opcional · auscultadores recomendados</p>
    <p class="mobile-note">Requer teclado e rato. A versão móvel ainda não tem controlos.</p>
  </div>
  <div class="title-side">
    <div class="title-stamp">DEMO<br><b>1.0</b></div>
    <p>Três criaturas.<br>Uma estação.<br>Oxigénio a acabar.</p>
  </div>
</section>

<section class="screen screen-brief" data-screen="brief">
  <div class="brief-card">
    <p class="eyebrow">BRIEFING DO TURNO</p>
    <h2>Bem-vindo à Plataforma 9</h2>
    <p>A estação está a ser desactivada. Fazes o turno da noite sozinho: verificação de rotina, luzes e ventilação. Liga os três geradores, em qualquer ordem, e foge pela Sala de Espera, a sudoeste. A Sala dos Sistemas e as consolas são opcionais.</p>
    <p class="brief-warn">Se morreres voltas ao início sem os itens que carregavas. As missões e o estado da ventilação ficam; após asfixia, recebes apenas 18% de oxigénio de reserva.</p>
    <p class="mobile-note">Esta demo foi desenhada para teclado e rato. No telemóvel ainda não há controlos de toque.</p>
    <ul class="brief-list">
      <li><b>W A S D / Setas</b> andar · <b>Shift (segurar)</b> correr · <b>Q (segurar)</b> agachar</li>
      <li><b>E (apertar / segurar)</b> interagir com tudo · <b>1–5</b> selecionar item</li>
      <li><b>L</b> lanterna · <b>R</b> rádio · <b>Esc</b> pausa · <b>Rato</b> olhar</li>
    </ul>
    <button class="btn btn-primary" data-action="start"><span>COMEÇAR O TURNO</span></button>
  </div>
</section>

<section class="screen screen-hud" data-screen="hud">
  <div class="damage"></div>
  <div class="crosshair"></div>

  <div class="hud-mission">
    <p class="mission-chapter">MISSÃO ATUAL</p>
    <h2 class="mission-title">A CHEGADA</h2>
    <ul class="mission-objectives"></ul>
  </div>

  <div class="hud-topright">
    <div class="clock-row"><span class="clock">03:00</span><span class="demo-badge">DEMO</span></div>
    <div class="meters">
      <div class="meter noise"><span>${HUD_LABELS.noise}</span><div class="track"><i class="noise-fill"></i></div></div>
      <div class="meter mic-meter"><span class="mic-label">MIC OFF</span><div class="track"><i class="mic-fill"></i></div></div>
      <div class="meter torch"><span>LUZ</span><div class="track"><i class="torch-fill"></i></div></div>
    </div>
    <div class="radios-line">RADINHOS <b class="radios">0</b></div>
  </div>

  <div class="hud-status">
    <span class="status status-hidden">${HUD_LABELS.hidden}</span>
    <span class="status status-crouch">AGACHADO</span>
    <span class="status status-watched">${HUD_LABELS.watched}</span>
    <span class="status status-eco">${HUD_LABELS.ecoNear}</span>
  </div>

  <div class="hud-vitals">
    <div class="vital oxygen">
      <div class="vital-head"><span>${HUD_LABELS.oxygen}</span><b class="oxygen-value">100%</b></div>
      <div class="track big"><i class="oxygen-fill"></i></div>
    </div>
    <div class="vital vent">
      <div class="vital-head"><span>${HUD_LABELS.ventilation}</span><b class="vent-value">VENTILAÇÃO</b></div>
      <div class="track"><i class="vent-fill"></i></div>
    </div>
    <div class="vital stamina">
      <div class="track thin"><i class="stamina-fill"></i></div>
    </div>
  </div>

  <div class="hud-inventory">
    <p class="inv-label">${HUD_LABELS.inventory}</p>
    <div class="inventory-slots"></div>
  </div>

  <div class="hud-center-bottom">
    <div class="subtitle"></div>
    <div class="prompt"><kbd class="prompt-key">E</kbd><span class="prompt-text"></span></div>
  </div>

  <div class="toast"></div>
  <div class="chapter-card"><span class="chapter-title"></span><span class="chapter-sub"></span></div>
  <div class="dialogue"><b class="dialogue-speaker"></b><p class="dialogue-text"></p></div>

  <div class="qte">
    <p class="qte-kicker">REAGE AGORA</p>
    <button class="qte-button" data-action="qte"><kbd>E</kbd></button>
    <p class="qte-label"></p>
    <div class="qte-bar"><i></i></div>
    <p class="qte-time">1.2</p>
  </div>
</section>

<section class="screen screen-pause" data-screen="pause">
  <div class="modal">
    <p class="eyebrow">TURNO EM PAUSA</p>
    <h2 class="modal-title">PAUSA</h2>
    <nav class="menu">
      <button class="btn btn-primary" data-action="resume"><span>CONTINUAR</span></button>
      <button class="btn" data-action="unstuck"><span>DESENCRAVAR POSIÇÃO</span></button>
      <button class="btn" data-action="restart"><span>REINICIAR DEMO</span></button>
      <button class="btn" data-action="settings"><span>DEFINIÇÕES</span></button>
      <button class="btn" data-action="quit"><span>SAIR PARA O TÍTULO</span></button>
    </nav>
    <p class="pause-note">As missões concluídas ficam guardadas nesta run. Preso numa parede ou num objeto? Escolhe DESENCRAVAR POSIÇÃO.</p>
  </div>
</section>

<section class="screen screen-settings" data-screen="settings">
  <div class="modal modal-wide">
    <p class="eyebrow">OPÇÕES</p>
    <h2 class="modal-title">DEFINIÇÕES</h2>
    <div class="settings-grid">
      <fieldset><legend>Áudio</legend>
        ${slider('musicVolume', 'Ambiente', 0, 1, 0.05)}
        ${slider('sfxVolume', 'Efeitos', 0, 1, 0.05)}
        ${toggle('muted', 'Silenciar tudo')}
        ${toggle('voiceEnabled', 'Vozes')}
      </fieldset>
      <fieldset><legend>Controlo</legend>
        ${slider('sensitivity', 'Sensibilidade do rato', 0.2, 3, 0.1)}
        ${toggle('invertY', 'Inverter eixo Y')}
      </fieldset>
      <fieldset><legend>Imagem</legend>
        <div class="row"><span>Qualidade</span><div class="seg" data-setting="quality">
          ${QUALITIES.map(q => `<button class="seg-btn" data-value="${q.id}">${q.label}</button>`).join('')}
        </div></div>
        ${slider('brightness', 'Brilho', 0.6, 1.8, 0.05)}
        ${toggle('reducedMotion', 'Reduzir movimento')}
      </fieldset>
      <fieldset><legend>Microfone</legend>
        <p class="hint-text">O jogo ouve o volume da tua voz para o som externo. Nada é gravado nem enviado.</p>
        <button class="btn btn-small" data-action="mic"><span>PERMITIR MICROFONE</span></button>
        <p class="mic-state">Microfone desligado</p>
      </fieldset>
    </div>
    <button class="btn" data-action="back"><span>VOLTAR</span></button>
  </div>
</section>

<section class="screen screen-help" data-screen="help">
  <div class="modal modal-wide">
    <p class="eyebrow">MANUAL DE SOBREVIVÊNCIA</p>
    <h2 class="modal-title">COMO JOGAR</h2>
    <div class="controls-grid">
      ${CONTROLS.map(control => `<div class="control"><kbd>${control.keys}</kbd><span>${control.action}</span></div>`).join('')}
    </div>
    <div class="help-columns">
      <div><h3>Objetivo da demo</h3><p>Encontra e liga os três geradores em qualquer ordem. Depois atravessa a Sala de Espera, no sudoeste, e usa o painel junto ao portão. A Sala dos Sistemas é opcional.</p></div>
      <div><h3>A Eco</h3><p>Vê a lanterna, ouve a corrida e as ferramentas. Memoriza o teu caminho ao fim de três passagens e espera-te na quarta. Muda de rota.</p></div>
      <div><h3>Armários</h3><p>Se ouvires sussurros, faz as três perguntas do lado de fora: Nome, Quem é e Viu algo. Fala ao microfone (ou usa as opções/1–3); respostas incoerentes denunciam o Mimic. Aperta E para abrir ou sair. Abrir sem verificar pode ser uma emboscada.</p></div>
      <div><h3>Oxigénio</h3><p>Segura E na manivela da ventilação. Se o oxigénio chegar a zero, morres asfixiado.</p></div>
      <div><h3>Morte</h3><p>Voltas ao início sem os itens que carregavas. Missões e estado da ventilação ficam; após asfixia, o oxigénio recebe apenas uma reserva mínima de 18%.</p></div>
    </div>
    <button class="btn" data-action="back"><span>VOLTAR</span></button>
  </div>
</section>

<section class="screen screen-credits" data-screen="credits">
  <div class="modal">
    <p class="eyebrow">FICHA TÉCNICA</p>
    <h2 class="modal-title">CRÉDITOS</h2>
    <ul class="credits-list">${CREDITS.map(c => `<li><span class="role">${c.role}</span><span class="name">${c.name}</span></li>`).join('')}</ul>
    <p class="credits-note">${DEMO_NOTE}</p>
    <button class="btn" data-action="back"><span>VOLTAR</span></button>
  </div>
</section>

<div class="modal-layer puzzle">
  <div class="panel">
    <p class="eyebrow">MANUTENÇÃO</p>
    <h3 class="puzzle-title"></h3>
    <p class="puzzle-hint"></p>
    <div class="puzzle-body"></div>
    <div class="panel-actions">
      <button class="btn btn-small" data-action="puzzle-close"><span>SAIR</span></button>
    </div>
  </div>
</div>

<div class="modal-layer verify">
  <div class="panel panel-verify">
    <p class="eyebrow">VERIFICAÇÃO · ARMÁRIO <b class="verify-id"></b> · <span class="verify-room"></span></p>
    <dl class="verify-fields">
      <div><dt>${VERIFY_LABELS.name}</dt><dd class="verify-name">—</dd></div>
      <div><dt>${VERIFY_LABELS.who}</dt><dd class="verify-who">—</dd></div>
      <div><dt>${VERIFY_LABELS.saw}</dt><dd class="verify-saw">—</dd></div>
    </dl>
    <p class="verify-count"></p>
    <div class="verify-questions">
      <button class="btn btn-small" data-action="verify-ask" data-question="0"><span>1 · ${VERIFY_LABELS.name}</span></button>
      <button class="btn btn-small" data-action="verify-ask" data-question="1"><span>2 · ${VERIFY_LABELS.who}</span></button>
      <button class="btn btn-small" data-action="verify-ask" data-question="2"><span>3 · ${VERIFY_LABELS.saw}</span></button>
    </div>
    <div class="panel-actions">
      <button class="btn btn-small" data-action="verify-enter"><span>ABRIR ARMÁRIO (E)</span></button>
      <button class="btn btn-small" data-action="verify-close"><span>FECHAR</span></button>
    </div>
  </div>
</div>

<div class="modal-layer radio">
  <div class="panel">
    <p class="eyebrow">RADINHO · CANAL ABERTO</p>
    <h3>TRANSMITIR</h3>
    <div class="radio-channels"></div>
    <div class="radio-transmit">
      <div class="radio-level"><i></i></div>
      <button class="btn btn-small" data-action="radio-send"><span>TRANSMITIR (E)</span></button>
    </div>
    <p class="radio-reply"></p>
    <div class="panel-actions"><button class="btn btn-small" data-action="radio-close"><span>DESLIGAR</span></button></div>
  </div>
</div>

<div class="modal-layer note">
  <div class="panel panel-note">
    <p class="eyebrow">DOCUMENTO</p>
    <h3 class="note-title"></h3>
    <div class="note-body"></div>
    <div class="panel-actions"><button class="btn btn-small" data-action="note-close"><span>FECHAR</span></button></div>
  </div>
</div>

<div class="death">
  <p class="death-title"></p>
  <p class="death-text"></p>
  <p class="death-count"></p>
</div>

<div class="ending">
  <div class="ending-glow"></div>
  <div class="credits-scroll">
    <p class="ending-mark">GHOST STATION</p>
    <h2 class="ending-thanks"></h2>
    <p class="ending-note"></p>
    <ul class="credits-list"></ul>
    <button class="btn btn-primary" data-action="credits-done"><span>VOLTAR AO INÍCIO</span></button>
  </div>
</div>`
  }
}
