import React, { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader } from '@react-three/fiber'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { Pane } from 'tweakpane'
import { mountDraggablePane } from '@r3f/ui/pane'
import logger from "@shared/core/logger"
import vertex from './shaders/basic.vert'
import fragment from './shaders/texture.frag'

export default function Experience() {
  const texture = useLoader(THREE.TextureLoader, "/textures/test.jpg")
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  // const texture = useLoader(THREE.TextureLoader, "/textures/Wood090A_4K-JPG/Wood090A_4K-JPG_Color.jpg")
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const paneRef = useRef<Pane | null>(null)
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
      // logger.info("uniforms", materialRef.current.uniforms)
    }
  })

  useEffect(() => {
    if (planeRef.current) {
      logger.info(planeRef.current.geometry)

      const colors = [
        new THREE.Color(0xff0000),
        new THREE.Color(0x00ff00),
        new THREE.Color(0x0000ff),
        new THREE.Color(0xffffff),
      ]
      const arr = colors.map(item => item.toArray()).flat()
      logger.info("flat", arr)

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
