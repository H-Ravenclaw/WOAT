import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader } from '@react-three/fiber'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { useControls } from 'leva'
import vertex from './shaders/basic.vert'
import fragment from './shaders/basic.frag'

export default function Experience() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uFunction: { value: 0 as number },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
  }), [])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    }
  })

  const { fn } = useControls('Visualizing Functions', {
    fn: {
      options: {
        mix: 0, smoothstep: 1, step: 2, min: 3, max: 4, clamp: 5, inverseLerp: 6,
        sqrt: 7, pow: 8, curve: 9, length: 10, dot: 11,
        abs: 12, floor: 13, ceil: 14, round: 15, fract: 16, mod: 17, sin: 18, cos: 19,
      },
      value: 0,
    },
  })

  useEffect(() => { uniforms.uFunction.value = fn as number }, [fn, uniforms])
  useEffect(() => {
    window.addEventListener("resize", () => {
      uniforms.uResolution.value = new THREE.Vector2(window.innerWidth, window.innerHeight)
    })
  }, [])

  return (
    <>
      <Lights />
      <mesh rotation={[0, 0, 0]} position={[0.5, 0.5, 0]}>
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


