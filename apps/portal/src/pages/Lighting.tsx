import React from 'react'
import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/lighting/Experience'

export default function Lighting() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Darn Grid Shader</h2>
      <p style={{ color: '#667085', marginBottom: 16 }}>Darn Grid Shader</p>
      <div style={{ width: "96vw", height: "82vh" }}>
      <CanvasRoot
        orthographic={false}
        camera={{ fov: 75, near: 0.1, far: 1000, position: [0, 1, 4] }}
      >
        <Experience />
      </CanvasRoot>
      </div>
    </div>
  )
}
