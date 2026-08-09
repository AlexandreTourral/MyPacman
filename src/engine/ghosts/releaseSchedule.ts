import type { GhostName } from '../entities/Ghost'

/**
 * When a ghost may leave the house: either the global pellet-eaten count
 * reaches `pellets`, or `timeout` seconds of play have passed — whichever
 * comes first. The timeout is a safety net so play never stalls if the
 * player avoids pellets near the house. Blinky isn't listed: it starts
 * outside the house already.
 */
export const RELEASE_SCHEDULE: Record<Exclude<GhostName, 'blinky'>, { pellets: number; timeout: number }> = {
  pinky: { pellets: 0, timeout: 0 },
  inky: { pellets: 30, timeout: 4 },
  clyde: { pellets: 70, timeout: 8 },
}
