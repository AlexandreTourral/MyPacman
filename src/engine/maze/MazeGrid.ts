import { PelletType, TileType, type EntityKind, type TileCoord } from '../types'
import { buildMazeRows, MAZE_COLS, MAZE_ROWS, PACMAN_SPAWN } from './mazeLayout'

const TUNNEL_ROW_MARKER = ' '

export class MazeGrid {
  readonly cols = MAZE_COLS
  readonly rows = MAZE_ROWS

  private readonly tiles: TileType[][]
  private readonly initialPellets: PelletType[][]
  private readonly eaten: boolean[][]
  readonly tunnelRows: number[]
  readonly pacmanSpawn: TileCoord
  readonly ghostHouseDoor: TileCoord[]
  readonly ghostHouseInterior: TileCoord[]

  constructor() {
    const rows = buildMazeRows()
    this.tiles = []
    this.initialPellets = []
    this.eaten = []
    this.tunnelRows = []
    this.ghostHouseDoor = []
    this.ghostHouseInterior = []

    for (let row = 0; row < rows.length; row++) {
      const line = rows[row]!
      const tileRow: TileType[] = []
      const pelletRow: PelletType[] = []
      const eatenRow: boolean[] = []
      let rowHasTunnelOpening = false

      for (let col = 0; col < line.length; col++) {
        const ch = line[col]!
        let tile: TileType = TileType.Path
        let pellet: PelletType = PelletType.None

        switch (ch) {
          case '#':
            tile = TileType.Wall
            break
          case '.':
            tile = TileType.Path
            pellet = PelletType.Pellet
            break
          case 'o':
            tile = TileType.Path
            pellet = PelletType.Power
            break
          case '-':
            tile = TileType.GhostHouseDoor
            this.ghostHouseDoor.push({ col, row })
            break
          case '=':
            tile = TileType.GhostHouseInterior
            this.ghostHouseInterior.push({ col, row })
            break
          case TUNNEL_ROW_MARKER:
          default:
            tile = TileType.Path
            break
        }

        if ((col === 0 || col === line.length - 1) && tile !== TileType.Wall) {
          rowHasTunnelOpening = true
        }

        tileRow.push(tile)
        pelletRow.push(pellet)
        eatenRow.push(false)
      }

      this.tiles.push(tileRow)
      this.initialPellets.push(pelletRow)
      this.eaten.push(eatenRow)
      if (rowHasTunnelOpening) this.tunnelRows.push(row)
    }

    this.pacmanSpawn = PACMAN_SPAWN
  }

  tileAt(col: number, row: number): TileType | undefined {
    return this.tiles[row]?.[col]
  }

  isWalkable(col: number, row: number, entity: EntityKind): boolean {
    const tile = this.tileAt(col, row)
    if (tile === undefined) return false
    if (tile === TileType.Wall) return false
    if (tile === TileType.GhostHouseDoor || tile === TileType.GhostHouseInterior) {
      return entity === 'ghost'
    }
    return true
  }

  isTunnelRow(row: number): boolean {
    return this.tunnelRows.includes(row)
  }

  wrapCol(col: number): number {
    if (col < 0) return this.cols - 1
    if (col >= this.cols) return 0
    return col
  }

  pelletAt(col: number, row: number): PelletType {
    if (this.eaten[row]?.[col]) return PelletType.None
    return this.initialPellets[row]?.[col] ?? PelletType.None
  }

  eatPelletAt(col: number, row: number): PelletType {
    const pellet = this.pelletAt(col, row)
    if (pellet !== PelletType.None) {
      this.eaten[row]![col] = true
    }
    return pellet
  }

  resetPellets(): void {
    for (const row of this.eaten) row.fill(false)
  }

  remainingPelletCount(): number {
    let count = 0
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.pelletAt(col, row) !== PelletType.None) count++
      }
    }
    return count
  }

  forEachTile(fn: (coord: TileCoord, tile: TileType) => void): void {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        fn({ col, row }, this.tiles[row]![col]!)
      }
    }
  }
}
