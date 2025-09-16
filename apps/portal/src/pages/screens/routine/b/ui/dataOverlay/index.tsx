import React from 'react'
import { DeviceAttr } from '@shared/services/iot'
import styles from './style.module.scss'

interface DataPoint {
  id: string
  field: string
  x: number // 百分比位置 0-100
  y: number // 百分比位置 0-100
  theme?: 'purple' | 'blue' | 'cyan' | 'orange' | 'red' | 'green'
}

interface DataOverlayProps {
  realtimeMap?: Record<string, DeviceAttr>
  dataPoints: DataPoint[]
}

export default function DataOverlay({ realtimeMap, dataPoints }: DataOverlayProps) {
  if (!realtimeMap) {
    return null
  }

  return (
    <div className={styles.overlay}>
      {dataPoints.map((point) => {
        const data = realtimeMap[point.field]
        if (!data) return null
        
        return (
          <div
            key={point.id}
            className={styles.dataPoint}
            data-theme={point.theme || 'blue'}
            style={{
              left: `${point.x}%`,
              top: `${point.y}%`,
            }}
          >
            <div className={styles.value}>
              {data.value || '--'}
              {data.unit && <span className={styles.unit}>{data.unit}</span>}
            </div>
            <div className={styles.label}>
              {data.name || point.field}
            </div>
            <div className={styles.pulse}></div>
          </div>
        )
      })}
    </div>
  )
}
