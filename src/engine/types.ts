export const TileType = {
  Wall: 'wall',
  Path: 'path',
  GhostHouseDoor: 'ghostHouseDoor',
  GhostHouseInterior: 'ghostHouseInterior',
} as const
export type TileType = (typeof TileType)[keyof typeof TileType]

export const PelletType = {
  None: 'none',
  Pellet: 'pellet',
  Power: 'power',
} as const
export type PelletType = (typeof PelletType)[keyof typeof PelletType]

export const Direction = {
  Up: 'up',
  Down: 'down',
  Left: 'left',
  Right: 'right',
} as const
export type Direction = (typeof Direction)[keyof typeof Direction]

export const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  [Direction.Up]: Direction.Down,
  [Direction.Down]: Direction.Up,
  [Direction.Left]: Direction.Right,
  [Direction.Right]: Direction.Left,
}

export const DIRECTION_VECTOR: Record<Direction, { dx: number; dz: number }> = {
  [Direction.Up]: { dx: 0, dz: -1 },
  [Direction.Down]: { dx: 0, dz: 1 },
  [Direction.Left]: { dx: -1, dz: 0 },
  [Direction.Right]: { dx: 1, dz: 0 },
}

export interface TileCoord {
  col: number
  row: number
}

export type EntityKind = 'pacman' | 'ghost'

/** Symbolic sound events the engine emits; translated to actual audio by the render layer. */
export type SoundEvent = 'pellet' | 'powerPellet' | 'ghostEaten' | 'death' | 'levelComplete'
