/**
 * Creature #3 — the wardrobe creature. She moves from locker to locker, talks through the doors,
 * and waits for someone to open the right one. Verification shows Nome / Quem é / Viu algo, but her
 * answers glitch and never quite fit the context. Opening the wardrobe she is inside kills you.
 *
 * While you hide, any real sound (microphone) lets her find you and open the door.
 */
import * as THREE from 'three'
import type { Audio } from '../engine/audio'
import { WARDROBES } from './level'
import { animateCreature, buildWardrobeCreatureModel, type CreatureRig } from './models'

export type VerificationAnswer = {
  name: string
  who: string
  saw: string
  glitch: boolean
}

export type WardrobeHooks = {
  onWhisper: (text: string) => void
  onOpenDeath: () => void
  onRelocate: (id: string) => void
}

const WHISPERS = [
  'Abre... eu sei que estás aí.',
  'Está frio aqui dentro. Deixa-me sair.',
  'Ouvi-te a respirar.',
  'Não sou eu que estou no armário. És tu.',
  'Já foste verificado. Já foste verificado. Já foste verificado.',
  'O Lucas disse que podias abrir.',
  'Contei os teus passos até aqui.',
]

const NAMES = ['Lucas', 'Passageira', 'Eco', 'Tu', 'Ninguém', 'Lucas', 'A pessoa do turno anterior']

export class WardrobeCreature {
  readonly rig: CreatureRig
  current: string
  revealed = false
  private timer = 22
  private whisperTimer = 9
  private noiseFor = 0
  private animPhase = 0
  private active = false
  private readonly at = new Map<string, { x: number; z: number; rot: number }>()

  constructor(
    private readonly scene: THREE.Scene,
    private readonly audio: Audio,
    private readonly hooks: WardrobeHooks,
  ) {
    for (const wardrobe of WARDROBES) this.at.set(wardrobe.id, { x: wardrobe.x, z: wardrobe.z, rot: wardrobe.rot })
    this.rig = buildWardrobeCreatureModel()
    this.scene.add(this.rig.group)
    this.current = WARDROBES[0]?.id ?? 'w1'
  }

  setActive(active: boolean): void {
    this.active = active
    if (!active) this.rig.group.visible = false
  }

  /** Clear the final reveal and noise counters between runs. */
  reset(): void {
    this.revealed = false
    this.active = false
    this.noiseFor = 0
    this.timer = 22
    this.whisperTimer = 9
    this.animPhase = 0
    this.rig.group.visible = false
  }

  isIn(wardrobeId: string): boolean {
    return this.active && this.current === wardrobeId
  }

  /** Move her to a wardrobe far from the player, so she is never seen teleporting. */
  relocate(playerX: number, playerZ: number, lookingAt?: string): void {
    const options = WARDROBES.filter(wardrobe => {
      const distance = Math.hypot(wardrobe.x - playerX, wardrobe.z - playerZ)
      return wardrobe.id !== this.current && distance > 7 && distance < 26 && wardrobe.id !== lookingAt
    })
    if (options.length === 0) return
    const next = options[Math.floor(Math.random() * options.length)]
    this.current = next.id
    this.hooks.onRelocate(next.id)
    this.audio.whisper(0, 0.18)
  }

  verify(wardrobeId: string): VerificationAnswer {
    const creatureHere = this.isIn(wardrobeId)
    const glitch = creatureHere || Math.random() < 0.25
    if (creatureHere) {
      return {
        name: 'Lucas',
        who: 'Sou visitante. Não vi nada. Não há nada aqui dentro.',
        saw: 'Vi-te a ti. Vi-te a ti. Vi-te a ti.',
        glitch: true,
      }
    }
    if (glitch) {
      return {
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        who: 'Estou aqui desde antes de a estação existir.',
        saw: 'A câmara quatro. A câmara quatro. A câmara quatro.',
        glitch: true,
      }
    }
    return {
      name: 'Ninguém',
      who: 'O armário está vazio.',
      saw: 'Nada. Só o zumbido.',
      glitch: false,
    }
  }

  /** The final appearance before the exit: she steps out and speaks the line. */
  reveal(x: number, z: number, rot: number): void {
    this.revealed = true
    this.active = true
    this.rig.group.visible = true
    this.rig.group.position.set(x, 0, z)
    this.rig.group.rotation.y = rot
  }

  step(dt: number, player: { x: number; z: number; hiding: string | null }, micLevel: number, speakNoise: boolean): void {
    if (!this.active || this.revealed) {
      if (this.revealed) {
        this.animPhase += dt * 0.6
        animateCreature(this.rig, this.animPhase, 0.2, 0.8)
      }
      return
    }
    const here = this.at.get(this.current)!
    this.rig.group.position.set(here.x, 0, here.z)
    this.rig.group.rotation.y = here.rot
    this.rig.group.visible = false

    this.timer -= dt
    if (this.timer <= 0) {
      this.timer = 18 + Math.random() * 14
      this.relocate(player.x, player.z, player.hiding ?? undefined)
    }

    const distance = Math.hypot(here.x - player.x, here.z - player.z)
    this.whisperTimer -= dt
    if (this.whisperTimer <= 0 && distance < 14) {
      this.whisperTimer = 11 + Math.random() * 9
      const pan = Math.max(-1, Math.min(1, (here.x - player.x) / 12))
      this.audio.whisper(pan, 0.35)
      this.hooks.onWhisper(WHISPERS[Math.floor(Math.random() * WHISPERS.length)])
    }

    // Hiding + noise: she finds the wardrobe and opens it.
    if (player.hiding) {
      const loud = speakNoise || micLevel > 0.16
      this.noiseFor = loud ? this.noiseFor + dt : Math.max(0, this.noiseFor - dt * 0.7)
      if (this.noiseFor > 1.5) {
        this.noiseFor = 0
        this.audio.door(true, 0)
        this.hooks.onOpenDeath()
      }
    } else {
      this.noiseFor = Math.max(0, this.noiseFor - dt)
    }
  }
}
