// Left half of the maze (columns 0-13, 14 chars per row). The full 28-wide
// row is built by mirroring: fullRow = leftHalf + reverse(leftHalf). This
// guarantees the maze is perfectly left-right symmetric by construction.
//
// Legend:
//   # wall
//   . path with a pellet
//     (space) path, empty (no pellet)
//   o path with a power pellet
//   - ghost house door
//   = ghost house interior
//
// Pac-Man's spawn tile isn't marked inline: any marker character placed in
// LEFT_HALF gets mirrored too (mirrorRow duplicates every character), which
// would produce two spawn tiles. It's declared separately below instead.
const LEFT_HALF: readonly string[] = [
  '##############',
  '#............#',
  '#.####.####..#',
  '#.####.####..#',
  '#.####.####..#',
  '#............#',
  '#.......######',
  '#.......######',
  '#......##.....',
  '######.####..#',
  '######.####..#',
  '######........',
  '######.######-',
  '######.#####==',
  '          ##==',
  '######.#####==',
  '######.#######',
  '######.......#',
  '######.####..#',
  '######.####..#',
  '#............#',
  '#.####.####..#',
  '#.####.####..#',
  '#o...........#',
  '#.......######',
  '#.......######',
  '#......##.....',
  '#.####.####..#',
  '#.####.####..#',
  '#............#',
  '##############',
]

export const MAZE_COLS = LEFT_HALF[0]!.length * 2
export const MAZE_ROWS = LEFT_HALF.length

/** Open tile just left of center on the row below the ghost house (row 23, the "o" row). */
export const PACMAN_SPAWN = { col: 12, row: 23 }

/**
 * Open corridor tile on row 11, deliberately offset from the ghost house door
 * (which sits at cols 13-14, one row below): spawning directly above the door
 * lets a ghost wander straight into the house on its first move, since nothing
 * yet drives door entry/exit logic (that arrives with the mode state machine).
 * This tile has a wall directly beneath it, so Blinky's simplified milestone-4
 * spawn behaves like a normal roaming ghost from tick one.
 */
export const BLINKY_SPAWN = { col: 9, row: 11 }

/** Interior house tiles (row 14) where Pinky, Inky, and Clyde wait before release. */
export const PINKY_SPAWN = { col: 13, row: 14 }
export const INKY_SPAWN = { col: 12, row: 14 }
export const CLYDE_SPAWN = { col: 15, row: 14 }

/** Corridor tile just above the house door — the point every ghost paths through on the way out (or back in). */
export const GHOST_HOUSE_EXIT = { col: 13, row: 11 }

/** Open corridor tile just below the ghost house, where bonus fruit appears. */
export const FRUIT_SPAWN = { col: 13, row: 17 }

/** Open tiles near each of the maze's four corners, used as scatter-mode targets. */
export const SCATTER_CORNERS = {
  blinky: { col: MAZE_COLS - 2, row: 1 },
  pinky: { col: 1, row: 1 },
  inky: { col: MAZE_COLS - 2, row: MAZE_ROWS - 2 },
  clyde: { col: 1, row: MAZE_ROWS - 2 },
} as const

function mirrorRow(leftHalf: string): string {
  return leftHalf + [...leftHalf].reverse().join('')
}

export function buildMazeRows(): string[] {
  return LEFT_HALF.map(mirrorRow)
}
