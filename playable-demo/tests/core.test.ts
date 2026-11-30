import { describe, expect, it } from 'vitest'
import { CollisionWorld } from '../src/game/collision'
import { RouteMemory } from '../src/game/eco'
import { Inventory, SLOT_COUNT } from '../src/game/inventory'
import { MissionSystem } from '../src/game/missions'
import { generatorsComplete, respawnVitals, systemsConsoleUnlocked, systemsDistributionComplete } from '../src/game/progression'
import { createGauge, createLightsOut, createSequence, pressDigit, resetPuzzle, toggleCell, updatePuzzle } from '../src/game/puzzles'
import { defaultRun, defaultSettings, parseRun, parseSettings, RUN_KEY, SaveStore, SETTINGS_KEY } from '../src/engine/save'

describe('missions', () => {
  it('advances through the scripted missions and fires checkpoints once', () => {
    const checkpoints: string[] = []
    const missions = new MissionSystem()
    missions.onCheckpoint = id => checkpoints.push(id)
    expect(missions.current()?.id).toBe('arrival')
    expect(missions.complete('arrival.exit')).toBe(true)
    expect(missions.complete('arrival.exit')).toBe(false)
    expect(checkpoints).toEqual(['arrival.exit'])
    expect(missions.current()?.id).toBe('shift')
    expect(missions.isMissionComplete({ id: 'arrival', title: 'A CHEGADA', objectives: [{ id: 'arrival.exit', text: '' }] })).toBe(true)
  })

  it('shows optional objectives until they are completed and exposes progress', () => {
    const missions = new MissionSystem()
    const visible = missions.visibleObjectives()
    expect(visible.some(objective => objective.id === 'radio.lucas' && objective.optional)).toBe(true)
    missions.complete('radio.lucas')
    expect(missions.visibleObjectives().some(objective => objective.id === 'radio.lucas')).toBe(false)
    expect(missions.progressOf('blackout')).toEqual({ done: 0, total: 3 })
    expect(missions.finished).toBe(false)
    missions.complete('demoEnd.credits')
    expect(missions.finished).toBe(true)
  })
})

describe('updated controls and checkpoint rules', () => {
  it('unlocks the demo escape after any-order completion of all three generators, without Systems consoles', () => {
    const done = new Set<string>()
    const isDone = (id: string) => done.has(id)
    expect(generatorsComplete(isDone)).toBe(false)
    done.add('genC')
    done.add('genA')
    expect(generatorsComplete(isDone)).toBe(false)
    done.add('genB')
    expect(generatorsComplete(isDone)).toBe(true)
    expect(systemsDistributionComplete(isDone)).toBe(false)
  })

  it('keeps the optional Systems consoles in sequential order', () => {
    const done = new Set<string>(['systems.door'])
    const isDone = (id: string) => done.has(id)
    expect(systemsConsoleUnlocked('con1', isDone)).toBe(true)
    expect(systemsConsoleUnlocked('con2', isDone)).toBe(false)
    expect(systemsConsoleUnlocked('con3', isDone)).toBe(false)
    done.add('systems.con1')
    expect(systemsConsoleUnlocked('con2', isDone)).toBe(true)
    expect(systemsConsoleUnlocked('con3', isDone)).toBe(false)
    done.add('systems.con2')
    expect(systemsConsoleUnlocked('con3', isDone)).toBe(true)
    done.add('systems.con3')
    expect(systemsDistributionComplete(isDone)).toBe(true)
  })

  it('preserves ventilation and remaining oxygen across respawn, granting only a small reserve at zero', () => {
    expect(respawnVitals(72, 41)).toEqual({ oxygen: 72, ventilation: 41 })
    expect(respawnVitals(0, 17)).toEqual({ oxygen: 18, ventilation: 17 })
    expect(respawnVitals(120, -2)).toEqual({ oxygen: 100, ventilation: 0 })
  })
})

