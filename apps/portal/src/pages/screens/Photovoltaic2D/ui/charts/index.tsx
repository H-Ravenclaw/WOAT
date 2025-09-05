import React, { useState, useEffect } from 'react'
import { LineChart, GaugeChart, SeriesData, getPreset } from '@shared/charts'
import styles from './style.module.scss'

// 模拟光伏数据
const generateMockData = (): SeriesData[] => {
  const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`)
  const powerData = hours.map((hour, index) => {
    // 模拟光伏发电曲线（白天高，夜晚低）
    const baseValue = Math.sin((index - 6) * Math.PI / 12) * 50 + 50
    const value = Math.max(0, baseValue + Math.random() * 20 - 10)
    return { name: hour, value: Math.round(value * 100) / 100 }
  })

  const efficiencyData = hours.map((hour, index) => {
    const baseValue = Math.sin((index - 6) * Math.PI / 12) * 30 + 70
    const value = Math.max(0, Math.min(100, baseValue + Math.random() * 10 - 5))
    return { name: hour, value: Math.round(value * 100) / 100 }
  })

  return [
    { name: '发电功率', data: powerData },
    { name: '转换效率', data: efficiencyData }
  ]
}

export default function Chart() {
  const [chartData, setChartData] = useState<SeriesData[]>([])
  const [currentPower, setCurrentPower] = useState(0)
  const [currentEfficiency, setCurrentEfficiency] = useState(0)

  useEffect(() => {
    const data = generateMockData()
    setChartData(data)
    
    // 获取当前时刻的数据
    const currentHour = new Date().getHours()
    const powerValue = data[0].data[currentHour]?.value || 0
    const efficiencyValue = data[1].data[currentHour]?.value || 0
    
    setCurrentPower(typeof powerValue === 'number' ? powerValue : 0)
    setCurrentEfficiency(typeof efficiencyValue === 'number' ? efficiencyValue : 0)

    // 模拟实时数据更新
    const interval = setInterval(() => {
      const newData = generateMockData()
      setChartData(newData)
      
      const newPower = newData[0].data[currentHour]?.value || 0
      const newEfficiency = newData[1].data[currentHour]?.value || 0
      
      setCurrentPower(typeof newPower === 'number' ? newPower : 0)
      setCurrentEfficiency(typeof newEfficiency === 'number' ? newEfficiency : 0)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  // 使用预设配置
  const trendConfig = getPreset('photovoltaicTrend')
  const powerGaugeConfig = getPreset('powerGauge')
  const efficiencyGaugeConfig = getPreset('efficiencyGauge')

  return (
    <div className={styles.chart}>
      <div className={styles.chartTitle}>光伏发电监控</div>
      
      <div className={styles.chartGrid}>
        {/* 发电趋势图 - 使用预设配置 */}
        <div className={styles.chartSection}>
          <h4>24小时发电趋势</h4>
          <LineChart
            {...trendConfig}
            data={chartData}
          />
        </div>
      </div>
    </div>
  )
}