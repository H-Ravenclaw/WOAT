import * as THREE from 'three'
import { OrbitControls } from "@react-three/drei";
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import CanvasRoot from '@r3f/core/CanvasRoot'
import Earth from "./Earth"
import Stars from "./Star"

function Scene () {
  return <>
    <Lights />
    <Earth />
    <Stars />
    <Controls />
  </>
}

export default function Experience() {

  return (
    <>
    <div style={{ width: "100vw", height: "100vh" }}>
      <CanvasRoot
        gl={{
          alpha: true,
          toneMapping: THREE.CineonToneMapping,
        }}
        shadows
        orthographic={ false }
        camera={{
          fov: 75,
          near: 0.1,
          far: 200,
          position: [0, 0, 2],
        }}
        clear={{ color: '#000000', alpha: 0 }}
      >
        <OrbitControls
          makeDefault
          minDistance={1.4}
          maxDistance={4}
          target={[0, 0, 0]}
          enablePan={false}
        />
        <Scene />
      </CanvasRoot>
    </div>
    </>
  )
}


