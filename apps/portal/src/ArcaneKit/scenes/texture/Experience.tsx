import React, { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader } from '@react-three/fiber'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { useControls } from 'leva'
import vertex from './shaders/basic.vert'
import fragment from './shaders/texture.frag'

export default function Experience() {
  const texture = useLoader(THREE.TextureLoader, `${import.meta.env.BASE_URL}textures/test.jpg`)
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  // const texture = useLoader(THREE.TextureLoader, "/textures/Wood090A_4K-JPG/Wood090A_4K-JPG_Color.jpg")
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const planeRef = useRef<THREE.Mesh>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#48a6ff') },
    uFreq: { value: 10.0 },
    uAmp: { value: 0.5 },
    uSpeed: { value: 1.5 },
    uTexture: { value: texture },
  }), [])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    }
  })

  const { frequency, amplitude, speed, color } = useControls('Texture', {
    frequency: { value: uniforms.uFreq.value as number, min: 0, max: 40, step: 0.1 },
    amplitude: { value: uniforms.uAmp.value as number, min: 0, max: 1.5, step: 0.01 },
    speed: { value: uniforms.uSpeed.value as number, min: 0, max: 5, step: 0.01 },
    color: { value: `#${(uniforms.uColor.value as THREE.Color).getHexString()}` },
  })

  useEffect(() => { uniforms.uFreq.value = frequency }, [frequency, uniforms])
  useEffect(() => { uniforms.uAmp.value = amplitude }, [amplitude, uniforms])
  useEffect(() => { uniforms.uSpeed.value = speed }, [speed, uniforms])
  useEffect(() => { (uniforms.uColor.value as THREE.Color).set(color) }, [color, uniforms])

  useEffect(() => {
    if (planeRef.current) {

      const colors = [
        new THREE.Color(0xff0000),
        new THREE.Color(0x00ff00),
        new THREE.Color(0x0000ff),
        new THREE.Color(0xffffff),
      ]
      const arr = colors.map(item => item.toArray()).flat()

      planeRef.current.geometry.setAttribute("colors", new THREE.Float32BufferAttribute(arr, 3))
    }
  }, [ planeRef ])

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
        />
      </mesh>
      <Controls />
    </>
  )
}

