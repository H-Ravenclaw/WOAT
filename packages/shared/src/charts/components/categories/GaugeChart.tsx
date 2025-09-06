import React from 'react'
import { BaseChart, BaseChartProps } from './BaseChart'
import { ChartType, GaugeChartConfig, SeriesData } from '../../types'

export interface GaugeChartProps extends Omit<BaseChartProps, 'type' | 'config' | 'data'> {
  value: number
  config?: GaugeChartConfig
  min?: number
  max?: number
  unit?: string
  label?: string
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  config = {},
  min = 0,
  max = 100,
  unit = '',
  label = '',
  ...baseProps
}) => {
  const gaugeConfig: GaugeChartConfig = {
    ...config,
    min,
    max,
    unit
  }

  // 将单个值转换为 SeriesData 格式
  const data: SeriesData[] = [{
    name: label,
    data: [{ name: label, value }]
  }]

  return (
    <BaseChart
      {...baseProps}
      type={ChartType.GAUGE}
      config={gaugeConfig}
      data={data}
    />
  )
}
