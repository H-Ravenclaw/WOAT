import React from 'react'
import { BaseChart, BaseChartProps } from './BaseChart'
import { ChartType, LineChartConfig } from '../../types'

export interface LineChartProps extends Omit<BaseChartProps, 'type' | 'config'> {
  config?: LineChartConfig
  smooth?: boolean
  showSymbol?: boolean
  areaStyle?: boolean
  stack?: string
}

export const LineChart: React.FC<LineChartProps> = ({
  config = {},
  smooth = true,
  showSymbol = false,
  areaStyle = false,
  stack,
  ...baseProps
}) => {
  const lineConfig: LineChartConfig = {
    ...config,
    smooth,
    showSymbol,
    areaStyle,
    stack
  }

  return (
    <BaseChart
      {...baseProps}
      type={ChartType.LINE}
      config={lineConfig}
    />
  )
}
