/**
 * Ghost Station audio: everything is synthesized with Web Audio, so the demo has no audio files.
 *
 * Routing: sources → MusicBase (×3) / SfxBase (×2) → master → destination, with a generated
 * convolution reverb send for the station's concrete tail. Volumes come from the saved settings.
 * Voices are short-lived and loops are owned by the game so pause, death and retry never leave a
 * stuck tone behind.
 */
export type Pan = { pan?: number; gain?: number }

export class Audio {
  readonly ctx: AudioContext
  private readonly master: GainNode
  private readonly musicBase: GainNode
  private readonly sfxBase: GainNode
  private readonly musicBus: GainNode
  private readonly sfxBus: GainNode
  private readonly reverb: ConvolverNode
  private readonly reverbSend: GainNode
  private readonly noise: AudioBuffer
  private ambience: { nodes: AudioNode[]; timers: number[] } | null = null
  private droneFilter?: BiquadFilterNode
  private droneGain?: GainNode
  private humGain?: GainNode
  private tool: { gain: GainNode; osc: OscillatorNode; noise: AudioBufferSourceNode } | null = null
  private crank: { gain: GainNode; osc: OscillatorNode } | null = null
  private dread = 0

  constructor() {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new Ctor()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.9
    this.master.connect(this.ctx.destination)
    this.musicBase = this.ctx.createGain()
    this.musicBase.gain.value = 3
    this.sfxBase = this.ctx.createGain()
    this.sfxBase.gain.value = 2
    this.musicBase.connect(this.master)
    this.sfxBase.connect(this.master)
    this.musicBus = this.ctx.createGain()
    this.musicBus.gain.value = 0.18
    this.sfxBus = this.ctx.createGain()
    this.sfxBus.gain.value = 0.6
    this.musicBus.connect(this.musicBase)
    this.sfxBus.connect(this.sfxBase)
    this.reverb = this.ctx.createConvolver()
    this.reverb.buffer = this.buildImpulse(2.6, 2.2)
    this.reverbSend = this.ctx.createGain()
    this.reverbSend.gain.value = 0.3
    this.reverbSend.connect(this.reverb)
    this.reverb.connect(this.sfxBase)
    this.noise = this.buildNoise(2)
  }

  unlock(): void {
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }

  setVolumes(music: number, sfx: number, muted: boolean): void {
    const t = this.ctx.currentTime
    this.musicBus.gain.setTargetAtTime(muted ? 0 : Math.min(1, music) * 0.2, t, 0.08)
    this.sfxBus.gain.setTargetAtTime(muted ? 0 : Math.min(1, sfx) * 0.62, t, 0.05)
    this.master.gain.setTargetAtTime(muted ? 0 : 0.9, t, 0.05)
  }

  // ── building blocks ───────────────────────────────────────────────────────

  private buildNoise(seconds: number): AudioBuffer {
    const length = Math.floor(this.ctx.sampleRate * seconds)
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
    return buffer
  }

