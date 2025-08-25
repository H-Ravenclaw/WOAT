import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Lights } from '@r3f/core/Lights'
import { Controls } from '@r3f/core/Controls'
import { Pane } from 'tweakpane'
import { mountDraggablePane } from '@r3f/ui/pane'
import vertex from '@scenes/wave/shaders/basic.vert'
import fragment from '@scenes/wave/shaders/wave.frag'

export default function Experience() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const paneRef = useRef<Pane | null>(null)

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

  React.useEffect(() => {
    if (paneRef.current) return
    const { pane, dispose } = mountDraggablePane({
      top: 16,
      right: 30,
      zIndex: 9999,
      handleText: 'drag',
      setup: (p: Pane) => {
        const params = {
          frequency: uniforms.uFreq.value,
          amplitude: uniforms.uAmp.value,
          speed: uniforms.uSpeed.value,
          color: `#${uniforms.uColor.value.getHexString()}`,
        }
        ;(p as any).addBinding(params, 'frequency', { min: 0.0, max: 40.0, step: 0.1 }).on('change', (ev: { value: number }) => {
          uniforms.uFreq.value = ev.value
        })
        ;(p as any).addBinding(params, 'amplitude', { min: 0.0, max: 1.5, step: 0.01 }).on('change', (ev: { value: number }) => {
          uniforms.uAmp.value = ev.value
        })
        ;(p as any).addBinding(params, 'speed', { min: 0.0, max: 5.0, step: 0.01 }).on('change', (ev: { value: number }) => {
          uniforms.uSpeed.value = ev.value
        })
        ;(p as any).addBinding(params, 'color', { view: 'color' }).on('change', (ev: { value: string }) => {
          const hex = ev.value
          uniforms.uColor.value.set(hex)
        })
      },
    })
    paneRef.current = pane
    return () => {
      dispose()
      paneRef.current = null
    }
  }, [uniforms])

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
