import { describe, expect, it } from 'vitest'
import { FIXED_DT } from '../constants'
import { MazeGrid } from '../maze/MazeGrid'
import { Direction } from '../types'
import { advanceEntity, pickDirection, type MovableEntity } from './MovementController'

function makeEntity(col: number, row: number, speed = 6): MovableEntity {
  return { col, row, direction: null, nextDirection: null, speed }
}

function tick(entity: MovableEntity, maze: MazeGrid, kind: 'pacman' | 'ghost' = 'pacman'): void {
  pickDirection(entity, maze, kind)
  advanceEntity(entity, maze, FIXED_DT)
}

describe('MovementController', () => {
  it('moves an entity in its held direction', () => {
    const maze = new MazeGrid()
    const entity = makeEntity(maze.pacmanSpawn.col, maze.pacmanSpawn.row)
    entity.nextDirection = Direction.Left
    for (let i = 0; i < 10; i++) tick(entity, maze)
    expect(entity.direction).toBe(Direction.Left)
    expect(entity.col).toBeLessThan(maze.pacmanSpawn.col)
  })

  it('stops exactly at a tile center when blocked by a wall', () => {
    const maze = new MazeGrid()
    const entity = makeEntity(maze.pacmanSpawn.col, maze.pacmanSpawn.row)
    entity.nextDirection = Direction.Left
    for (let i = 0; i < 300; i++) tick(entity, maze)
    expect(entity.direction).toBeNull()
    expect(entity.col).toBe(1)
    expect(entity.row).toBe(23)
  })

  it('buffers a queued turn and applies it once the intersection allows it', () => {
    const maze = new MazeGrid()
    const entity = makeEntity(1, 23)
    entity.direction = Direction.Left
    entity.nextDirection = Direction.Up
    // one tick: at tile center, "up" is not walkable from (1,23) is checked, but
    // (1,23) -> up is (1,22) which IS walkable, so it should turn immediately.
    tick(entity, maze)
    expect(entity.direction).toBe(Direction.Up)
  })

  it('does not turn into a wall and keeps moving straight instead', () => {
    const maze = new MazeGrid()
    // (5, 1) -> up is (5, 0), the top border wall; left/right stay open.
    const entity = makeEntity(5, 1)
    entity.direction = Direction.Left
    entity.nextDirection = Direction.Up
    tick(entity, maze)
    expect(entity.direction).toBe(Direction.Left)
  })

  it('wraps around through the tunnel row', () => {
    const maze = new MazeGrid()
    const tunnelRow = maze.tunnelRows[0]
    expect(tunnelRow).toBeDefined()
    const entity = makeEntity(1, tunnelRow!)
    entity.direction = Direction.Left
    entity.nextDirection = Direction.Left
    for (let i = 0; i < 30; i++) tick(entity, maze)
    expect(entity.col).toBeGreaterThan(maze.cols - 5)
    expect(entity.direction).toBe(Direction.Left)
  })

  it('a ghost, unlike Pac-Man, may walk through the ghost house door and interior', () => {
    const maze = new MazeGrid()
    const door = maze.ghostHouseDoor[0]
    expect(door).toBeDefined()
    expect(maze.isWalkable(door!.col, door!.row, 'ghost')).toBe(true)
    expect(maze.isWalkable(door!.col, door!.row, 'pacman')).toBe(false)
  })
})
