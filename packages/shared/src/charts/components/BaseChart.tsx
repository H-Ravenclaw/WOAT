import React, { useEffect } from 'react'
import { useECharts } from '../hooks/useECharts'
import { chartConfigFactory } from '../configFactory'
import { ChartType, SeriesData, BaseChartConfig, ChartTheme } from '../types'
import { ThemeName, getTheme } from '../themes'

export interface BaseChartProps {
  type: ChartType
  data: SeriesData[]
  config?: BaseChartConfig
  theme?: ThemeName | ChartTheme
  width?: string | number
  height?: string | number
  className?: string
  style?: React.CSSProperties
  onChartReady?: (chartInstance: any) => void
}

export const BaseChart: React.FC<BaseChartProps> = ({
  type,
  data,
  config = {},
  theme = 'default',
  width = "100%",
  height = "250px",
  className,
  style,
  onChartReady
}) => {
  const { chartRef, chartInstance, setOption, isReady } = useECharts({
    theme: typeof theme === 'string' ? theme : undefined,
    width,
    height
  })

  useEffect(() => {
    if (!isReady || !data.length) return

    // 将主题传递给配置
    const configWithTheme = {
      ...config,
      theme: typeof theme === 'string' ? getTheme(theme) : theme
    }

    let option
    switch (type) {
      case ChartType.LINE:
        option = chartConfigFactory.createLineChart(configWithTheme, data)
        break
      case ChartType.BAR:
        option = chartConfigFactory.createBarChart(configWithTheme, data)
        break
      case ChartType.PIE:
        option = chartConfigFactory.createPieChart(configWithTheme, data)
        break
      case ChartType.GAUGE:
        // 仪表盘需要单个数值
        const value = typeof data[0]?.data[0]?.value === 'number' ? data[0].data[0].value : 0
        option = chartConfigFactory.createGaugeChart(configWithTheme, value)
        break
      default:
        return
    }

    setOption(option)
    
    if (onChartReady && chartInstance.current) {
      onChartReady(chartInstance.current)
    }
  }, [type, data, config, theme, isReady, setOption, onChartReady, chartInstance])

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
