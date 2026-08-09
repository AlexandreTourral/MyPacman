import { Ghost, type GhostName } from './entities/Ghost'
import { nearestTile } from './entities/MovementController'
import { PacMan } from './entities/PacMan'
import { ModeController } from './ghosts/modeSchedule'
import { RELEASE_SCHEDULE } from './ghosts/releaseSchedule'
import { getBlinkyTarget, getClydeTarget, getInkyTarget, getPinkyTarget } from './ghosts/targeting'
import { inputManager } from './input'
import {
  BLINKY_SPAWN,
  CLYDE_SPAWN,
  FRUIT_SPAWN,
  GHOST_HOUSE_EXIT,
  INKY_SPAWN,
  PINKY_SPAWN,
  SCATTER_CORNERS,
} from './maze/mazeLayout'
import { MazeGrid } from './maze/MazeGrid'
import { PelletType, type SoundEvent, type TileCoord } from './types'

export type GamePhase = 'ready' | 'playing' | 'paused' | 'levelcomplete' | 'gameover'

const PELLET_SCORE = 10
const POWER_PELLET_SCORE = 50
const STARTING_LIVES = 3
const FRIGHTENED_DURATION = 6 // seconds
const READY_DURATION = 2 // seconds, shown before play starts (initial and each new level)
const LEVEL_COMPLETE_DURATION = 2 // seconds, brief pause once the maze is cleared

const FRUIT_THRESHOLDS = [70, 170] // pellets eaten
const FRUIT_DURATION = 9 // seconds on screen before it disappears
const FRUIT_SCORES = [100, 300, 500, 700, 1000, 2000, 3000, 5000]

export class GameEngine {
  readonly maze = new MazeGrid()
  readonly pacman = new PacMan(this.maze.pacmanSpawn)
  readonly blinky = new Ghost('blinky', BLINKY_SPAWN, SCATTER_CORNERS.blinky, 'scatter')
  readonly pinky = new Ghost('pinky', PINKY_SPAWN, SCATTER_CORNERS.pinky, 'house')
  readonly inky = new Ghost('inky', INKY_SPAWN, SCATTER_CORNERS.inky, 'house')
  readonly clyde = new Ghost('clyde', CLYDE_SPAWN, SCATTER_CORNERS.clyde, 'house')
  readonly ghosts: readonly Ghost[] = [this.blinky, this.pinky, this.inky, this.clyde]

  phase: GamePhase = 'ready'
  score = 0
  lives = STARTING_LIVES
  level = 1
  pelletsRemaining = this.maze.remainingPelletCount()
  fruitActive = false

  /** Symbolic sound events for this tick; drained and played by the render layer each frame. */
  readonly pendingSounds: SoundEvent[] = []

  private readonly totalPellets = this.pelletsRemaining
  private readonly modeController = new ModeController()
  private frightenedTimer = 0
  private ghostsEatenThisFrightened = 0
  private elapsed = 0
  private readyTimer = READY_DURATION
  private levelCompleteTimer = 0
  private fruitTimer = 0
  private fruitThresholdsHit = new Set<number>()

  tick(dt: number): void {
    if (inputManager.consumePauseToggle() && (this.phase === 'playing' || this.phase === 'paused')) {
      this.phase = this.phase === 'paused' ? 'playing' : 'paused'
    }

    if (this.phase === 'ready') {
      this.readyTimer -= dt
      if (this.readyTimer <= 0) this.phase = 'playing'
      return
    }

    if (this.phase === 'levelcomplete') {
      this.levelCompleteTimer -= dt
      if (this.levelCompleteTimer <= 0) this.advanceLevel()
      return
    }

    if (this.phase !== 'playing') return
    this.elapsed += dt

    this.pacman.nextDirection = inputManager.getRequestedDirection()
    this.pacman.update(this.maze, dt)
    this.eatPelletUnderPacman()
    this.updateFruit(dt)

    this.updateFrightenedTimer(dt)
    if (this.frightenedTimer <= 0) this.modeController.tick(dt)

    this.updateGhosts(dt)
    this.checkGhostCollisions()
  }

  private eatPelletUnderPacman(): void {
    const tile = nearestTile(this.pacman, this.maze)
    const pellet = this.maze.eatPelletAt(tile.col, tile.row)
    if (pellet === PelletType.None) return

    this.score += pellet === PelletType.Power ? POWER_PELLET_SCORE : PELLET_SCORE
    this.pelletsRemaining--
    this.pendingSounds.push(pellet === PelletType.Power ? 'powerPellet' : 'pellet')
    if (pellet === PelletType.Power) this.triggerFrightened()

    const eaten = this.totalPellets - this.pelletsRemaining
    for (const threshold of FRUIT_THRESHOLDS) {
      if (eaten >= threshold && !this.fruitThresholdsHit.has(threshold)) {
        this.fruitThresholdsHit.add(threshold)
        this.fruitActive = true
        this.fruitTimer = FRUIT_DURATION
      }
    }

    if (this.pelletsRemaining <= 0) {
      this.phase = 'levelcomplete'
      this.levelCompleteTimer = LEVEL_COMPLETE_DURATION
      this.pendingSounds.push('levelComplete')
    }
  }

  private updateFruit(dt: number): void {
    if (!this.fruitActive) return

    this.fruitTimer -= dt
    if (this.fruitTimer <= 0) {
      this.fruitActive = false
      return
    }

    const tile = nearestTile(this.pacman, this.maze)
    if (tile.col === FRUIT_SPAWN.col && tile.row === FRUIT_SPAWN.row) {
      this.score += FRUIT_SCORES[Math.min(this.level - 1, FRUIT_SCORES.length - 1)]!
      this.fruitActive = false
    }
  }

