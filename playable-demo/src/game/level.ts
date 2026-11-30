/**
 * Ghost Station — authored demo floorplan.
 *
 * Everything is axis-aligned metric geometry: rooms own floors/ceilings, walls are lines with
 * openings (doorways), and props are simple volumes. Keeping the level as data means collision,
 * navigation, lighting and interaction all derive from one source and stay consistent.
 *
 * Coordinates: +X east, -Z north (the player arrives in the southern service hall and escapes southwest).
 */

export type SurfaceKind = 'concrete' | 'tile' | 'metal' | 'rust' | 'painted' | 'wood' | 'grate'

export type OpeningDef = {
  /** World coordinate of the opening centre along the wall's varying axis (x for horizontal walls). */
  at: number
  width: number
  height?: number
  kind?: 'arch' | 'door' | 'gate' | 'locked' | 'elevator'
  doorId?: string
  label?: string
}

export type WallDef = {
  x1: number
  z1: number
  x2: number
  z2: number
  height: number
  thickness?: number
  kind?: SurfaceKind
  openings?: OpeningDef[]
}

export type RoomDef = {
  id: string
  x0: number
  z0: number
  x1: number
  z1: number
  height: number
  floor: SurfaceKind
  ceiling?: boolean
  /** Floor height offset; rooms nested inside a larger hall sit a few millimetres higher to avoid z-fighting. */
  floorY?: number
  /** Lighting zone used by the power phases. */
  zone?: ZoneId
}

export type ZoneId = 'entrance' | 'corridor' | 'security' | 'wagon' | 'vent' | 'power' | 'north' | 'systems' | 'elevator'

export type PropType =
  | 'locker'
  | 'crate'
  | 'barrel'
  | 'bench'
  | 'desk'
  | 'chair'
  | 'shelf'
  | 'pipeRun'
  | 'trainCar'
  | 'generator'
  | 'terminal'
  | 'breaker'
  | 'crank'
  | 'console'
  | 'fan'
  | 'sign'
  | 'lamp'
  | 'emergencyLamp'
  | 'gate'
  | 'server'
  | 'monitorBank'
  | 'cabinet'
  | 'pallet'
  | 'cone'
  | 'toolbox'
  | 'fusebox'
  | 'note'
  | 'pickup'
  | 'hazard'
  | 'puddle'
  | 'cables'
  | 'valve'
  | 'reel'
  | 'lockerRow'
  | 'whiteboard'
  | 'keypad'
  | 'duct'
  | 'grate'
  | 'chairOffice'
  | 'radioCharger'
  | 'shelfSmall'
  | 'barrier'
  | 'sealedDoor'

export type PropDef = {
  id?: string
  type: PropType
  x: number
  z: number
  y?: number
  /** Rotation around Y in radians. */
  rot?: number
  w?: number
  d?: number
  h?: number
  color?: number
  text?: string
  /** Player-facing label rendered on signs. */
  sub?: string
  solid?: boolean
  /** Small pickup visual on top of a prop (fuse, wrench, key...). */
  item?: 'fuse' | 'wrench' | 'key' | 'radio'
}

export type InteractKind =
  | 'terminal'
  | 'breaker'
  | 'crank'
  | 'generator'
  | 'console'
  | 'door'
  | 'wardrobe'
  | 'pickup'
  | 'npc'
  | 'exitPanel'
  | 'note'
  | 'systemsDoor'
  | 'sealed'

export type InteractableDef = {
  id: string
  kind: InteractKind
  x: number
  z: number
  y?: number
  radius?: number
  data?: string
}

export type LightDef = {
  id: string
  x: number
  y: number
  z: number
  color: number
  intensity: number
  distance: number
  /** main = before the blackout, emergency = red backup, restored = after the breaker. */
  phase: 'main' | 'emergency' | 'restored'
  zone: ZoneId
  flicker?: 'steady' | 'slow' | 'bad' | 'dying'
  fixture?: boolean
}

export type RouteZone = { id: string; name: string; x0: number; z0: number; x1: number; z1: number }

// ── Rooms ────────────────────────────────────────────────────────────────────

export const ROOMS: RoomDef[] = [
  { id: 'elevator', x0: -2.2, z0: 26, x1: 2.2, z1: 30.4, height: 2.8, floor: 'metal', zone: 'elevator' },
  { id: 'entrance', x0: -9, z0: 14, x1: 9, z1: 26, height: 5.2, floor: 'tile', },
  { id: 'waiting', x0: -21, z0: 14, x1: -9, z1: 26, height: 4.3, floor: 'tile', zone: 'entrance' },
  { id: 'sound', x0: 9, z0: 14, x1: 21, z1: 26, height: 4.3, floor: 'wood', zone: 'entrance' },
  { id: 'corridor', x0: -2, z0: -12, x1: 2, z1: 14, height: 3.3, floor: 'concrete', zone: 'corridor' },
  { id: 'securityCorridor', x0: 2, z0: 6.8, x1: 7, z1: 9.2, height: 3.1, floor: 'concrete', },
  { id: 'security', x0: 7, z0: 3, x1: 15, z1: 12, height: 3.6, floor: 'tile', },
  { id: 'wagonCorridor', x0: -7, z0: -3.2, x1: -2, z1: -0.8, height: 3.1, floor: 'concrete', zone: 'wagon' },
  { id: 'wagon', x0: -25, z0: -14, x1: -7, z1: 12, height: 8.2, floor: 'concrete', zone: 'wagon' },
  { id: 'ventCorridor', x0: -7, z0: 4.8, x1: -2, z1: 7.2, height: 3.1, floor: 'concrete', },
  // The ventilation room is a block built inside the wagon hall's south-east corner.
  { id: 'vent', x0: -15, z0: 1, x1: -7, z1: 12, height: 3.5, floor: 'grate', floorY: 0.006 },
  { id: 'powerCorridor', x0: 2, z0: -9.2, x1: 7, z1: -6.8, height: 3.1, floor: 'concrete', },
  { id: 'power', x0: 7, z0: -18, x1: 21, z1: -6, height: 6.6, floor: 'concrete', },
  { id: 'northCorridor', x0: -2, z0: -20, x1: 2, z1: -12, height: 3.3, floor: 'concrete', zone: 'north' },
  { id: 'systemsLobby', x0: -6, z0: -27, x1: 6, z1: -20, height: 4.3, floor: 'tile', },
  { id: 'systems', x0: -6, z0: -36, x1: 6, z1: -27, height: 4.3, floor: 'tile', },
]

