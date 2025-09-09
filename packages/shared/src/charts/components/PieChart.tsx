import React from 'react'
import { BaseChart } from '../core/BaseChart'
import { ChartType, SeriesData, PieChartConfig } from '../core/types'

export interface PieChartProps {
  data: SeriesData[]
  config?: PieChartConfig
  width?: string | number
  height?: string | number
  theme?: 'light' | 'dark' | 'photovoltaic'
  className?: string
  style?: React.CSSProperties
  radius?: string | [string, string]
  roseType?: boolean | 'radius' | 'area'
  type?: 'pie' | 'rose'
}

export const PieChart: React.FC<PieChartProps> = ({
  data,
  config = {},
  radius = ['40%', '70%'],
  roseType = false,
  type = 'pie',
  ...props
}) => {
  const pieConfig: PieChartConfig = {
    ...config,
    radius,
    roseType,
    type,
    displayOptions: {
      ...config.displayOptions,
      roseType: roseType || type === 'rose'
    }
  }

  return (
    <BaseChart
      type={ChartType.PIE}
      data={data}
      config={pieConfig}
      {...props}
    />
  )
}
