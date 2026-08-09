import { useGameLoop } from '../engine/useGameLoop'
import type { GameEngine } from '../engine/GameEngine'

interface Props {
  engine: GameEngine
}

/** Drives the fixed-timestep simulation from inside the R3F render loop. Renders nothing. */
export function SimulationDriver({ engine }: Props) {
  useGameLoop(engine)
  return null
}