// ── Walls ────────────────────────────────────────────────────────────────────

export const WALLS: WallDef[] = [
  // Elevator car (the north side is the entrance south wall below).
  { x1: -2.2, z1: 30.4, x2: 2.2, z2: 30.4, height: 2.8, kind: 'metal' },
  { x1: -2.2, z1: 26, x2: -2.2, z2: 30.4, height: 2.8, kind: 'metal' },
  { x1: 2.2, z1: 26, x2: 2.2, z2: 30.4, height: 2.8, kind: 'metal' },

  // Entrance hall.
  {
    x1: -9, z1: 26, x2: 9, z2: 26, height: 5.2, kind: 'tile',
    openings: [
      { at: 0, width: 2.4, height: 2.4, kind: 'elevator', doorId: 'door.elevator', label: 'ELEVADOR' },
    ],
  },
  { x1: -9, z1: 14, x2: 9, z2: 14, height: 5.2, kind: 'tile', openings: [{ at: 0, width: 4, height: 2.7 }] },
  { x1: -9, z1: 14, x2: -9, z2: 26, height: 5.2, kind: 'tile', openings: [{ at: 20, width: 2.8, height: 2.7, kind: 'arch', label: 'SALA DE ESPERA' }] },
  { x1: 9, z1: 14, x2: 9, z2: 26, height: 5.2, kind: 'tile', openings: [{ at: 20, width: 2.8, height: 2.7, kind: 'arch', label: 'SALA DE SOM' }] },

  // South-east wing: Sala de Som / Generator 1.
  { x1: 9, z1: 14, x2: 21, z2: 14, height: 4.3, kind: 'painted' },
  { x1: 21, z1: 14, x2: 21, z2: 26, height: 4.3, kind: 'painted' },
  { x1: 9, z1: 26, x2: 21, z2: 26, height: 4.3, kind: 'painted' },

  // South-west wing: Sala de Espera / Generator 3 / extraction.
  { x1: -21, z1: 14, x2: -9, z2: 14, height: 4.3, kind: 'painted' },
  { x1: -21, z1: 14, x2: -21, z2: 26, height: 4.3, kind: 'painted' },
  { x1: -21, z1: 26, x2: -9, z2: 26, height: 4.3, kind: 'painted', openings: [{ at: -18, width: 3, height: 3.2, kind: 'gate', doorId: 'door.gate', label: 'SAÍDA SUDOESTE' }] },

  // Main corridor.
  {
    x1: -2, z1: -12, x2: -2, z2: 14, height: 3.3, kind: 'painted',
    openings: [
      { at: -2, width: 2.4, height: 2.5 },
      { at: 6, width: 2.4, height: 2.5 },
    ],
  },
  {
    x1: 2, z1: -12, x2: 2, z2: 14, height: 3.3, kind: 'painted',
    openings: [
      { at: 8, width: 2.4, height: 2.5, kind: 'door', doorId: 'door.security' },
      { at: -8, width: 2.6, height: 2.6, kind: 'door', doorId: 'door.power' },
    ],
  },

  // Security corridor.
  { x1: 2, z1: 6.8, x2: 7, z2: 6.8, height: 3.1, kind: 'painted' },
  { x1: 2, z1: 9.2, x2: 7, z2: 9.2, height: 3.1, kind: 'painted' },

  // Security room.
  { x1: 7, z1: 3, x2: 15, z2: 3, height: 3.6, kind: 'painted' },
  { x1: 7, z1: 12, x2: 15, z2: 12, height: 3.6, kind: 'painted' },
  { x1: 15, z1: 3, x2: 15, z2: 12, height: 3.6, kind: 'painted' },
  { x1: 7, z1: 3, x2: 7, z2: 12, height: 3.6, kind: 'painted', openings: [{ at: 8, width: 2.4, height: 2.5 }] },

  // Wagon corridor.
  { x1: -7, z1: -3.2, x2: -2, z2: -3.2, height: 3.1, kind: 'concrete' },
  { x1: -7, z1: -0.8, x2: -2, z2: -0.8, height: 3.1, kind: 'concrete' },

  // Wagon yard.
  { x1: -25, z1: -14, x2: -7, z2: -14, height: 8.2, kind: 'concrete' },
  { x1: -25, z1: 12, x2: -7, z2: 12, height: 8.2, kind: 'concrete' },
  { x1: -25, z1: -14, x2: -25, z2: 12, height: 8.2, kind: 'concrete' },
  // East wall stops where the ventilation block begins (z = 1); the block's own east wall continues it.
  { x1: -7, z1: -14, x2: -7, z2: 1, height: 8.2, kind: 'concrete', openings: [{ at: -2, width: 2.6, height: 2.6 }] },

  // Ventilation corridor and room.
  { x1: -7, z1: 4.8, x2: -2, z2: 4.8, height: 3.1, kind: 'painted' },
  { x1: -7, z1: 7.2, x2: -2, z2: 7.2, height: 3.1, kind: 'painted' },
  // Ventilation block (south wall is the wagon hall's z = 12 wall). Its east wall is full hall height so the
  // hall has no gap above the block, and its door is the only way in.
  { x1: -15, z1: 1, x2: -7, z2: 1, height: 3.5, kind: 'painted' },
  { x1: -15, z1: 1, x2: -15, z2: 12, height: 3.5, kind: 'painted' },
  { x1: -7, z1: 1, x2: -7, z2: 12, height: 8.2, kind: 'concrete', openings: [{ at: 6, width: 2.4, height: 2.5, kind: 'door', doorId: 'door.vent' }] },

  // Power corridor and room.
  { x1: 2, z1: -9.2, x2: 7, z2: -9.2, height: 3.1, kind: 'metal' },
  { x1: 2, z1: -6.8, x2: 7, z2: -6.8, height: 3.1, kind: 'metal' },
  { x1: 7, z1: -18, x2: 21, z2: -18, height: 6.6, kind: 'metal' },
  { x1: 7, z1: -6, x2: 21, z2: -6, height: 6.6, kind: 'metal' },
  { x1: 21, z1: -18, x2: 21, z2: -6, height: 6.6, kind: 'metal' },
  { x1: 7, z1: -18, x2: 7, z2: -6, height: 6.6, kind: 'metal', openings: [{ at: -8, width: 2.6, height: 2.6 }] },

  // North corridor.
  { x1: -2, z1: -20, x2: -2, z2: -12, height: 3.3, kind: 'painted' },
  { x1: 2, z1: -20, x2: 2, z2: -12, height: 3.3, kind: 'painted' },

  // Systems lobby.
  { x1: -6, z1: -20, x2: 6, z2: -20, height: 4.3, kind: 'tile', openings: [{ at: 0, width: 3.4, height: 2.8 }] },
  {
    x1: -6, z1: -27, x2: 6, z2: -27, height: 4.3, kind: 'metal',
    openings: [{ at: 0, width: 2.6, height: 2.6, kind: 'locked', doorId: 'door.systems', label: 'SALA DOS SISTEMAS' }],
  },
  { x1: -6, z1: -27, x2: -6, z2: -20, height: 4.3, kind: 'tile' },
  { x1: 6, z1: -27, x2: 6, z2: -20, height: 4.3, kind: 'tile' },

  // Systems room (south wall is the lobby's north wall).
  { x1: -6, z1: -36, x2: 6, z2: -36, height: 4.3, kind: 'metal' },
  { x1: -6, z1: -36, x2: -6, z2: -27, height: 4.3, kind: 'metal' },
  { x1: 6, z1: -36, x2: 6, z2: -27, height: 4.3, kind: 'metal' },
]