describe('inventory', () => {
  it('starts with the flashlight and stacks fuses', () => {
    const inventory = new Inventory()
    expect(inventory.slots).toHaveLength(SLOT_COUNT)
    expect(inventory.has('flashlight')).toBe(true)
    expect(inventory.add('fuse')).toBe(true)
    expect(inventory.add('fuse')).toBe(true)
    expect(inventory.count('fuse')).toBe(2)
    expect(inventory.slots.filter(Boolean)).toHaveLength(2)
  })

  it('equips, removes and resets items', () => {
    const inventory = new Inventory()
    const torch: boolean[] = []
    inventory.onFlashlight = on => torch.push(on)
    inventory.add('wrench')
    inventory.add('key')
    expect(inventory.equip(1)).toBe('wrench')
    expect(inventory.activeItem()).toBe('wrench')
    expect(inventory.remove('wrench')).toBe(true)
    expect(inventory.has('wrench')).toBe(false)
    expect(inventory.remove('missing' as never)).toBe(false)
    inventory.reset()
    expect(inventory.slots.filter(Boolean)).toHaveLength(1)
    inventory.equip(0)
    expect(torch).toContain(true)
  })

  it('refuses a sixth item when every slot is occupied', () => {
    const inventory = new Inventory()
    for (const id of ['wrench', 'key', 'radio', 'fuse', 'wrench'] as const) inventory.add(id)
    expect(inventory.add('key')).toBe(false)
  })
})

describe('route memory', () => {
  it('sets an ambush after three passes inside the window and triggers it on time', () => {
    const memory = new RouteMemory(45, 20)
    memory.record('entrance', 0)
    memory.record('entrance', 10)
    memory.record('entrance', 20)
    expect(memory.ambush).toEqual({ zone: 'entrance', at: 40 })
    expect(memory.tick(39, 'entrance')).toBeNull()
    expect(memory.tick(40, 'entrance')).toBe('entrance')
    expect(memory.tick(41, 'entrance')).toBeNull()
    expect(memory.lastAmbush?.triggered).toBe(true)
  })

  it('abandons the ambush when the player is elsewhere', () => {
    const memory = new RouteMemory(45, 20)
    memory.record('entrance', 0)
    memory.record('entrance', 10)
    memory.record('entrance', 20)
    expect(memory.tick(40, 'security')).toBeNull()
    expect(memory.lastAmbush).toEqual({ zone: 'entrance', at: 40, triggered: false })
  })
})

describe('puzzles', () => {
  it('solves a lights-out board by flipping the right circuits', () => {
    const puzzle = createLightsOut(31, 3, 3)
    const toggle = (cells: boolean[], index: number): void => {
      const x = index % 3
      const y = Math.floor(index / 3)
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= 3 || ny >= 3) continue
        cells[ny * 3 + nx] = !cells[ny * 3 + nx]
      }
    }
    let solution: number[] = []
    for (let mask = 0; mask < 1 << 9 && solution.length === 0; mask += 1) {
      const cells = [...puzzle.cells]
      const picks: number[] = []
      for (let i = 0; i < 9; i += 1) {
        if (mask & (1 << i)) {
          toggle(cells, i)
          picks.push(i)
        }
      }
      if (cells.every(Boolean)) solution = picks
    }
    expect(solution.length).toBeGreaterThan(0)
    for (const index of solution) toggleCell(puzzle, index)
    expect(puzzle.solved).toBe(true)
  })

  it('accepts the correct sequence and resets on a wrong digit', () => {
    const puzzle = createSequence([4, 7, 1])
    pressDigit(puzzle, 4)
    pressDigit(puzzle, 9)
    expect(puzzle.entered).toEqual([])
    expect(puzzle.mistakes).toBe(1)
    for (const digit of [4, 7, 1]) pressDigit(puzzle, digit)
    expect(puzzle.solved).toBe(true)
  })

  it('holds the gauge inside the green band and resets it cleanly', () => {
    const puzzle = createGauge()
    for (let i = 0; i < 900 && !puzzle.solved; i += 1) {
      const holding = puzzle.pressure < 0.68
      updatePuzzle(puzzle, 0.05, holding)
    }
    expect(puzzle.solved).toBe(true)
    expect(puzzle.hold).toBeGreaterThanOrEqual(puzzle.holdNeeded)
    resetPuzzle(puzzle)
    expect(puzzle.solved).toBe(false)
    expect(puzzle.pressure).toBe(0.18)
    expect(puzzle.hold).toBe(0)
  })
})

