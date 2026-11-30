/**
 * Inventory: five numbered slots, each holding one item type (fuses and radios stack). Items
 * required for an interaction must be equipped in the active slot. Death clears everything except the suit's flashlight, which is part of the
 * uniform rather than loot.
 */
export type ItemId = 'flashlight' | 'wrench' | 'fuse' | 'radio' | 'key'

export type ItemDef = {
  id: ItemId
  name: string
  short: string
  /** Noise radius in metres when the item is used. */
  noise: number
  description: string
  icon: string
}

const svg = (paths: string): string => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`

export const ITEMS: Record<ItemId, ItemDef> = {
  flashlight: {
    id: 'flashlight',
    name: 'Lanterna',
    short: 'LUZ',
    noise: 0,
    description: 'Luz interna. Ilumina o caminho, mas a Eco vê-a de longe.',
    icon: svg('<path d="M9 2h6v3l-1 2v13a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2V7L9 5Z" fill="currentColor"/><rect x="10" y="15" width="4" height="2" fill="#0b0b0b"/>'),
  },
  wrench: {
    id: 'wrench',
    name: 'Chave inglesa',
    short: 'FERR',
    noise: 9,
    description: 'Abre os painéis dos geradores. Faz bastante ruído.',
    icon: svg('<path d="M20 4a5 5 0 0 0-6.6 6.6L4 20l1.4 1.4 9.4-9.4A5 5 0 0 0 21 5.4L18.6 7.8 16 5.2 18.4 2.8A5 5 0 0 0 20 4Z" fill="currentColor"/>'),
  },
  fuse: {
    id: 'fuse',
    name: 'Fusível',
    short: 'FUS',
    noise: 4,
    description: 'Necessário para arrancar cada gerador.',
    icon: svg('<rect x="7" y="3" width="10" height="18" rx="4" fill="currentColor"/><rect x="9" y="6" width="6" height="12" fill="#0b0b0b" opacity=".45"/><rect x="6" y="2" width="12" height="3" rx="1" fill="currentColor"/><rect x="6" y="19" width="12" height="3" rx="1" fill="currentColor"/>'),
  },
  radio: {
    id: 'radio',
    name: 'Radinho',
    short: 'RAD',
    noise: 6,
    description: 'Fala com Lucas e com a Passageira. O ruído atrai a Eco.',
    icon: svg('<rect x="3" y="7" width="14" height="12" rx="2" fill="currentColor"/><rect x="5" y="10" width="7" height="4" fill="#0b0b0b"/><circle cx="14" cy="15" r="2" fill="#0b0b0b"/><path d="M18 7 21 2" stroke="currentColor" stroke-width="2"/>'),
  },
  key: {
    id: 'key',
    name: 'Chave da Sala dos Sistemas',
    short: 'CHV',
    noise: 2,
    description: 'Abre a porta blindada da Sala dos Sistemas.',
    icon: svg('<circle cx="8" cy="8" r="4.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m11 11 8 8m-3 0 2-2m-5-1 2-2" stroke="currentColor" stroke-width="2.4" fill="none"/>'),
  },
}

export type Slot = { id: ItemId; count: number } | null

export const SLOT_COUNT = 5

export class Inventory {
  slots: Slot[] = new Array(SLOT_COUNT).fill(null)
  active = 0
  onFlashlight?: (on: boolean) => void

  constructor() {
    this.slots[0] = { id: 'flashlight', count: 1 }
  }

  reset(): void {
    this.slots = new Array(SLOT_COUNT).fill(null)
    this.slots[0] = { id: 'flashlight', count: 1 }
    this.active = 0
  }

  add(id: ItemId, count = 1): boolean {
    const stackable = id === 'fuse' || id === 'radio'
    if (stackable) {
      const existing = this.slots.find(slot => slot?.id === id)
      if (existing) {
        existing.count = Math.min(9, existing.count + count)
        return true
      }
    }
    const free = this.slots.findIndex(slot => slot === null)
    if (free < 0) return false
    this.slots[free] = { id, count }
    if (free === this.active) this.onFlashlight?.(id === 'flashlight')
    return true
  }

  remove(id: ItemId, count = 1): boolean {
    const index = this.slots.findIndex(slot => slot?.id === id)
    if (index < 0) return false
    const slot = this.slots[index]!
    slot.count -= count
    if (slot.count <= 0) this.slots[index] = null
    return true
  }

  count(id: ItemId): number {
    return this.slots.reduce((total, slot) => total + (slot?.id === id ? slot.count : 0), 0)
  }

  has(id: ItemId): boolean {
    return this.count(id) > 0
  }

  equip(index: number): ItemId | null {
    if (index < 0 || index >= SLOT_COUNT) return null
    this.active = index
    const item = this.slots[index]?.id ?? null
    if (item === 'flashlight') this.onFlashlight?.(true)
    return item
  }

  activeItem(): ItemId | null {
    return this.slots[this.active]?.id ?? null
  }

  cycle(direction: 1 | -1): void {
    for (let step = 1; step <= SLOT_COUNT; step += 1) {
      const index = (this.active + direction * step + SLOT_COUNT * 2) % SLOT_COUNT
      if (this.slots[index]) {
        this.equip(index)
        return
      }
    }
  }
}
