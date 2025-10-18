import type { DeviceAttr } from '@woat/shared'

export type DataPointTheme = 'blue' | 'cyan' | 'yellow' | 'orange' | 'green' | 'purple'

export interface DataPoint {
  /** 唯一标识 */
  id: string
  /** 字段名（对应 realtimeMap 的 key） */
  field: string
  /** X 轴位置（百分比 0-100） */
  x: number
  /** Y 轴位置（百分比 0-100） */
  y: number
  /** 主题颜色 */
  theme?: DataPointTheme
  /** 自定义标签（可选） */
  label?: string
}

export interface DataOverlayProps {
  /** 实时数据映射 */
  realtimeMap?: Record<string, DeviceAttr>
  /** 数据点配置数组 */
  dataPoints: DataPoint[]
}
