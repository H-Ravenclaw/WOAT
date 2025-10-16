import React, { useMemo } from 'react'
import { LineChart, SeriesData, getPreset } from '@woat/shared'
import { StatisticsData } from '@woat/shared'
import styles from './style.module.scss'

interface ChartProps {
  statistics?: StatisticsData[] | null
}

export default function Chart({ statistics }: ChartProps) {
  const chartData = useMemo((): SeriesData[] => {
    if (!statistics || !Array.isArray(statistics) || statistics.length === 0) {
      return [{ name: '暂无数据', data: [] }]
    }

    const data = statistics.map(item => ({
      name: item.time,
      value: item.averValue
    })).sort((a, b) => a.name.localeCompare(b.name))

    return [{
      name: statistics[0]?.fieldName || statistics[0]?.fileName || 'jk022',
      data
    }]
  }, [statistics])

  const currentValue = useMemo(() => {
    if (!statistics || !Array.isArray(statistics) || statistics.length === 0) return 0
    const sortedData = [...statistics].sort((a, b) => b.time.localeCompare(a.time))
    return sortedData[0]?.averValue || 0
  }, [statistics])

  const unit = (Array.isArray(statistics) && statistics.length > 0) ? statistics[0]?.unit || '' : ''
  const trendConfig = getPreset('photovoltaicTrend')

  return (
    <div className={styles.chart}>
      <div className={styles.chartGrid}>
        <div>
          <h4>24小时趋势 {unit && `(${unit})`}</h4>
          <div className={styles.chartSection}>
            <LineChart {...trendConfig} data={chartData} />
          </div>
          <div className={styles.currentValue}>
            当前值: {currentValue.toFixed(2)} {unit}
          </div>
        </div>
      </div>
    </div>
  )
}