// ── Props ────────────────────────────────────────────────────────────────────

export const PROPS: PropDef[] = [
  // Entrance hall.
  { type: 'desk', x: -4.4, z: 20.1, w: 3.2, d: 1.1, h: 0.95, color: 0x4b4438 },
  { type: 'terminal', x: -4.4, z: 19.85, w: 0.9, d: 0.6, h: 0.55 },
  { type: 'chair', x: -4.4, z: 21.4, rot: Math.PI },
  { type: 'bench', x: -3.2, z: 15.7, w: 2.4, rot: 0 },
  { type: 'bench', x: 3.2, z: 15.7, w: 2.4, rot: 0 },
  { type: 'locker', id: 'w1', x: -8.45, z: 23.5, rot: Math.PI / 2 },
  { type: 'locker', id: 'w2', x: 8.45, z: 16.5, rot: -Math.PI / 2 },
  { type: 'sign', x: 0, z: 14.2, y: 2.6, w: 3.4, h: 0.55, text: 'SALA DE SERVIÇO 1', color: 0xd9d2bd },
  { type: 'sign', x: -18, z: 25.8, y: 3.6, w: 2.8, h: 0.6, rot: Math.PI, text: 'SAÍDA · SUDOESTE', color: 0x1d5b3a },
  { type: 'breaker', x: -8.68, z: 17.5, rot: Math.PI / 2 },
  { type: 'crate', x: 5.7, z: 16.6, w: 1.1, d: 1.1, h: 1 },
  { type: 'crate', x: 7.1, z: 16.3, w: 0.9, d: 0.9, h: 0.8 },
  { type: 'crate', x: 5.1, z: 17.5, w: 0.8, d: 0.8, h: 1.4 },
  { type: 'barrel', x: 8.4, z: 24.1 },
  { type: 'toolbox', x: 8.2, z: 23.2, rot: -Math.PI / 2, item: 'wrench' },
  { type: 'note', x: 8.15, z: 22.4, y: 1.15, rot: -Math.PI / 2, text: 'NOTA' },
  { type: 'puddle', x: -3.4, z: 22.2, w: 2.6, d: 1.8 },
  { type: 'cables', x: 2.6, z: 17.4, rot: 0.4, w: 4 },
  { type: 'lamp', x: -4.6, z: 19, y: 4.5 },
  { type: 'sign', x: -8.72, z: 20, y: 2.6, w: 2.8, h: 0.52, rot: Math.PI / 2, text: 'SALA DE ESPERA · SAÍDA', color: 0x1d5b3a },
  { type: 'bench', x: -18, z: 16.4, w: 2.6, rot: Math.PI },
  { type: 'generator', id: 'genC', x: -16.5, z: 20.5, rot: Math.PI / 2 },
  { type: 'sign', x: -20.82, z: 20, y: 2.7, w: 2.2, h: 0.5, rot: Math.PI / 2, text: 'GERADOR 3 · 4·7·1', color: 0xd9d2bd },
  { type: 'keypad', x: -19.7, z: 24.2, rot: Math.PI },
  { type: 'bench', x: 12, z: 16.7, w: 2.6, rot: Math.PI },
  { type: 'sign', x: 9.18, z: 20, y: 2.6, w: 2.5, h: 0.52, rot: -Math.PI / 2, text: 'SALA DE SOM', color: 0xd9d2bd },
  { type: 'generator', id: 'genA', x: 17, z: 20.5, rot: Math.PI },
  { type: 'sign', x: 20.82, z: 20, y: 2.7, w: 2.2, h: 0.5, rot: -Math.PI / 2, text: 'GERADOR 1', color: 0xd9d2bd },

  // Corridor.
  { type: 'locker', id: 'w4', x: -1.56, z: 10.5, rot: Math.PI / 2 },
  { type: 'crate', x: 1.35, z: 5.2, w: 0.8, d: 0.8, h: 0.9 },
  { type: 'crate', x: 1.4, z: 4.2, w: 0.7, d: 0.7, h: 0.7 },
  { type: 'sign', x: 1.83, z: 10.3, y: 2.1, w: 1.5, h: 0.42, rot: -Math.PI / 2, text: 'SEGURANÇA →' },
  { type: 'sign', x: 1.83, z: -5.6, y: 2.1, w: 1.5, h: 0.42, rot: -Math.PI / 2, text: 'GERADORES →' },
  { type: 'sign', x: -1.83, z: 0.3, y: 2.1, w: 1.5, h: 0.42, rot: Math.PI / 2, text: '← VAGÕES' },
  { type: 'sign', x: -1.83, z: 8.3, y: 2.1, w: 1.5, h: 0.42, rot: Math.PI / 2, text: '← VENTILAÇÃO' },
  { type: 'pipeRun', x: 1.72, z: 1, rot: 0, h: 0.16, w: 24 },
  { type: 'pipeRun', x: 1.55, z: 1, y: 0.45, rot: 0, h: 0.1, w: 24 },
  { type: 'cables', x: -1.6, z: -9, rot: 0, w: 5 },
  { type: 'puddle', x: 0.6, z: -4.5, w: 2.2, d: 1.4 },
  { type: 'sealedDoor', x: -1.82, z: -6, rot: Math.PI / 2, w: 1.5, h: 2.2 },
  { type: 'sealedDoor', x: 1.82, z: -16, rot: -Math.PI / 2, w: 1.5, h: 2.2 },
  { type: 'sealedDoor', x: -1.82, z: -15, rot: Math.PI / 2, w: 1.5, h: 2.2 },
  { type: 'sealedDoor', x: 5.82, z: -24, rot: -Math.PI / 2, w: 1.5, h: 2.2 },

  // Security room.
  { type: 'monitorBank', x: 11.5, z: 3.55, w: 4.4, h: 1.5, rot: 0 },
  { type: 'desk', x: 11.5, z: 5.1, w: 4.2, d: 1.2, h: 0.95, color: 0x3b3a36 },
  { type: 'chair', x: 11.5, z: 6.3, rot: Math.PI },
  { type: 'locker', id: 'w3', x: 14.45, z: 4.2, rot: -Math.PI / 2 },
  { type: 'cabinet', x: 14.4, z: 10.4, w: 1.4, d: 0.7, h: 1.5 },
  { type: 'whiteboard', x: 11, z: 11.82, w: 3.6, h: 1.2, rot: Math.PI, text: 'TURNO 03:00' },
  { type: 'radioCharger', x: 8.2, z: 10.8, rot: Math.PI },
  { type: 'pickup', x: 11.8, z: 23, y: 1.02, item: 'fuse' },
  { type: 'note', x: 9.5, z: 5.35, y: 1.02, text: 'REGISTO' },
  { type: 'shelfSmall', x: 7.6, z: 11.5, rot: Math.PI },
  { type: 'lamp', x: 11.5, z: 7, y: 3.2 },

  // Wagon yard.
  { type: 'trainCar', x: -15.5, z: -6.5, w: 3.2, d: 10, h: 3.6, color: 0x2e4657 },
  { type: 'trainCar', x: -21.2, z: 4.5, w: 3.2, d: 11, h: 3.4, color: 0x5a2f2c },
  { type: 'hazard', x: -9.4, z: -6.5, w: 1, d: 13, rot: 0 },
  { type: 'crate', x: -9.2, z: 10.2, w: 1.2, d: 1.2, h: 1.1 },
  { type: 'crate', x: -9.6, z: 9.1, w: 0.9, d: 0.9, h: 0.9 },
  { type: 'barrel', x: -8.6, z: -10.2 },
  { type: 'barrel', x: -9.3, z: -11 },
  { type: 'locker', id: 'w5', x: -24.45, z: 8, rot: Math.PI / 2 },
  { type: 'locker', id: 'w6', x: -7.56, z: -12.5, rot: -Math.PI / 2 },
  { type: 'bench', x: -18, z: 7.6, w: 2.6, rot: Math.PI },
  { type: 'generator', id: 'genB', x: -23.6, z: -6, rot: Math.PI / 2 },
  { type: 'crate', x: -11.5, z: -9.5, w: 1, d: 1, h: 1 },
  { type: 'pickup', x: -10.8, z: -9.5, y: 1.06, item: 'fuse' },
  { type: 'pallet', x: -11.6, z: -11.9 },
  { type: 'reel', x: -23.2, z: 1.5 },
  { type: 'sign', x: -6.83, z: -2, y: 2.82, w: 1.8, h: 0.4, rot: Math.PI / 2, text: 'PÁTIO 3 · VAGÕES' },
  { type: 'note', x: -17.4, z: 6.9, y: 0.9, rot: Math.PI, text: 'AVISO' },

  // Ventilation room.
  { type: 'fan', x: -11, z: 5.5, w: 4.2, h: 3.4 },
  { type: 'crank', x: -7.22, z: 3, rot: -Math.PI / 2 },
  { type: 'pickup', x: -12.7, z: 17.8, y: 1.02, item: 'fuse' },
  { type: 'shelfSmall', x: -10.6, z: 1.65, rot: 0 },
  { type: 'locker', id: 'w7', x: -14.45, z: 2.5, rot: Math.PI / 2 },
  { type: 'sign', x: -7.17, z: 9.6, y: 2, w: 2.2, h: 0.5, rot: -Math.PI / 2, text: 'VENTILAÇÃO' },
  { type: 'duct', x: -11, z: 1.4, w: 3.4, h: 0.8, y: 2.6 },
  { type: 'valve', x: -13.4, z: 6.8 },
  { type: 'lamp', x: -11, z: 5.5, y: 3.15 },

  // Power room.
  { type: 'cabinet', x: 20.4, z: -10, w: 1.1, d: 0.8, h: 2 },
  { type: 'cabinet', x: 20.4, z: -12.4, w: 1.1, d: 0.8, h: 2 },
  { type: 'cabinet', x: 20.4, z: -14.8, w: 1.1, d: 0.8, h: 2 },
  { type: 'crate', x: 9.4, z: -16.4, w: 1.4, d: 1.4, h: 1.2 },
  { type: 'crate', x: 9.6, z: -15.1, w: 0.9, d: 0.9, h: 0.9 },
  { type: 'reel', x: 12.4, z: -7.4 },
  { type: 'cone', x: 15.2, z: -8.6 },
  { type: 'cone', x: 14.2, z: -9.4 },
  { type: 'sign', x: 12.5, z: -17.82, y: 3.2, w: 3.4, h: 0.7, rot: 0, text: 'ALTA TENSÃO' },
  { type: 'note', x: 8.35, z: -7.6, y: 1.4, rot: Math.PI / 2, text: 'FUSÍVEIS' },
  { type: 'lamp', x: 14, z: -12, y: 5.8 },
  { type: 'lamp', x: 18, z: -12, y: 5.8 },

  // North corridor.
  { type: 'sign', x: 0, z: -19.8, y: 2.7, w: 2.6, h: 0.45, rot: 0, text: 'SISTEMAS ↑' },
  { type: 'puddle', x: -0.4, z: -13.4, w: 2.4, d: 1.6 },
  { type: 'cables', x: 1.4, z: -17, rot: 0.2, w: 5 },

  // Systems lobby.
  { type: 'keypad', x: 1.7, z: -26.7, rot: 0 },
  { type: 'hazard', x: 0, z: -25.2, w: 4.2, d: 1.2 },
  { type: 'sign', x: 0, z: -26.82, y: 3.5, w: 3, h: 0.55, rot: 0, text: 'SALA DOS SISTEMAS' },
  { type: 'locker', id: 'w8', x: 5.45, z: -25.5, rot: -Math.PI / 2 },
  { type: 'bench', x: -3.4, z: -24.4, w: 2.2, rot: 0 },
  { type: 'barrier', x: -4.6, z: -21.4, rot: 0 },

  // Systems room.
  { type: 'console', id: 'con1', x: -4.2, z: -32.9, rot: 0 },
  { type: 'console', id: 'con2', x: 0, z: -34.1, rot: 0 },
  { type: 'console', id: 'con3', x: 4.2, z: -32.9, rot: 0 },
  { type: 'server', x: -4, z: -35.3, w: 1.6, h: 2.4 },
  { type: 'server', x: 0, z: -35.3, w: 1.6, h: 2.4 },
  { type: 'server', x: 4, z: -35.3, w: 1.6, h: 2.4 },
  { type: 'cabinet', x: 5.65, z: -30.6, w: 1, d: 0.8, h: 2.1, rot: -Math.PI / 2 },
  { type: 'lamp', x: -3, z: -31, y: 3.9 },
  { type: 'lamp', x: 3, z: -31, y: 3.9 },
  { type: 'note', x: 2.9, z: -34.0, y: 1.1, rot: 0, text: 'CÓDIGO' },
]

