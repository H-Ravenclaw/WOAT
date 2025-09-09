import React from 'react'
import { BaseChart } from '../core/BaseChart'
import { ChartType, SeriesData, MixedChartConfig, CompareFields } from '../core/types'

export interface MixedChartProps {
  data: SeriesData[]
  config?: MixedChartConfig
  width?: string | number
  height?: string | number
  theme?: 'light' | 'dark' | 'photovoltaic'
  className?: string
  style?: React.CSSProperties
  compareFields: CompareFields
}

export const MixedChart: React.FC<MixedChartProps> = ({
  data,
  config = {},
  compareFields,
  ...props
}) => {
  const mixedConfig: MixedChartConfig = {
    ...config,
    compareFields
  }

  return (
    <BaseChart
      type={ChartType.MIXED}
      data={data}
      config={mixedConfig}
      {...props}
    />
  )
}
