import type { GhostName } from '../../engine/entities/Ghost'

/**
 * Drop image files with these exact names into `public/assets/` to replace the
 * built-in shapes. Any file that's missing simply falls back to the default
 * colored sphere — no code changes needed, just add the file and reload.
 */
export const ASSET_PATHS = {
  pacman: '/assets/pacman.png',
  pellet: '/assets/pellet.png',
  powerPellet: '/assets/power-pellet.png',
} as const

export const GHOST_ASSET_PATHS: Record<GhostName, string> = {
  blinky: '/assets/ghost-blinky.png',
  pinky: '/assets/ghost-pinky.png',
  inky: '/assets/ghost-inky.png',
  clyde: '/assets/ghost-clyde.png',
}
