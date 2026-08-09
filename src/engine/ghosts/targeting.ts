import type { Ghost } from '../entities/Ghost'
import { nearestTile } from '../entities/MovementController'
import type { PacMan } from '../entities/PacMan'
import type { MazeGrid } from '../maze/MazeGrid'
import { DIRECTION_VECTOR, Direction, type TileCoord } from '../types'

/**
 * Pac-Man's facing direction projected 2 tiles ahead, replicating the original
 * arcade's well-known overflow: when Pac-Man faces up, the game's original
 * (buggy) vertical-offset code also applies the same magnitude to the left,
 * so the "ahead" tile drifts up-and-left instead of straight up.
 */
function tileAheadOfPacman(pacman: PacMan, maze: MazeGrid, distance: number): TileCoord {
  const tile = nearestTile(pacman, maze)
  const direction = pacman.direction ?? Direction.Left
  const { dx, dz } = DIRECTION_VECTOR[direction]
  const col = tile.col + dx * distance - (direction === Direction.Up ? distance : 0)
  const row = tile.row + dz * distance
  return { col, row }
}

/** Blinky: targets Pac-Man's current tile directly. */
export function getBlinkyTarget(pacman: PacMan, maze: MazeGrid): TileCoord {
  const tile = nearestTile(pacman, maze)
  return { col: tile.col, row: tile.row }
}

/** Pinky: targets 4 tiles ahead of Pac-Man. */
export function getPinkyTarget(pacman: PacMan, maze: MazeGrid): TileCoord {
  return tileAheadOfPacman(pacman, maze, 4)
}

/** Inky: targets the point reached by doubling the vector from Blinky to 2 tiles ahead of Pac-Man. */
export function getInkyTarget(pacman: PacMan, blinky: Ghost, maze: MazeGrid): TileCoord {
  const ahead = tileAheadOfPacman(pacman, maze, 2)
  const blinkyTile = nearestTile(blinky, maze)
  return {
    col: blinkyTile.col + 2 * (ahead.col - blinkyTile.col),
    row: blinkyTile.row + 2 * (ahead.row - blinkyTile.row),
  }
}

const CLYDE_FLEE_DISTANCE = 8

/** Clyde: chases directly like Blinky when far from Pac-Man, but flees to its scatter corner once close. */
export function getClydeTarget(pacman: PacMan, clyde: Ghost, maze: MazeGrid): TileCoord {
  const pacmanTile = nearestTile(pacman, maze)
  const clydeTile = nearestTile(clyde, maze)
  const distance = Math.hypot(pacmanTile.col - clydeTile.col, pacmanTile.row - clydeTile.row)
  return distance > CLYDE_FLEE_DISTANCE ? { col: pacmanTile.col, row: pacmanTile.row } : clyde.scatterCorner
}