// ── Lights ───────────────────────────────────────────────────────────────────

export const LIGHTS: LightDef[] = [
  // Entrance.
  { id: 'l.ent1', x: -4.6, y: 4.4, z: 19, color: 0xffb066, intensity: 26, distance: 16, phase: 'main', zone: 'entrance', flicker: 'slow' },
  { id: 'l.ent2', x: 4.6, y: 4.4, z: 19, color: 0xffb066, intensity: 24, distance: 16, phase: 'main', zone: 'entrance', flicker: 'steady' },
  { id: 'l.ent3', x: 0, y: 4.4, z: 23.5, color: 0xffc890, intensity: 18, distance: 12, phase: 'main', zone: 'entrance', flicker: 'bad' },
  { id: 'l.entEm', x: 0, y: 4.1, z: 15.6, color: 0xff2f2f, intensity: 9, distance: 9, phase: 'emergency', zone: 'entrance', flicker: 'slow' },
  { id: 'l.entRe', x: 6.4, y: 3.4, z: 24.4, color: 0xffd9a0, intensity: 14, distance: 10, phase: 'restored', zone: 'entrance', flicker: 'steady' },
  { id: 'l.wait1', x: -15.5, y: 3.7, z: 18, color: 0xffb066, intensity: 19, distance: 14, phase: 'main', zone: 'entrance', flicker: 'slow' },
  { id: 'l.waitEm', x: -19, y: 3.5, z: 23, color: 0xff2f2f, intensity: 7, distance: 8, phase: 'emergency', zone: 'entrance', flicker: 'steady' },
  { id: 'l.waitRe', x: -13, y: 3.5, z: 16, color: 0xffd9a0, intensity: 14, distance: 10, phase: 'restored', zone: 'entrance', flicker: 'steady' },
  { id: 'l.sound1', x: 15.5, y: 3.7, z: 18, color: 0xffc080, intensity: 19, distance: 14, phase: 'main', zone: 'entrance', flicker: 'bad' },
  { id: 'l.soundEm', x: 19, y: 3.5, z: 23, color: 0xff2f2f, intensity: 7, distance: 8, phase: 'emergency', zone: 'entrance', flicker: 'slow' },
  { id: 'l.soundRe', x: 13, y: 3.5, z: 16, color: 0xffd9a0, intensity: 14, distance: 10, phase: 'restored', zone: 'entrance', flicker: 'steady' },

  // Corridor.
  { id: 'l.cor1', x: 0, y: 3.0, z: 10, color: 0xffb066, intensity: 13, distance: 11, phase: 'main', zone: 'corridor', flicker: 'bad' },
  { id: 'l.cor2', x: 0, y: 3.0, z: 2, color: 0xffb066, intensity: 12, distance: 11, phase: 'main', zone: 'corridor', flicker: 'steady' },
  { id: 'l.cor3', x: 0, y: 3.0, z: -6, color: 0xffb066, intensity: 12, distance: 11, phase: 'main', zone: 'corridor', flicker: 'slow' },
  { id: 'l.corEm', x: 0, y: 3.0, z: 5, color: 0xff2f2f, intensity: 7, distance: 8, phase: 'emergency', zone: 'corridor', flicker: 'dying' },

  // Security.
  { id: 'l.sec1', x: 11.5, y: 3.2, z: 7, color: 0xa8d8ff, intensity: 16, distance: 12, phase: 'main', zone: 'security', flicker: 'steady' },
  { id: 'l.secEm', x: 8, y: 3.0, z: 10, color: 0xff2f2f, intensity: 6, distance: 7, phase: 'emergency', zone: 'security', flicker: 'slow' },

  // Wagon yard.
  { id: 'l.wag1', x: -16, y: 6.6, z: 6, color: 0xffd0a0, intensity: 40, distance: 22, phase: 'main', zone: 'wagon', flicker: 'bad' },
  { id: 'l.wag2', x: -16, y: 6.6, z: -6, color: 0xffd0a0, intensity: 34, distance: 20, phase: 'main', zone: 'wagon', flicker: 'slow' },
  { id: 'l.wagEm', x: -8.4, y: 3.4, z: -2, color: 0xff2f2f, intensity: 7, distance: 8, phase: 'emergency', zone: 'wagon', flicker: 'steady' },

  // Ventilation.
  { id: 'l.ven1', x: -11, y: 3.1, z: 5.5, color: 0xbfe6ff, intensity: 15, distance: 11, phase: 'main', zone: 'vent', flicker: 'slow' },
  { id: 'l.venEm', x: -8.4, y: 3.0, z: 8.6, color: 0xff2f2f, intensity: 5, distance: 6, phase: 'emergency', zone: 'vent', flicker: 'dying' },

  // Power room.
  { id: 'l.pow1', x: 14, y: 5.6, z: -12, color: 0x9fd8ff, intensity: 30, distance: 18, phase: 'main', zone: 'power', flicker: 'bad' },
  { id: 'l.pow2', x: 18, y: 5.6, z: -12, color: 0x9fd8ff, intensity: 26, distance: 16, phase: 'main', zone: 'power', flicker: 'steady' },
  { id: 'l.powEm', x: 8.4, y: 3.2, z: -8, color: 0xff2f2f, intensity: 8, distance: 8, phase: 'emergency', zone: 'power', flicker: 'slow' },

  // North corridor + systems.
  { id: 'l.nor1', x: 0, y: 3.0, z: -16, color: 0xffb066, intensity: 11, distance: 10, phase: 'main', zone: 'north', flicker: 'bad' },
  { id: 'l.norEm', x: 0, y: 3.0, z: -19, color: 0xff2f2f, intensity: 6, distance: 7, phase: 'emergency', zone: 'north', flicker: 'steady' },
  { id: 'l.sys1', x: -3, y: 3.8, z: -31, color: 0xbfe6ff, intensity: 18, distance: 12, phase: 'restored', zone: 'systems', flicker: 'steady' },
  { id: 'l.sys2', x: 3, y: 3.8, z: -31, color: 0xbfe6ff, intensity: 18, distance: 12, phase: 'restored', zone: 'systems', flicker: 'slow' },
  { id: 'l.sysEm', x: 0, y: 3.6, z: -22, color: 0xff2f2f, intensity: 6, distance: 8, phase: 'emergency', zone: 'systems', flicker: 'slow' },
  { id: 'l.elev', x: 0, y: 2.5, z: 28.2, color: 0xffe2b0, intensity: 8, distance: 6, phase: 'main', zone: 'elevator', flicker: 'steady' },
]

