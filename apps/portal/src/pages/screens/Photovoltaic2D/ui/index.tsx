import { useEffect, useMemo, useState } from 'react'
import { useIotDeviceManager, useIotChartsData, useRealtimeCompareDataInjector, useHistoryRecordsController } from '@shared/hooks'
import { IotChart } from '@shared/charts'
import { DeviceAttr, DeviceData } from '@shared/services/iot'
import Header from "./header"
import styles from './style.module.scss'
import { photovoltaicChartConfig } from '../config/chartConfig'
import { realtimeGroupsConfig, RealtimeGroupConfig } from '../config/realtimeGroupsConfig'
import HistoryRecordsModal from '../../../../components/HistoryRecordsModal'
import SurroundFrame from './surroundFrame'
import DataOverlay from './dataOverlay'
import { centerImageDataPoints } from '../config/dataPointsConfig'

export default function PhotovoltaicUI() {
  const [deviceUpdateTime, setDeviceUpdateTime] = useState<Date | null>(null)
  const [statusUpdateTime, setStatusUpdateTime] = useState<Date | null>(null)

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
      // 记录 WebSocket type=2 状态更新时间
      setStatusUpdateTime(new Date())
    },
    onRealtimeData: (data) => {
      console.log('Realtime data updated:', data)
    },
    onError: (error) => {
      console.error('IoT device error:', error)
    }
  })

  // 监听设备数据变化，记录首次获取时间
  useEffect(() => {
    if (deviceData && !deviceUpdateTime) {
      setDeviceUpdateTime(new Date())
    }
  }, [deviceData, deviceUpdateTime])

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

  // 设备状态组件
  const PowerGenerationStatus = ({ 
    deviceData, 
    deviceUpdateTime, 
    statusUpdateTime 
  }: { 
    deviceData: DeviceData | null
    deviceUpdateTime: Date | null
    statusUpdateTime: Date | null
  }) => {
    const [currentTime, setCurrentTime] = useState(new Date())
    
    // 每秒更新时间
    useEffect(() => {
      const timer = setInterval(() => {
        setCurrentTime(new Date())
      }, 1000)
      
      return () => clearInterval(timer)
    }, [])
    
    // DeviceData 已经是选中的设备，直接使用其 status
    const isOnline = deviceData?.status === 'online'
    const deviceName = deviceData?.name || '未知设备'
    
    const formatTime = (date: Date) => {
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      })
    }
    
    return (
      <div>
        <div className={ styles.extraHead }>
          <svg viewBox="0 0 1024 1024" version="1.1"><path d="M802.133333 674.133333v-89.6a42.666667 42.666667 0 0 0-42.666666-42.666666H285.866667a102.4 102.4 0 0 1-102.4-102.4V349.866667a102.4 102.4 0 0 1 102.4-102.4h204.8v59.733333H285.866667a42.666667 42.666667 0 0 0-42.666667 42.666667v89.6a42.666667 42.666667 0 0 0 42.666667 42.666666h473.6a102.4 102.4 0 0 1 102.4 102.4v89.6a102.4 102.4 0 0 1-102.4 102.4H554.666667v-59.733333h204.8a42.666667 42.666667 0 0 0 42.666666-42.666667z" fill="#00FFFF"></path><path d="M823.466667 366.933333V426.666667h-281.6V366.933333h281.6z m12.8-12.8V200.533333a12.8 12.8 0 0 0-12.8-12.8h-281.6a12.8 12.8 0 0 0-12.8 12.8v153.6a12.8 12.8 0 0 0 12.8 12.8V426.666667l-7.424-0.384A72.533333 72.533333 0 0 1 469.333333 354.133333V200.533333a72.533333 72.533333 0 0 1 65.109334-72.149333L541.866667 128h281.6A72.533333 72.533333 0 0 1 896 200.533333v153.6a72.533333 72.533333 0 0 1-72.533333 72.533334V366.933333a12.8 12.8 0 0 0 12.8-12.8zM482.133333 836.266667V896H200.533333v-59.733333h281.6z m12.8-12.8v-153.6a12.8 12.8 0 0 0-12.8-12.8H200.533333a12.8 12.8 0 0 0-12.8 12.8v153.6a12.8 12.8 0 0 0 12.8 12.8V896l-7.424-0.384A72.533333 72.533333 0 0 1 128 823.466667v-153.6a72.533333 72.533333 0 0 1 65.109333-72.149334L200.533333 597.333333h281.6a72.533333 72.533333 0 0 1 72.533334 72.533334v153.6a72.533333 72.533333 0 0 1-72.533334 72.533333v-59.733333a12.8 12.8 0 0 0 12.8-12.8z" fill="#005FFF" p-id="965"></path></svg>
          <span className={ styles.extraHeadTitle }>设备状态</span>
        </div>
        <div className={ styles.deviceStatus }>
          <div>
            <div className={ styles.deviceName }>{deviceName}</div>
            <div className={styles.statusIndicator}>
              <div className={`${styles.statusDot} ${isOnline ? styles.online : styles.offline}`}></div>
              <span style={{ color: isOnline ? '#00ff88' : '#ff6666' }}>
                {isOnline ? '设备在线' : '设备离线'}
              </span>
            </div>
          </div>
          <div className={ styles.deviceCount }>共 1 台</div>
        </div>
        <div className={styles.timeInfo}>
          <div className={styles.timeItem}>
            <span className={styles.timeLabel}>当前时间:</span>
            <span className={styles.timeValue}>{formatTime(currentTime)}</span>
          </div>
          <div className={styles.timeItem}>
            <span className={styles.timeLabel}>更新时间:</span>
            <span className={styles.timeValue}>{deviceUpdateTime ? formatTime(deviceUpdateTime) : '--'}</span>
          </div>
        </div>
      </div>
    )
  }

  // 环境监测组件
  const EnvironmentMonitoring = ({ realtimeMap }: { realtimeMap: Record<string, DeviceAttr> }) => {
    const temperature = realtimeMap['bs001']?.value || '--'
    const humidity = realtimeMap['bs002']?.value || '--'
    
    return (
      <div>
        <div style={{ fontSize: '14px', marginBottom: '8px' }}>🌡️ 环境监测</div>
        <div style={{ fontSize: '12px', color: '#ffaa00' }}>● 温度: {temperature}°C</div>
        <div style={{ fontSize: '11px', opacity: 0.7 }}>湿度: {humidity}%</div>
      </div>
    )
  }

  // 系统监控组件
  const SystemMonitoring = ({ isConnected }: { isConnected: boolean }) => {
    return (
      <div>
        <div style={{ fontSize: '14px', marginBottom: '8px' }}>⚙️ 系统监控</div>
        <div style={{ 
          fontSize: '12px', 
          color: isConnected ? '#00aaff' : '#ff6666' 
        }}>
          ● {isConnected ? '系统正常' : '连接异常'}
        </div>
        <div style={{ fontSize: '11px', opacity: 0.7 }}>
          连接: {isConnected ? '已连接' : '未连接'}
        </div>
      </div>
    )
  }

  // 数据统计组件
  const DataStatistics = ({ realtimeMap }: { realtimeMap: Record<string, DeviceAttr> }) => {
    const dataCount = Object.keys(realtimeMap).length
    const lastUpdate = new Date().toLocaleTimeString()
    
    return (
      <div>
        <div style={{ fontSize: '14px', marginBottom: '8px' }}>📊 数据统计</div>
        <div style={{ fontSize: '12px', color: '#ff6600' }}>● 数据点: {dataCount}</div>
        <div style={{ fontSize: '11px', opacity: 0.7 }}>更新: {lastUpdate}</div>
      </div>
    )
  }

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
          
          // 为每个组定义不同的 extra 内容
          const getExtraContent = (groupTitle: string, groupIndex: number) => {
            switch (groupTitle) {
              case '发电数据':
                return <PowerGenerationStatus deviceData={deviceData} deviceUpdateTime={deviceUpdateTime} statusUpdateTime={statusUpdateTime} />
              case '环境参数':
                return <EnvironmentMonitoring realtimeMap={realtimeMap} />
              case '系统状态':
                return <SystemMonitoring isConnected={isConnected} />
              case '其他信息':
                return <DataStatistics realtimeMap={realtimeMap} />
              default:
                return <div>设备状态</div>
            }
          }
          
          return (
            <SurroundFrame
              key={index}
              data={group.data}
              title={group.title}
              theme={theme}
            >
              {getExtraContent(group.title, index)}
            </SurroundFrame>
          )
        })}
      </div>

      <HistoryRecordsModal controller={history} />
    </div>
  )
}