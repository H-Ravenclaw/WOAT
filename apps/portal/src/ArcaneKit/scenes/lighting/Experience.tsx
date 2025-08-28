import React, { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { useLoader, useFrame, useThree } from '@react-three/fiber'
import { useCubeTexture } from '@react-three/drei'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { useControls } from 'leva'
import vertex from './shaders/basic.vert'
import fragment from './shaders/lighting.frag'


export default function Experience() {
  const { scene } = useThree();

  const cubeTexture = useCubeTexture(
    [
      'px.png',
      'nx.png',
      'py.png',
      'ny.png',
      'pz.png',
      'nz.png',
    ],
    { path: '/textures/bambanani_sunset_1024/' }
  )
  scene.background = cubeTexture
  scene.environment = cubeTexture

  const model = useLoader(GLTFLoader, "/models/Suzanne/Suzanne.gltf")

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#48a6ff') },
    uFreq: { value: 10.0 },
    uAmp: { value: 0.5 },
    uSpeed: { value: 1.5 },
    uSpecularMap: { value: scene.background }
  }), [])

  useEffect(() => {
    model.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          uniforms: uniforms,
        })
      }
    })
  }, [ model ])


  useFrame((state) => {
    uniforms.uTime.value = state.clock.getElapsedTime()
  })

  return (
    <>
    {/* <Lights /> */}
    {/* <primitive
      object={ model.scene }
      scale={ 1.0 }
    /> */}
    <mesh>
      <icosahedronGeometry args={[ 1, 128 ]} />
      <shaderMaterial
        vertexShader={ vertex }
        fragmentShader={ fragment }
        uniforms={ uniforms }
      />
    </mesh>
    <Controls />
    </>
  )
}


