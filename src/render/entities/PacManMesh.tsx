import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { GameEngine } from '../../engine/GameEngine'
import { ASSET_PATHS } from '../assets/paths'
import { useOptionalTexture } from '../assets/useOptionalTexture'
import { gridToWorld } from '../gridToWorld'

interface Props {
  engine: GameEngine
}

const PACMAN_RADIUS = 0.42
const ENTITY_HEIGHT = 0.3

export function PacManMesh({ engine }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)
  const texture = useOptionalTexture(ASSET_PATHS.pacman)

  useFrame(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const { col, row } = engine.pacman
    const [x, z] = gridToWorld(col, row)
    mesh.position.set(x, ENTITY_HEIGHT, z)
  })

  if (texture) {
    return (
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[PACMAN_RADIUS, 32]} />
        <meshBasicMaterial map={texture} transparent />
      </mesh>
    )
  }

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[PACMAN_RADIUS, 24, 16]} />
      <meshStandardMaterial color="#ffd60a" emissive="#66550a" />
    </mesh>
  )
}
