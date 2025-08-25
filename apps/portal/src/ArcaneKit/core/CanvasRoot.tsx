import React, { PropsWithChildren, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { PageLoading } from '@shared'

type CanvasClear = {
  color?: THREE.ColorRepresentation
  alpha?: number
}

type CanvasRootProps = PropsWithChildren<{
  clear?: CanvasClear
}>

export default function CanvasRoot({ children, clear }: CanvasRootProps) {
  return (
    <div style={{ height: '70vh', borderRadius: 12, overflow: 'hidden' }}>
      <Canvas
        style={{ background: 'transparent' }}
        gl={{ alpha: true, premultipliedAlpha: true }}
        onCreated={({ gl, scene }) => {
          const a = clear?.alpha ?? 1 // 下层设 1，上层仍然 0
          gl.setClearColor(new THREE.Color(clear?.color ?? '#000000'), a)
          scene.background = null       // 不用固有背景
        }}
        dpr={[1, 2]}
        orthographic
        camera={{
          left: 0,            // width / -2
          right: 1,           // width / 2
          top: 1,             // height / 2
          bottom: 0,          // height / -2
          near: 1,
          far: 10,
          zoom: 1,             // 提高清晰度/拉近视图可加大 zoom
          position: [0, 0, 1]
        }}
      >
        <Suspense fallback={<Html center><PageLoading /></Html>}>{children}</Suspense>
      </Canvas>
    </div>
  )
}
