import { TILE_SIZE } from '../engine/constants'
import { MAZE_COLS, MAZE_ROWS } from '../engine/maze/mazeLayout'

/** Maps fractional grid coordinates (col, row) to Three.js world (x, z), centering the maze on the origin. */
export function gridToWorld(col: number, row: number): [x: number, z: number] {
  const x = (col - (MAZE_COLS - 1) / 2) * TILE_SIZE
  const z = (row - (MAZE_ROWS - 1) / 2) * TILE_SIZE
  return [x, z]
}

export const MAZE_WORLD_WIDTH = MAZE_COLS * TILE_SIZE
export const MAZE_WORLD_DEPTH = MAZE_ROWS * TILE_SIZE
