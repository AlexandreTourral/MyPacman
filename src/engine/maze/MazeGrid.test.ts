import { describe, expect, it } from 'vitest'
import { TileType } from '../types'
import { floodFillReachable } from './collision'
import { MazeGrid } from './MazeGrid'

describe('MazeGrid', () => {
  it('has consistent row lengths matching cols', () => {
    const maze = new MazeGrid()
    for (let row = 0; row < maze.rows; row++) {
      for (let col = 0; col < maze.cols; col++) {
        expect(maze.tileAt(col, row)).toBeDefined()
      }
      expect(maze.tileAt(maze.cols, row)).toBeUndefined()
    }
  })

  it('is left-right mirror symmetric', () => {
    const maze = new MazeGrid()
    for (let row = 0; row < maze.rows; row++) {
      for (let col = 0; col < maze.cols; col++) {
        const mirrorCol = maze.cols - 1 - col
        expect(maze.tileAt(col, row)).toBe(maze.tileAt(mirrorCol, row))
      }
    }
  })

  it('every path tile is reachable by Pac-Man from its spawn', () => {
    const maze = new MazeGrid()
    const reachable = floodFillReachable(maze, maze.pacmanSpawn, 'pacman')

    const unreachable: string[] = []
    maze.forEachTile((coord, tile) => {
      if (tile !== TileType.Path) return
      const key = `${coord.col},${coord.row}`
      if (!reachable.has(key)) unreachable.push(key)
    })

    expect(unreachable).toEqual([])
  })

  it('every ghost-walkable tile is reachable by a ghost from the house interior', () => {
    const maze = new MazeGrid()
    const start = maze.ghostHouseInterior[0]
    expect(start).toBeDefined()
    const reachable = floodFillReachable(maze, start!, 'ghost')

    const unreachable: string[] = []
    maze.forEachTile((coord, tile) => {
      if (tile === TileType.Wall) return
      const key = `${coord.col},${coord.row}`
      if (!reachable.has(key)) unreachable.push(key)
    })

    expect(unreachable).toEqual([])
  })

  it('has a tunnel row open on both edges', () => {
    const maze = new MazeGrid()
    expect(maze.tunnelRows.length).toBeGreaterThan(0)
    for (const row of maze.tunnelRows) {
      expect(maze.isWalkable(0, row, 'pacman')).toBe(true)
      expect(maze.isWalkable(maze.cols - 1, row, 'pacman')).toBe(true)
    }
  })

  it('has a ghost house door and interior', () => {
    const maze = new MazeGrid()
    expect(maze.ghostHouseDoor.length).toBeGreaterThan(0)
    expect(maze.ghostHouseInterior.length).toBeGreaterThan(0)
  })

  it('places power pellets at exactly two symmetric spots', () => {
    const maze = new MazeGrid()
    let count = 0
    maze.forEachTile((coord) => {
      if (maze.pelletAt(coord.col, coord.row) === 'power') count++
    })
    expect(count).toBe(2)
  })

  it('reports a positive total pellet count', () => {
    const maze = new MazeGrid()
    expect(maze.remainingPelletCount()).toBeGreaterThan(50)
  })
})
