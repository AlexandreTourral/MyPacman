import { useGameStore } from '../state/gameStore'

export function PauseOverlay() {
  const phase = useGameStore((s) => s.phase)
  if (phase !== 'paused') return null

  return (
    <div className="overlay">
      <span className="overlay__banner">PAUSED</span>
    </div>
  )
}