// ── Interactables ────────────────────────────────────────────────────────────

export const INTERACTABLES: InteractableDef[] = [
  { id: 'elevator.exit', kind: 'door', x: 0, z: 26.4, radius: 2.6 },
  { id: 'post.terminal', kind: 'terminal', x: -4.4, z: 21.15, radius: 2.8 },
  { id: 'breaker', kind: 'breaker', x: -8.3, z: 17.5, radius: 2.2 },
  { id: 'vent.crank', kind: 'crank', x: -7.9, z: 3, radius: 2.4 },
  { id: 'genA', kind: 'generator', x: 15.5, z: 20.5, radius: 2.8, data: 'genA' },
  { id: 'genB', kind: 'generator', x: -21.5, z: -6, radius: 2.8, data: 'genB' },
  { id: 'genC', kind: 'generator', x: -14.9, z: 20.5, radius: 2.8, data: 'genC' },
  { id: 'systems.door', kind: 'systemsDoor', x: 0, z: -26.4, radius: 3.2 },
  { id: 'con1', kind: 'console', x: -4.2, z: -32.2, radius: 2.4, data: 'con1' },
  { id: 'con2', kind: 'console', x: 0, z: -33.4, radius: 2.4, data: 'con2' },
  { id: 'con3', kind: 'console', x: 4.2, z: -32.2, radius: 2.4, data: 'con3' },
  { id: 'exit.panel', kind: 'exitPanel', x: -18, z: 23.3, radius: 2.6 },
  { id: 'npc.lucas', kind: 'npc', x: 10.2, z: 6.9, radius: 2.6, data: 'lucas' },
  { id: 'npc.passageira', kind: 'npc', x: -18, z: 6.3, radius: 2.6, data: 'passageira' },
  { id: 'note.security', kind: 'note', x: 9.5, z: 5.35, y: 1.02, radius: 1.9, data: 'note.security' },
  { id: 'note.power', kind: 'note', x: 8.35, z: -7.6, y: 1.4, radius: 1.9, data: 'note.power' },
  { id: 'note.wagon', kind: 'note', x: -17.4, z: 6.9, y: 0.9, radius: 1.9, data: 'note.wagon' },
  { id: 'note.systems', kind: 'note', x: 2.9, z: -34.0, y: 1.1, radius: 1.9, data: 'note.systems' },
  { id: 'pickup.wrench', kind: 'pickup', x: 8.2, z: 23.2, y: 1.15, radius: 1.9, data: 'wrench' },
  { id: 'pickup.fuseA', kind: 'pickup', x: 11.8, z: 23, y: 1.02, radius: 1.8, data: 'fuseA' },
  { id: 'pickup.fuseB', kind: 'pickup', x: -10.8, z: -9.5, y: 1.06, radius: 1.8, data: 'fuseB' },
  { id: 'pickup.fuseC', kind: 'pickup', x: -12.7, z: 17.8, y: 1.02, radius: 1.8, data: 'fuseC' },
  { id: 'pickup.key', kind: 'pickup', x: 10.2, z: -7.6, y: 1.35, radius: 1.9, data: 'key' },
  { id: 'sealed.u1', kind: 'sealed', x: -1.6, z: -6, radius: 2 },
  { id: 'sealed.u4', kind: 'sealed', x: -1.6, z: -15, radius: 2 },
  { id: 'sealed.u5', kind: 'sealed', x: 5.6, z: -24, radius: 2 },
  { id: 'sealed.npc3', kind: 'sealed', x: 1.6, z: -16, radius: 2 },
]

