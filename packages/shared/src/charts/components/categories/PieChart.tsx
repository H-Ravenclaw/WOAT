import React from 'react'
import { BaseChart } from './BaseChart'
import { SeriesData, PieChartConfig, ChartType } from '../../types'
import { ThemeName } from '../../themes'

export interface PieChartProps {
  data: SeriesData[]
  theme?: ThemeName
  config?: Partial<PieChartConfig>
  style?: React.CSSProperties
  className?: string
}

export function PieChart({ 
  data, 
  theme, 
  config = {}, 
  style, 
  className 
}: PieChartProps) {
  return (
    <BaseChart
      type={ChartType.PIE}
      data={data}
      theme={theme}
      config={config}
      style={style}
      className={className}
    />
  )
}
