import { useGameStore } from '../state/gameStore'

export function LevelCompleteOverlay() {
  const phase = useGameStore((s) => s.phase)
  if (phase !== 'levelcomplete') return null

  return (
    <div className="overlay">
      <span className="overlay__banner">LEVEL COMPLETE</span>
    </div>
  )
}
