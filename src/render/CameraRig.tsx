import { OrthographicCamera } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { MAZE_WORLD_DEPTH, MAZE_WORLD_WIDTH } from './gridToWorld'

const MARGIN = 2
const CAMERA_HEIGHT = 20

export function CameraRig() {
  const { size } = useThree()
  const zoom = Math.min(
    size.width / (MAZE_WORLD_WIDTH + MARGIN),
    size.height / (MAZE_WORLD_DEPTH + MARGIN),
  )

  return (
    <OrthographicCamera
      makeDefault
      position={[0, CAMERA_HEIGHT, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      zoom={zoom}
      near={0.1}
      far={100}
    />
  )
}
