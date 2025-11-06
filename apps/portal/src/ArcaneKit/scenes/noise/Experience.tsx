import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader } from '@react-three/fiber'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { useControls } from 'leva'
import vertex from './shaders/basic.vert'
import fragment from './shaders/basic.frag'

export default function Experience() {
  const texture = useLoader(THREE.TextureLoader, `${import.meta.env.BASE_URL}textures/day.jpg`)
  // const texture = useLoader(THREE.TextureLoader, "/textures/sampler.png")
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;

  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const planeRef = useRef<THREE.Mesh>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uTexture: { value: texture },
    uSmapleNoise: { value: 2 },
    uWarpingNoise: { value: 1 },
    uOutputNoise: { value: 8 },
  }), [])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    }
  })

  useEffect(() => {
    window.addEventListener("resize", () => {
      uniforms.uResolution.value = new THREE.Vector2(window.innerWidth, window.innerHeight)
    })
  }, [])

  return (
    <>
      <Lights />
      <mesh rotation={[0, 0, 0]} position={[0.5, 0.5, 0]} ref={ planeRef }>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          key={`${vertex}-${fragment}`}
          ref={materialRef}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          // side={ THREE.DoubleSide }
        />
      </mesh>
      <Controls />
    </>
  )
}


