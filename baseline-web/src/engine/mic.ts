/**
 * Optional microphone input. The demo's "external sound" system listens to the player's real voice
 * level (never recorded, never uploaded): speaking in a wardrobe can give you away, and speaking
 * into a radio sends the command. Microphone use is optional; no keyboard speech key is required.
 */
export type MicState = 'off' | 'requesting' | 'ready' | 'denied' | 'unsupported'

export class Mic {
  state: MicState = 'off'
  /** Smoothed 0..1 input level for the HUD meter. */
  level = 0
  /** True while the player has been speaking for long enough to count as noise. */
  speaking = false
  private stream?: MediaStream
  private analyser?: AnalyserNode
  private data?: Uint8Array
  private speakingFor = 0
  private quietFor = 0

  get supported(): boolean {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
  }

  async request(): Promise<MicState> {
    if (!this.supported) {
      this.state = 'unsupported'
      return this.state
    }
    if (this.state === 'ready' || this.state === 'requesting') return this.state
    this.state = 'requesting'
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      const ctx = new AudioContext()
      const source = ctx.createMediaStreamSource(this.stream)
      this.analyser = ctx.createAnalyser()
      this.analyser.fftSize = 1024
      this.analyser.smoothingTimeConstant = 0.6
      source.connect(this.analyser)
      this.data = new Uint8Array(this.analyser.fftSize)
      this.state = 'ready'
    } catch {
      this.state = 'denied'
    }
    return this.state
  }

  stop(): void {
    this.stream?.getTracks().forEach(track => track.stop())
    this.stream = undefined
    this.analyser = undefined
    this.state = 'off'
    this.level = 0
    this.speaking = false
  }

  update(dt: number): void {
    if (!this.analyser || !this.data) {
      this.level += (0 - this.level) * Math.min(1, dt * 8)
      this.speaking = false
      return
    }
    this.analyser.getByteTimeDomainData(this.data as Uint8Array<ArrayBuffer>)
    let sum = 0
    for (let i = 0; i < this.data.length; i += 1) {
      const v = (this.data[i] - 128) / 128
      sum += v * v
    }
    const rms = Math.sqrt(sum / this.data.length)
    const target = Math.min(1, rms * 7)
    this.level += (target - this.level) * Math.min(1, dt * 14)
    if (this.level > 0.12) {
      this.speakingFor += dt
      this.quietFor = 0
    } else {
      this.quietFor += dt
      this.speakingFor = Math.max(0, this.speakingFor - dt * 0.5)
    }
    this.speaking = this.speakingFor > 0.12 && this.quietFor < 0.5
  }

}
