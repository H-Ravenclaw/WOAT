import React from 'react'
import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/SDF/Experience'

export default function SDF() {
  return (
    <div style={{ padding: 24 }}>
      <h2>SDF</h2>
      <p style={{ color: '#667085', marginBottom: 16 }}>Signed Distance Function</p>
      <div style={{ width: "58vw", height: "84vh" }}>
      <CanvasRoot
        containerStyle={{ background: '#f5f7fa' }}
        clear={{ color: '#000000', alpha: 0 }}
        orthographic
        camera={{ left: 0, right: 1, top: 1, bottom: 0, near: 0.1, far: 10, position: [0, 0, 1] }}
      >
        <Experience />
      </CanvasRoot>
      </div>
    </div>
  )
}
