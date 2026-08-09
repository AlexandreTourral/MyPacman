import { FIXED_DT } from '../constants'
import type { MazeGrid } from '../maze/MazeGrid'
import { DIRECTION_VECTOR, type Direction, type EntityKind, type TileCoord } from '../types'

export interface PositionedEntity {
  col: number
  row: number
  direction: Direction | null
  speed: number
}

/** A `PositionedEntity` that also queues an upcoming turn (Pac-Man, driven by buffered player input). */
export interface MovableEntity extends PositionedEntity {
  nextDirection: Direction | null
}

/** Fraction of one tick's travel distance used as the "close enough to snap to a tile center" window. */
const CENTER_EPSILON_FACTOR = 0.75

export function wrapIndex(value: number, size: number): number {
  return ((value % size) + size) % size
}

/**
 * Nearest tile for `entity`, plus its distance to that tile's exact center.
 * `col` is wrapped into [0, maze.cols) so it's always a valid lookup index, even
 * for a fractional position just past the tunnel wrap boundary (e.g. 27.95, which
 * rounds to the out-of-range 28). `distance` is computed against the raw rounding
 * so it stays correct at that same boundary.
 */
export function nearestTile(entity: PositionedEntity, maze: MazeGrid): { col: number; row: number; distance: number } {
  const rawCol = Math.round(entity.col)
  const row = Math.round(entity.row)
  const distance = Math.hypot(entity.col - rawCol, entity.row - row)
  return { col: wrapIndex(rawCol, maze.cols), row, distance }
}

export function tileCenterEpsilon(entity: PositionedEntity): number {
  return entity.speed * FIXED_DT * CENTER_EPSILON_FACTOR
}

export function canEnter(
  maze: MazeGrid,
  from: TileCoord,
  direction: Direction,
  kind: EntityKind,
): boolean {
  const { dx, dz } = DIRECTION_VECTOR[direction]
  let col = from.col + dx
  const row = from.row + dz
  if (maze.isTunnelRow(from.row)) col = wrapIndex(col, maze.cols)
  return maze.isWalkable(col, row, kind)
}

/**
 * Runs once per tick, before `advanceEntity`. Only takes effect when the entity is
 * at (or very near) a tile center — direction changes are otherwise quantized to
 * tile centers, matching the original arcade's grid-locked turning. A queued
 * `nextDirection` is consumed as soon as it becomes valid, which is what gives
 * buffered turns their "fires as soon as the intersection allows it" feel.
 */
export function pickDirection(entity: MovableEntity, maze: MazeGrid, kind: EntityKind): void {
  const tile = nearestTile(entity, maze)
  if (tile.distance > tileCenterEpsilon(entity)) return

  entity.col = tile.col
  entity.row = tile.row

  if (entity.nextDirection && canEnter(maze, tile, entity.nextDirection, kind)) {
    entity.direction = entity.nextDirection
    return
  }
  if (entity.direction && !canEnter(maze, tile, entity.direction, kind)) {
    entity.direction = null
  }
}

/**
 * Moves `entity` forward along its current direction. Safe to do without a
 * per-tick wall check: direction is only ever set (by `pickDirection` or a
 * ghost's own decision logic) after confirming the destination tile is walkable,
 * so the entity can travel all the way to the next tile center unobstructed.
 */
export function advanceEntity(entity: PositionedEntity, maze: MazeGrid, dt: number): void {
  if (!entity.direction) return
  const { dx, dz } = DIRECTION_VECTOR[entity.direction]
  entity.col += dx * entity.speed * dt
  entity.row += dz * entity.speed * dt

  const row = Math.round(entity.row)
  if (maze.isTunnelRow(row)) {
    entity.col = wrapIndex(entity.col, maze.cols)
  }
}
