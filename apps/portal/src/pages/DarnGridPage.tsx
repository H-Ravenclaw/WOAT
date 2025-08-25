import React from 'react'
import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/darngrid/Experience'

export default function DarnGridPage() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Darn Grid Shader</h2>
      <p style={{ color: '#667085', marginBottom: 16 }}>Darn Grid Shader</p>
      <CanvasRoot>
        <Experience />
      </CanvasRoot>
    </div>
  )
}