describe('save parsing', () => {
  it('falls back to defaults for corrupt settings and clamps values', () => {
    expect(parseSettings('not json')).toEqual(defaultSettings())
    expect(parseSettings(JSON.stringify({ version: 1 }))).toEqual(defaultSettings())
    const parsed = parseSettings(JSON.stringify({
      version: 2, musicVolume: 9, sfxVolume: -3, muted: true, sensitivity: 0.1,
      quality: 'ultra', voiceEnabled: false,
    }))
    expect(parsed.musicVolume).toBe(1)
    expect(parsed.sfxVolume).toBe(0)
    expect(parsed.muted).toBe(true)
    expect(parsed.sensitivity).toBe(defaultSettings().sensitivity)
    expect(parsed.quality).toBe('medium')
    expect(parsed.voiceEnabled).toBe(false)
  })
  it('migrates the old auto "high" quality once and clamps brightness', () => {
    const legacy = parseSettings(JSON.stringify({ version: 2, quality: 'high' }))
    expect(legacy.quality).toBe('medium')
    expect(legacy.brightness).toBe(defaultSettings().brightness)
    const chosen = parseSettings(JSON.stringify({ version: 2, quality: 'high', brightness: 1.4 }))
    expect(chosen.quality).toBe('high')
    expect(chosen.brightness).toBe(1.4)
    expect(parseSettings(JSON.stringify({ version: 2, brightness: 9 })).brightness).toBe(1.8)
    expect(parseSettings(JSON.stringify({ version: 2, brightness: 0 })).brightness).toBe(0.6)
  })

  it('sanitizes a run record and persists it', () => {
    const raw = parseRun(JSON.stringify({
      version: 1, completed: ['arrival.exit', 3, null, 'genA'], verified: ['w1'],
      radios: 99, deaths: -2, startedAt: 'yesterday',
    }))
    expect(raw.completed).toEqual(['arrival.exit', 'genA'])
    expect(raw.radios).toBe(0)
    expect(raw.deaths).toBe(0)
    expect(typeof raw.startedAt).toBe('number')
    expect(parseRun(null)).toEqual(defaultRun())
  })

  it('round-trips through a storage-like object', () => {
    const map = new Map<string, string>()
    const storage = {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => { map.set(key, value) },
      removeItem: (key: string) => { map.delete(key) },
    }
    const store = new SaveStore(storage)
    store.run.completed = ['arrival.exit']
    store.run.deaths = 2
    store.saveRun(store.run)
    expect(map.has(RUN_KEY)).toBe(true)
    const restored = new SaveStore(storage)
    expect(restored.run.completed).toEqual(['arrival.exit'])
    expect(restored.run.deaths).toBe(2)
    restored.clearRun()
    expect(map.has(RUN_KEY)).toBe(false)
    expect(new SaveStore(storage).run.completed).toEqual([])
    expect(map.has(SETTINGS_KEY)).toBe(false)
  })
})

describe('collision safety (unstuck + line of sight)', () => {
  const world = () => {
    const c = new CollisionWorld()
    c.addBox(-5, 5, -0.15, 0.15) // wall along x at z = 0
    c.addBox(2, 3, 2, 3) // a crate
    return c
  }
  it('resolve() returns the same point when already free', () => {
    const c = world()
    expect(c.resolve({ x: 0, z: 2 }, 0.33)).toEqual({ x: 0, z: 2 })
  })
  it('resolve() pushes a body out of a wall and out of a crate it is centred in', () => {
    const c = world()
    const out = c.resolve({ x: 0, z: 0.05 }, 0.33)!
    expect(c.blocked(out.x, out.z, 0.33)).toBe(false)
    expect(Math.abs(out.z)).toBeLessThan(0.6)
    const crate = c.resolve({ x: 2.5, z: 2.45 }, 0.33)!
    expect(c.blocked(crate.x, crate.z, 0.33)).toBe(false)
  })
  it('lineOfSight() is blocked by walls but not by the prop that holds the target', () => {
    const c = world()
    expect(c.lineOfSight(0, 2, 0, -2)).toBe(false)
    expect(c.lineOfSight(0, 1, 4, 1)).toBe(true)
    // Target in the middle of the crate: the crate itself does not block.
    expect(c.lineOfSight(0, 2.5, 2.5, 2.5)).toBe(true)
  })
})
