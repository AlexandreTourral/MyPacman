import { describe, expect, it } from 'vitest'
import { Ghost } from '../entities/Ghost'
import { PacMan } from '../entities/PacMan'
import { MazeGrid } from '../maze/MazeGrid'
import { Direction } from '../types'
import { getBlinkyTarget, getClydeTarget, getInkyTarget, getPinkyTarget } from './targeting'

function makePacman(col: number, row: number, direction: Direction): PacMan {
  const pacman = new PacMan({ col, row })
  pacman.direction = direction
  return pacman
}

describe('ghost targeting', () => {
  it('Blinky targets Pac-Man directly', () => {
    const maze = new MazeGrid()
    const pacman = makePacman(10, 10, Direction.Right)
    expect(getBlinkyTarget(pacman, maze)).toEqual({ col: 10, row: 10 })
  })

  it('Pinky targets 4 tiles ahead of Pac-Man', () => {
    const maze = new MazeGrid()
    const pacman = makePacman(10, 10, Direction.Right)
    expect(getPinkyTarget(pacman, maze)).toEqual({ col: 14, row: 10 })
  })

  it("Pinky replicates the original's up-facing overflow (ahead-and-left instead of straight up)", () => {
    const maze = new MazeGrid()
    const pacman = makePacman(10, 10, Direction.Up)
    expect(getPinkyTarget(pacman, maze)).toEqual({ col: 6, row: 6 })
  })

  it('Inky doubles the vector from Blinky through the point 2 tiles ahead of Pac-Man', () => {
    const maze = new MazeGrid()
    const pacman = makePacman(10, 10, Direction.Right)
    const blinky = new Ghost('blinky', { col: 8, row: 10 }, { col: 0, row: 0 }, 'chase')
    // ahead = (12, 10); vector from blinky (8,10) to ahead is (4,0); doubled -> target (16, 10)
    expect(getInkyTarget(pacman, blinky, maze)).toEqual({ col: 16, row: 10 })
  })

  it('Clyde chases directly when far from Pac-Man', () => {
    const maze = new MazeGrid()
    const pacman = makePacman(20, 10, Direction.Right)
    const clyde = new Ghost('clyde', { col: 1, row: 1 }, { col: 1, row: 29 }, 'chase')
    expect(getClydeTarget(pacman, clyde, maze)).toEqual({ col: 20, row: 10 })
  })

  it('Clyde retreats to its scatter corner when close to Pac-Man', () => {
    const maze = new MazeGrid()
    const pacman = makePacman(10, 10, Direction.Right)
    const clyde = new Ghost('clyde', { col: 11, row: 10 }, { col: 1, row: 29 }, 'chase')
    expect(getClydeTarget(pacman, clyde, maze)).toEqual({ col: 1, row: 29 })
  })
})
