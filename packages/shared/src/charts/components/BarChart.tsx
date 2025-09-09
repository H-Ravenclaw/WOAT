import React from 'react'
import { BaseChart } from '../core/BaseChart'
import { ChartType, SeriesData, BarChartConfig } from '../core/types'

export interface BarChartProps {
  data: SeriesData[]
  config?: BarChartConfig
  width?: string | number
  height?: string | number
  theme?: 'light' | 'dark' | 'photovoltaic'
  className?: string
  style?: React.CSSProperties
  stack?: string
  barWidth?: number | string
  horizontal?: boolean
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  config = {},
  stack,
  barWidth,
  horizontal = false,
  ...props
}) => {
  const barConfig: BarChartConfig = {
    ...config,
    stack,
    barWidth,
    horizontal
  }

  return (
    <BaseChart
      type={ChartType.BAR}
      data={data}
      config={barConfig}
      {...props}
    />
  )
}
