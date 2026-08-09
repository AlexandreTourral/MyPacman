import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { TILE_SIZE, WALL_HEIGHT } from '../../engine/constants'
import { MazeGrid } from '../../engine/maze/MazeGrid'
import { TileType } from '../../engine/types'
import { gridToWorld } from '../gridToWorld'

interface Props {
  maze: MazeGrid
}

const WALL_COLOR = '#1919c9'

export function WallInstances({ maze }: Props) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  const wallTiles = useMemo(() => {
    const tiles: { col: number; row: number }[] = []
    maze.forEachTile((coord, tile) => {
      if (tile === TileType.Wall) tiles.push(coord)
    })
    return tiles
  }, [maze])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    wallTiles.forEach((tile, i) => {
      const [x, z] = gridToWorld(tile.col, tile.row)
      dummy.position.set(x, WALL_HEIGHT / 2, z)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [wallTiles])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, wallTiles.length]} frustumCulled={false}>
      <boxGeometry args={[TILE_SIZE * 0.92, WALL_HEIGHT, TILE_SIZE * 0.92]} />
      <meshStandardMaterial color={WALL_COLOR} />
    </instancedMesh>
  )
}
