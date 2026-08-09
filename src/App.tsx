import { Canvas } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { GameEngine } from './engine/GameEngine'
import { inputManager } from './engine/input'
import { Scene } from './render/Scene'
import { GameOverOverlay } from './ui/GameOverOverlay'
import { HUD } from './ui/HUD'
import { LevelCompleteOverlay } from './ui/LevelCompleteOverlay'
import { PauseOverlay } from './ui/PauseOverlay'
import { ReadyBanner } from './ui/ReadyBanner'

const RESTART_KEYS = new Set(['Enter', 'NumpadEnter'])

function App() {
  const [engine, setEngine] = useState(() => new GameEngine())

  useEffect(() => {
    inputManager.attach()
    return () => inputManager.detach()
  }, [])

  useEffect(() => {
    const handleRestart = (event: KeyboardEvent): void => {
      if (engine.phase === 'gameover' && (RESTART_KEYS.has(event.code) || RESTART_KEYS.has(event.key))) {
        setEngine(new GameEngine())
      }
    }
    window.addEventListener('keydown', handleRestart)
    return () => window.removeEventListener('keydown', handleRestart)
  }, [engine])

  return (
    <div className="app">
      <Canvas className="app__canvas">
        <Scene engine={engine} />
      </Canvas>
      <HUD />
      <ReadyBanner />
      <PauseOverlay />
      <LevelCompleteOverlay />
      <GameOverOverlay />
    </div>
  )
}

export default App
