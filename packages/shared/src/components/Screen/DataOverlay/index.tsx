import React from 'react'
import styles from './style.module.scss'
import type { DataOverlayProps } from './types'

/**
 * 数据点覆盖层组件
 * 用于在图片或背景上叠加显示实时数据点
 */
export function DataOverlay({ realtimeMap, dataPoints }: DataOverlayProps) {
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
              {data.value ?? '--'}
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

export default DataOverlay
