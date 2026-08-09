import { create } from 'zustand'
import type { GamePhase } from '../engine/GameEngine'

const HIGH_SCORE_KEY = 'pacman-high-score'

function loadHighScore(): number {
  if (typeof window === 'undefined') return 0
  return Number(window.localStorage.getItem(HIGH_SCORE_KEY)) || 0
}

interface GameSnapshot {
  score: number
  phase: GamePhase
  pelletsRemaining: number
  lives: number
  level: number
}

interface GameStore extends GameSnapshot {
  highScore: number
  setSnapshot: (snapshot: GameSnapshot) => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  score: 0,
  phase: 'ready',
  pelletsRemaining: 0,
  lives: 0,
  level: 1,
  highScore: loadHighScore(),
  setSnapshot: (snapshot) => {
    const highScore = Math.max(get().highScore, snapshot.score)
    if (highScore !== get().highScore && typeof window !== 'undefined') {
      window.localStorage.setItem(HIGH_SCORE_KEY, String(highScore))
    }
    set({ ...snapshot, highScore })
  },
}))
