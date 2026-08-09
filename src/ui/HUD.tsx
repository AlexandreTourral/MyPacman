import { useGameStore } from '../state/gameStore'

export function HUD() {
  const score = useGameStore((s) => s.score)
  const highScore = useGameStore((s) => s.highScore)
  const lives = useGameStore((s) => s.lives)
  const level = useGameStore((s) => s.level)

  return (
    <div className="hud">
      <div className="hud__row">
        <div>
          <span className="hud__label">SCORE</span>
          <span className="hud__score">{score}</span>
        </div>
        <div>
          <span className="hud__label">HIGH SCORE</span>
          <span className="hud__score">{highScore}</span>
        </div>
      </div>
      <span className="hud__level">LEVEL {level}</span>
      <span className="hud__lives">{'●'.repeat(Math.max(lives, 0))}</span>
    </div>
  )
}
