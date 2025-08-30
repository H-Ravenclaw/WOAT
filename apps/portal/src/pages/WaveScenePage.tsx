import React from 'react'
import CanvasRoot from '@r3f/core/CanvasRoot'
import WaveScene from '@scenes/wave/Experience'
import TextureScene from '@scenes/texture/Experience'

export default function WaveScenePage() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Wave Scene</h2>
      <p style={{ color: '#667085', marginBottom: 16 }}>以自定义 Shader 渲染的波纹平面示例。</p>
      <div>
        <div style={{ width: "96vw", height: "82vh" }}>
        <CanvasRoot clear={{ color: '#0b0f16', alpha: 1 }}>
          <WaveScene />
        </CanvasRoot>
        <CanvasRoot>
          <TextureScene />
        </CanvasRoot>
        </div>
      </div>
    </div>
  )
}
