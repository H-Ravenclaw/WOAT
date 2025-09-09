import React from 'react'
import { BaseChart } from '../core/BaseChart'
import { ChartType, SeriesData, GaugeChartConfig } from '../core/types'

export interface GaugeChartProps {
  data: SeriesData[]
  config?: GaugeChartConfig
  width?: string | number
  height?: string | number
  theme?: 'light' | 'dark' | 'photovoltaic'
  className?: string
  style?: React.CSSProperties
  min?: number
  max?: number
  unit?: string
  splitNumber?: number
  startAngle?: number
  endAngle?: number
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  data,
  config = {},
  min = 0,
  max = 100,
  unit = '',
  splitNumber = 10,
  startAngle,
  endAngle,
  ...props
}) => {
  const gaugeConfig: GaugeChartConfig = {
    ...config,
    min,
    max,
    unit,
    splitNumber,
    startAngle,
    endAngle
  }

  return (
    <BaseChart
      type={ChartType.GAUGE}
      data={data}
      config={gaugeConfig}
      {...props}
    />
  )
}
