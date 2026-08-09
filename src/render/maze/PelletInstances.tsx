import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PELLET_RADIUS, POWER_PELLET_RADIUS } from '../../engine/constants'
import type { MazeGrid } from '../../engine/maze/MazeGrid'
import { PelletType, type TileCoord } from '../../engine/types'
import { ASSET_PATHS } from '../assets/paths'
import { useOptionalTexture } from '../assets/useOptionalTexture'
import { gridToWorld } from '../gridToWorld'

interface Props {
  maze: MazeGrid
}

const PELLET_HEIGHT = 0.3
const PELLET_COLOR = '#ffd8a8'

function collectTiles(maze: MazeGrid, kind: PelletType): TileCoord[] {
  const tiles: TileCoord[] = []
  maze.forEachTile((coord) => {
    if (maze.pelletAt(coord.col, coord.row) === kind) tiles.push(coord)
  })
  return tiles
}

/** A flat, ground-facing circle — used instead of a sphere so a square photo crops to a circular "coin". */
function useFlatCircleGeometry(radius: number, segments: number): THREE.CircleGeometry {
  return useMemo(() => {
    const geometry = new THREE.CircleGeometry(radius, segments)
    geometry.rotateX(-Math.PI / 2)
    return geometry
  }, [radius, segments])
}

export function PelletInstances({ maze }: Props) {
  const pelletMeshRef = useRef<THREE.InstancedMesh>(null)
  const powerMeshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const pelletTiles = useMemo(() => collectTiles(maze, PelletType.Pellet), [maze])
  const powerTiles = useMemo(() => collectTiles(maze, PelletType.Power), [maze])

  const pelletTexture = useOptionalTexture(ASSET_PATHS.pellet)
  const powerTexture = useOptionalTexture(ASSET_PATHS.powerPellet)
  const flatPelletGeometry = useFlatCircleGeometry(PELLET_RADIUS, 12)
  const flatPowerGeometry = useFlatCircleGeometry(POWER_PELLET_RADIUS, 16)

  useFrame(({ clock }) => {
    const pelletMesh = pelletMeshRef.current
    if (pelletMesh) {
      pelletTiles.forEach((tile, i) => {
        const eaten = maze.pelletAt(tile.col, tile.row) !== PelletType.Pellet
        const [x, z] = gridToWorld(tile.col, tile.row)
        dummy.position.set(x, PELLET_HEIGHT, z)
        dummy.scale.setScalar(eaten ? 0 : 1)
        dummy.updateMatrix()
        pelletMesh.setMatrixAt(i, dummy.matrix)
      })
      pelletMesh.instanceMatrix.needsUpdate = true
    }

    const powerMesh = powerMeshRef.current
    if (powerMesh) {
      const pulse = 1 + 0.25 * Math.sin(clock.elapsedTime * 4)
      powerTiles.forEach((tile, i) => {
        const eaten = maze.pelletAt(tile.col, tile.row) !== PelletType.Power
        const [x, z] = gridToWorld(tile.col, tile.row)
        dummy.position.set(x, PELLET_HEIGHT, z)
        dummy.scale.setScalar(eaten ? 0 : pulse)
        dummy.updateMatrix()
        powerMesh.setMatrixAt(i, dummy.matrix)
      })
      powerMesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      <instancedMesh ref={pelletMeshRef} args={[undefined, undefined, pelletTiles.length]} frustumCulled={false}>
        {pelletTexture ? (
          <>
            <primitive object={flatPelletGeometry} attach="geometry" />
            <meshBasicMaterial map={pelletTexture} transparent />
          </>
        ) : (
          <>
            <sphereGeometry args={[PELLET_RADIUS, 8, 8]} />
            <meshStandardMaterial color={PELLET_COLOR} />
          </>
        )}
      </instancedMesh>
      <instancedMesh ref={powerMeshRef} args={[undefined, undefined, powerTiles.length]} frustumCulled={false}>
        {powerTexture ? (
          <>
            <primitive object={flatPowerGeometry} attach="geometry" />
            <meshBasicMaterial map={powerTexture} transparent />
          </>
        ) : (
          <>
            <sphereGeometry args={[POWER_PELLET_RADIUS, 12, 12]} />
            <meshStandardMaterial color={PELLET_COLOR} />
          </>
        )}
      </instancedMesh>
    </>
  )
}
