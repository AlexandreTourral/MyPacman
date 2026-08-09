export type GlobalGhostMode = 'scatter' | 'chase'

interface ModePhase {
  mode: GlobalGhostMode
  /** Seconds in this phase; `null` means "lasts for the rest of the level". */
  duration: number | null
}

/** Classic alternating scatter/chase pattern: chases get longer, scatters get shorter, then chase holds forever. */
const MODE_SCHEDULE: readonly ModePhase[] = [
  { mode: 'scatter', duration: 7 },
  { mode: 'chase', duration: 20 },
  { mode: 'scatter', duration: 7 },
  { mode: 'chase', duration: 20 },
  { mode: 'scatter', duration: 5 },
  { mode: 'chase', duration: 20 },
  { mode: 'scatter', duration: 5 },
  { mode: 'chase', duration: null },
]

/**
 * Tracks the global scatter/chase cycle shared by every non-frightened, non-eaten
 * ghost. Call `tick` only while no ghost is frightened — the original pauses this
 * clock during frightened mode and resumes it exactly where it left off after.
 */
export class ModeController {
  private index = 0
  private elapsed = 0

  get mode(): GlobalGhostMode {
    return MODE_SCHEDULE[this.index]!.mode
  }

  tick(dt: number): void {
    const phase = MODE_SCHEDULE[this.index]!
    if (phase.duration === null) return

    this.elapsed += dt
    if (this.elapsed >= phase.duration) {
      this.elapsed = 0
      this.index = Math.min(this.index + 1, MODE_SCHEDULE.length - 1)
    }
  }

  /** Restarts the cycle from the beginning — used when a new level starts. */
  reset(): void {
    this.index = 0
    this.elapsed = 0
  }
}
