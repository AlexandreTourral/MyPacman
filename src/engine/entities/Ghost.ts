import { availableDirections, chooseDirection } from '../ghosts/directionChoice'
import type { MazeGrid } from '../maze/MazeGrid'
import { DIRECTION_VECTOR, Direction, OPPOSITE_DIRECTION, TileType, type TileCoord } from '../types'
import { advanceEntity, nearestTile, tileCenterEpsilon } from './MovementController'

export type GhostName = 'blinky' | 'pinky' | 'inky' | 'clyde'

/**
 * `house`: idle, waiting inside, not yet released.
 * `leaving`: released, pathing out through the door toward GHOST_HOUSE_EXIT.
 * `scatter` / `chase`: normal play, driven by the shared mode schedule.
 * `frightened`: power-pellet triggered, moves randomly, vulnerable to Pac-Man.
 * `eaten`: caught while frightened, pathing back to the house to re-enter.
 */
export type GhostMode = 'house' | 'leaving' | 'scatter' | 'chase' | 'frightened' | 'eaten'

const NORMAL_SPEED = 5.5
const FRIGHTENED_SPEED = 3.5
const EATEN_SPEED = 8

/** Modes allowed to cross the ghost house door — every other mode must route around it like a wall. */
const HOUSE_ACCESS_MODES: readonly GhostMode[] = ['leaving', 'eaten', 'house']

export class Ghost {
  col: number
  row: number
  direction: Direction | null = Direction.Left
  mode: GhostMode
  readonly name: GhostName
  readonly spawn: TileCoord
  readonly scatterCorner: TileCoord

  constructor(name: GhostName, spawn: TileCoord, scatterCorner: TileCoord, initialMode: GhostMode) {
    this.name = name
    this.spawn = spawn
    this.scatterCorner = scatterCorner
    this.col = spawn.col
    this.row = spawn.row
    this.mode = initialMode
  }

  get speed(): number {
    if (this.mode === 'frightened') return FRIGHTENED_SPEED
    if (this.mode === 'eaten') return EATEN_SPEED
    return NORMAL_SPEED
  }

  reset(mode: GhostMode): void {
    this.col = this.spawn.col
    this.row = this.spawn.row
    this.direction = Direction.Left
    this.mode = mode
  }

  reverse(): void {
    if (this.direction) this.direction = OPPOSITE_DIRECTION[this.direction]
  }

  /** Advances one tick. `target` is resolved by the caller (GameEngine) since it depends on mode and other entities' positions. */
  update(maze: MazeGrid, target: TileCoord, dt: number): void {
    if (this.mode === 'house') return

    const tile = nearestTile(this, maze)
    if (tile.distance <= tileCenterEpsilon(this)) {
      this.col = tile.col
      this.row = tile.row

      let candidates = availableDirections(maze, tile, this.direction, 'ghost')
      if (!HOUSE_ACCESS_MODES.includes(this.mode)) {
        candidates = candidates.filter((dir) => !leadsIntoHouse(maze, tile, dir))
      }
      if (candidates.length > 0) {
        this.direction =
          this.mode === 'frightened'
            ? candidates[Math.floor(Math.random() * candidates.length)]!
            : chooseDirection(maze, tile, candidates, target)
      }
    }
    advanceEntity(this, maze, dt)
  }
}

function leadsIntoHouse(maze: MazeGrid, tile: TileCoord, direction: Direction): boolean {
  const { dx, dz } = DIRECTION_VECTOR[direction]
  const nextTile = maze.tileAt(tile.col + dx, tile.row + dz)
  return nextTile === TileType.GhostHouseDoor || nextTile === TileType.GhostHouseInterior
}
