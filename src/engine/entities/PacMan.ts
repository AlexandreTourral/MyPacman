import type { MazeGrid } from '../maze/MazeGrid'
import { Direction, type TileCoord } from '../types'
import { advanceEntity, pickDirection } from './MovementController'

const PACMAN_SPEED = 6 // tiles per second

export class PacMan {
  col: number
  row: number
  direction: Direction | null = null
  nextDirection: Direction | null = null
  readonly speed = PACMAN_SPEED
  mouthPhase = 0

  constructor(spawn: TileCoord) {
    this.col = spawn.col
    this.row = spawn.row
  }

  update(maze: MazeGrid, dt: number): void {
    pickDirection(this, maze, 'pacman')
    advanceEntity(this, maze, dt)
    if (this.direction) this.mouthPhase += dt
  }
}