/** Wardrobes are both hiding spots and verification points; `id` matches the locker prop. */
export const WARDROBES: Array<{ id: string; x: number; z: number; rot: number; room: string }> = [
  { id: 'w1', x: -8.45, z: 23.5, rot: Math.PI / 2, room: 'Entrada' },
  { id: 'w2', x: 8.45, z: 16.5, rot: -Math.PI / 2, room: 'Entrada' },
  { id: 'w3', x: 14.45, z: 4.2, rot: -Math.PI / 2, room: 'Segurança' },
  { id: 'w4', x: -1.56, z: 10.5, rot: Math.PI / 2, room: 'Corredor' },
  { id: 'w5', x: -24.45, z: 8, rot: Math.PI / 2, room: 'Pátio' },
  { id: 'w6', x: -7.56, z: -12.5, rot: -Math.PI / 2, room: 'Pátio' },
  { id: 'w7', x: -14.45, z: 2.5, rot: Math.PI / 2, room: 'Ventilação' },
  { id: 'w8', x: 5.45, z: -25.5, rot: -Math.PI / 2, room: 'Sistemas' },
]

/** Areas the Eco learns. Three passes at the same clock window make her set an ambush. */
export const ROUTE_ZONES: RouteZone[] = [
  { id: 'entrance', name: 'Entrada', x0: -9, z0: 14, x1: 9, z1: 26 },
  { id: 'waiting', name: 'Sala de Espera', x0: -21, z0: 14, x1: -9, z1: 26 },
  { id: 'sound', name: 'Sala de Som', x0: 9, z0: 14, x1: 21, z1: 26 },
  { id: 'corridor-s', name: 'Corredor Sul', x0: -2, z0: 4, x1: 2, z1: 14 },
  { id: 'corridor-m', name: 'Corredor Central', x0: -2, z0: -6, x1: 2, z1: 4 },
  { id: 'corridor-n', name: 'Corredor Norte', x0: -2, z0: -20, x1: 2, z1: -6 },
  { id: 'security', name: 'Segurança', x0: 7, z0: 3, x1: 15, z1: 12 },
  // Listed before the wagon hall: the ventilation block is nested inside it and zoneAt() returns the first match.
  { id: 'vent', name: 'Ventilação', x0: -15, z0: 1, x1: -7, z1: 12 },
  { id: 'wagon', name: 'Pátio', x0: -25, z0: -14, x1: -7, z1: 12 },
  { id: 'power', name: 'Energia', x0: 7, z0: -18, x1: 21, z1: -6 },
  { id: 'systems', name: 'Sistemas', x0: -6, z0: -36, x1: 6, z1: -20 },
]

