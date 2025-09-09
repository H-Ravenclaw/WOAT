import { useEffect, useMemo } from 'react'
import { useIotDeviceManager, useIotChartsData, useRealtimeCompareDataInjector, useHistoryRecordsController } from '@shared/hooks'
import { IotChart } from '@shared/charts'
import { DeviceAttr } from '@shared/services/iot'
import Header from "./header"
import styles from './style.module.scss'
import { photovoltaicChartConfig } from '../config/chartConfig'
import { realtimeGroupsConfig, RealtimeGroupConfig } from '../config/realtimeGroupsConfig'
import HistoryRecordsModal from '../../../../components/HistoryRecordsModal'
import SurroundFrame from './surroundFrame'
import DataOverlay from './dataOverlay'
import { centerImageDataPoints } from '../config/dataPointsConfig'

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
  // console.log("realtimeMap", realtimeMap)

  // 将 realtimeMap 根据配置文件分组
  const realtimeGroups = useMemo(() => {
    if (!realtimeMap) return []
    
    return realtimeGroupsConfig.map((groupConfig: RealtimeGroupConfig) => {
      const groupData: Record<string, DeviceAttr> = {}
      
      // 按配置文件中的field顺序处理
      groupConfig.fields.forEach((field: string) => {
        if (realtimeMap[field]) {
          groupData[field] = realtimeMap[field]
        }
      })
      
      return {
        title: groupConfig.title,
        data: groupData
      }
    }).filter((group: { title: string; data: Record<string, DeviceAttr> }) => Object.keys(group.data).length > 0)
  }, [realtimeMap])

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
          <div className={styles.imageContainer}>
            <img src="/ui/center-bg.png" />
            <DataOverlay 
              realtimeMap={realtimeMap}
              dataPoints={centerImageDataPoints}
            />
          </div>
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

      <div className={ styles.sectionBottom }>
        {realtimeGroups.map((group, index: number) => {
          // 为每个 SurroundFrame 分配不同的主题色
          const themes = ["blue", "cyan", "orange", "red", "green", "purple"] as const
          const theme = themes[index % themes.length]
          
          return (
            <SurroundFrame
              key={index}
              data={group.data}
              title={group.title}
              theme={theme}
            />
          )
        })}
      </div>

      <HistoryRecordsModal controller={history} />
    </div>
  )
}