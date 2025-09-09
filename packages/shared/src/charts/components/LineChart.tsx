import React from 'react'
import { BaseChart } from '../core/BaseChart'
import { ChartType, SeriesData, LineChartConfig } from '../core/types'

export interface LineChartProps {
  data: SeriesData[]
  config?: LineChartConfig
  width?: string | number
  height?: string | number
  theme?: 'light' | 'dark' | 'photovoltaic'
  className?: string
  style?: React.CSSProperties
  smooth?: boolean
  showSymbol?: boolean
  areaStyle?: boolean
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  config = {},
  smooth = false,
  showSymbol = true,
  areaStyle = false,
  ...props
}) => {
  const lineConfig: LineChartConfig = {
    ...config,
    displayOptions: {
      ...config.displayOptions,
      smooth,
      showSymbol,
      areaStyle
    }
  }

  return (
    <BaseChart
      type={ChartType.LINE}
      data={data}
      config={lineConfig}
      {...props}
    />
  )
}
