import { canEnter, wrapIndex } from '../entities/MovementController'
import type { MazeGrid } from '../maze/MazeGrid'
import { DIRECTION_VECTOR, OPPOSITE_DIRECTION, Direction, type EntityKind, type TileCoord } from '../types'

/** Tie-break order used by the original arcade when multiple directions are equally close to the target. */
const PRIORITY: readonly Direction[] = [Direction.Up, Direction.Left, Direction.Down, Direction.Right]

/**
 * Directions a ghost may take from `tile`, in fixed tie-break order. Reversing
 * (180°) is excluded unless it's the only way out of a dead end — ghosts never
 * turn back on themselves mid-corridor, matching the original.
 */
export function availableDirections(
  maze: MazeGrid,
  tile: TileCoord,
  currentDirection: Direction | null,
  kind: EntityKind,
): Direction[] {
  const reverse = currentDirection ? OPPOSITE_DIRECTION[currentDirection] : null
  const options = PRIORITY.filter((dir) => dir !== reverse && canEnter(maze, tile, dir, kind))
  if (options.length > 0) return options
  return reverse && canEnter(maze, tile, reverse, kind) ? [reverse] : []
}

/** Picks the candidate direction whose destination tile is closest (straight-line) to `target`. */
export function chooseDirection(
  maze: MazeGrid,
  tile: TileCoord,
  candidates: readonly Direction[],
  target: TileCoord,
): Direction {
  let best = candidates[0]!
  let bestDistance = Infinity
  for (const dir of candidates) {
    const { dx, dz } = DIRECTION_VECTOR[dir]
    let col = tile.col + dx
    const row = tile.row + dz
    if (maze.isTunnelRow(tile.row)) col = wrapIndex(col, maze.cols)
    const distance = (col - target.col) ** 2 + (row - target.row) ** 2
    if (distance < bestDistance) {
      bestDistance = distance
      best = dir
    }
  }
  return best
}
