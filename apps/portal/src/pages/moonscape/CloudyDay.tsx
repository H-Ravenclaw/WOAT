import React from 'react'
import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/cloudyday/Experience'

export default function SDF() {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
    <CanvasRoot
      containerStyle={{ background: '#f5f7fa' }}
      clear={{ color: '#000000', alpha: 0 }}
      orthographic
      camera={{ left: 0, right: 1, top: 1, bottom: 0, near: 0.1, far: 2, position: [0, 0, 1] }}
    >
      <Experience />
    </CanvasRoot>
    </div>
  )
}