export const SPAWN = { x: 0, z: 28.4, yaw: 0 }
export const RESPAWN = { x: 0, z: 24.5, yaw: 0 }
export const EXIT_GATE = { x: -18, z: 26 }
export const BLAST_DOOR = { x: 0, z: 13.6, width: 4 }

export const DOORS = [
  { id: 'door.elevator', x: 0, z: 26, width: 2.4, height: 2.4, axis: 'x' as const, kind: 'elevator' as const },
  { id: 'door.gate', x: -18, z: 26, width: 3, height: 3.2, axis: 'x' as const, kind: 'gate' as const },
  { id: 'door.security', x: 7, z: 8, width: 2.4, height: 2.5, axis: 'z' as const, kind: 'auto' as const },
  { id: 'door.power', x: 7, z: -8, width: 2.6, height: 2.6, axis: 'z' as const, kind: 'auto' as const },
  { id: 'door.vent', x: -7, z: 6, width: 2.4, height: 2.5, axis: 'z' as const, kind: 'auto' as const },
  { id: 'door.systems', x: 0, z: -27, width: 2.6, height: 2.6, axis: 'x' as const, kind: 'locked' as const },
  { id: 'door.blast', x: 0, z: 13.6, width: 4, height: 3.3, axis: 'x' as const, kind: 'blast' as const },
]

