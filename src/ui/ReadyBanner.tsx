import { useGameStore } from '../state/gameStore'

export function ReadyBanner() {
  const phase = useGameStore((s) => s.phase)
  if (phase !== 'ready') return null

  return (
    <div className="overlay">
      <span className="overlay__banner overlay__banner--ready">READY!</span>
    </div>
  )
}
