import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { FIXED_DT } from './constants'
import type { GameEngine } from './GameEngine'
import { audioManager } from '../audio/audioManager'
import { useGameStore } from '../state/gameStore'

/** Caps how much simulation time a single render frame can catch up on (avoids a "spiral of death" after a tab is backgrounded). */
const MAX_STEPS_PER_FRAME = 5

export function useGameLoop(engine: GameEngine): void {
  const accumulator = useRef(0)

  useFrame((_state, delta) => {
    accumulator.current += delta
    let steps = 0
    while (accumulator.current >= FIXED_DT && steps < MAX_STEPS_PER_FRAME) {
      engine.tick(FIXED_DT)
      accumulator.current -= FIXED_DT
      steps++
    }

    while (engine.pendingSounds.length > 0) {
      audioManager.play(engine.pendingSounds.shift()!)
    }

    useGameStore.getState().setSnapshot({
      score: engine.score,
      phase: engine.phase,
      pelletsRemaining: engine.pelletsRemaining,
      lives: engine.lives,
      level: engine.level,
    })
  })
}
