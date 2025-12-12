import { useState, useEffect, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import Photovoltaic2DLayout from '@/components/layout/Photovoltaic2D'
import Photovoltaic2DHeader from '@/components/header/Photovoltaic2D'
import { IotChart, useAllSkyImagerHistoryRecordsController } from '@shared'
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
} from '../components'
import { StationDeviceInfo, GPSAlarmInfo } from "../components"
import HistoryRecordsModal from '../../../../../components/HistoryRecordsModal'
import { Popover } from 'antd'
import styles from './style.module.scss'

import { Center } from "./center"

import { deviceData, keyPoint, realtimeMap, chartsData } from "./data.js"

import { useIotRealtime } from '@shared'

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

export interface UseIotRealtimeOptions {
  onStatusChange?: (status: 'online' | 'offline') => void
  onRealtimeData?: (data: Record<string, DeviceAttr>) => void
  autoReconnect?: boolean
  maxReconnectAttempts?: number
}

export default function PhotovoltaicUI() {

  const [deviceUpdateTime, setDeviceUpdateTime] = useState<Date | null>(null)
  const [statusUpdateTime, setStatusUpdateTime] = useState<Date | null>(null)

  const onDeviceDataReady = useCallback((data: any, keyPoint: string) => {
    setDeviceUpdateTime(new Date())
  }, [])

  const onError = useCallback((error: Error) => {
    console.error('IoT device error:', error)
  }, [])

  /*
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
    onError: onError
  })
  */

  const { isConnected, realtimeMap: rawRealtimeMap, connect, disconnect } = useIotRealtime({
    onStatusChange: (status) => {
      // 不要覆盖设备状态，只通知外部
      console.log('WebSocket 状态变化:', status, '但不覆盖设备状态')
      onStatusChange?.(status)
    },
    onRealtimeData: (rawData) => {
      // 在这里统一格式化整合后的数据
      const formattedData = formatIotRealtimeMap(rawData, formatConfig)
      onRealtimeData?.(formattedData)
    },
  })
  console.log(isConnected, rawRealtimeMap, connect, disconnect)
  // connect("demo1")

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

  /*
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
  */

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
  // 历史记录控制器 - 使用 AllSkyImager 专用接口
  const history = useAllSkyImagerHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint: keyPoint,
    deviceName: deviceData?.name,
    defaultRangeHours: 24,
  })

  // ========================================
  // 主题色配置
  // ========================================
  const THEMES = ["blue", "cyan", "yellow", "orange", "green", "purple"] as const

  const imageStats = useMemo(() => {
    return [
      realtimeMap?.a12 && {
        key: 'thin-cloud',
        label: realtimeMap.a12.name,
        value: realtimeMap.a12.value,
        unit: realtimeMap.a12.unit,
      },
      realtimeMap?.a13 && {
        key: 'thick-cloud',
        label: realtimeMap.a13.name,
        value: realtimeMap.a13.value,
        unit: realtimeMap.a13.unit,
      },
      realtimeMap?.a14 && {
        key: 'total-cloud',
        label: realtimeMap.a14.name,
        value: realtimeMap.a14.value,
        unit: realtimeMap.a14.unit,
      },
    ].filter(Boolean) as { key: string; label: string; value: string | number; unit?: string }[]
  }, [realtimeMap?.a12, realtimeMap?.a13, realtimeMap?.a14])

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
      case '云量':
        return <StationDeviceInfo realtimeMap={realtimeMap} />
      case 'GPS信息':
        return <GPSAlarmInfo realtimeMap={realtimeMap} />
      case '天气信息':
        return <WeatherDisplay city='北京' />
      default:
        return <div>设备状态</div>
    }
  }, [])

  return (
    <>
      <Photovoltaic2DLayout
        header={<Photovoltaic2DHeader title="全天空成像仪智慧大屏" />}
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
        centerSection={ <Center realtimeMap={realtimeMap} onHistoryClick={history.actions.open} /> }
        rightSection={
          <div className={styles.rightSection}>
            <div className={styles.columnSection}>
              <div className={styles.columnItem1}>
                <div className={styles.imageStatsCard}>
                  <div className={styles.imageStatsHeader}>
                    <div>
                      <p className={styles.imageStatsTitle}>图像统计</p>
                      <span className={styles.imageStatsSubTitle}>
                        更新时间：{realtimeMap?.a12?.collectTime || realtimeMap?.a13?.collectTime || realtimeMap?.a14?.collectTime || '--'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.historyButton}
                      onClick={history.actions.open}
                    >
                      历史记录
                    </button>
                  </div>
                  <div className={styles.imageStatsBody}>
                    {imageStats.length ? imageStats.map((stat) => (
                      <div key={stat.key} className={styles.imageStatItem}>
                        <span className={styles.imageStatValue}>
                          {stat.value}
                          {stat.unit ? <small>{stat.unit}</small> : null}
                        </span>
                        <span className={styles.imageStatLabel}>{stat.label}</span>
                      </div>
                    )) : (
                      <div className={styles.imageStatEmpty}>暂无统计数据</div>
                    )}
                  </div>
                </div>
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
