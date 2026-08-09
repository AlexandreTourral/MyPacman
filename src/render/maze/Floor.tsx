import { MAZE_WORLD_DEPTH, MAZE_WORLD_WIDTH } from '../gridToWorld'

export function Floor() {
  return (
    <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[MAZE_WORLD_WIDTH, MAZE_WORLD_DEPTH]} />
      <meshStandardMaterial color="#000000" />
    </mesh>
  )
}
