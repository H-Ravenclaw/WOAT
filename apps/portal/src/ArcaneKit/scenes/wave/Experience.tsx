import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { useControls } from 'leva'
import vertex from '@scenes/wave/shaders/basic.vert'
import fragment from '@scenes/wave/shaders/wave.frag'

export default function Experience() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#48a6ff') },
    uFreq: { value: 10.0 },
    uAmp: { value: 0.5 },
    uSpeed: { value: 1.5 },
  }), [])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    }
  })

  const { frequency, amplitude, speed, color } = useControls('Wave', {
    frequency: { value: uniforms.uFreq.value as number, min: 0, max: 40, step: 0.1 },
    amplitude: { value: uniforms.uAmp.value as number, min: 0, max: 1.5, step: 0.01 },
    speed: { value: uniforms.uSpeed.value as number, min: 0, max: 5, step: 0.01 },
    color: { value: `#${(uniforms.uColor.value as THREE.Color).getHexString()}` },
  })

  React.useEffect(() => { uniforms.uFreq.value = frequency }, [frequency, uniforms])
  React.useEffect(() => { uniforms.uAmp.value = amplitude }, [amplitude, uniforms])
  React.useEffect(() => { uniforms.uSpeed.value = speed }, [speed, uniforms])
  React.useEffect(() => { (uniforms.uColor.value as THREE.Color).set(color) }, [color, uniforms])

  return (
    <>
      <Lights />
      <mesh rotation={[-0.4, 0, 0]}>
        <planeGeometry args={[2.5, 2.5, 64, 64]} />
        <shaderMaterial ref={materialRef} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
      </mesh>
      <Controls />
    </>
  )
}

