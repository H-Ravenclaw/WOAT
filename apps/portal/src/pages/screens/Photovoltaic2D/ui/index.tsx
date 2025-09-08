import { useEffect, useMemo } from 'react'
import { useIotDeviceManager, useIotChartsData, useRealtimeCompareDataInjector, useHistoryRecordsController } from '@shared/hooks'
import { IotChart } from '@shared/charts'
import Header from "./header"
import styles from './style.module.scss'
import { photovoltaicChartConfig } from '../config/chartConfig'
import HistoryRecordsModal from '../../../../components/HistoryRecordsModal'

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
  console.log("realtimeMap", realtimeMap)

  // 使用可复用的注入器，得到各图表的最终数据（包含多字段 compareData）
  const { effectiveDataMap } = useRealtimeCompareDataInjector({
    chartConfigs: photovoltaicChartConfig,
    chartsData,
    deviceData,
    realtimeMap,
  })

  // 历史数据：使用 headless 控制器统一管理
  const history = useHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint,
    defaultRangeHours: 24,
    onError: (e) => console.error('Records error:', e)
  })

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
            const effectiveData = effectiveDataMap[chartConfig.field]
            if (!effectiveData) return null
            
            return (
              <div key={chartConfig.field} className={styles.sectionBlock}>
                <IotChart
                  config={chartConfig}
                  data={effectiveData}
                />
              </div>
            )
          })}
        </div>
        <div className={styles.sectionMiddleCenter}>
          <div>
            <div className={ styles.buttonBarLeft}>
              <button>显示辐射值</button>
              <button>显示设备</button>
            </div>
            <div className={ styles.buttonBarRight}>
              <button>报警信息</button>
              <button onClick={history.actions.open}>历史数据</button>
            </div>
          </div>
          <img src="/ui/center-bg.png" />
        </div>
        <div className={styles.sectionMiddleRight}>
          {photovoltaicChartConfig.right.map((chartConfig) => {
            const effectiveData = effectiveDataMap[chartConfig.field]
            if (!effectiveData) return null
            
            return (
              <div key={chartConfig.field} className={styles.sectionBlock}>
                <IotChart
                  config={chartConfig}
                  data={effectiveData}
                />
              </div>
            )
          })}
        </div>
      </div>

      <HistoryRecordsModal controller={history} />
    </div>
  )
}