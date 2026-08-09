import { Direction } from './types'

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: Direction.Up,
  KeyW: Direction.Up,
  w: Direction.Up,
  W: Direction.Up,
  ArrowDown: Direction.Down,
  KeyS: Direction.Down,
  s: Direction.Down,
  S: Direction.Down,
  ArrowLeft: Direction.Left,
  KeyA: Direction.Left,
  a: Direction.Left,
  A: Direction.Left,
  ArrowRight: Direction.Right,
  KeyD: Direction.Right,
  d: Direction.Right,
  D: Direction.Right,
}

const PAUSE_KEYS = new Set(['KeyP', 'Escape', 'p', 'P'])

/** Tracks currently-held movement keys; the most recently pressed one wins. */
export class InputManager {
  private heldDirections: Direction[] = []
  private pauseRequested = false

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (PAUSE_KEYS.has(event.code) || PAUSE_KEYS.has(event.key)) {
      this.pauseRequested = true
    }

    // `code` is authoritative for real keyboard hardware; `key` is used as a
    // fallback for environments/tools that only populate one of the two.
    const direction = KEY_TO_DIRECTION[event.code] ?? KEY_TO_DIRECTION[event.key]
    if (!direction) return
    this.heldDirections = this.heldDirections.filter((d) => d !== direction)
    this.heldDirections.push(direction)
  }

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    const direction = KEY_TO_DIRECTION[event.code] ?? KEY_TO_DIRECTION[event.key]
    if (!direction) return
    this.heldDirections = this.heldDirections.filter((d) => d !== direction)
  }

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
  }

  getRequestedDirection(): Direction | null {
    return this.heldDirections.at(-1) ?? null
  }

  /** Edge-triggered: returns true (once) if a pause key was pressed since the last check. */
  consumePauseToggle(): boolean {
    if (!this.pauseRequested) return false
    this.pauseRequested = false
    return true
  }
}

export const inputManager = new InputManager()
