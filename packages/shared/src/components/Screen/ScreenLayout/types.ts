import type { ReactNode } from 'react'
import type { IotDataFormatConfig } from '@woat/shared'
import type { DataPoint } from '../DataOverlay/types'

/**
 * 实时数据分组配置
 */
export interface RealtimeGroupConfig {
  /** 分组标题 */
  title: string
  /** 字段列表 */
  fields: string[]
}

/**
 * 图表配置项
 */
export interface ChartConfigItem {
  /** 字段名 */
  field: string
  /** 图表标题（可选） */
  title?: string
  /** 单位（可选） */
  unit?: string
  /** 图表类型 */
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
  /** 预设名称（可选） */
  preset?: string
  /** 对比字段（用于混合图表） */
  compareFields?: {
    upper: string
    lower: string
  }
  /** 其他配置 */
  [key: string]: any
}

/**
 * 页面图表布局配置
 */
export interface PageChartLayout {
  /** 左侧图表配置 */
  left: ChartConfigItem[]
  /** 右侧图表配置 */
  right: ChartConfigItem[]
}

/**
 * 额外内容渲染函数类型
 */
export type ExtraContentRenderer = (
  groupTitle: string, 
  groupIndex: number,
  context: {
    deviceData: any
    realtimeMap: Record<string, any>
    deviceUpdateTime: Date | null
    statusUpdateTime: Date | null
  }
) => ReactNode

/**
 * ScreenLayout 组件属性
 */
export interface ScreenLayoutProps {
  // ========== 页面信息 ==========
  /** 页面标题 */
  title?: string
  /** 页面副标题 */
  subtitle?: string
  
  // ========== 数据配置 ==========
  /** 格式化配置 */
  formatConfig: IotDataFormatConfig
  /** 图表配置 */
  chartConfig: PageChartLayout
  /** 实时数据分组配置 */
  realtimeGroupsConfig: RealtimeGroupConfig[]
  /** 数据点配置（用于中间覆盖层） */
  dataPointsConfig?: DataPoint[]
  
  // ========== 自定义内容插槽 ==========
  /** 头部自定义内容 */
  headerContent?: ReactNode
  /** 中间内容区域（背景图或3D场景） */
  centerContent?: ReactNode
  /** 底部卡片额外内容渲染函数 */
  renderExtraContent?: ExtraContentRenderer
  
  // ========== 样式配置 ==========
  /** 自定义样式类名 */
  className?: string
  /** 是否显示头部 */
  showHeader?: boolean
  /** 是否显示历史记录按钮 */
  showHistoryButton?: boolean
  
  // ========== 回调函数 ==========
  /** 设备数据就绪回调 */
  onDeviceDataReady?: (data: any, keyPoint?: string) => void
  /** 错误回调 */
  onError?: (error: Error) => void
}
