import type { EntityKind, TileCoord } from '../types'
import type { MazeGrid } from './MazeGrid'

export function isWalkable(maze: MazeGrid, col: number, row: number, entity: EntityKind): boolean {
  return maze.isWalkable(col, row, entity)
}

const NEIGHBOR_OFFSETS: ReadonlyArray<[number, number]> = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
]

/** Flood-fills from `start` over tiles walkable by `entity`, honoring tunnel wraparound. Used for maze validation. */
export function floodFillReachable(maze: MazeGrid, start: TileCoord, entity: EntityKind): Set<string> {
  const key = (c: number, r: number) => `${c},${r}`
  const visited = new Set<string>()
  const queue: TileCoord[] = [start]
  visited.add(key(start.col, start.row))

  while (queue.length > 0) {
    const current = queue.shift()!
    for (const [dx, dz] of NEIGHBOR_OFFSETS) {
      let nCol = current.col + dx
      const nRow = current.row + dz
      if (maze.isTunnelRow(current.row) && nRow === current.row) {
        nCol = maze.wrapCol(nCol)
      }
      if (!maze.isWalkable(nCol, nRow, entity)) continue
      const k = key(nCol, nRow)
      if (visited.has(k)) continue
      visited.add(k)
      queue.push({ col: nCol, row: nRow })
    }
  }

  return visited
}
