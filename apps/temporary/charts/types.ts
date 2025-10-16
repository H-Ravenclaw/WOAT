import * as echarts from 'echarts/core'
import type { 
  GridComponentOption,
  TooltipComponentOption,
  LegendComponentOption
} from 'echarts/components'

// 基础数据类型
export interface ChartDataPoint {
  name: string
  value: number | string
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
  [key: string]: string
}

// 图表配置选项
export interface BaseChartConfig {
  title?: string
  theme?: ChartTheme
  grid?: GridComponentOption
  tooltip?: TooltipComponentOption
  legend?: LegendComponentOption
  animation?: boolean
  responsive?: boolean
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

// 仪表盘配置
export interface GaugeChartConfig extends BaseChartConfig {
  min?: number
  max?: number
  unit?: string
  splitNumber?: number
  startAngle?: number
  endAngle?: number
}

// 柱状图配置
export interface BarChartConfig extends BaseChartConfig {
  stack?: string
  barWidth?: number | string
  barGap?: number | string
}

// 饼图配置
export interface PieChartConfig extends BaseChartConfig {
  radius?: string | [string, string]
  roseType?: boolean | 'radius' | 'area'
}

// 图表类型枚举
export enum ChartType {
  LINE = 'line',
  BAR = 'bar',
  PIE = 'pie',
  GAUGE = 'gauge'
}

// 图表配置工厂接口
export interface ChartConfigFactory {
  createLineChart(config: LineChartConfig, data: SeriesData[]): echarts.EChartsCoreOption
  createBarChart(config: BarChartConfig, data: SeriesData[]): echarts.EChartsCoreOption
  createPieChart(config: PieChartConfig, data: SeriesData[]): echarts.EChartsCoreOption
  createGaugeChart(config: GaugeChartConfig, value: number): echarts.EChartsCoreOption
}
