import React from 'react'

export function Lights() {
  return (
    <>
      <color attach="background" args={[0.02, 0.02, 0.03]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 3, 2]} intensity={1.2} />
    </>
  )
}
