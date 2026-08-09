import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { GameEngine } from '../../engine/GameEngine'
import { FRUIT_SPAWN } from '../../engine/maze/mazeLayout'
import { gridToWorld } from '../gridToWorld'

interface Props {
  engine: GameEngine
}

const FRUIT_RADIUS = 0.32
const [FRUIT_X, FRUIT_Z] = gridToWorld(FRUIT_SPAWN.col, FRUIT_SPAWN.row)

export function FruitMesh({ engine }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return
    mesh.visible = engine.fruitActive
    mesh.position.set(FRUIT_X, 0.4 + Math.sin(clock.elapsedTime * 3) * 0.05, FRUIT_Z)
  })

  return (
    <mesh ref={meshRef} visible={false}>
      <sphereGeometry args={[FRUIT_RADIUS, 16, 16]} />
      <meshStandardMaterial color="#ff3b30" emissive="#3a0d0a" />
    </mesh>
  )
}
