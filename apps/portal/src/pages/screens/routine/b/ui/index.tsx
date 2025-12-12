import { useState, useEffect, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import Photovoltaic2DLayout from '@/components/layout/Photovoltaic2D'
import Photovoltaic2DHeader from '@/components/header/Photovoltaic2D'
import { IotChart, useHistoryRecordsController } from '@shared'
import { temperatureLine, humilityArea, rose, relevant, contrast } from '../config/chartConfig'
import { routineBFormatConfig } from '../config/formatConfig'
import { realtimeGroupsConfig } from '../config/realtimeGroupsConfig'
import { centerImageDataPoints } from '../config/dataPointsConfig'
import { useIotDeviceManager, useIotChartsData, useRealtimeCompareDataInjector } from '@shared'
import { DataOverlay  } from '@shared/components/Screen/DataOverlay'
import { SurroundFrame  } from '@shared/components/Screen/SurroundFrame'
import GlobalDataSphere from '@/ArcaneKit/scenes/GlobalData'
// 复用 Routine/b 的组件
import {
  PowerGenerationStatus,
  WeatherDisplay,
} from '../../../Routine/b/components'
import { StationDeviceInfo, GPSAlarmInfo } from "../components"
import HistoryRecordsModal from '../../../../../components/HistoryRecordsModal'
import { Popover } from 'antd'
import styles from './style.module.scss'

type DeviceAttr = import('@shared/services/api/modules/iot').DeviceAttr

type ExtraContentContext = {
  deviceData: any
  realtimeMap: Record<string, DeviceAttr>
  deviceUpdateTime: Date | null
  statusUpdateTime: Date | null
}

type ExtraContentRenderer = (
  groupTitle: string,
  groupIndex: number,
  context: ExtraContentContext
) => ReactNode

export default function PhotovoltaicUI() {

  const [deviceUpdateTime, setDeviceUpdateTime] = useState<Date | null>(null)
  const [statusUpdateTime, setStatusUpdateTime] = useState<Date | null>(null)

  const onDeviceDataReady = useCallback((data: any, keyPoint: string) => {
    setDeviceUpdateTime(new Date())
  }, [])

  const onError = useCallback((error: Error) => {
    console.error('IoT device error:', error)
  }, [])

  const onRealtimeData = useCallback((data: Record<string, any>) => {
    setDeviceUpdateTime(new Date())
  }, [])

    // ========================================
  // 设备数据管理
  // ========================================
  const {
    deviceData,
    keyPoint,
    loading: deviceLoading,
    error: deviceError,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    formatConfig: routineBFormatConfig,
    onStatusChange: () => {
      setStatusUpdateTime(new Date())
    },
    onRealtimeData: onRealtimeData,
    onError: onError
  })

  // 设备数据就绪回调（等待 deviceData 和 keyPoint 都准备好）
  useEffect(() => {
    if (deviceData && keyPoint && !deviceUpdateTime) {
      setDeviceUpdateTime(new Date())
      onDeviceDataReady?.(deviceData, keyPoint)
    }
  }, [deviceData, deviceUpdateTime, keyPoint, onDeviceDataReady])

  // ========================================
  // 图表数据管理
  // ========================================
  
  // 合并所有字段配置
  const allFields = useMemo(() => [
    temperatureLine, humilityArea, rose, relevant, contrast
  ], [temperatureLine, humilityArea, rose, relevant, contrast])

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
      onError?.(error)
    }
  })

  // 实时数据注入
  const { effectiveDataMap } = useRealtimeCompareDataInjector({
    chartConfigs: allFields,
    chartsData,
    deviceData,
    realtimeMap,
  })

  // ========================================
  // 实时数据分组
  // ========================================
  const realtimeGroups = useMemo(() => {
    if (!realtimeMap) return []
    
    return realtimeGroupsConfig.map((groupConfig) => {
      const groupData: Record<string, DeviceAttr> = {}
      
      groupConfig.fields.forEach((field) => {
        if (realtimeMap[field]) {
          groupData[field] = realtimeMap[field]
        }
      })
      
      return {
        title: groupConfig.title,
        data: groupData
      }
    }).filter((group) => Object.keys(group.data).length > 0)
  }, [realtimeMap, realtimeGroupsConfig])

  // 用于存储从 ScreenLayout 获取的设备数据
  // 历史记录控制器
  const history = useHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint: keyPoint,
    deviceName: deviceData?.name,
    defaultRangeHours: 24,
  })

  // ========================================
  // 主题色配置
  // ========================================
  const THEMES = ["blue", "cyan", "yellow", "orange", "green", "purple"] as const

  // 渲染底部卡片额外内容 - 使用 useCallback 避免每次渲染都创建新函数
  const renderExtraContent = useCallback<ExtraContentRenderer>((groupTitle, groupIndex, context) => {
    const { deviceData, realtimeMap, deviceUpdateTime, statusUpdateTime } = context
    
    switch (groupTitle) {
      case '发电数据':
        return (
          <PowerGenerationStatus
            deviceData={deviceData}
            deviceUpdateTime={deviceUpdateTime}
            statusUpdateTime={statusUpdateTime}
          />
        )
      case '风速风向':
        return <StationDeviceInfo realtimeMap={realtimeMap} />
      case 'GPS信息':
        return <GPSAlarmInfo realtimeMap={realtimeMap} />
      case '天气信息':
        return <WeatherDisplay city='开鲁' />
      default:
        return <div>设备状态</div>
    }
  }, [])

  return (
    <>
      <Photovoltaic2DLayout
        header={<Photovoltaic2DHeader title="光伏智慧气象可视化大屏" />}
        leftSection={
          <div className={styles.columnSection}>
            <div className={styles.columnItem1}>
              <IotChart
                config={ temperatureLine }
                data={ effectiveDataMap?.[temperatureLine.field] }
              />
            </div>
            <div className={styles.columnItem2}>
              <IotChart
                config={ humilityArea }
                data={ effectiveDataMap?.[humilityArea.field] }
              />
            </div>
            <div className={styles.columnItem3}>
              <IotChart
                config={ rose }
                data={ effectiveDataMap?.[rose.field] }
              />
            </div>
          </div>
        }
        centerSection={
          <div>
            <div className={styles.buttonBar}>
              <div className={styles.buttonBarLeft}>
                <Popover 
                  content={ <span style={{ fontWeight: 'bolder', letterSpacing: '2px', color: '#0fab2f', textShadow: '0px 0px #13c69e' }}>无报警信息</span> }
                  styles={{ body: { backgroundColor: '#e5e7e9', padding: '8px 12px', borderRadius: '2px' } }}
                >
                  <button>报警信息</button>
                </Popover>
              </div>
              <div className={styles.buttonBarRight}>
                <button onClick={history.actions.open}>历史数据</button>
              </div>
            </div>
            <div className={styles.imageContainer}>
              <img
                src={`${import.meta.env.BASE_URL}ui/center-bg.png`}
                alt="设备图"
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
              />
              {
                centerImageDataPoints && (
                  <DataOverlay
                    realtimeMap={ realtimeMap }
                    dataPoints={ centerImageDataPoints }
                  />
                )
              }
            </div>

          </div>
        }
        rightSection={
          <div className={styles.rightSection}>
            <div className={styles.columnSection}>
              <div className={styles.columnItem1}>
                <GlobalDataSphere autoRotateSpeed={0.6} />
              </div>
              <div className={styles.columnItem2}>
                <IotChart
                  config={ relevant }
                  data={ effectiveDataMap?.[relevant.field] }
                />
              </div>
              <div className={styles.columnItem3}>
                <IotChart
                  config={ contrast }
                  data={ effectiveDataMap?.[contrast.field] }
                />
              </div>
            </div>
          </div>
        }
        bottomSection={
          realtimeGroups.map((group, index) => {
            const theme = THEMES[index % THEMES.length]
            
            return (
              <SurroundFrame
                key={index}
                data={group.data}
                title={group.title}
                theme={theme}
              >
                {renderExtraContent?.(group.title, index, {
                  deviceData,
                  realtimeMap: realtimeMap || {},
                  deviceUpdateTime,
                  statusUpdateTime
                })}
              </SurroundFrame>
            )
          })
        }
      />

      <HistoryRecordsModal controller={history} />
    </>
  )
}
