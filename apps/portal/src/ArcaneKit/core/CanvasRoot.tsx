import React, { PropsWithChildren, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { PageLoading } from '@woat/shared'

type CanvasClear = {
  color?: THREE.ColorRepresentation
  alpha?: number
}

type CanvasRootProps = PropsWithChildren<{
  clear?: CanvasClear
  /** style for the wrapping container div */
  containerStyle?: React.CSSProperties
} & Omit<React.ComponentProps<typeof Canvas>, 'children'>>

export default function CanvasRoot({
  children,
  clear,
  containerStyle,
  style,
  gl,
  dpr,
  orthographic = true,
  camera,
  onCreated,
  ...rest
}: CanvasRootProps) {
  const defaultCamera = {
    left: 0,
    right: 1,
    top: 1,
    bottom: 0,
    near: 1,
    far: 10,
    zoom: 1,
    position: [0, 0, 1] as [number, number, number],
  }
  // If user passes an actual THREE.Camera instance, forward it directly.
  const defaultOrtho = defaultCamera
  const defaultPerspective = {
    fov: 50,
    near: 0.1,
    far: 1000,
    position: [0, 0, 5] as [number, number, number],
  }
  const cameraProp = (camera && (camera as any).isCamera)
    ? (camera as THREE.Camera)
    : (orthographic
        ? { ...defaultOrtho, ...(camera as object ?? {}) }
        : { ...defaultPerspective, ...(camera as object ?? {}) }
      )
  return (
    <div style={{ width: "100%", height: "100%", borderRadius: 12, overflow: 'hidden', ...containerStyle }}>
      <Canvas
        style={{ background: 'transparent', ...style }}
        gl={{ alpha: true, premultipliedAlpha: true, ...(gl ?? {}) }}
        onCreated={(ctx) => {
          const a = clear?.alpha ?? 1 // 下层设 1，上层仍然 0
          ctx.gl.setClearColor(new THREE.Color(clear?.color ?? '#000000'), a)
          ctx.scene.background = null       // 不用固有背景
          onCreated?.(ctx)
        }}
        dpr={dpr ?? [1, 2]}
        orthographic={orthographic}
        camera={cameraProp as any}
        {...rest}
      >
        <Suspense fallback={<Html center><PageLoading /></Html>}>{children}</Suspense>
      </Canvas>
    </div>
  )
}

