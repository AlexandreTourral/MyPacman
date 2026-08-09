import { describe, expect, it } from 'vitest'
import { MazeGrid } from '../maze/MazeGrid'
import { Direction } from '../types'
import { availableDirections, chooseDirection } from './directionChoice'

describe('directionChoice', () => {
  it('excludes the reversal direction when other options exist', () => {
    const maze = new MazeGrid()
    // Row 1 is a long open corridor: from (5,1) coming from the left (direction
    // Right), Left (the reversal) must not appear even though it's walkable.
    const options = availableDirections(maze, { col: 5, row: 1 }, Direction.Right, 'ghost')
    expect(options).not.toContain(Direction.Left)
    expect(options).toContain(Direction.Right)
  })

  it('allows reversal as a last resort in a dead end', () => {
    const maze = new MazeGrid()
    // (9, 8) is a one-tile pocket reachable only from (10, 8): walls above,
    // below, and to the left. Having arrived moving Left, Right (the reversal)
    // is the only way back out.
    const options = availableDirections(maze, { col: 9, row: 8 }, Direction.Left, 'ghost')
    expect(options).toEqual([Direction.Right])
  })

  it('chooses the candidate direction closest to the target tile', () => {
    const maze = new MazeGrid()
    const tile = { col: 5, row: 1 }
    const candidates = [Direction.Left, Direction.Right]
    // Target far to the right: Right should win.
    expect(chooseDirection(maze, tile, candidates, { col: 20, row: 1 })).toBe(Direction.Right)
    // Target far to the left: Left should win.
    expect(chooseDirection(maze, tile, candidates, { col: 0, row: 1 })).toBe(Direction.Left)
  })

  it('breaks ties by keeping the first equally-good candidate in the given order', () => {
    const maze = new MazeGrid()
    const tile = { col: 5, row: 1 }
    // Target equidistant from both candidates -> whichever is listed first wins.
    // availableDirections always lists candidates in the up/left/down/right
    // priority order, which is what gives this its "fixed tie-break" meaning.
    expect(chooseDirection(maze, tile, [Direction.Left, Direction.Right], { col: 5, row: 1 })).toBe(Direction.Left)
    expect(chooseDirection(maze, tile, [Direction.Right, Direction.Left], { col: 5, row: 1 })).toBe(Direction.Right)
  })
})
