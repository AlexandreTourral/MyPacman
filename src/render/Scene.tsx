import { CameraRig } from './CameraRig'
import { FruitMesh } from './entities/FruitMesh'
import { GhostMesh } from './entities/GhostMesh'
import { PacManMesh } from './entities/PacManMesh'
import { Floor } from './maze/Floor'
import { PelletInstances } from './maze/PelletInstances'
import { WallInstances } from './maze/WallInstances'
import { SimulationDriver } from './SimulationDriver'
import type { GameEngine } from '../engine/GameEngine'

interface Props {
  engine: GameEngine
}

export function Scene({ engine }: Props) {
  return (
    <>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[0, 10, 5]} intensity={0.4} />
      <CameraRig />
      <SimulationDriver engine={engine} />
      <Floor />
      <WallInstances maze={engine.maze} />
      <PelletInstances maze={engine.maze} />
      <FruitMesh engine={engine} />
      <PacManMesh engine={engine} />
      <GhostMesh ghost={engine.blinky} color="#ff0000" />
      <GhostMesh ghost={engine.pinky} color="#ffb8de" />
      <GhostMesh ghost={engine.inky} color="#00ffff" />
      <GhostMesh ghost={engine.clyde} color="#ffb851" />
    </>
  )
}
