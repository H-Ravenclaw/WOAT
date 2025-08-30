import React from 'react'
import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/visualizingFunctions/Experience'

export default function DarnGridPage() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Visualizing Functions</h2>
      <p style={{ color: '#667085', marginBottom: 16 }}>Select functions to visualizing</p>
      <div style={{ width: "95vw", height: "82vh" }}>
      <CanvasRoot
        orthographic
        camera={{ left: 0, right: 1, top: 1, bottom: 0, near: 0.1, far: 10, position: [0, 0, 1] }}
      >
        <Experience />
      </CanvasRoot>
      </div>
    </div>
  )
}
