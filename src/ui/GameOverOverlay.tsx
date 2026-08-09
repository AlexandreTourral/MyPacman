import { useGameStore } from '../state/gameStore'

export function GameOverOverlay() {
  const phase = useGameStore((s) => s.phase)
  if (phase !== 'gameover') return null

  return (
    <div className="overlay">
      <div className="overlay__stack">
        <span className="overlay__banner">GAME OVER</span>
        <span className="overlay__hint">PRESS ENTER TO RESTART</span>
      </div>
    </div>
  )
}