/** Notes the player can read; short, atmospheric, and each one teaches a system. */
export const NOTES: Record<string, { title: string; body: string[] }> = {
  'note.security': {
    title: 'REGISTO DE TURNO — 02:47',
    body: [
      'Lucas, se leres isto antes de mim: a câmara 4 voltou a falhar.',
      'Não é humidade. A imagem não fica preta — fica ocupada.',
      'Já pedi a substituição do cabo três vezes. Ninguém responde do outro lado.',
      'Há fusíveis espalhados pelas alas. Leva um a cada gerador.',
    ],
  },
  'note.power': {
    title: 'PROCEDIMENTO — GERADORES',
    body: [
      'Os três geradores alimentam a estação. Nenhum arranca sem fusível.',
      'A Sala dos Sistemas é opcional; a saída fica na Sala de Espera, a sudoeste.',
      'Não olhes para os arcos elétricos. Não é superstição: desorienta.',
      'Se ouvires passos na ventilação, não é o teu turno. É o dela.',
    ],
  },
  'note.wagon': {
    title: 'AVISO COLADO NA PAREDE',
    body: [
      'A passageira do vagão 3 não tem bilhete nem nome no manifesto.',
      'Já a mandaram sair quatro vezes. Continua sentada no mesmo lugar.',
      'Fala com ela. Ela ouve coisas antes de acontecerem — e tem radinhos a mais.',
    ],
  },
  'note.systems': {
    title: 'CÓDIGO DE DISTRIBUIÇÃO',
    body: [
      'Consola de segurança: 2 · 9 · 4.',
      'Consola de portas: manter a pressão na zona verde até estabilizar.',
      'Consola de iluminação e ventilação: inverter os circuitos até todos ficarem ativos.',
      'Depois de distribuíres a energia, sai depressa. Ela sente a corrente.',
    ],
  },
}
