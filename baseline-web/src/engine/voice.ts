/**
 * Voice acting without audio files: the browser's speech synthesis speaks the Portuguese lines.
 * Each character gets a distinct pitch/rate; the wardrobe creature is pitch-shifted far below
 * human range and is always accompanied by subtitles, so the game reads correctly on browsers
 * without speech voices (or with sound off).
 */
export type VoiceProfile = 'lucas' | 'passageira' | 'creature' | 'eco' | 'interfone' | 'radio'

const PROFILES: Record<VoiceProfile, { pitch: number; rate: number; volume: number }> = {
  lucas: { pitch: 0.85, rate: 0.98, volume: 0.9 },
  passageira: { pitch: 1.15, rate: 0.92, volume: 0.85 },
  creature: { pitch: 0.22, rate: 0.72, volume: 1 },
  eco: { pitch: 0.4, rate: 0.55, volume: 0.9 },
  interfone: { pitch: 0.6, rate: 1.05, volume: 0.8 },
  radio: { pitch: 0.9, rate: 1.08, volume: 0.75 },
}

export class Voice {
  enabled = true
  private voice: SpeechSynthesisVoice | null = null
  private loaded = false

  constructor() {
    if (typeof speechSynthesis === 'undefined') {
      this.enabled = false
      return
    }
    const pick = () => {
      const voices = speechSynthesis.getVoices()
      this.voice =
        voices.find(v => /pt-PT/i.test(v.lang)) ??
        voices.find(v => /pt/i.test(v.lang)) ??
        voices.find(v => /es/i.test(v.lang)) ??
        voices[0] ??
        null
      this.loaded = true
    }
    pick()
    speechSynthesis.addEventListener?.('voiceschanged', pick)
  }

  get available(): boolean {
    return this.enabled && typeof speechSynthesis !== 'undefined'
  }

  /** Speak a line; returns a promise that resolves when the utterance ends or is skipped. */
  speak(text: string, profile: VoiceProfile = 'lucas', onEnd?: () => void): void {
    if (!this.available) {
      onEnd?.()
      return
    }
    try {
      speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      const settings = PROFILES[profile]
      utterance.pitch = settings.pitch
      utterance.rate = settings.rate
      utterance.volume = settings.volume
      utterance.lang = this.voice?.lang ?? 'pt-PT'
      if (this.voice && this.loaded) utterance.voice = this.voice
      utterance.onend = () => onEnd?.()
      utterance.onerror = () => onEnd?.()
      speechSynthesis.speak(utterance)
    } catch {
      onEnd?.()
    }
  }

  stop(): void {
    if (this.available) {
      try {
        speechSynthesis.cancel()
      } catch {
        // Nothing queued.
      }
    }
  }
}
