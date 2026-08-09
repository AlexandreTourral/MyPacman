import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { Ghost } from '../../engine/entities/Ghost'
import { GHOST_ASSET_PATHS } from '../assets/paths'
import { useOptionalTexture } from '../assets/useOptionalTexture'
import { gridToWorld } from '../gridToWorld'

interface Props {
  ghost: Ghost
  color: string
}

const GHOST_RADIUS = 0.42
const ENTITY_HEIGHT = 0.3
const FRIGHTENED_COLOR = new THREE.Color('#1e3aff')
const EATEN_COLOR = new THREE.Color('#3a3a3a')
const NORMAL_COLOR = new THREE.Color('#ffffff')

export function GhostMesh({ ghost, color }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.MeshStandardMaterial | THREE.MeshBasicMaterial>(null)
  const baseColor = useRef(new THREE.Color(color))
  const texture = useOptionalTexture(GHOST_ASSET_PATHS[ghost.name])

  useFrame(() => {
    const mesh = meshRef.current
    if (mesh) {
      const [x, z] = gridToWorld(ghost.col, ghost.row)
      mesh.position.set(x, ENTITY_HEIGHT, z)
    }

    const material = materialRef.current
    if (material) {
      // With a custom photo, "normal" mode leaves the image untinted (white);
      // without one, it multiplies the sphere's own base color the same way.
      const normal = texture ? NORMAL_COLOR : baseColor.current
      const target = ghost.mode === 'frightened' ? FRIGHTENED_COLOR : ghost.mode === 'eaten' ? EATEN_COLOR : normal
      material.color.copy(target)
    }
  })

  if (texture) {
    return (
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[GHOST_RADIUS, 32]} />
        <meshBasicMaterial ref={materialRef} map={texture} transparent />
      </mesh>
    )
  }

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[GHOST_RADIUS, 24, 16]} />
      <meshStandardMaterial ref={materialRef} color={color} />
    </mesh>
  )
}
