import * as echarts from 'echarts/core'
import type { 
  GridComponentOption,
  TooltipComponentOption,
  LegendComponentOption
} from 'echarts/components'

// 基础数据类型
export interface ChartDataPoint {
  name: string
  value: number
  [key: string]: any
}

export interface SeriesData {
  name: string
  data: ChartDataPoint[]
  type?: string
  [key: string]: any
}

// 图表主题配置
export interface ChartTheme {
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  textColor: string
  gridColor: string
  axisColor: string
  tooltipBg: string
  colors: string[]
}

// 显示选项
export interface DisplayOptions {
  showTitle?: boolean
  title?: string
  showLegend?: boolean
  showTooltip?: boolean
  showGrid?: boolean
  smooth?: boolean
  areaStyle?: boolean
  [key: string]: any
}

// 图表数据结构
export interface ChartData {
  name: string
  unit?: string
  currentValue?: number
  statistics: SeriesData[]
  compareData?: Record<string, ChartData>
}

// 基础图表配置
export interface BaseChartConfig {
  title?: string
  theme?: ChartTheme | 'light' | 'dark'
  grid?: GridComponentOption
  tooltip?: TooltipComponentOption
  legend?: LegendComponentOption
  animation?: boolean
  responsive?: boolean
  displayOptions?: DisplayOptions
}

// 折线图配置
export interface LineChartConfig extends BaseChartConfig {
  smooth?: boolean
  showSymbol?: boolean
  areaStyle?: boolean
  stack?: string
  layout?: string
  force?: {
    repulsion?: number
    gravity?: number
    edgeLength?: number
  }
}

// 柱状图配置
export interface BarChartConfig extends BaseChartConfig {
  stack?: string
  barWidth?: number | string
  barGap?: number | string
  horizontal?: boolean
}

// 饼图配置
export interface PieChartConfig extends BaseChartConfig {
  radius?: string | [string, string]
  roseType?: boolean | 'radius' | 'area'
  type?: 'pie' | 'rose'
}

// 仪表盘配置
export interface GaugeChartConfig extends BaseChartConfig {
  min?: number
  max?: number
  unit?: string
  splitNumber?: number
  startAngle?: number
  endAngle?: number
}

// 混合图表配置
export interface MixedChartConfig extends BaseChartConfig {
  compareFields: {
    upper: string
    lower: string
  }
}

// 图表类型枚举
export enum ChartType {
  LINE = 'line',
  BAR = 'bar',
  PIE = 'pie',
  GAUGE = 'gauge',
  MIXED = 'mixed'
}

// 基础图表组件属性
export interface BaseChartProps {
  type: ChartType
  data: SeriesData[]
  config?: BaseChartConfig
  width?: string | number
  height?: string | number
  theme?: ChartTheme | 'light' | 'dark'
  className?: string
  style?: React.CSSProperties
}

// 对比字段配置
export interface CompareFields {
  upper: string
  lower: string
}

// IoT图表配置
export interface IotChartConfig {
  field: string
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'gauge' | 'mixed'
  compareFields?: CompareFields
  decimalPlaces?: number
  fields?: string[]
}

// IoT图表数据
export interface IotChartData {
  name: string
  unit?: string
  currentValue: number
  statistics: SeriesData[]
  compareData?: Record<string, IotChartData>
}