  private buildImpulse(seconds: number, decay: number): AudioBuffer {
    const length = Math.floor(this.ctx.sampleRate * seconds)
    const buffer = this.ctx.createBuffer(2, length, this.ctx.sampleRate)
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel)
      for (let i = 0; i < length; i += 1) {
        const t = i / length
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < 300 ? i / 300 : 1)
      }
    }
    return buffer
  }

  private panner(pan = 0): StereoPannerNode {
    const node = this.ctx.createStereoPanner()
    node.pan.value = Math.max(-1, Math.min(1, pan))
    return node
  }

  private out(pan = 0, gain = 1, reverb = 0.25): AudioNode {
    const p = this.panner(pan)
    const g = this.ctx.createGain()
    g.gain.value = gain
    p.connect(g)
    g.connect(this.sfxBus)
    if (reverb > 0) {
      const send = this.ctx.createGain()
      send.gain.value = reverb
      g.connect(send)
      send.connect(this.reverbSend)
    }
    return p
  }

  private noiseSource(): AudioBufferSourceNode {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    return src
  }

  private env(node: GainNode, peak: number, attack: number, decay: number, when = 0): void {
    const t = this.ctx.currentTime + when
    node.gain.cancelScheduledValues(t)
    node.gain.setValueAtTime(0.0001, t)
    node.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack)
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  }

  // ── one-shots ─────────────────────────────────────────────────────────────

  step(running: boolean, pan = 0, quiet = false): void {
    const dest = this.out(pan, running ? 0.5 : quiet ? 0.1 : 0.26, 0.3)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = running ? 1300 : 900
    filter.Q.value = 0.9
    const gain = this.ctx.createGain()
    this.env(gain, running ? 0.5 : 0.26, 0.004, running ? 0.11 : 0.09)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 0.2)
    // Body thump.
    const osc = this.ctx.createOscillator()
    const og = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(running ? 90 : 72, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(38, this.ctx.currentTime + 0.12)
    this.env(og, running ? 0.35 : 0.18, 0.005, 0.12)
    osc.connect(og).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.2)
  }

  door(open: boolean, pan = 0): void {
    const dest = this.out(pan, 0.55, 0.5)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(open ? 700 : 420, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(open ? 1500 : 220, this.ctx.currentTime + 0.9)
    filter.Q.value = 1.4
    const gain = this.ctx.createGain()
    this.env(gain, 0.4, 0.06, 0.85)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 1)
    const osc = this.ctx.createOscillator()
    const og = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(open ? 60 : 48, this.ctx.currentTime)
    osc.frequency.linearRampToValueAtTime(open ? 92 : 34, this.ctx.currentTime + 0.7)
    this.env(og, 0.12, 0.1, 0.7)
    osc.connect(og).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.9)
  }

  slam(pan = 0): void {
    const dest = this.out(pan, 0.9, 0.6)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    const gain = this.ctx.createGain()
    this.env(gain, 0.9, 0.005, 0.5)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 0.6)
    const osc = this.ctx.createOscillator()
    const og = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(70, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(28, this.ctx.currentTime + 0.5)
    this.env(og, 0.7, 0.005, 0.5)
    osc.connect(og).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.6)
  }

  click(pan = 0): void {
    const dest = this.out(pan, 0.3, 0.1)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(1800, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(420, this.ctx.currentTime + 0.04)
    this.env(gain, 0.16, 0.002, 0.05)
    osc.connect(gain).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.08)
  }

  ui(kind: 'hover' | 'select' | 'back' = 'select'): void {
    const dest = this.out(0, 0.22, 0.05)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'triangle'
    const base = kind === 'back' ? 320 : kind === 'hover' ? 520 : 760
    osc.frequency.setValueAtTime(base, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(base * (kind === 'back' ? 0.7 : 1.25), this.ctx.currentTime + 0.07)
    this.env(gain, 0.14, 0.004, 0.1)
    osc.connect(gain).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.14)
  }

  pickup(pan = 0): void {
    const dest = this.out(pan, 0.4, 0.2)
    ;[880, 1320].forEach((f, i) => {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(f, this.ctx.currentTime + i * 0.07)
      this.env(gain, 0.2, 0.005, 0.18, i * 0.07)
      osc.connect(gain).connect(dest)
      osc.start(this.ctx.currentTime + i * 0.07)
      osc.stop(this.ctx.currentTime + i * 0.07 + 0.2)
    })
  }

  breaker(pan = 0): void {
    const dest = this.out(pan, 0.7, 0.5)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 2200
    const gain = this.ctx.createGain()
    this.env(gain, 0.6, 0.002, 0.16)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 0.2)
    this.slam(pan)
    window.setTimeout(() => this.humSwell(), 120)
  }

  private humSwell(): void {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 380
    osc.type = 'sawtooth'
    osc.frequency.value = 50
    const t = this.ctx.currentTime
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.5)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.6)
    osc.connect(filter).connect(gain).connect(this.sfxBus)
    osc.start()
    osc.stop(t + 2.8)
  }

  generatorStart(pan = 0): void {
    const dest = this.out(pan, 0.6, 0.35)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(28, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(86, this.ctx.currentTime + 1.6)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(300, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(1400, this.ctx.currentTime + 1.6)
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.3, this.ctx.currentTime + 0.4)
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 2)
    osc.connect(filter).connect(gain).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 2.1)
  }

  powerSurge(pan = 0): void {
    const dest = this.out(pan, 0.8, 0.6)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(400, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(4200, this.ctx.currentTime + 0.5)
    filter.Q.value = 2
    const gain = this.ctx.createGain()
    this.env(gain, 0.7, 0.01, 0.8)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 0.9)
  }

  scream(pan = 0, intensity = 1): void {
    const dest = this.out(pan, 0.85 * intensity, 0.75)
    const t = this.ctx.currentTime
    for (let i = 0; i < 3; i += 1) {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = i === 0 ? 'sawtooth' : 'square'
      const base = 320 + i * 137
      osc.frequency.setValueAtTime(base, t)
      osc.frequency.exponentialRampToValueAtTime(base * 2.6, t + 0.22)
      osc.frequency.exponentialRampToValueAtTime(base * 0.55, t + 1.1)
      osc.detune.value = (Math.random() - 0.5) * 40
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.06)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
      osc.connect(gain).connect(dest)
      osc.start(t)
      osc.stop(t + 1.3)
    }
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1800, t)
    filter.frequency.exponentialRampToValueAtTime(600, t + 1)
    filter.Q.value = 3
    const ng = this.ctx.createGain()
    this.env(ng, 0.35, 0.03, 1)
    src.connect(filter).connect(ng).connect(dest)
    src.start()
    src.stop(t + 1.1)
  }

  whisper(pan = 0, gain = 0.35): void {
    const dest = this.out(pan, gain, 0.5)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(900 + Math.random() * 600, this.ctx.currentTime)
    filter.frequency.linearRampToValueAtTime(500 + Math.random() * 400, this.ctx.currentTime + 0.8)
    filter.Q.value = 6
    const g = this.ctx.createGain()
    const t = this.ctx.currentTime
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.5, t + 0.12)
    g.gain.linearRampToValueAtTime(0.18, t + 0.5)
    g.gain.linearRampToValueAtTime(0.0001, t + 0.95)
    src.connect(filter).connect(g).connect(dest)
    src.start()
    src.stop(t + 1)
  }

  radioStatic(duration = 0.8, pan = 0): void {
    const dest = this.out(pan, 0.3, 0.15)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1800
    filter.Q.value = 0.7
    const gain = this.ctx.createGain()
    const t = this.ctx.currentTime
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.05)
    gain.gain.setValueAtTime(0.22, t + duration - 0.1)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(t + duration + 0.05)
  }

  radioBeep(pan = 0): void {
    const dest = this.out(pan, 0.25, 0.1)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 1450
    this.env(gain, 0.18, 0.005, 0.09)
    osc.connect(gain).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.12)
  }

  glitch(pan = 0): void {
    const dest = this.out(pan, 0.32, 0.2)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(90 + Math.random() * 300, this.ctx.currentTime)
    osc.frequency.setValueAtTime(40 + Math.random() * 600, this.ctx.currentTime + 0.05)
    this.env(gain, 0.12, 0.002, 0.12)
    osc.connect(gain).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.16)
  }

  breath(intensity = 0.4): void {
    const dest = this.out(0, 0.2 + intensity * 0.35, 0.1)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(620, this.ctx.currentTime)
    filter.frequency.linearRampToValueAtTime(320, this.ctx.currentTime + 0.55)
    filter.Q.value = 1.1
    const gain = this.ctx.createGain()
    const t = this.ctx.currentTime
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(0.5, t + 0.18)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(t + 0.75)
  }

  heartbeat(strength = 1): void {
    const dest = this.out(0, 0.5 * strength, 0.05)
    ;[0, 0.19].forEach((delay, i) => {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(62 - i * 8, this.ctx.currentTime + delay)
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + delay + 0.16)
      this.env(gain, 0.5 - i * 0.18, 0.008, 0.2, delay)
      osc.connect(gain).connect(dest)
      osc.start(this.ctx.currentTime + delay)
      osc.stop(this.ctx.currentTime + delay + 0.24)
    })
  }

  gasp(pan = 0): void {
    const dest = this.out(pan, 0.45, 0.15)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(300, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(1500, this.ctx.currentTime + 0.25)
    filter.Q.value = 2
    const gain = this.ctx.createGain()
    this.env(gain, 0.5, 0.04, 0.35)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 0.45)
  }

  blastDoor(): void {
    this.slam(0)
    window.setTimeout(() => this.slam(0.2), 120)
    window.setTimeout(() => this.slam(-0.15), 260)
    const dest = this.out(0, 0.6, 0.7)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(40, this.ctx.currentTime + 0.3)
    osc.frequency.linearRampToValueAtTime(24, this.ctx.currentTime + 1.6)
    this.env(gain, 0.35, 0.2, 1.4, 0.3)
    osc.connect(gain).connect(dest)
    osc.start(this.ctx.currentTime + 0.3)
    osc.stop(this.ctx.currentTime + 1.8)
  }

  gate(): void {
    const dest = this.out(0, 0.5, 0.8)
    const src = this.noiseSource()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(240, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 2)
    const gain = this.ctx.createGain()
    this.env(gain, 0.35, 0.4, 2.2)
    src.connect(filter).connect(gain).connect(dest)
    src.start()
    src.stop(this.ctx.currentTime + 2.6)
  }

  // ── loops ─────────────────────────────────────────────────────────────────

  toolLoop(active: boolean, pan = 0): void {
    if (active) {
      if (this.tool) return
      const dest = this.out(pan, 0.3, 0.2)
      const osc = this.ctx.createOscillator()
      const oscGain = this.ctx.createGain()
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 900
      osc.type = 'sawtooth'
      osc.frequency.value = 78
      oscGain.gain.value = 0.12
      osc.connect(filter).connect(oscGain).connect(dest)
      osc.start()
      const src = this.noiseSource()
      const nGain = this.ctx.createGain()
      nGain.gain.value = 0.06
      const nFilter = this.ctx.createBiquadFilter()
      nFilter.type = 'highpass'
      nFilter.frequency.value = 1800
      src.connect(nFilter).connect(nGain).connect(dest)
      src.start()
      this.tool = { gain: oscGain, osc, noise: src }
    } else if (this.tool) {
      const { gain, osc, noise } = this.tool
      const t = this.ctx.currentTime
      gain.gain.setTargetAtTime(0.0001, t, 0.03)
      try {
        osc.stop(t + 0.2)
        noise.stop(t + 0.2)
      } catch {
        // Already stopped.
      }
      this.tool = null
    }
  }

  crankLoop(active: boolean, pan = 0): void {
    if (active) {
      if (this.crank) return
      const dest = this.out(pan, 0.28, 0.2)
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = 120
      gain.gain.value = 0.1
      osc.connect(gain).connect(dest)
      osc.start()
      this.crank = { gain, osc }
    } else if (this.crank) {
      const { gain, osc } = this.crank
      gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05)
      try {
        osc.stop(this.ctx.currentTime + 0.3)
      } catch {
        // Already stopped.
      }
      this.crank = null
    }
  }

  startAmbience(): void {
    if (this.ambience) return
    const nodes: AudioNode[] = []
    const timers: number[] = []

    // Deep room drone.
    const drone = this.ctx.createOscillator()
    drone.type = 'sawtooth'
    drone.frequency.value = 41
    const drone2 = this.ctx.createOscillator()
    drone2.type = 'sine'
    drone2.frequency.value = 55.4
    this.droneFilter = this.ctx.createBiquadFilter()
    this.droneFilter.type = 'lowpass'
    this.droneFilter.frequency.value = 220
    this.droneFilter.Q.value = 1.2
    this.droneGain = this.ctx.createGain()
    this.droneGain.gain.value = 0.35
    drone.connect(this.droneFilter)
    drone2.connect(this.droneFilter)
    this.droneFilter.connect(this.droneGain).connect(this.musicBus)
    drone.start()
    drone2.start()
    nodes.push(drone, drone2, this.droneFilter, this.droneGain)

    // Electrical hum.
    const hum = this.ctx.createOscillator()
    hum.type = 'sawtooth'
    hum.frequency.value = 100
    const humFilter = this.ctx.createBiquadFilter()
    humFilter.type = 'bandpass'
    humFilter.frequency.value = 100
    humFilter.Q.value = 8
    this.humGain = this.ctx.createGain()
    this.humGain.gain.value = 0.05
    hum.connect(humFilter).connect(this.humGain).connect(this.musicBus)
    hum.start()
    nodes.push(hum, humFilter, this.humGain)

    // Air movement: filtered noise, very quiet.
    const air = this.noiseSource()
    const airFilter = this.ctx.createBiquadFilter()
    airFilter.type = 'lowpass'
    airFilter.frequency.value = 380
    const airGain = this.ctx.createGain()
    airGain.gain.value = 0.05
    air.connect(airFilter).connect(airGain).connect(this.musicBus)
    air.start()
    nodes.push(air, airFilter, airGain)

    // Occasional distant metal creaks.
    const creak = () => {
      if (!this.ambience) return
      const pan = Math.random() * 2 - 1
      const dest = this.out(pan, 0.18, 0.9)
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      const base = 140 + Math.random() * 220
      osc.frequency.setValueAtTime(base, this.ctx.currentTime)
      osc.frequency.linearRampToValueAtTime(base * 0.72, this.ctx.currentTime + 1.4)
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime)
      gain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.3)
      gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 1.8)
      osc.connect(gain).connect(dest)
      osc.start()
      osc.stop(this.ctx.currentTime + 1.9)
      timers.push(window.setTimeout(creak, 7000 + Math.random() * 16000))
    }
    timers.push(window.setTimeout(creak, 4000))

    this.ambience = { nodes, timers }
  }

  stopAmbience(): void {
    if (!this.ambience) return
    for (const timer of this.ambience.timers) window.clearTimeout(timer)
    for (const node of this.ambience.nodes) {
      try {
        if (node instanceof OscillatorNode || node instanceof AudioBufferSourceNode) node.stop()
        node.disconnect()
      } catch {
        // Already stopped.
      }
    }
    this.ambience = null
    this.toolLoop(false)
    this.crankLoop(false)
  }

  /** 0 = calm, 1 = the Eco is on top of you. Drives the drone filter and hum level. */
  setDread(level: number): void {
    this.dread = Math.max(0, Math.min(1, level))
    if (this.droneFilter && this.droneGain && this.humGain) {
      const t = this.ctx.currentTime
      this.droneFilter.frequency.setTargetAtTime(160 + this.dread * 900, t, 0.6)
      this.droneGain.gain.setTargetAtTime(0.28 + this.dread * 0.5, t, 0.8)
      this.humGain.gain.setTargetAtTime(0.04 + this.dread * 0.06, t, 0.8)
    }
  }

  get dreadLevel(): number {
    return this.dread
  }

  /** A short, unnatural sting used for reveals and the wardrobe creature's speech. */
  sting(pan = 0): void {
    const dest = this.out(pan, 0.6, 0.8)
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(880, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(55, this.ctx.currentTime + 1.6)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(3200, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 1.6)
    this.env(gain, 0.3, 0.02, 1.7)
    osc.connect(filter).connect(gain).connect(dest)
    osc.start()
    osc.stop(this.ctx.currentTime + 1.8)
  }
}