  private triggerFrightened(): void {
    this.frightenedTimer = FRIGHTENED_DURATION
    this.ghostsEatenThisFrightened = 0
    for (const ghost of this.ghosts) {
      if (ghost.mode === 'scatter' || ghost.mode === 'chase') {
        ghost.mode = 'frightened'
        ghost.reverse()
      }
    }
  }

  private updateFrightenedTimer(dt: number): void {
    if (this.frightenedTimer <= 0) return
    this.frightenedTimer -= dt
    if (this.frightenedTimer <= 0) {
      this.frightenedTimer = 0
      for (const ghost of this.ghosts) {
        if (ghost.mode === 'frightened') ghost.mode = this.modeController.mode
      }
    }
  }

  private updateGhosts(dt: number): void {
    for (const ghost of this.ghosts) {
      this.handleRelease(ghost)
      if (ghost.mode === 'scatter' || ghost.mode === 'chase') {
        ghost.mode = this.modeController.mode
      }

      const target = this.resolveTarget(ghost)
      ghost.update(this.maze, target, dt)
      this.handleExitArrival(ghost)
    }
  }

  private handleRelease(ghost: Ghost): void {
    if (ghost.mode !== 'house' || ghost.name === 'blinky') return
    const schedule = RELEASE_SCHEDULE[ghost.name as Exclude<GhostName, 'blinky'>]
    const eaten = this.totalPellets - this.pelletsRemaining
    if (eaten >= schedule.pellets || this.elapsed >= schedule.timeout) {
      ghost.mode = 'leaving'
    }
  }

  /**
   * A ghost that has reached the exit tile is either done leaving or done returning
   * after being eaten. Checked against the *nearest* tile rather than an exact float
   * match: by the time this runs, `ghost.update` has already snapped to the exit
   * tile's center, decided a new direction, and advanced a little way past it — an
   * exact-equality check would never see it sitting precisely on the tile again.
   */
  private handleExitArrival(ghost: Ghost): void {
    if (ghost.mode !== 'leaving' && ghost.mode !== 'eaten') return
    const tile = nearestTile(ghost, this.maze)
    if (tile.col === GHOST_HOUSE_EXIT.col && tile.row === GHOST_HOUSE_EXIT.row) {
      ghost.mode = this.modeController.mode
    }
  }

  private resolveTarget(ghost: Ghost): TileCoord {
    switch (ghost.mode) {
      case 'leaving':
      case 'eaten':
        return GHOST_HOUSE_EXIT
      case 'scatter':
        return ghost.scatterCorner
      case 'chase':
        return this.chaseTarget(ghost)
      case 'frightened':
      case 'house':
      default:
        return ghost.spawn
    }
  }

  private chaseTarget(ghost: Ghost): TileCoord {
    switch (ghost.name) {
      case 'blinky':
        return getBlinkyTarget(this.pacman, this.maze)
      case 'pinky':
        return getPinkyTarget(this.pacman, this.maze)
      case 'inky':
        return getInkyTarget(this.pacman, this.blinky, this.maze)
      case 'clyde':
        return getClydeTarget(this.pacman, ghost, this.maze)
    }
  }

  private checkGhostCollisions(): void {
    const pacmanTile = nearestTile(this.pacman, this.maze)
    for (const ghost of this.ghosts) {
      if (ghost.mode === 'house' || ghost.mode === 'leaving' || ghost.mode === 'eaten') continue
      const ghostTile = nearestTile(ghost, this.maze)
      if (pacmanTile.col !== ghostTile.col || pacmanTile.row !== ghostTile.row) continue

      if (ghost.mode === 'frightened') {
        this.ghostsEatenThisFrightened++
        this.score += 200 * 2 ** (this.ghostsEatenThisFrightened - 1)
        ghost.mode = 'eaten'
        this.pendingSounds.push('ghostEaten')
        continue
      }

      this.lives--
      this.pendingSounds.push('death')
      if (this.lives <= 0) {
        this.phase = 'gameover'
        return
      }
      this.respawnAfterDeath()
      return
    }
  }

  private respawnAfterDeath(): void {
    this.pacman.col = this.maze.pacmanSpawn.col
    this.pacman.row = this.maze.pacmanSpawn.row
    this.pacman.direction = null
    this.pacman.nextDirection = null
    this.frightenedTimer = 0
    for (const ghost of this.ghosts) {
      ghost.reset(ghost.name === 'blinky' ? this.modeController.mode : 'house')
    }
    this.phase = 'ready'
    this.readyTimer = READY_DURATION
  }

  private advanceLevel(): void {
    this.level++
    this.maze.resetPellets()
    this.pelletsRemaining = this.totalPellets
    this.elapsed = 0
    this.frightenedTimer = 0
    this.fruitActive = false
    this.fruitThresholdsHit.clear()
    this.modeController.reset()

    this.pacman.col = this.maze.pacmanSpawn.col
    this.pacman.row = this.maze.pacmanSpawn.row
    this.pacman.direction = null
    this.pacman.nextDirection = null
    for (const ghost of this.ghosts) {
      ghost.reset(ghost.name === 'blinky' ? 'scatter' : 'house')
    }

    this.phase = 'ready'
    this.readyTimer = READY_DURATION
  }
}
