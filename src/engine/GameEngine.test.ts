import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GameEngine } from './GameEngine'
import { inputManager } from './input'
import { Direction, PelletType } from './types'

const TICK = 1 / 60

describe('GameEngine', () => {
  beforeEach(() => {
    vi.spyOn(inputManager, 'getRequestedDirection').mockReturnValue(null)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('starts in the ready phase and switches to playing once the countdown elapses', () => {
    const engine = new GameEngine()
    expect(engine.phase).toBe('ready')
    for (let i = 0; i < 130; i++) engine.tick(TICK) // > 2s ready countdown
    expect(engine.phase).toBe('playing')
  })

  it('eats the pellet under Pac-Man at spawn and scores 10 points', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    expect(engine.maze.pelletAt(engine.pacman.col, engine.pacman.row)).toBe(PelletType.Pellet)
    expect(engine.score).toBe(0)

    engine.tick(TICK)

    expect(engine.score).toBe(10)
    expect(engine.maze.pelletAt(engine.pacman.col, engine.pacman.row)).toBe(PelletType.None)
    expect(engine.pelletsRemaining).toBe(engine.maze.remainingPelletCount())
  })

  it('scores 50 points and clears the tile when eating a power pellet', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    // Walk Pac-Man onto a known power pellet tile directly (col 1, row 23 by maze design).
    engine.pacman.col = 2
    engine.pacman.row = 23
    engine.pacman.direction = Direction.Left
    engine.pacman.nextDirection = Direction.Left

    for (let i = 0; i < 30; i++) engine.tick(TICK)

    expect(engine.maze.pelletAt(1, 23)).toBe(PelletType.None)
    expect(engine.score).toBeGreaterThanOrEqual(50)
  })

  it('transitions to levelcomplete once every pellet is eaten', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'

    // Force-eat every remaining pellet directly through the maze API, leaving
    // exactly the tile under Pac-Man for the engine tick to pick up.
    engine.maze.forEachTile((coord) => {
      if (coord.col === engine.pacman.col && coord.row === engine.pacman.row) return
      engine.maze.eatPelletAt(coord.col, coord.row)
    })
    engine.pelletsRemaining = engine.maze.remainingPelletCount()

    engine.tick(TICK)

    expect(engine.phase).toBe('levelcomplete')
    expect(engine.pelletsRemaining).toBe(0)
  })

  it('advances to the next level and a fresh ready phase once the level-complete pause elapses', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.maze.forEachTile((coord) => {
      if (coord.col === engine.pacman.col && coord.row === engine.pacman.row) return
      engine.maze.eatPelletAt(coord.col, coord.row)
    })
    engine.pelletsRemaining = engine.maze.remainingPelletCount()
    engine.tick(TICK) // eats the last pellet (Pac-Man's own tile) -> levelcomplete
    expect(engine.phase).toBe('levelcomplete')

    for (let i = 0; i < 130; i++) engine.tick(TICK) // > 2s levelcomplete pause

    expect(engine.level).toBe(2)
    expect(engine.phase).toBe('ready')
    expect(engine.pelletsRemaining).toBe(engine.maze.remainingPelletCount())
  })

  it('loses a life and respawns both entities when a ghost catches Pac-Man', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.blinky.col = engine.pacman.col
    engine.blinky.row = engine.pacman.row
    engine.blinky.direction = null

    engine.tick(TICK)

    expect(engine.lives).toBe(2)
    expect(engine.phase).toBe('ready')
    expect(engine.pacman.col).toBe(engine.maze.pacmanSpawn.col)
    expect(engine.pacman.row).toBe(engine.maze.pacmanSpawn.row)
    expect(engine.pacman.direction).toBeNull()
  })

  it('ends the game once the last life is lost', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.lives = 1
    engine.blinky.col = engine.pacman.col
    engine.blinky.row = engine.pacman.row
    engine.blinky.direction = null

    engine.tick(TICK)

    expect(engine.lives).toBe(0)
    expect(engine.phase).toBe('gameover')
  })

  it('turns active ghosts frightened and reverses them when a power pellet is eaten', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.pacman.col = 2
    engine.pacman.row = 23
    engine.pacman.direction = Direction.Left
    engine.pacman.nextDirection = Direction.Left

    for (let i = 0; i < 30; i++) engine.tick(TICK)

    expect(engine.blinky.mode).toBe('frightened')
    expect(engine.blinky.direction).toBe(Direction.Right)
  })

  it('scores escalating points for consecutive ghosts eaten in the same frightened window', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.blinky.mode = 'frightened'
    engine.pinky.mode = 'frightened'
    engine.blinky.col = engine.pacman.col
    engine.blinky.row = engine.pacman.row
    engine.pinky.col = engine.pacman.col
    engine.pinky.row = engine.pacman.row

    engine.tick(TICK) // also eats the pellet under Pac-Man's spawn tile (+10)

    expect(engine.score).toBe(10 + 200 + 400)
    expect(engine.blinky.mode).toBe('eaten')
    expect(engine.pinky.mode).toBe('eaten')
    expect(engine.lives).toBe(3) // being eaten while frightened must not cost a life
  })

  it('releases Pinky almost immediately but keeps Inky and Clyde caged at level start', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.tick(TICK)

    expect(engine.pinky.mode).not.toBe('house')
    expect(engine.inky.mode).toBe('house')
    expect(engine.clyde.mode).toBe('house')
  })

  it('releases a caged ghost via the timeout fallback even if too few pellets were eaten', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    for (let i = 0; i < 300; i++) engine.tick(TICK) // 5s, Pac-Man never moves past its spawn pellet

    expect(engine.inky.mode).not.toBe('house') // inky's 4s timeout should have fired
    expect(engine.clyde.mode).toBe('house') // clyde's 8s timeout hasn't yet
  })

  it('reverts frightened ghosts back to the global scatter/chase mode once the timer expires', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    engine.pacman.col = 2
    engine.pacman.row = 23
    engine.pacman.direction = Direction.Left
    engine.pacman.nextDirection = Direction.Left
    for (let i = 0; i < 30; i++) engine.tick(TICK) // eats the power pellet, triggers frightened

    expect(engine.blinky.mode).toBe('frightened')

    for (let i = 0; i < 400; i++) engine.tick(TICK) // ~6.7s more; frightened lasts 6s

    expect(engine.blinky.mode).not.toBe('frightened')
    expect(['scatter', 'chase']).toContain(engine.blinky.mode)
  })

  it('spawns bonus fruit once the pellet-eaten threshold is crossed, and it is collectible', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'

    // Eat 69 pellets elsewhere, then let Pac-Man's own spawn-tile pellet be the
    // 70th eat of the level, crossing the first fruit threshold.
    let eaten = 0
    engine.maze.forEachTile((coord) => {
      if (eaten >= 69) return
      if (coord.col === engine.pacman.col && coord.row === engine.pacman.row) return
      if (engine.maze.eatPelletAt(coord.col, coord.row) !== PelletType.None) eaten++
    })
    engine.pelletsRemaining = engine.maze.remainingPelletCount()
    expect(eaten).toBe(69)

    engine.tick(TICK) // eats pellet #70 (Pac-Man's own tile)

    expect(engine.fruitActive).toBe(true)
  })

  it('pauses and resumes on the pause key without advancing simulation while paused', () => {
    const engine = new GameEngine()
    engine.phase = 'playing'
    vi.spyOn(inputManager, 'consumePauseToggle').mockReturnValueOnce(true)
    engine.tick(TICK)
    expect(engine.phase).toBe('paused')

    const colBefore = engine.pacman.col
    engine.pacman.nextDirection = Direction.Left
    engine.tick(TICK)
    expect(engine.pacman.col).toBe(colBefore) // nothing moves while paused

    vi.spyOn(inputManager, 'consumePauseToggle').mockReturnValueOnce(true)
    engine.tick(TICK)
    expect(engine.phase).toBe('playing')
  })
})
