import React, { useRef, useEffect } from 'react'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { 
  LineChart as ELineChart, 
  BarChart as EBarChart, 
  PieChart as EPieChart, 
  GaugeChart as EGaugeChart,
  GraphChart as EGraphChart
} from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  ToolboxComponent
} from 'echarts/components'
import { ChartType, SeriesData, ChartTheme } from '../../types'
import { chartConfigFactory } from '../../configFactory'
import { getTheme, ThemeName } from '../../themes'

// 注册必要的组件
echarts.use([
  CanvasRenderer,
  ELineChart,
  EBarChart,
  EPieChart,
  EGaugeChart,
  EGraphChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  ToolboxComponent
])

export interface BaseChartProps {
  type: ChartType
  data: SeriesData[]
  config?: any
  width?: string | number
  height?: string | number
  theme?: ThemeName | ChartTheme
  className?: string
  style?: React.CSSProperties
}

export const BaseChart: React.FC<BaseChartProps> = ({
  type,
  data,
  config = {},
  width = '100%',
  height = '300px',
  theme = 'dark',
  className,
  style
}) => {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    // 初始化图表
    chartInstance.current = echarts.init(chartRef.current)

    return () => {
      chartInstance.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!chartInstance.current || !data || data.length === 0) return

    let option: echarts.EChartsCoreOption

    // 安全处理：若传入的 title 为字符串，避免传给 ECharts 导致错误
    const safeConfig: any = (typeof (config as any)?.title === 'string')
      ? { ...(config as any), title: undefined }
      : config

    // 根据图表类型生成配置（保留工厂的主题与默认样式）
    switch (type) {
      case ChartType.LINE:
        option = chartConfigFactory.createLineChart({ ...safeConfig, theme }, data)
        break
      case ChartType.BAR:
        option = chartConfigFactory.createBarChart({ ...safeConfig, theme }, data)
        break
      case ChartType.PIE:
        option = chartConfigFactory.createPieChart({ ...safeConfig, theme }, data)
        break
      case ChartType.GAUGE:
        const value = data[0]?.data[0]?.value || 0
        option = chartConfigFactory.createGaugeChart({ ...safeConfig, theme }, Number(value))
        break
      default:
        option = chartConfigFactory.createLineChart({ ...safeConfig, theme }, data)
    }

    chartInstance.current.setOption(option, true)
  }, [type, data, config, theme])

  useEffect(() => {
    const handleResize = () => {
      chartInstance.current?.resize()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div
      ref={chartRef}
      className={className}
      style={{
        width,
        height,
        ...style
      }}
    />
  )
}

export default BaseChart
