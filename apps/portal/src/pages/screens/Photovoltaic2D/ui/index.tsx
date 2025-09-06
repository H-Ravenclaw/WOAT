import { useEffect, useMemo } from 'react'
import { useIotDeviceManager, useIotChartsData } from '@shared/hooks'
import { IotChart } from '@shared/charts'
import Header from "./header"
import styles from './style.module.scss'
import { photovoltaicChartConfig } from '../config/chartConfig'

export default function PhotovoltaicUI() {
  const {
    deviceData,
    keyPoint,
    loading: deviceLoading,
    error: deviceError,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    onStatusChange: (status) => {
      console.log('Device status changed:', status)
    },
    onRealtimeData: (data) => {
      console.log('Realtime data updated:', data)
    },
    onError: (error) => {
      console.error('IoT device error:', error)
    }
  })

  // 合并所有字段配置
  const allFields = useMemo(() => [
    ...photovoltaicChartConfig.left,
    ...photovoltaicChartConfig.right
  ], [])

  // 统一获取所有图表数据
  const {
    chartsData,
    loading: chartsLoading,
    error: chartsError,
    refetch
  } = useIotChartsData({
    deviceData,
    fields: allFields,
    autoFetch: true,
    onError: (error) => {
      console.error('Charts data error:', error)
    }
  })
  console.log("chartsData", chartsData)

  const loading = deviceLoading || chartsLoading
  const error = deviceError || chartsError

  if (loading) {
    return (
      <div className={styles.ui}>
        <div className={styles.loading}>加载设备数据中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.ui}>
        <div className={styles.error}>
          设备数据加载失败: {error.message}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.ui}>
      <Header />

      <div className={styles.sectionMiddle}>
        <div className={styles.sectionMiddleLeft}>
          {photovoltaicChartConfig.left.map((chartConfig) => {
            const chartData = chartsData[chartConfig.field]
            if (!chartData) return null
            
            return (
              <div key={chartConfig.field} className={styles.sectionBlock}>
                <IotChart
                  config={chartConfig}
                  data={chartData}
                />
              </div>
            )
          })}
        </div>
        <div className={styles.sectionMiddleCenter}>
          <img src="/ui/center-bg.png" />
        </div>
        <div className={styles.sectionMiddleRight}>
          {photovoltaicChartConfig.right.map((chartConfig) => {
            const chartData = chartsData[chartConfig.field]
            if (!chartData) return null
            
            return (
              <div key={chartConfig.field} className={styles.sectionBlock}>
                <IotChart
                  config={chartConfig}
                  data={chartData}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}